import { describe, expect, it } from "vitest";
import {
  csvToJsonText, csvToSqlText, csvToXmlText, csvToYamlText, filterRows, jsonToCsvText, parseSqlInserts, readTable, removeDuplicates,
  removeEmpty, sortRows, sqlToCsvText, tableToCsv, validateCsv, xmlToCsvText, yamlToCsvText,
} from "../src/lib/qubit/csv-tools.js";

const SAMPLE = 'name,city,age\nAsha,Jabalpur,30\nRavi,"Pune, MH",25\nAsha,Jabalpur,30\n';

describe("readTable", () => {
  it("reads header and rows, ignoring the final newline", () => {
    const t = readTable(SAMPLE);
    expect(t.header).toEqual(["name", "city", "age"]);
    expect(t.rows).toHaveLength(3);
    expect(t.rows[1]).toEqual(["Ravi", "Pune, MH", "25"]);
  });
  it("pads short rows and finds the separator", () => {
    const t = readTable("a;b;c\n1;2\n3;4;5");
    expect(t.delimiter).toBe(";");
    expect(t.rows[0]).toEqual(["1", "2", ""]);
  });
  it("works without a header", () => {
    const t = readTable("1,2\n3,4", { header: false });
    expect(t.header).toEqual(["Column 1", "Column 2"]);
    expect(t.rows).toHaveLength(2);
  });
  it("is empty for blank input", () => {
    expect(readTable("  ").rows).toEqual([]);
  });
});

describe("tableToCsv", () => {
  it("quotes only when needed, or everything, or only text", () => {
    expect(tableToCsv(["a", "b"], [["x,y", "2"]])).toBe('a,b\n"x,y",2');
    expect(tableToCsv(["a", "b"], [["x", "2"]], { quoting: "all", lineEnding: "crlf" })).toBe('"a","b"\r\n"x","2"');
    expect(tableToCsv(["a", "b"], [["x", "2"]], { quoting: "text" })).toBe('"a","b"\n"x",2');
  });
});

describe("validateCsv", () => {
  it("passes a clean file", () => {
    const v = validateCsv(SAMPLE);
    expect(v.ok).toBe(true);
    expect(v.records).toBe(4);
    expect(v.columns).toBe(3);
    expect(v.issues).toEqual([]);
  });
  it("reports short and long rows with row numbers", () => {
    const v = validateCsv("a,b,c\n1,2\n1,2,3,4\n1,2,3");
    expect(v.ok).toBe(false);
    expect(v.issues.map((i) => [i.row, i.type])).toEqual([[2, "short"], [3, "long"]]);
  });
  it("reports a quote that is never closed", () => {
    const v = validateCsv('a,b\n1,"oops\n2,3');
    expect(v.issues.some((i) => i.type === "unclosed" && i.row === 2)).toBe(true);
  });
  it("reports a stray quote and text after a closing quote", () => {
    expect(validateCsv('a,b\nx"y,2').issues.some((i) => i.type === "quote")).toBe(true);
    expect(validateCsv('a,b\n"x"y,2').issues.some((i) => i.type === "quote")).toBe(true);
  });
  it("accepts doubled quotes and line breaks inside quotes as one record", () => {
    const v = validateCsv('a,b\n"he said ""hi""\nthere",2\n3,4');
    expect(v.ok).toBe(true);
    expect(v.records).toBe(3);
  });
  it("warns about blank rows and repeated or empty header names", () => {
    const v = validateCsv("a,a,\n1,2,3\n\n4,5,6");
    expect(v.ok).toBe(true);
    expect(v.warnings).toBe(3);
  });
  it("flags empty input", () => {
    expect(validateCsv("").empty).toBe(true);
  });
});

describe("cleanup", () => {
  it("removes duplicate rows, keeping the first or the last", () => {
    const t = readTable(SAMPLE);
    const a = removeDuplicates(t);
    expect(a.removed).toBe(1);
    expect(a.rows.map((r) => r[0])).toEqual(["Asha", "Ravi"]);
    const b = removeDuplicates(t, { keep: "last" });
    expect(b.rows.map((r) => r[0])).toEqual(["Ravi", "Asha"]);
  });
  it("compares only chosen columns, with case and spaces ignored on request", () => {
    const t = readTable("id,name\n1,Asha\n2, asha \n3,Ravi");
    expect(removeDuplicates(t, { cols: [1] }).removed).toBe(0);
    expect(removeDuplicates(t, { cols: [1], ignoreCase: true }).removed).toBe(1);
  });
  it("removes empty rows and empty columns", () => {
    const t = readTable("a,b,c\n1,,3\n,,\n  , ,  \n4,,6");
    const r = removeEmpty(t, { columns: true });
    expect(r.removedRows).toBe(2);
    expect(r.removedColumns).toBe(1);
    expect(r.header).toEqual(["a", "c"]);
    expect(r.rows).toEqual([["1", "3"], ["4", "6"]]);
  });
});

