import { describe, expect, it } from "vitest";
import { changeCase, diffLines, mergeDocx, pictures, replaceText } from "@/lib/qubit/docx-edit.js";
import { exampleDocx } from "@/lib/qubit/word-templates.js";
import { buildDocx, textToBlocks } from "@/lib/qubit/office.js";
import { entries, readPart } from "@/lib/qubit/xlsx-split.js";

const doc = async (bytes) => readPart(entries(bytes).get("word/document.xml"));

describe("Word files", () => {
  it("replaces words, also across two styles, and counts them", async () => {
    const file = buildDocx(textToBlocks("Hello **Wor**ld and world, worldly"));
    const all = await replaceText(file, "world", "Asha");
    expect(all.count).toBe(3);
    expect((await doc(all.data)).replace(/<[^>]+>/g, "").trim()).toBe("Hello Asha and Asha, Ashaly");
    expect((await replaceText(file, "world", "x", { wholeWords: true, matchCase: true })).count).toBe(1);
  });
  it("changes the case of the text and keeps the styles", async () => {
    const xml = await doc(await changeCase(await exampleDocx(), (s) => s.toUpperCase()));
    expect(xml).toContain("PROJECT UPDATE");
    expect(xml).toContain('<w:pStyle w:val="Heading1"/>');
  });
  it("takes out pictures and joins files with their pictures", async () => {
    const one = await exampleDocx();
    expect((await pictures(one)).map((p) => p.name)).toEqual(["square.png"]);
    const joined = await mergeDocx([one, one]);
    expect((await pictures(joined)).map((p) => p.name)).toEqual(["square.png", "m1_square.png"]);
    const xml = await doc(joined);
    expect(xml.match(/Project update/g)).toHaveLength(2);
    expect(xml.match(/<w:sectPr/g)).toHaveLength(1);
    expect(xml).toMatch(/r:embed="rIdM1_1"/);
  });
  it("compares paragraphs and writes tables", () => {
    expect(diffLines("a\nb\nc", "a\nB\nc").map((d) => d.type)).toEqual(["same", "removed", "added", "same"]);
    expect(textToBlocks("| a | b |\n|---|---|\n| 1 | 2 |")).toEqual([{ type: "table", rows: [["a", "b"], ["1", "2"]] }]);
  });
});
