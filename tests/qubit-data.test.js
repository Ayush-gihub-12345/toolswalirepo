import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  coerce, countNulls, csvToJson, decodeJwt, diffLines, diffToText, hashBytes, jsonToCsv, jsonToQuery, jsonToXml, md5, parseToml, parseXml,
  parseYaml, queryToJson, runRegex, sortKeysDeep, toBase64, toHex, toToml, toYaml, verifyJwtHmac, xmlToJson,
} from "@/lib/qubit/data-formats.js";

const enc = (s) => new TextEncoder().encode(s);

describe("coerce", () => {
  it("turns clean numbers and words into values, and leaves the rest as text", () => {
    expect(coerce("42")).toBe(42);
    expect(coerce("-3.5")).toBe(-3.5);
    expect(coerce("true")).toBe(true);
    expect(coerce("null")).toBe(null);
    expect(coerce("007")).toBe("007");
    expect(coerce("1.50")).toBe("1.50");
    expect(coerce("12345678901234567890")).toBe("12345678901234567890");
    expect(coerce("")).toBe("");
  });
});

describe("yaml", () => {
  it("reads maps, lists, nesting, comments and quotes", () => {
    const y = `# a comment
name: ToolKit   # trailing
version: 2
active: true
ratio: 1.5
none: null
tags:
  - json
  - "xml: yes"
  - 'it''s'
nested:
  ok: true
  deep:
    count: 3
people:
  - name: Asha
    age: 30
  - name: Ravi
    age: 25
flow: [1, two, {a: 1}]
empty: []
`;
    expect(parseYaml(y)).toEqual({
      name: "ToolKit", version: 2, active: true, ratio: 1.5, none: null,
      tags: ["json", "xml: yes", "it's"], nested: { ok: true, deep: { count: 3 } },
      people: [{ name: "Asha", age: 30 }, { name: "Ravi", age: 25 }], flow: [1, "two", { a: 1 }], empty: [],
    });
  });
  it("reads lists at the same indent as the key, nested lists and block scalars", () => {
    expect(parseYaml("a:\n- 1\n- 2\nb: x")).toEqual({ a: [1, 2], b: "x" });
    expect(parseYaml("- - 1\n  - 2\n- - 3")).toEqual([[1, 2], [3]]);
    expect(parseYaml("text: |\n  line one\n  line two\nnext: >\n  folded\n  text\nafter: 1")).toEqual({ text: "line one\nline two\n", next: "folded text\n", after: 1 });
    expect(parseYaml("s: |-\n  keep\n")).toEqual({ s: "keep" });
  });
  it("handles a document marker, a lone scalar and empty input", () => {
    expect(parseYaml("---\na: 1")).toEqual({ a: 1 });
    expect(parseYaml("hello")).toBe("hello");
    expect(parseYaml("")).toBe(null);
  });
  it("gives a line number on bad input and refuses anchors", () => {
    expect(() => parseYaml("a: 1\n b: 2")).toThrow(/line/);
    expect(() => parseYaml("a: &x 1")).toThrow(/Anchors/);
    expect(() => parseYaml('a: "open')).toThrow(/not closed/);
  });
  it("round-trips awkward values", () => {
    const v = {
      s: ["true", "123", "", " pad ", "a: b", "x #y", "-dash", "2024-01-05", "multi\nline", "नमस्ते", "null"],
      n: [1, -2.5, 0, 1e21], b: [true, false], z: null, e: [], o: {},
      list: [{ a: 1, b: [1, 2], c: { d: [] } }, [1, [2, 3]], "x"],
      "key: odd": 1, "": 2,
    };
    expect(parseYaml(toYaml(v))).toEqual(v);
  });
  it("writes simple data plainly", () => {
    expect(toYaml({ a: 1, b: ["x", "y"], c: { d: true } })).toBe("a: 1\nb:\n  - x\n  - y\nc:\n  d: true");
    expect(toYaml([{ a: 1, b: 2 }])).toBe("- a: 1\n  b: 2");
    expect(toYaml("hi")).toBe("hi");
  });
  it("will not make a __proto__ key", () => {
    expect(() => parseYaml("__proto__: 1")).toThrow(/not allowed/);
  });
});

