import { describe, it, expect } from "vitest";
import { allTools } from "../src/lib/qubit-tools-all.js";
const ALL_TOOLS_ = allTools();
import { distance, findTools } from "../src/lib/qubit/fuzzy.js";

const find = (q, n = 8) => findTools(q, ALL_TOOLS_, n), top = (q) => find(q).list[0]?.id;
describe("fuzzy search", () => {
  it("counts slips, with two swapped letters as one", () => { expect(distance("merge", "merge")).toBe(0); expect(distance("mrege", "merge")).toBe(1); expect(distance("tarrot", "tarot")).toBe(1); expect(distance("abc", "xyz", 1)).toBe(2); expect(distance("calcu", "calculator", 1, true)).toBe(0); });
  it("finds tools with a slip in the word", () => {
    for (const [q, id] of [["percantage", "percentage-calculator"], ["mrege pdf", "merge-pdf"], ["mergepdf", "merge-pdf"], ["chogadiya", "choghadiya-calculator"], ["isha devta", "ishta-devata-calculator"], ["freindship", "friendship-calculator"], ["emi calcualtor", "emi-calculator"], ["word countr", "word-counter"], ["passwrd generator", "password-generator"], ["free bmi calculator online", "bmi-calculator"]]) { expect(top(q), q).toBe(id); expect(find(q).close, q).toBe(true); }
    for (const [q, id] of [["kundlee", "kundli-calculator"], ["nakshtra", "nakshatra-today"], ["numrology", "numerology-calculator"], ["panchnag", "today-panchang"], ["rahu kal", "rahu-kaal-today"]]) expect(find(q).list.map((t) => t.id), q).toContain(id);
  });
  it("keeps exact matches first and does not call them close", () => { for (const [q, id] of [["pdf to jpg", "pdf-to-jpg"], ["bmi", "bmi-calculator"], ["age", "age-calculator"], ["volume cone", "cone-volume-calculator"], ["kundli", "kundli-calculator"]]) { expect(top(q), q).toBe(id); expect(find(q).close, q).toBe(false); } });
  it("finds nothing for nonsense", () => { for (const q of ["zzzz", "qwrtyplk", "asdfgh", "   ", "?!"]) expect(find(q).list, q).toEqual([]); });
  it("never repeats a tool or goes over the limit", () => { for (const q of ["calculater", "loan emi", "tarrot card", "a", "love cal"]) { const l = find(q, 20).list; expect(new Set(l).size, q).toBe(l.length); expect(l.length).toBeLessThanOrEqual(20); } });
});
