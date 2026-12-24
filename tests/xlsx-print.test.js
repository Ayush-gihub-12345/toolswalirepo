import { describe, expect, it } from "vitest";
import { fitScale, fitToPage, sheetWidth } from "@/lib/qubit/xlsx-print.js";
import { entries, readPart } from "@/lib/qubit/xlsx-split.js";
import { exampleWorkbook } from "@/lib/qubit/xlsx-example.js";

const part = async (bytes, name) => readPart(entries(bytes).get(name));
const opts = { orientation: "landscape", margins: "narrow", repeat: true };

describe("fitting a sheet to the width of an A4 page", () => {
  it("sets one page wide on A4, repeats row 1 and keeps the styles", async () => {
    const out = await fitToPage(exampleWorkbook(), ["Sales", "Staff"], opts);
    const sheet = await part(out, "xl/worksheets/sheet1.xml"), book = await part(out, "xl/workbook.xml");
    expect(sheet).toContain('<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>');
    expect(sheet).toContain('<pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>');
    expect(sheet.indexOf("<pageMargins")).toBeGreaterThan(sheet.indexOf("</sheetData>"));
    expect(book).toContain('<definedName name="_xlnm.Print_Titles" localSheetId="1">\'Staff\'!$1:$1</definedName>');
    expect(await part(out, "xl/styles.xml")).toContain("FF107C41");
  });
  it("can be run again without doubling anything", async () => {
    const again = await fitToPage(await fitToPage(exampleWorkbook(), ["Sales"], opts), ["Sales"], { ...opts, orientation: "portrait" });
    const sheet = await part(again, "xl/worksheets/sheet1.xml"), book = await part(again, "xl/workbook.xml");
    expect(sheet.match(/<pageSetup /g)).toHaveLength(1);
    expect(sheet.match(/fitToPage/g)).toHaveLength(1);
    expect(sheet).toContain('orientation="portrait"');
    expect(book.match(/Print_Titles/g)).toHaveLength(1);
  });
  it("tells how small the print will be", async () => {
    const width = await sheetWidth(exampleWorkbook(), "Sales");
    expect(width).toBeCloseTo(3 * (18 * 7 + 5) * 0.75, 0);
    expect(fitScale(width, opts)).toBe(100);
    expect(fitScale(2000, { orientation: "portrait", margins: "narrow" })).toBe(27);
  });
});