describe("toml", () => {
  const sample = `# config
title = "TOML \\u00e9xample"
count = 1_000
pi = 3.14
on = true
when = 1979-05-27T07:32:00Z
list = [1, 2,
  3, # inside
]
mixed = ["a", 1]

[owner]
name = 'Tom'
dotted.key = 1
inline = { x = 1, y = "two" }

[[products]]
name = "Hammer"

[[products]]
name = "Nail"
tags = ["a"]

[a.b]
c = """
multi
line"""
`;
  it("reads tables, arrays of tables, inline values, multi-line text and comments", () => {
    expect(parseToml(sample)).toEqual({
      title: "TOML éxample", count: 1000, pi: 3.14, on: true, when: "1979-05-27T07:32:00Z", list: [1, 2, 3], mixed: ["a", 1],
      owner: { name: "Tom", dotted: { key: 1 }, inline: { x: 1, y: "two" } },
      products: [{ name: "Hammer" }, { name: "Nail", tags: ["a"] }],
      a: { b: { c: "multi\nline" } },
    });
  });
  it("writes TOML that reads back the same", () => {
    const v = { name: "ToolKit", version: 2, tags: ["a", "b"], nested: { ok: true, deeper: { n: 1.5 } }, items: [{ id: 1 }, { id: 2, sub: { z: "q" } }], "odd key": "tab\t\"q\"", empty: {} };
    expect(parseToml(toToml(v))).toEqual(v);
    expect(toToml({ a: 1, b: { c: 2 } })).toBe("a = 1\n\n[b]\nc = 2");
  });
  it("skips nulls and needs an object at the top", () => {
    expect(toToml({ a: 1, b: null })).toBe("a = 1");
    expect(countNulls({ a: [null, { b: null }], c: 1 })).toBe(2);
    expect(() => toToml([1])).toThrow(/object/);
  });
  it("reports errors with a line number", () => {
    expect(() => parseToml("a = 1\nb = ")).toThrow(/line 2/);
    expect(() => parseToml("a = 1\na = 2")).toThrow(/twice/);
    expect(() => parseToml('a = "open')).toThrow(/not closed/);
    expect(() => parseToml("a = hello")).toThrow(/quotes/);
  });
});

describe("xml", () => {
  const xml = `<?xml version="1.0"?>
<!-- c -->
<library name="City" open="true">
  <book id="1"><title>A &amp; B</title><pages>120</pages></book>
  <book id="2"><title><![CDATA[<raw>]]></title><pages>007</pages></book>
  <empty/>
  <note lang="hi">नमस्ते</note>
</library>`;
  it("turns XML into JSON with attributes, repeats as arrays and numbers as numbers", () => {
    expect(xmlToJson(xml)).toEqual({
      library: {
        "@name": "City", "@open": true,
        book: [{ "@id": 1, title: "A & B", pages: 120 }, { "@id": 2, title: "<raw>", pages: "007" }],
        empty: null, note: { "@lang": "hi", "#text": "नमस्ते" },
      },
    });
    expect(xmlToJson("<a><b>1</b></a>", { convert: false })).toEqual({ a: { b: "1" } });
  });
  it("catches broken XML with a line number", () => {
    expect(() => parseXml("<a><b></a>")).toThrow(/expected <\/b>/);
    expect(() => parseXml("<a>")).toThrow(/not closed/);
    expect(() => parseXml("<a x=1/>")).toThrow(/quotes/);
    expect(() => parseXml("<a/><b/>")).toThrow(/extra content/);
    expect(() => parseXml("nope")).toThrow(/no root/);
    expect(() => parseXml("<a>\n<b>\n</c></a>")).toThrow(/line 3/);
  });
  it("writes JSON as XML, escaping text and attributes", () => {
    expect(jsonToXml({ a: { "@id": "x&y", b: [1, 2], c: null, "#text": "t<" } }, { declaration: false })).toBe(
      '<a id="x&amp;y">\n  t&lt;\n  <b>1</b>\n  <b>2</b>\n  <c/>\n</a>');
    expect(jsonToXml([1, 2], { declaration: false, indent: 0 })).toBe("<root><item>1</item><item>2</item></root>");
    expect(jsonToXml({ a: 1, b: 2 }, { rootName: "r", declaration: false, indent: 0 })).toBe("<r><a>1</a><b>2</b></r>");
    expect(jsonToXml({ "1bad key": "x" }, { declaration: false, indent: 0 })).toBe("<_1bad_key>x</_1bad_key>");
  });
  it("round-trips through JSON", () => {
    const j = { shop: { "@city": "Pune", item: [{ n: 1 }, { n: 2 }], note: "hi" } };
    expect(xmlToJson(jsonToXml(j))).toEqual(j);
  });
});