describe("filterRows", () => {
  const t = readTable("name,city,age\nAsha,Jabalpur,30\nRavi,Pune,25\nMeera,Delhi,\nAman,Jaipur,41");
  const f = (conditions, o) => filterRows(t, conditions, o).rows.map((r) => r[0]);
  it("matches text operators ignoring case", () => {
    expect(f([{ col: 1, op: "contains", value: "JA" }])).toEqual(["Asha", "Aman"]);
    expect(f([{ col: 1, op: "equals", value: "pune" }])).toEqual(["Ravi"]);
    expect(f([{ col: 0, op: "startsWith", value: "a" }])).toEqual(["Asha", "Aman"]);
  });
  it("compares numbers as numbers and skips blanks", () => {
    expect(f([{ col: 2, op: "gt", value: "28" }])).toEqual(["Asha", "Aman"]);
    expect(f([{ col: 2, op: "lte", value: "25" }])).toEqual(["Ravi"]);
    expect(f([{ col: 2, op: "empty" }])).toEqual(["Meera"]);
  });
  it("combines conditions with AND, OR and invert", () => {
    const c = [{ col: 1, op: "contains", value: "ja" }, { col: 2, op: "gt", value: "35" }];
    expect(f(c)).toEqual(["Aman"]);
    expect(f(c, { match: "any" })).toEqual(["Asha", "Aman"]);
    expect(f(c, { invert: true })).toEqual(["Asha", "Ravi", "Meera"]);
  });
  it("supports patterns and rejects bad ones", () => {
    expect(f([{ col: 0, op: "regex", value: "^[AM]" }])).toEqual(["Asha", "Meera", "Aman"]);
    expect(() => f([{ col: 0, op: "regex", value: "(" }])).toThrow(/not a valid pattern/);
  });
  it("returns everything when no condition is filled in", () => {
    expect(filterRows(t, [{ col: 0, op: "contains", value: "" }]).active).toBe(0);
  });
});

describe("sortRows", () => {
  it("sorts numbers numerically, blanks last, both ways", () => {
    const t = readTable("n,v\na,10\nb,9\nc,\nd,100");
    expect(sortRows(t.rows, 1).map((r) => r[0])).toEqual(["b", "a", "d", "c"]);
    expect(sortRows(t.rows, 1, "desc").map((r) => r[0])).toEqual(["d", "a", "b", "c"]);
  });
});

describe("conversions", () => {
  it("CSV to JSON", () => {
    const j = JSON.parse(csvToJsonText("a,b,c\n1,x,true\n2,,false"));
    expect(j).toEqual([{ a: 1, b: "x", c: true }, { a: 2, b: "", c: false }]);
    expect(JSON.parse(csvToJsonText("a,b\n1,x", { shape: "arrays" }))).toEqual([["a", "b"], [1, "x"]]);
    expect(JSON.parse(csvToJsonText("a\n007", { convert: false }))[0].a).toBe("007");
  });
  it("JSON to CSV flattens nested objects and finds a list inside an object", () => {
    expect(jsonToCsvText('[{"a":1,"b":{"c":2}}]')).toBe("a,b.c\n1,2");
    expect(jsonToCsvText('{"rows":[{"a":1},{"a":2}]}')).toBe("a\n1\n2");
    expect(jsonToCsvText('{"a":1}', { lineEnding: "crlf" })).toBe("a\r\n1");
    expect(() => jsonToCsvText("{oops")).toThrow(/not valid JSON/);
  });
  it("CSV to XML and back to CSV", () => {
    const xml = csvToXmlText("name,city\nAsha,Jabalpur\nRavi,Pune");
    expect(xml).toContain("<rows>");
    expect(xml).toContain("<name>Asha</name>");
    expect(xmlToCsvText(xml)).toBe("name,city\nAsha,Jabalpur\nRavi,Pune");
  });
  it("XML to CSV reads attributes and a single record", () => {
    expect(xmlToCsvText('<people><person id="1"><n>A</n></person><person id="2"><n>B</n></person></people>')).toBe("@id,n\n1,A\n2,B");
    expect(xmlToCsvText("<person><n>A</n><age>3</age></person>")).toBe("n,age\nA,3");
  });
  it("CSV to YAML and back", () => {
    const y = csvToYamlText("name,age\nAsha,30\nRavi,25");
    expect(y).toContain("name: Asha");
    expect(yamlToCsvText(y)).toBe("name,age\nAsha,30\nRavi,25");
    expect(() => csvToYamlText("a,b")).toThrow(/no data rows/);
  });
});

