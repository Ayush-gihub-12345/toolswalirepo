// Horoscopes, the pages about a year, FLAMES and the newer numerology tools.
import { describe, it, expect, vi, afterEach } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
import { birthSign, focusYear, horoscope, scoreOf, yearGlance } from "../src/lib/qubit/horoscope.js";
import { YEARLY, animalOf, newYearDay } from "../src/lib/qubit/charts-year.js";
import { checkNumber, fit, loShu, luckyNumbers, pairScore, personalDay } from "../src/lib/qubit/numerology-more.js";
import { chineseZodiac } from "../src/lib/qubit/astro.js";
import { utc } from "../src/lib/qubit/ephem.js";
import { subsIn, toolById, toolsIn } from "../src/lib/qubit-tools.js";
import { CHECK_PAGES, HORO_PAGES } from "../src/lib/qubit-tools-horoscope.js";
import { toolSeo } from "../src/lib/qubit-seo/index.js";

vi.mock("@/components_qubittools/utils.js", () => ({ copyText: async () => {}, saveBlob: () => {} }));
vi.stubGlobal("React", React);
const H = await import("../src/components_qubittools/astro/horoscope_tools/horoscope-tools.jsx");
const N = await import("../src/components_qubittools/astro/numerology_tools/num-tools.jsx");
const html = (C, p) => renderToString(React.createElement(C, p)), BAD = /NaN|undefined|\[object|>null</;
afterEach(() => vi.useRealTimers());

describe("the year in the name", () => {
  it("moves on by itself", () => {
    expect([[2026, 10], [2026, 11], [2027, 0], [2027, 10], [2027, 11], [2028, 5]].map(([y, m]) => focusYear(new Date(y, m, 15)))).toEqual([2026, 2027, 2027, 2027, 2028, 2028]);
    vi.useFakeTimers();
    for (const [t, y] of [["2026-12-23T08:00:00Z", 2027], ["2028-03-01T08:00:00Z", 2028]]) { vi.setSystemTime(new Date(t)); for (const id of ["new-year-horoscope", "new-year-numerology", "new-year-chinese-horoscope", "planetary-transits-this-year"]) { expect(toolById(id).name).toContain(String(y)); expect(toolSeo(toolById(id)).title, id).toContain(String(y)); } }
  });
});
describe("horoscopes", () => {
  it("always say the same for the same sign and day, and differ by sign and day", () => {
    const r = (sign, d, z) => JSON.stringify(horoscope({ sign, z, d: { y: 2026, m: 12, d }, tz: "Asia/Kolkata" })); expect(r(4, 23)).toBe(r(4, 23)); expect(r(4, 23)).not.toBe(r(5, 23)); expect(r(4, 23)).not.toBe(r(4, 27)); expect(r(4, 23)).not.toBe(r(4, 23, "v"));
  });
  it("fill every part for all signs, both zodiacs, every period and focus", () => {
    for (let sign = 0; sign < 12; sign++) for (const z of ["w", "v"]) for (const period of ["day", "week", "month"]) for (const focus of [null, "love", "money"]) { const x = horoscope({ sign, z, period, focus, d: { y: 2027, m: 2, d: 28 }, tz: "America/New_York" }), s = JSON.stringify(x); expect(s, `${sign} ${z} ${period} ${focus}`).not.toMatch(/NaN|undefined|null/); expect(x.parts.length).toBeGreaterThan(1); for (const v of Object.values(x.scores)) { expect(v).toBeGreaterThanOrEqual(1); expect(v).toBeLessThanOrEqual(5); } if (period !== "day") expect(x.rows).toHaveLength(period === "week" ? 7 : 28); }
  }, 60000);
  it("start weeks on Monday", () => { for (const d of [21, 23, 27]) expect(horoscope({ sign: 0, period: "week", d: { y: 2026, m: 12, d } }).title).toBe("21 December to 27 December 2026"); });
  it("know the big dates of 2027", () => { const p = horoscope({ sign: 4, period: "year", d: { y: 2027, m: 1, d: 1 }, tz: "UTC" }).parts.map((x) => `${x.head} ${x.why}`).join("|"); expect(p).toContain("Jupiter in Virgo, your 2nd house 26 Jul 2027"); expect(p).toContain("Solar eclipse in your 1st house 2 Aug 2027"); expect(p).toContain("Mercury moves backwards"); });
  it("find the sign of a birthday", () => { expect(birthSign(1990, 3, 14, "w")).toBe(11); expect(birthSign(1990, 7, 28, "w")).toBe(4); expect(yearGlance(2027, "w")).toHaveLength(12); expect(scoreOf(utc(2026, 12, 23), 0, "w", "love")).toBeGreaterThan(0); });
});
describe("the year pages", () => {
  const run = (id, f) => YEARLY[id].run({ f, p: [] });
  it("give the right Chinese year", () => {
    expect(newYearDay(2027).toISOString().slice(0, 10)).toBe("2027-02-06"); for (const [y, d] of [[1916, "1916-02-03"], [1944, "1944-01-25"], [1954, "1954-02-03"], [1985, "1985-02-20"], [2024, "2024-02-10"], [2028, "2028-01-26"], [2030, "2030-02-03"], [2034, "2034-02-19"]]) expect(newYearDay(y).toISOString().slice(0, 10)).toBe(d); expect([animalOf({ y: 2027, m: 2, d: 5 }), animalOf({ y: 2027, m: 2, d: 6 }), animalOf({ y: 1990, m: 3, d: 14 })]).toEqual([6, 7, 6]); expect(chineseZodiac(2027, 2, 6).animal.name).toBe("Goat"); expect(chineseZodiac(2027, 2, 5).animal.name).toBe("Horse");
    const r = run("new-year-chinese-horoscope", { a: "7", year: 2027 }); expect(r.headline.note).toContain("Yin Fire Goat (丁未)"); expect(r.headline.value).toContain("Ben Ming Nian"); expect(run("new-year-chinese-horoscope", { a: "1", year: 2027 }).headline.value).toContain("clash"); expect(run("new-year-chinese-horoscope", { a: "6", year: 2027 }).headline.value).toContain("Six harmony");
    for (let a = 0; a < 12; a++) for (const year of [1950, 2027, 2028, 2090]) expect(JSON.stringify(run("new-year-chinese-horoscope", { a: String(a), year }))).not.toMatch(BAD);
  });
  it("add up a personal year", () => { const r = run("new-year-numerology", { dob: { y: 1990, m: 3, d: 14 }, year: 2027 }); expect(r.headline.value).toBe(1); expect(r.tables[0].rows[0][1]).toBe(2); expect(r.tables[0].rows).toHaveLength(12); });
  it("list the transits of a year", () => { const at = { lat: 28.6, lon: 77.2, tz: "Asia/Kolkata" }; const w = run("planetary-transits-this-year", { year: 2027, z: "w", s: "0", at }), v = run("planetary-transits-this-year", { year: 2027, z: "v", s: "0", at }); expect(w.tables[2].rows.filter((x) => x[0] === "Mercury")).toHaveLength(3); expect(v.tables[0].rows.filter((x) => x[0] === "Saturn").map((x) => x[1])).toEqual(["Meena", "Mesha", "Meena"]); expect(w.tables[3].rows).toHaveLength(5); });
});
describe("numerology", () => {
  it("has its own page with every number, and Astrology has none", () => { expect(subsIn("numerology").map((s) => toolsIn("numerology").filter((t) => t.sub === s.id).length)).toEqual([15, 21, 36, 18, 9, 14]); expect(toolsIn("numerology")).toHaveLength(113); expect(toolsIn("astrology").filter((t) => /life-path|mulank|angel-number|numerology/.test(t.id))).toEqual([]); });
  it("fills the Lo Shu grid", () => { const g = loShu(1990, 3, 14); expect(g.mulank).toBe(5); expect(g.bhagyank).toBe(9); expect(g.count).toEqual({ 1: 2, 2: 0, 3: 1, 4: 1, 5: 1, 6: 0, 7: 0, 8: 0, 9: 3 }); expect(g.missing).toEqual([2, 6, 7, 8]); expect(g.full.map((x) => x[0])).toEqual(["Will plane"]); expect(loShu(2001, 1, 5).count[5]).toBe(1); });
  it("adds up numbers and names", () => { expect(checkNumber("mobile-number-numerology", "98765 43210")).toMatchObject({ total: 45, number: 9 }); expect(checkNumber("house-number-numerology", "B-402")).toMatchObject({ total: 8, number: 8 }); expect(checkNumber("business-name-numerology", "123")).toBeNull(); expect(checkNumber("vehicle-number-numerology", "MP 20")).toMatchObject({ total: 14, number: 5 }); expect(fit(1, 1)).toMatch(/same/); });
  it("finds lucky numbers, days and matches", () => { expect(luckyNumbers(1990, 3, 14)).toMatchObject({ mulank: 5, bhagyank: 9, days: [5, 14, 23] }); expect(personalDay(3, 14, 2027, 1, 1)).toEqual({ year: 1, month: 2, day: 3 }); const a = { y: 1990, m: 3, d: 14 }, b = { y: 1992, m: 7, d: 28 }; expect(pairScore(a, b).score).toBe(pairScore(b, a).score); });
});
describe("the screens", () => {
  it("all open", () => { for (const id of HORO_PAGES) expect(html(H.Horoscope, { id }), id).not.toMatch(BAD); for (const n of ["SunSign", "FlamesGame"]) expect(html(H[n]), n).not.toMatch(BAD); for (const id of CHECK_PAGES) expect(html(N.NumberCheck, { id }), id).not.toMatch(BAD); for (const n of ["LoShuGrid", "LuckyNumbers", "PersonalDay", "NumberMatch"]) expect(html(N[n]), n).not.toMatch(BAD); }, 30000);
  it("have what was asked for", () => { for (const id of ["kundli-matching-calculator", "love-calculator", "flames-calculator", "moon-sign", "sun-sign-calculator"]) expect(toolById(id), id).toBeTruthy(); });
});