describe("csv", () => {
  it("reads quotes, new lines inside quotes, other separators and numbers", () => {
    const csv = 'name,note,n\r\n"Asha, K","said ""hi""\nthere",3\r\nRavi,,4.5\r\n';
    expect(csvToJson(csv)).toEqual([{ name: "Asha, K", note: 'said "hi"\nthere', n: 3 }, { name: "Ravi", note: "", n: 4.5 }]);
    expect(csvToJson("a;b\n1;2")).toEqual([{ a: 1, b: 2 }]);
    expect(csvToJson("a\tb\nx\ty", { convert: false })).toEqual([{ a: "x", b: "y" }]);
    expect(csvToJson("a,a,\n1,2,3")).toEqual([{ a: 1, a_2: 2, column3: 3 }]);
    expect(csvToJson("")).toEqual([]);
    expect(() => csvToJson('a\n"open')).toThrow(/never closed/);
  });
  it("writes objects with the union of keys and quoting", () => {
    expect(jsonToCsv([{ a: 1, b: "x,y" }, { a: 2, c: { z: 1 } }, { a: null }])).toBe('a,b,c\n1,"x,y",\n2,,"{""z"":1}"\n,,');
    expect(jsonToCsv([1, 2])).toBe("value\n1\n2");
    expect(jsonToCsv({ a: 1 })).toBe("a\n1");
    expect(jsonToCsv([])).toBe("");
  });
});

describe("query strings", () => {
  it("round-trips nested objects and arrays", () => {
    const j = { q: "a b&c", page: 2, filters: { type: "json", active: true }, tags: ["x", "y"] };
    const q = jsonToQuery(j);
    expect(q).toBe("q=a%20b%26c&page=2&filters[type]=json&filters[active]=true&tags[0]=x&tags[1]=y");
    expect(queryToJson(q)).toEqual({ q: "a b&c", page: 2, filters: { type: "json", active: true }, tags: { 0: "x", 1: "y" } });
  });
  it("reads full URLs, repeated keys, [] lists and plus signs", () => {
    expect(queryToJson("https://x.com/p?a=1&a=2&b[]=x&b[]=y&c=hello+world#top")).toEqual({ a: [1, 2], b: ["x", "y"], c: "hello world" });
    expect(jsonToQuery({ t: ["a", "b"] }, { arrays: "repeat" })).toBe("t=a&t=b");
    expect(jsonToQuery({ t: ["a", "b"] }, { arrays: "bracket" })).toBe("t[]=a&t[]=b");
    expect(queryToJson("")).toEqual({});
  });
  it("refuses prototype tricks and bad escapes", () => {
    const r = queryToJson("__proto__[x]=1&a[constructor][y]=2");
    expect({}.x).toBeUndefined();
    expect(Object.keys(r)).not.toContain("__proto__");
    expect(() => queryToJson("a=%E0%A4%A")).toThrow(/broken/);
    expect(() => jsonToQuery([1])).toThrow(/object/);
  });
});

