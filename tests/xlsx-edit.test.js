import { describe, expect, it } from "vitest";
import { setCells } from "@/lib/qubit/xlsx-edit.js";
import { entries, readPart } from "@/lib/qubit/xlsx-split.js";
import { exampleWorkbook } from "@/lib/qubit/xlsx-example.js";
import { toHtml, toSql, toXml } from "@/lib/qubit/table-export.js";

const part = async (bytes, name) => readPart(entries(bytes).get(name));

describe("changing cells without losing the look", () => {
  it("writes the new values and keeps each cell's style and the rest of the file", async () => {
    const out = await setCells(exampleWorkbook(), "Sales", new Map([["1:0", "A <b> & c"], ["1:2", 500], ["2:1", ""], ["9:4", "new"]]));
    const xml = await part(out, "xl/worksheets/sheet1.xml");
    expect(xml).toContain('<c r="A2" s="2" t="inlineStr"><is><t xml:space="preserve">A &lt;b&gt; &amp; c</t></is></c>');
    expect(xml).toContain('<c r="C2" s="2"><v>500</v></c>');
    expect(xml).toContain('<c r="B3" s="2"/>');
    expect(xml).toContain('<row r="10"><c r="E10" t="inlineStr">');
    expect(xml).toContain("<f>SUM(C2:C4)</f>");
    expect(await part(out, "xl/styles.xml")).toContain("FF107C41");
    expect(await part(out, "xl/workbook.xml")).toContain('fullCalcOnLoad="1"');
  });
  it("replaces a formula that is typed over", async () => {
    const out = await setCells(exampleWorkbook(), "Staff", new Map([["3:2", 1]]));
    expect(await part(out, "xl/worksheets/sheet2.xml")).not.toContain("<f>");
  });
});

describe("saving a table in other forms", () => {
  const rows = [["Full name", "2nd", "Full name"], ["O'Neil <x>", 5, ""]];
  it("writes HTML, XML and SQL with the text made safe", () => {
    expect(toHtml(rows)).toContain("<th>Full name</th>");
    expect(toHtml(rows)).toContain("<td>O'Neil &lt;x&gt;</td>");
    expect(toXml(rows)).toContain("<Full_name>O'Neil &lt;x&gt;</Full_name>");
    expect(toXml(rows)).toContain("<_2nd>5</_2nd>");
    expect(toSql(rows, "my data")).toContain('INSERT INTO "my_data" ("Full name", "2nd", "Full name_2") VALUES (\'O\'\'Neil <x>\', 5, NULL);');
  });
});
