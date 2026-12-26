// The Tarot kind: the drawn deck, the readings, the quiz and the game, and where the card pages live.
import { describe, it, expect, vi } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
import { DECK, seededRng } from "../src/lib/qubit/tarot.js";
import { READINGS, ZODIAC_CARD, combine, drawFor, memoryDeck, quizQuestion, yesNo, zodiacCards } from "../src/lib/qubit/tarot-more.js";
import { subsIn, toolById, toolsIn } from "../src/lib/qubit-tools.js";
import { TAROT_READINGS, TAROT_TOOLS } from "../src/lib/qubit-tools-tarot.js";
import { MATRIX } from "../src/lib/qubit/destiny-matrix.js";

vi.mock("@/components_qubittools/utils.js", () => ({ copyText: async () => {}, saveBlob: () => {} }));
vi.stubGlobal("React", React);
const { default: TarotCard } = await import("../src/components_qubittools/astro/tarot_tools/TarotCard.jsx");
const S = await import("../src/components_qubittools/astro/tarot_tools/tarot-tools.jsx");
const M = await import("../src/components_qubittools/astro/mystic_tools/mystic-tools.jsx");
const html = (C, p) => renderToString(React.createElement(C, p));

describe("the Tarot kind", () => {
  it("holds every tarot tool, and Astrology holds none", () => {
    expect(toolsIn("astrology").filter((t) => /tarot/.test(t.id))).toEqual([]);
    expect(subsIn("astrology").some((s) => /tarot/.test(s.id))).toBe(false);
    expect(subsIn("tarot").map((s) => toolsIn("tarot").filter((t) => t.sub === s.id).length)).toEqual([15, 6, 22, 14, 14, 14, 14, 22]);
    expect(toolById("tarot-birth-card-calculator").cat).toBe("tarot");
  });
  it("draws all 78 cards, each with its own picture", () => {
    const seen = new Set();
    for (const card of DECK) { const h = html(TarotCard, { card }); expect(h, card.name).not.toMatch(/NaN|undefined/); expect(h).toContain(`aria-label="${card.name}"`); seen.add(h.split('class="tc-art"')[1].split("tc-name")[0]); }
    expect(seen.size).toBe(78);
    expect(html(TarotCard, { card: DECK[3], up: false })).toContain("face down");
  });
  it("keeps the name of a face-down card out of its label", () => { expect(html(TarotCard, { card: DECK[3], up: false })).not.toContain('aria-label="The Empress'); });
  it("opens every screen", () => {
    expect([...TAROT_READINGS].sort()).toEqual(Object.keys(READINGS).sort());
    for (const id of TAROT_READINGS) expect(html(S.SubjectReading, { id }), id).toContain("Shuffle and draw");
    for (const n of ["PickACard", "Combinations", "ZodiacCards", "TarotQuiz", "MemoryGame"]) expect(html(S[n]), n).not.toMatch(/NaN|undefined/);
    for (const n of ["TarotReading", "DailyTarot", "TarotMeanings"]) expect(html(M[n]).length, n).toBeGreaterThan(300);
    expect(TAROT_TOOLS).toHaveLength(17);
  });
});
describe("the tarot sums", () => {
  it("draw different cards for each position", () => { const d = drawFor(Array.from({ length: 12 }, (_, i) => `p${i}`), { rng: seededRng("a") }); expect(new Set(d.map((x) => x.card.id)).size).toBe(12); });
  it("answer yes, no and maybe", () => { expect(yesNo(DECK[19], false)).toBe("Yes"); expect(yesNo(DECK[19], true)).toBe("No"); expect(yesNo(DECK[16], false)).toBe("No"); expect(yesNo(DECK[16], true)).toBe("Maybe"); expect(yesNo(DECK[9], false)).toBe("Maybe"); });
  it("give each decan its own card and each sign the usual one", () => {
    const l = ZODIAC_CARD.flatMap((_, s) => [0, 1, 2].map((p) => zodiacCards(s, p).part.name)); expect(new Set(l).size).toBe(36); expect(l.slice(0, 4)).toEqual(["Two of Wands", "Three of Wands", "Four of Wands", "Five of Pentacles"]); expect(l.at(-1)).toBe("Ten of Cups");
    expect(ZODIAC_CARD.map(([n, i]) => `${n} ${DECK[i].name}`)).toEqual(["Aries The Emperor", "Taurus The Hierophant", "Gemini The Lovers", "Cancer The Chariot", "Leo Strength", "Virgo The Hermit", "Libra Justice", "Scorpio Death", "Sagittarius Temperance", "Capricorn The Devil", "Aquarius The Star", "Pisces The Moon"]);
  });
  it("say something for every pair of cards", () => { for (const a of DECK) for (const b of DECK) if (a !== b) { const r = combine(a, b); expect(r.notes.length, `${a.name} ${b.name}`).toBeGreaterThan(0); expect(r.notes.join()).not.toMatch(/undefined/); } });
  it("ask fair questions and deal true pairs", () => { for (let i = 0; i < 200; i++) { const q = quizQuestion(seededRng(`q${i}`)); expect(new Set(q.options.map((o) => o.id)).size).toBe(4); expect(q.options).toContain(q.card); } const m = memoryDeck(12, seededRng("m")); expect(m).toHaveLength(24); expect(new Set(m.map((x) => x.card.id)).size).toBe(12); });
  it("find birth cards in the usual numbering", () => { const f = (y, m, d) => MATRIX["tarot-birth-card-calculator"].run({ f: { a: { y, m, d } } }).headline.value; expect(f(1990, 3, 14)).toBe("The Hermit"); expect(f(1992, 7, 28)).toBe("Justice and The High Priestess"); });
});