describe("jwt", () => {
  const b = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  it("reads header, payload and dates, and flags expiry", () => {
    const t = `${b({ alg: "HS256", typ: "JWT" })}.${b({ sub: "1", name: "Ayush नमस्ते", iat: 1516239022, exp: 1516242622 })}.sig`;
    const r = decodeJwt(t, 1516240000000);
    expect(r.header.alg).toBe("HS256");
    expect(r.payload.name).toBe("Ayush नमस्ते");
    expect(r.issuedAt).toBe("2018-01-18T01:30:22.000Z");
    expect(r.expired).toBe(false);
    expect(r.signature).toBe("sig");
    expect(decodeJwt(t, 1516250000000).warnings.join(" ")).toMatch(/expired/);
    expect(decodeJwt(`Bearer ${t}`).header.typ).toBe("JWT");
  });
  it("warns about alg none and rejects junk", () => {
    expect(decodeJwt(`${b({ alg: "none" })}.${b({})}.`).warnings[0]).toMatch(/none/);
    expect(() => decodeJwt("abc")).toThrow(/two or three/);
    expect(() => decodeJwt("@@@.@@@.x")).toThrow(/Base64|JSON/);
    expect(() => decodeJwt(`${b({})}.${Buffer.from("not json").toString("base64url")}`)).toThrow(/JSON/);
  });
});

describe("jwt signature", () => {
  const t = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";
  it("accepts the right secret and rejects a wrong one", async () => {
    expect(await verifyJwtHmac(t, "your-256-bit-secret")).toEqual({ checked: true, valid: true });
    expect(await verifyJwtHmac(t, "nope")).toEqual({ checked: true, valid: false });
  });
  it("explains what it cannot check", async () => {
    const rs = `${Buffer.from('{"alg":"RS256"}').toString("base64url")}.e30.abc`;
    expect((await verifyJwtHmac(rs, "x")).checked).toBe(false);
    expect((await verifyJwtHmac("a.b", "x")).reason).toMatch(/no signature/);
  });
});

describe("hashes", () => {
  it("matches the known MD5 values", () => {
    expect(toHex(md5(enc("")))).toBe("d41d8cd98f00b204e9800998ecf8427e");
    expect(toHex(md5(enc("abc")))).toBe("900150983cd24fb0d6963f7d28e17f72");
    expect(toHex(md5(enc("The quick brown fox jumps over the lazy dog")))).toBe("9e107d9d372bb6826bd81d3542a419d6");
    expect(toHex(md5(enc("a".repeat(1000))))).toBe("cabe45dcc9ae5b66ba86600cca6b8ba8");
  });
  it("matches SHA digests and formats base64", async () => {
    expect(toHex(await hashBytes(enc("hello world"), "SHA-256"))).toBe("b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9");
    expect(toHex(await hashBytes(enc("abc"), "SHA-1"))).toBe("a9993e364706816aba3e25717850c26c9cd0d89d");
    expect(toHex(await hashBytes(enc("abc"), "SHA-512")).slice(0, 16)).toBe("ddaf35a193617aba");
    expect(toBase64(await hashBytes(enc("abc"), "MD5"))).toBe("kAFQmDzST7DWlj99KOF/cg==");
    await expect(hashBytes(enc("x"), "SHA-3")).rejects.toThrow(/Unknown/);
  });
});

