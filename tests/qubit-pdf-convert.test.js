import { readFileSync } from "node:fs";
import * as PDFLib from "pdf-lib";
import { describe, expect, it } from "vitest";
import { asValue, blocksOf, linesOf, tableOf } from "@/lib/qubit/pdf-rows.js";
import { lockPdf } from "@/lib/qubit/pdf-lock.js";
import { mendPdf } from "@/lib/qubit/pdf-mend.js";
import { pagesDocx } from "@/lib/qubit/pictures-docx.js";

const w = (str, x, y, width, size = 11, bold = false) => ({ str, x, y, w: width, size, bold });
describe("PDF words to lines and tables", () => {
  it("joins words into lines and finds columns", () => {
    const lines = linesOf([w("Town", 50, 100, 30), w("Total", 200, 100, 30), w("New", 50, 116, 22), w("York", 75, 116.5, 24), w("1,200.50", 195, 116, 40), w("Oslo", 50, 132, 22), w("(45)", 205, 132, 20)]);
    expect(tableOf(lines)).toEqual([["Town", "Total"], ["New York", "1,200.50"], ["Oslo", "(45)"]]);
    expect(blocksOf([lines])[0]).toMatchObject({ type: "table" });
  });
  it("keeps an empty cell empty", () => {
    const lines = linesOf([w("A", 50, 10, 10), w("B", 150, 10, 10), w("C", 250, 10, 10), w("1", 50, 25, 8), w("3", 250, 25, 8)]);
    expect(tableOf(lines)[1]).toEqual(["1", "", "3"]);
  });
  it("tells headings, paragraphs and list items apart", () => {
    const b = blocksOf([linesOf([w("The lighthouse", 50, 40, 150, 22, true), w("A long first line that reaches the right edge of the pa-", 50, 80, 400), w("per and ends here.", 50, 94, 90), w("\u2022 One", 50, 130, 40), w("\u2022 Two", 50, 145, 40)])]);
    expect(b.map((x) => x.type)).toEqual(["h", "p", "li", "li"]);
    expect(b[1].runs[0].text).toBe("A long first line that reaches the right edge of the paper and ends here.");
    expect(b[2].runs[0].text).toBe("One");
  });
  it("reads amounts as numbers and leaves codes alone", () => {
    expect(["1,234.50", "(12)", "\u20b91,20,000", "45%", "007", "12/05/2024", "4111111111111111", "-3"].map(asValue)).toEqual([1234.5, -12, 120000, 0.45, "007", "12/05/2024", "4111111111111111", -3]);
  });
});

describe("Protect PDF", () => {
  const src = new Uint8Array(readFileSync("public/samples/sample-3-pages.pdf"));
  it("hides the text and asks for the password", async () => {
    const out = await lockPdf(PDFLib, src, "p\u00e4ss w\u00f6rd");
    expect(new TextDecoder("latin1").decode(out)).toMatch(/\/Encrypt \d+ 0 R/);
    await expect(PDFLib.PDFDocument.load(out)).rejects.toThrow(/encrypt/i);
    if (process.env.LOCK_OUT) (await import("node:fs")).writeFileSync(process.env.LOCK_OUT, out);
  }, 30000);
  it("wants a password", async () => { await expect(lockPdf(PDFLib, src, "")).rejects.toThrow(/password/); });
});

it("makes a Word file with a page for each picture", () => {
  const zip = new TextDecoder("latin1").decode(pagesDocx([{ data: new Uint8Array([1]), width: 595, height: 842 }, { data: new Uint8Array([2]), width: 842, height: 595 }]));
  expect(zip).toContain("word/media/page2.jpg");
  expect(zip.match(/<w:sectPr>/g)).toHaveLength(2);
  expect(zip).toContain('w:orient="landscape"');
});

it("brings back a PDF whose end was cut off", async () => {
  const src = new Uint8Array(readFileSync("public/samples/sample-3-pages.pdf")), cut = src.slice(0, src.length - 900);
  await expect(PDFLib.PDFDocument.load(cut)).rejects.toThrow();
  expect((await PDFLib.PDFDocument.load(mendPdf(cut))).getPageCount()).toBe(3);
  expect(mendPdf(new Uint8Array(50))).toBe(null);
});
