import { describe, expect, it } from "vitest";
import { buildPptx, changeDeckCase, deckPictures, deckStats, deckText, mergeDecks, parseSlides, pickSlides, readDeck, replaceInDeck } from "@/lib/qubit/pptx.js";
import { PPT_TEMPLATES, exampleDeck, outlineSlides } from "@/lib/qubit/pptx-templates.js";
import { entries } from "@/lib/qubit/xlsx-split.js";

describe("PowerPoint files", () => {
  it("makes slides from an outline and reads them back", async () => {
    const deck = await readDeck(exampleDeck());
    expect(deck.map((s) => s.title)).toEqual(["Project update", "Work done", "Orders by week", "Next steps", ""]);
    expect(deck[1].lines).toEqual(["The website is live", "Forty orders came in"]);
    expect(deck[2].lines).toEqual(["Week", "Orders", "1", "15", "2", "25"]);
    expect(deck[4].images).toHaveLength(1);
    expect(deckText(deck, true)).toContain("## Work done\n\n- The website is live");
    expect(deckStats(deck)).toMatchObject({ slides: 5, pictures: 1 });
  });
  it("carries a long list on to another slide", () => {
    const slides = outlineSlides(`## List\n\n${Array.from({ length: 10 }, (_, i) => `- item ${i}`).join("\n")}`);
    expect(slides.map((s) => s.bullets.length)).toEqual([7, 3]);
  });
  it("replaces words and changes case", async () => {
    const r = await replaceInDeck(exampleDeck(), "orders", "sales");
    expect(r.count).toBe(3);
    expect((await readDeck(r.data))[1].lines[1]).toBe("Forty sales came in");
    expect((await readDeck(await changeDeckCase(exampleDeck(), (s) => s.toUpperCase())))[0].title).toBe("PROJECT UPDATE");
  });
  it("picks and reorders slides, leaving out what the others used", async () => {
    const two = await pickSlides(exampleDeck(), [3, 0]);
    expect((await readDeck(two)).map((s) => s.title)).toEqual(["Next steps", "Project update"]);
    expect([...entries(two).keys()].filter((n) => /slides\/slide|media/.test(n) && !n.includes("_rels")).sort()).toEqual(["ppt/slides/slide1.xml", "ppt/slides/slide4.xml"]);
  });
  it("reads slide numbers", () => {
    expect(parseSlides("1-3, 5, 2", 5)).toEqual([0, 1, 2, 4]);
    expect(() => parseSlides("7", 5)).toThrow();
  });
  it("joins decks with their pictures", async () => {
    const joined = await mergeDecks([exampleDeck(), exampleDeck()]);
    const deck = await readDeck(joined);
    expect(deck).toHaveLength(10);
    expect(deck[9].images).toHaveLength(1);
    expect((await deckPictures(joined)).map((p) => p.name)).toEqual(["image5.png", "m1_image5.png"]);
  });
  it("builds every template", async () => {
    for (const t of PPT_TEMPLATES) expect((await readDeck(buildPptx(outlineSlides(t.text), { theme: t.theme }))).length).toBeGreaterThan(3);
  });
});