describe("regex", () => {
  it("lists matches with positions, groups and named groups", () => {
    const r = runRegex({ pattern: "(?<k>[a-z]+)=(\\d+)", flags: "g", text: "a=1 bb=22 x" });
    expect(r.ok).toBe(true);
    expect(r.matches.map((m) => [m.index, m.text, m.groups, m.named.k])).toEqual([[0, "a=1", ["a", "1"], "a"], [4, "bb=22", ["bb", "22"], "bb"]]);
  });
  it("adds the g flag, handles empty matches, replaces and caps the list", () => {
    expect(runRegex({ pattern: "a*", flags: "", text: "baa" }).matches.map((m) => m.text)).toEqual(["", "aa", ""]);
    expect(runRegex({ pattern: "(\\d+)", text: "a1b22", replacement: "<$1>" }).replaced).toBe("a<1>b<22>");
    const r = runRegex({ pattern: "a", text: "a".repeat(50), limit: 10 });
    expect(r.matches).toHaveLength(10);
    expect(r.truncated).toBe(true);
  });
  it("reports a bad pattern in plain words", () => {
    const r = runRegex({ pattern: "(", text: "x" });
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/Unterminated group|parenthes/i);
  });
});

describe("regex worker file", () => {
  it("gives the same answers as runRegex", () => {
    const src = readFileSync("public/vendor/qubit/regex-worker.js", "utf8");
    let posted;
    const sandbox = new Function("postMessage", `${src}; return { runRegex };`)((m) => { posted = m; });
    const cases = [
      { pattern: "(?<k>[a-z]+)=(\\d+)", flags: "g", text: "a=1 bb=22 x" },
      { pattern: "a*", flags: "", text: "baa" },
      { pattern: "(\\d+)", text: "a1b22", replacement: "<$1>" },
      { pattern: "(", text: "x" },
      { pattern: "a", text: "a".repeat(30), limit: 5 },
    ];
    for (const c of cases) expect(sandbox.runRegex(c)).toEqual(runRegex(c));
    expect(posted).toBeUndefined();
  });
});

describe("diff", () => {
  it("finds added, removed and unchanged lines with line numbers", () => {
    const { ops, stats } = diffLines("apple\nbanana\ncherry", "apple\nblueberry\ncherry\ndate");
    expect(diffToText(ops)).toBe("  apple\n- banana\n+ blueberry\n  cherry\n+ date");
    expect(stats).toEqual({ added: 2, removed: 1, same: 2 });
    expect(ops[1]).toMatchObject({ type: "del", a: 2, b: null });
    expect(ops[2]).toMatchObject({ type: "add", a: null, b: 2 });
  });
  it("can ignore case and spacing, and handles empty sides and CRLF", () => {
    expect(diffLines("Hello  World", "hello world", { ignoreCase: true, ignoreSpace: true }).stats).toEqual({ added: 0, removed: 0, same: 1 });
    expect(diffLines("", "a\nb").stats).toEqual({ added: 2, removed: 0, same: 0 });
    expect(diffLines("a\nb", "").stats).toEqual({ added: 0, removed: 2, same: 0 });
    expect(diffLines("a\r\nb\r\n", "a\nb\n").stats).toEqual({ added: 0, removed: 0, same: 2 });
  });
  it("copes with a large file with a few changes", () => {
    const base = Array.from({ length: 6000 }, (_, i) => `line ${i}`);
    const other = base.slice();
    other[3000] = "changed";
    other.splice(100, 0, "inserted");
    const r = diffLines(base.join("\n"), other.join("\n"));
    expect(r.stats).toEqual({ added: 2, removed: 1, same: 5999 });
  });
  it("refuses texts that are completely different and huge", () => {
    const a = Array.from({ length: 4100 }, (_, i) => `a${i}`).join("\n");
    const b = Array.from({ length: 4100 }, (_, i) => `b${i}`).join("\n");
    expect(() => diffLines(a, b)).toThrow(/too many/);
  });
});

describe("misc", () => {
  it("sorts keys deeply", () => {
    expect(JSON.stringify(sortKeysDeep({ b: 1, a: { d: 1, c: [{ z: 1, y: 2 }] } }))).toBe('{"a":{"c":[{"y":2,"z":1}],"d":1},"b":1}');
  });
});
