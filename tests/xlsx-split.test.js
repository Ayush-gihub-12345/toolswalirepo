import { describe, expect, it } from "vitest";
import { splitSheet } from "@/lib/qubit/xlsx-split.js";
import { exampleWorkbook } from "@/lib/qubit/xlsx-example.js";

const text = (bytes) => new TextDecoder().decode(bytes);

describe("splitting a workbook", () => {
  it("keeps the chosen sheet and its styles byte for byte, and drops the other sheet", async () => {
    const whole = exampleWorkbook();
    const { data, frozen } = await splitSheet(whole, "Staff");
    const all = text(data);
    expect(frozen).toBe(0);
    expect(all).toContain("xl/worksheets/sheet2.xml");
    expect(all).not.toContain("xl/worksheets/sheet1.xml");
    // Untouched parts are stored as they came, so their text can be found again.
    expect(all).toContain('<fgColor rgb="FF107C41"/>');
    expect(all).toContain('<left style="thin"/>');
    expect(all).toContain("<f>SUM(C2:C3)</f>");
    expect(all).not.toContain("Steel bottle");
  });
  it("can be split again, and says so when the sheet or the file is wrong", async () => {
    const { data } = await splitSheet(exampleWorkbook(), "Sales");
    await expect(splitSheet(data, "Sales")).resolves.toBeTruthy();
    await expect(splitSheet(data, "Staff")).rejects.toThrow("no sheet");
    await expect(splitSheet(new TextEncoder().encode("a,b\n1,2\n".repeat(9)), "a")).rejects.toThrow("not an .xlsx");
  });
});
