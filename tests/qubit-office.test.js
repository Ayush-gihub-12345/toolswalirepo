import { describe, it, expect } from "vitest";
import {
  detectDelimiter, parseCsv, toCsv, cellText, guessCell, rowsToObjects, objectsToRows, uniqueSheetName, stackRows, stem,
  inlineRuns, textToBlocks, buildDocx,
} from "@/lib/qubit/office.js";

// Reads a "store" ZIP (what makeZip writes): file name -> text.
function unzip(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const out = {};
  let p = 0;
  while (p + 30 <= bytes.length && dv.getUint32(p, true) === 0x04034b50) {
    const size = dv.getUint32(p + 18, true);
    const nameLen = dv.getUint16(p + 26, true);
    const extraLen = dv.getUint16(p + 28, true);
    const name = new TextDecoder().decode(bytes.subarray(p + 30, p + 30 + nameLen));
    const start = p + 30 + nameLen + extraLen;
    out[name] = new TextDecoder().decode(bytes.subarray(start, start + size));
    p = start + size;
  }
  return out;
}
// Every opening tag is closed in order (enough to catch broken XML in the files we write).
function balanced(x) {
  const stack = [];
  for (const m of x.replace(/<\?[^>]*\?>/g, "").matchAll(/<(\/?)([A-Za-z0-9:]+)[^>]*?(\/?)>/g)) {
    if (m[3]) continue;
    if (m[1]) { if (stack.pop() !== m[2]) return false; } else stack.push(m[2]);
  }
  return stack.length === 0;
}

describe("CSV", () => {
  it("parses quotes, doubled quotes and line breaks inside quotes", () => {
    expect(parseCsv('a,b,c\n1,"x, y","say ""hi"""\n"two\nlines",,3\n')).toEqual([["a", "b", "c"], ["1", "x, y", 'say "hi"'], ["two\nlines", "", "3"]]);
    expect(parseCsv("a;b\r\n1;2", ";")).toEqual([["a", "b"], ["1", "2"]]);
    expect(parseCsv("﻿id,name")).toEqual([["id", "name"]]);
  });
  it("detects the separator", () => {
    expect(detectDelimiter("a,b,c\n1,2,3")).toBe(",");
    expect(detectDelimiter("a;b;c\n1;2;3\n4;5;6")).toBe(";");
    expect(detectDelimiter("a\tb\n1\t2")).toBe("\t");
    expect(detectDelimiter("a|b|c\n1|2|3")).toBe("|");
    expect(detectDelimiter("just one column")).toBe(",");
    expect(detectDelimiter("")).toBe(",");
  });
  it("writes CSV and round-trips awkward cells", () => {
    const rows = [["name", "note"], ["Asha", 'likes "tea", and\nmilk'], [" padded ", 3.5], [null, new Date(2024, 0, 5)]];
    const csv = toCsv(rows);
    expect(csv.split("\r\n")[0]).toBe("name,note");
    expect(parseCsv(csv)).toEqual([["name", "note"], ["Asha", 'likes "tea", and\nmilk'], [" padded ", "3.5"], ["", "2024-01-05"]]);
    expect(toCsv([["a;b", "c"]], ";")).toBe('"a;b";c');
  });
  it("shows cells as plain text", () => {
    expect(cellText(null)).toBe("");
    expect(cellText(1e21)).toBe("1e+21");
    expect(cellText(NaN)).toBe("");
    expect(cellText(new Date(2024, 5, 1, 13, 30, 5))).toBe("2024-06-01 13:30:05");
    expect(cellText(true)).toBe("true");
    // A date read from Excel can arrive a millisecond early; it still shows as that day, not the evening before.
    expect(cellText(new Date(2024, 0, 5, 0, 0, 0, -1))).toBe("2024-01-05");
    expect(cellText(new Date(2024, 5, 1, 13, 30, 4, 999))).toBe("2024-06-01 13:30:05");
  });
  it("turns clear numbers into numbers and leaves the rest alone", () => {
    expect(guessCell("42")).toBe(42);
    expect(guessCell("-3.5")).toBe(-3.5);
    expect(guessCell("1e3")).toBe(1000);
    expect(guessCell("007")).toBe("007");
    expect(guessCell("12345678901234567890")).toBe("12345678901234567890");
    expect(guessCell("+91 98765")).toBe("+91 98765");
    expect(guessCell("")).toBe("");
    expect(guessCell(" ")).toBe("");
  });
});

describe("JSON tables", () => {
  it("makes objects from rows with safe column names", () => {
    expect(rowsToObjects([["id", "name", "name", ""], [1, "A", "B", "x"], [2]])).toEqual([
      { id: 1, name: "A", "name 2": "B", "Column 4": "x" },
      { id: 2, name: null, "name 2": null, "Column 4": null },
    ]);
    expect(rowsToObjects([["a", "b"], ["c", "d"]], false)).toEqual([{ "Column 1": "a", "Column 2": "b" }, { "Column 1": "c", "Column 2": "d" }]);
    expect(rowsToObjects([])).toEqual([]);
  });
  it("makes rows from objects, columns in first-seen order", () => {
    expect(objectsToRows([{ a: 1, b: 2 }, { b: 3, c: { x: 1 } }, "plain"])).toEqual([["a", "b", "c", "value"], [1, 2, "", ""], ["", 3, '{"x":1}', ""], ["", "", "", "plain"]]);
    expect(() => objectsToRows({ a: 1 })).toThrow(/JSON array/);
    expect(() => objectsToRows([])).toThrow(/empty/);
  });
});

