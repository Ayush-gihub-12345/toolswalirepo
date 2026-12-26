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

// Pages. A .docx records no pages of its own, only the breaks it was told about, so those are what these count.
describe("pages in a Word file", () => {
  const para = (t, pPr = "") => `<w:p>${pPr}<w:r><w:t>${t}</w:t></w:r></w:p>`;
  const pageBreak = '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
  const table = `<w:tbl><w:tr><w:tc>${para("cell one")}</w:tc><w:tc>${para("cell two")}</w:tc></w:tr></w:tbl>`;
  const docOf = (body) => `<?xml version="1.0"?><w:document xmlns:w="x"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/></w:sectPr></w:body></w:document>`;

  it("splits at page breaks and at paragraphs set to start on a new page", async () => {
    const { docxPages } = await import("@/lib/qubit/docx-edit.js");
    const d = docxPages(docOf(`${para("Page one top")}${table}${pageBreak}${para("Page two")}${para("Still two")}${para("Page three", "<w:pPr><w:pageBreakBefore/></w:pPr>")}`));
    expect(d.pages.map((p) => p.n)).toEqual([1, 2, 3]);
    expect(d.pages[0].blocks).toHaveLength(3); // paragraph, table, the break itself
    expect(d.pages[1].text).toBe("Page two\nStill two");
    expect(d.pages[2].text).toBe("Page three");
    expect(d.tail).not.toBe(null); // the document's own section properties are not a page
  });

  it("keeps a table whole instead of counting the paragraphs inside it", async () => {
    const { bodyBlocks, docxPages } = await import("@/lib/qubit/docx-edit.js");
    expect(bodyBlocks(`${para("a")}${table}${para("b")}`)).toHaveLength(3);
    const d = docxPages(docOf(table));
    expect(d.pages).toHaveLength(1);
    expect(d.pages[0].text).toBe("cell onecell two");
  });

  it("counts one page when the file has no breaks at all", async () => {
    const { docxPages } = await import("@/lib/qubit/docx-edit.js");
    const d = docxPages(docOf(`${para("one")}${para("two")}${para("three")}`));
    expect(d.pages).toHaveLength(1);
    expect(d.pages[0].words).toBe(3);
  });

  it("takes the chosen pages out of a real file and leaves the rest of it alone", async () => {
    const { pagesIn, removePages } = await import("@/lib/qubit/docx-edit.js");
    const { makeZip } = await import("@/lib/qubit/zip.js");
    const { writePart } = await import("@/lib/qubit/xlsx-split.js");
    const base = buildDocx(textToBlocks("Alpha page\n\nBravo page\n\nCharlie page"));
    let xml = await doc(base);
    for (const word of ["Bravo", "Charlie"]) xml = xml.replace(new RegExp(`(<w:p[^>]*>(?:(?!</w:p>)[\\s\\S])*?${word} page[\\s\\S]*?</w:p>)`), `${pageBreak}$1`);
    const files = new Map(entries(base));
    files.set("word/document.xml", await writePart(xml));
    const file = makeZip([...files].map(([name, e]) => ({ name, ...e })));

    expect((await pagesIn(file)).pages.map((p) => p.text)).toEqual(["Alpha page", "Bravo page", "Charlie page"]);
    const cut = await removePages(file, [2]);
    expect([cut.removed, cut.kept]).toEqual([1, 2]);
    expect((await pagesIn(cut.bytes)).pages.map((p) => p.text)).toEqual(["Alpha page", "Charlie page"]);
    expect(entries(cut.bytes).size).toBe(entries(file).size); // nothing else dropped out of the zip
    expect((await doc(cut.bytes)).match(/<w:sectPr/g)).toHaveLength(1); // the page size survives
  });

  it("refuses to empty the document or to do nothing", async () => {
    const { removePages } = await import("@/lib/qubit/docx-edit.js");
    const file = buildDocx(textToBlocks("only page"));
    await expect(removePages(file, [1])).rejects.toThrow(/at least one/);
    await expect(removePages(file, [])).rejects.toThrow(/at least one page to remove/);
  });
});

describe("the example with pages in it", () => {
  it("has three pages, so Load example can show the page tools working", async () => {
    const { pagedExampleDocx } = await import("@/lib/qubit/word-templates.js");
    const { pagesIn, removePages } = await import("@/lib/qubit/docx-edit.js");
    const file = await pagedExampleDocx();
    const { pages } = await pagesIn(file);
    expect(pages).toHaveLength(3);
    expect(pages.map((p) => p.text.split("\n")[0])).toEqual(["Project update", "Work done", "What is next"]);
    const cut = await removePages(file, [2]);
    expect((await pagesIn(cut.bytes)).pages.map((p) => p.text.split("\n")[0])).toEqual(["Project update", "What is next"]);
  });

  it("still has its picture and reads as a real .docx", async () => {
    const { pagedExampleDocx } = await import("@/lib/qubit/word-templates.js");
    const { pictures } = await import("@/lib/qubit/docx-edit.js");
    const file = await pagedExampleDocx();
    expect((await pictures(file)).map((p) => p.name)).toEqual(["square.png"]);
    expect(await doc(file)).toContain("Project update");
  });
});
