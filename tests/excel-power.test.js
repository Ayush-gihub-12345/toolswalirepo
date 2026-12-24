import { describe, expect, it } from "vitest";
import { append, filterRows, groupBy, mergeTables, pivot, removeDuplicates, unpivot } from "@/lib/qubit/power-query.js";
import { TEMPLATES } from "@/lib/qubit/excel-templates.js";
import { writeBook } from "@/lib/qubit/xlsx-write.js";
import { entries, readPart } from "@/lib/qubit/xlsx-split.js";
import { toMarkdown } from "@/lib/qubit/table-export.js";

const sales = [["City", "Item", "Amount"], ["Pune", "Bottle", 10], ["Delhi", "Bag", 5], ["Pune", "Bag", 7], ["Pune", "Bag", ""]];

describe("query style tools", () => {
  it("appends tables by column name", () => {
    expect(append([[["a", "b"], [1, 2]], [["B", "c"], [3, 4]]])).toEqual([["a", "b", "c"], [1, 2, ""], ["", 3, 4]]);
  });
  it("merges on a shared column, keeping all or only matching rows", () => {
    const price = [["item", "Price"], [" bag ", 3]];
    expect(mergeTables(sales, price, 1, 0, false)[1]).toEqual(["Pune", "Bottle", 10, ""]);
    expect(mergeTables(sales, price, 1, 0, true)).toEqual([["City", "Item", "Amount", "Price"], ["Delhi", "Bag", 5, 3], ["Pune", "Bag", 7, 3], ["Pune", "Bag", "", 3]]);
  });
  it("unpivots, groups, pivots, filters and removes repeats", () => {
    expect(unpivot([["Name", "Jan", "Feb"], ["A", 1, ""]], [0])).toEqual([["Name", "Attribute", "Value"], ["A", "Jan", 1]]);
    expect(groupBy(sales, 0, 2, "sum")).toEqual([["City", "Sum of Amount"], ["Delhi", 5], ["Pune", 17]]);
    expect(groupBy(sales, 0, 2, "count")[2]).toEqual(["Pune", 2]); // the empty amount is not counted
    expect(groupBy(sales, 0, 2, "average")[2]).toEqual(["Pune", 8.5]);
    expect(pivot(sales, 0, 1, 2, "sum")).toEqual([["City", "Bag", "Bottle", "Total"], ["Delhi", 5, "", 5], ["Pune", 7, 10, 17], ["Total", 12, 10, 22]]);
    expect(pivot(sales, 0, -1, 2, "max")).toEqual([["City", "Max of Amount"], ["Delhi", 5], ["Pune", 10], ["Total", 10]]);
    expect(filterRows(sales, 2, "more", "6")).toHaveLength(3);
    expect(filterRows(sales, 0, "contains", "del")).toHaveLength(2);
    expect(removeDuplicates([["a"], ["x"], [" X "], ["y"]])).toEqual([["a"], ["x"], ["y"]]);
  });
  it("writes a Markdown table", () => {
    expect(toMarkdown([["a", "b|c"], [1, "x\ny"]])).toBe("| a | b\\|c |\n| ---: | --- |\n| 1 | x y |\n");
  });
});

describe("templates", () => {
  it("each build a workbook with styles and worked out formulas", async () => {
    expect(TEMPLATES.map((t) => t.id)).toHaveLength(7);
    for (const t of TEMPLATES) {
      const xml = await readPart(entries(writeBook([t.sheet])).get("xl/worksheets/sheet1.xml"));
      expect(xml, t.id).toContain('fitToWidth="1"');
      for (const row of t.sheet.rows) for (const c of row) if (c?.f) expect(c.v, `${t.id} ${c.f}`).not.toBeUndefined();
    }
    const invoice = TEMPLATES.find((t) => t.id === "invoice").sheet.rows;
    expect(invoice.at(-1).at(-1)).toMatchObject({ v: 2360 });
  });
});