describe("workbook helpers", () => {
  it("makes sheet names Excel accepts", () => {
    expect(uniqueSheetName("Q1: Sales/2024?")).toBe("Q1 Sales 2024");
    expect(uniqueSheetName("")).toBe("Sheet");
    expect(uniqueSheetName("x".repeat(40))).toHaveLength(31);
    expect(uniqueSheetName("Data", ["data"])).toBe("Data (2)");
    expect(uniqueSheetName("Data", ["Data", "Data (2)"])).toBe("Data (3)");
    expect(uniqueSheetName("y".repeat(31), ["y".repeat(31)])).toHaveLength(31);
  });
  it("stacks rows and drops repeated header rows", () => {
    const a = [["id", "n"], [1, "a"]];
    const b = [["id", "n"], [2, "b"]];
    expect(stackRows([a, b])).toEqual([["id", "n"], [1, "a"], [2, "b"]]);
    expect(stackRows([a, b], false)).toEqual([["id", "n"], [1, "a"], ["id", "n"], [2, "b"]]);
    expect(stackRows([[], a])).toEqual(a);
  });
  it("takes a file name apart", () => {
    expect(stem("Report 2024.final.xlsx")).toBe("Report 2024.final");
    expect(stem("")).toBe("file");
  });
});

describe("Word (.docx) writer", () => {
  it("reads bold, italic and code in a line", () => {
    expect(inlineRuns("a **b** *c* _d_ `e` f")).toEqual([{ text: "a " }, { text: "b", bold: true }, { text: " " }, { text: "c", italic: true }, { text: " " }, { text: "d", italic: true }, { text: " " }, { text: "e", code: true }, { text: " f" }]);
    expect(inlineRuns("2 * 3 * 4")).toEqual([{ text: "2 * 3 * 4" }]);
    expect(inlineRuns("")).toEqual([{ text: "" }]);
  });
  it("splits text into headings, lists, breaks and paragraphs", () => {
    const b = textToBlocks("# Title\nline one\nline two\n\n- a\n- b\n\n1. x\n2. y\n\ntext\n\n1. again\n\n---\n### Small");
    expect(b.map((x) => x.type + (x.level || "") + (x.ordered ? "o" + x.list : ""))).toEqual(["h1", "p", "li", "li", "li" + "o1", "li" + "o1", "p", "li" + "o2", "break", "h3"].map((s) => (s === "lio1" ? "lio1" : s)));
    expect(b[1].runs[0].text).toBe("line one line two");
    expect(textToBlocks("")).toEqual([]);
  });
  it("builds a package Word can open", () => {
    const text = '# Plan & "notes"\n\nHello <world> **bold**\n\n- one\n\n1. a\n\n2) b\n\ntext\n\n1. again';
    const files = unzip(buildDocx(textToBlocks(text), { font: "Georgia", size: 12, title: "A & B" }));
    expect(Object.keys(files)).toEqual(["[Content_Types].xml", "_rels/.rels", "word/_rels/document.xml.rels", "word/document.xml", "word/styles.xml", "word/numbering.xml", "docProps/core.xml"]);
    for (const [n, x] of Object.entries(files)) expect(balanced(x), n).toBe(true);
    const doc = files["word/document.xml"];
    expect(doc).toContain("Plan &amp; &quot;notes&quot;");
    expect(doc).toContain("Hello &lt;world&gt; ");
    expect(doc).toContain("<w:b/>");
    expect(doc).toContain('w:pStyle w:val="Heading1"');
    expect(doc.match(/w:numId w:val="(\d+)"/g)).toEqual(['w:numId w:val="1"', 'w:numId w:val="10"', 'w:numId w:val="10"', 'w:numId w:val="11"']);
    expect(files["word/styles.xml"]).toContain('w:ascii="Georgia"');
    expect(files["word/styles.xml"]).toContain('<w:sz w:val="24"/>');
    expect(files["word/numbering.xml"]).toContain('w:numId="11"');
    expect(files["docProps/core.xml"]).toContain("A &amp; B");
  });
  it("copes with empty text, odd fonts and control characters", () => {
    const f = unzip(buildDocx([]));
    expect(f["word/document.xml"]).toContain("<w:p/>");
    const g = unzip(buildDocx(textToBlocks("a\u0001b"), { font: 'Bad"><x', size: 500 }));
    expect(g["word/styles.xml"]).toContain('w:ascii="Calibri"');
    expect(g["word/styles.xml"]).toContain('<w:sz w:val="48"/>');
    expect(g["word/document.xml"]).toContain(">ab<");
  });
});