describe("CSV to SQL", () => {
  const csv = "id,name,score,note\n1,Asha,9.5,\n2,O'Neil,8,x\\y";
  it("infers types and escapes text (MySQL)", () => {
    const s = csvToSqlText(csv, { table: "people" });
    expect(s).toContain("CREATE TABLE `people`");
    expect(s).toContain("`id` BIGINT");
    expect(s).toContain("`score` DOUBLE");
    expect(s).toContain("`name` TEXT");
    expect(s).toContain("(1, 'Asha', 9.5, NULL)");
    expect(s).toContain("(2, 'O''Neil', 8, 'x\\\\y')");
  });
  it("uses each dialect's quoting and types", () => {
    expect(csvToSqlText(csv, { dialect: "postgres" })).toContain('"score" DOUBLE PRECISION');
    expect(csvToSqlText(csv, { dialect: "sqlite" })).toContain('"id" INTEGER');
    const ms = csvToSqlText(csv, { dialect: "sqlserver" });
    expect(ms).toContain("[name] NVARCHAR(MAX)");
    expect(ms).toContain("N'Asha'");
  });
  it("keeps leading zeros as text, splits batches, and can skip CREATE TABLE", () => {
    const s = csvToSqlText("zip\n01234\n5\n6", { batch: 2, createTable: false });
    expect(s).toContain("'01234'");
    expect(s.match(/INSERT INTO/g)).toHaveLength(2);
    expect(s).not.toContain("CREATE");
  });
  it("keeps column names in any script", () => {
    expect(csvToSqlText("नाम,शहर\nआशा,जबलपुर")).toContain("`नाम` TEXT");
    expect(csvToXmlText("नाम,शहर\nआशा,जबलपुर")).toContain("<नाम>आशा</नाम>");
  });
  it("cleans column names", () => {
    expect(csvToSqlText("First Name,First Name,2nd\nA,B,C")).toContain("`First_Name`, `First_Name_2`, `_2nd`");
  });
});

describe("SQL to CSV", () => {
  const dump = `-- dump
CREATE TABLE users (id INT PRIMARY KEY, name VARCHAR(20), note TEXT, PRIMARY KEY (id));
INSERT INTO users (id, name, note) VALUES (1, 'Asha', 'likes ''chai'', ok'), (2, 'Ravi', NULL);
INSERT INTO \`orders\` VALUES (10, 'a;b', 3.5);
INSERT INTO users (id,name,note) VALUES (3,'Meera','x\\ny');`;
  it("parses several statements and tables", () => {
    const { tables } = parseSqlInserts(dump);
    expect(tables.map((t) => [t.name, t.rows.length])).toEqual([["users", 3], ["orders", 1]]);
    expect(tables[0].columns).toEqual(["id", "name", "note"]);
    expect(tables[0].rows[0]).toEqual(["1", "Asha", "likes 'chai', ok"]);
    expect(tables[0].rows[1][2]).toBeNull();
    expect(tables[1].columns).toEqual(["column1", "column2", "column3"]);
    expect(tables[1].rows[0][1]).toBe("a;b");
  });
  it("writes one table as CSV, by name or the first", () => {
    const r = sqlToCsvText(dump);
    expect(r.table).toBe("users");
    expect(r.csv.split("\n")[0]).toBe("id,name,note");
    expect(r.csv).toContain('1,Asha,"likes \'chai\', ok"');
    expect(sqlToCsvText(dump, { table: "ORDERS" }).csv).toBe("column1,column2,column3\n10,a;b,3.5");
  });
  it("round-trips through CSV to SQL", () => {
    const sql = csvToSqlText("id,name\n1,Asha\n2,\"Ravi, K\"", { table: "t", dialect: "postgres" });
    expect(sqlToCsvText(sql).csv).toBe('id,name\n1,Asha\n2,"Ravi, K"');
  });
  it("explains when there is nothing to read", () => {
    expect(() => sqlToCsvText("SELECT 1;")).toThrow(/No INSERT/);
  });
});
