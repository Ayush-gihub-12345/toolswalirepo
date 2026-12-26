// The Palmistry kind: the drawn hand, the line readings, the hand sums and the quiz.
import { describe, it, expect, vi } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
import { QUESTIONS } from "../src/lib/qubit/palmistry.js";
import { BASE, DRAW, FINGER_Q, HANDS, MARKS, PLACES, QUIZ, RARE, READERS, THUMB_Q, drawn, fingerprints, handMatch, handShape, palmQuestion } from "../src/lib/qubit/palmistry-more.js";
import { seededRng } from "../src/lib/qubit/tarot.js";
import { subsIn, toolsIn } from "../src/lib/qubit-tools.js";
import { PALM_LINE_IDS } from "../src/lib/qubit-tools-palm.js";

vi.mock("@/components_qubittools/utils.js", () => ({ copyText: async () => {}, saveBlob: () => {} }));
vi.stubGlobal("React", React);
const { default: Hand } = await import("../src/components_qubittools/astro/palm_tools/Hand.jsx");
const P = await import("../src/components_qubittools/astro/palm_tools/palm-tools.jsx");
const html = (C, p) => renderToString(React.createElement(C, p));

describe("the Palmistry kind", () => {
  it("has 22 tools in four groups", () => { expect(subsIn("palmistry").map((s) => toolsIn("palmistry").filter((t) => t.sub === s.id).length)).toEqual([4, 10, 6, 2]); });
  it("opens every screen", () => {
    expect([...PALM_LINE_IDS].sort()).toEqual(Object.keys(READERS).sort());
    for (const id of PALM_LINE_IDS) expect(html(P.LineReading, { id }), id).toContain("Where to look");
    for (const n of ["PalmReader", "TwoHands", "HandMatch", "PalmTracer", "RareLines", "HandShape", "FingerReading", "ThumbReading", "MountReading", "PalmMarks", "Fingerprints", "PalmistryGuide", "PalmQuiz"]) expect(html(P[n]), n).not.toMatch(/NaN|undefined|\[object/);
  });
  it("draws both hands in every shape", () => { for (const right of [false, true]) for (const long of [false, true]) for (const short of [false, true]) expect(html(Hand, { lines: BASE, mounts: Object.keys(PLACES), right, long, short })).not.toMatch(/NaN|undefined/); });
  it("curves the life line into the palm and not towards the thumb", () => { const [x0, , x1, , x2] = DRAW.life.wide.d.match(/[\d.]+/g).map(Number); expect(x1).toBeGreaterThan(x0); expect(x2).toBeGreaterThan(x1); });
});
describe("the readings", () => {
  it("have a drawing for every answer about a line", () => { for (const id of ["heart", "head", "life", "fate", "sun"]) for (const o of QUESTIONS.find((q) => q.id === id).options) { expect(DRAW[id], `${id} ${o.id}`).toHaveProperty(o.id); const d = drawn(id, o.id); if (d) expect(d.d).toMatch(/^M/); } });
  it("say something for every option, and never foretell health or death", () => {
    const all = [...Object.values(READERS).flatMap((r) => r.questions), ...FINGER_Q, ...THUMB_Q];
    for (const q of all) { expect(q.options.length, q.title).toBeGreaterThan(1); for (const o of q.options) { expect(o.text.length, o.label).toBeGreaterThan(15); expect(o.text).not.toMatch(/you will (die|fall ill|divorce)/i); } }
    expect(RARE).toHaveLength(8); expect(MARKS).toHaveLength(8);
  });
  it("name the hand from its measurements", () => {
    expect(handShape(10, 10, 7).name).toBe("Earth hand"); expect(handShape(10, 10, 9).name).toBe("Air hand"); expect(handShape(12, 9, 8).name).toBe("Fire hand"); expect(handShape(10, 8, 9).name).toBe("Water hand");
    expect(handShape(0, 8, 9)).toBeNull(); expect(handShape(NaN, 8, 9)).toBeNull(); expect(handShape(11, 10, 7).close).toBe(true);
  });
  it("match every pair of hands the same both ways", () => { const n = Object.keys(HANDS); expect(n.sort()).toEqual(["Air", "Earth", "Fire", "Water"]); for (const a of n) for (const b of n) { expect(handMatch(a, b)).toEqual(handMatch(b, a)); expect(handMatch(a, b).text.length).toBeGreaterThan(20); } });
  it("count ten fingers", () => { expect(fingerprints(3, 1).counts).toEqual({ loop: 6, whorl: 3, arch: 1 }); expect(fingerprints(8, 3)).toBeNull(); expect(fingerprints(5, 0).lead).toEqual(["loop", "whorl"]); });
  it("ask fair quiz questions", () => { expect(new Set(QUIZ.map((q) => q.name)).size).toBe(19); expect(new Set(QUIZ.map((q) => q.means)).size).toBe(19); for (let i = 0; i < 300; i++) { const q = palmQuestion(seededRng(`p${i}`)); expect(new Set(q.options.map((o) => o.name)).size).toBe(4); expect(q.options).toContain(q.item); } });
});
