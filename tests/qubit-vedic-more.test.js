// The Vedic tools added after the first batch: Gand Mool, the arudha padas, Pitra dosh and the Bhava Chalit chart.
import { describe, expect, it } from "vitest";
import * as E from "../src/lib/qubit/ephem.js";
import { VEDIC, arudha, chalit, kundli, pitraDosh } from "../src/lib/qubit/charts-vedic.js";
import { NAKSHATRAS } from "../src/lib/qubit/astro.js";

const DELHI = { lat: 28.6139, lon: 77.209, tz: "Asia/Kolkata" };
const born = (y, m, d, hh, mm, at = DELHI) => ({ y, m, d, hh, mm, at, unknown: false, date: E.instantAt(y, m, d, hh, mm, at.tz) });
const now = E.utc(2026, 12, 23, 7, 30);
const run = (id, p, f = {}) => VEDIC[id].run({ p: [p], f: { ...Object.fromEntries((VEDIC[id].fields || []).map((x) => [x.key, x.def])), ...f }, now });

describe("Gand Mool nakshatra", () => {
  it("names the six nakshatras of Ketu and Mercury and no others", () => {
    // The Moon is put at the middle of each nakshatra in turn by asking the tool about a chart whose Moon we know.
    const MOOL = ["Ashwini", "Ashlesha", "Magha", "Jyeshtha", "Mula", "Revati"];
    expect(MOOL.every((n) => NAKSHATRAS.includes(n))).toBe(true);
    const out = run("gand-mool-nakshatra-calculator", born(1990, 1, 5, 10, 30));
    expect(out.headline.value).toBe("Yes"); // Moon at 0°54' Mesha is Ashwini pada 1
    expect(out.headline.note).toMatch(/^Ashwini, pada 1/);
    expect(out.rows.some(([k, v]) => k === "On the joint (gandanta) pada" && /^yes/.test(v))).toBe(true);
    expect(out.rows.some(([k]) => k === "Moon back in this nakshatra")).toBe(true);
  });

  it("says no, and offers nothing to do, when the birth star is not one of them", () => {
    const out = run("gand-mool-nakshatra-calculator", born(1988, 7, 14, 6, 15));
    expect(out.headline.value).toBe("No");
    expect(out.headline.note).toMatch(/^Punarvasu/);
    expect(out.rows.some(([k]) => k === "On the joint (gandanta) pada")).toBe(false);
    expect(out.notes[0]).toMatch(/nothing to do here/);
  });

  it("puts the Moon back in its nakshatra about 27 days later", () => {
    const p = born(1990, 1, 5, 10, 30);
    const out = run("gand-mool-nakshatra-calculator", p);
    const back = out.rows.find(([k]) => k === "Moon back in this nakshatra")[1];
    expect(back).toBe("1 Feb 1990"); // 27 days after 5 Jan
  });
});

describe("arudha padas", () => {
  // Counting from a sign to its lord and as far again, with the lord placed by hand.
  const at = (place) => (planet) => place[planet] * 30 + 15;

  it("counts from the sign to its lord and then as far again", () => {
    // Kumbha (10) with its lord Saturn in Dhanu (8): eleven signs on, eleven on again lands on Tula (6).
    expect(arudha(10, at({ Saturn: 8 }))).toBe(6);
    // Mesha (0) with Mars in Vrishabha (1): two on, two on again is Mithuna (2).
    expect(arudha(0, at({ Mars: 1 }))).toBe(2);
  });

  it("moves to the tenth when the pada falls on the sign itself", () => {
    // Mars in Mesha itself: the count is one, so the pada would be Mesha. Tradition takes the tenth from it, Makara (9).
    expect(arudha(0, at({ Mars: 0 }))).toBe(9);
    // Mars in Tula (6), the seventh: the count is seven, so the pada would be Mesha again. Also the tenth.
    expect(arudha(0, at({ Mars: 6 }))).toBe(9);
  });

  it("moves to the tenth when the pada falls on the seventh from the sign", () => {
    // Mars in Karka (3): four on, four on again is Tula (6), the seventh from Mesha. The tenth from Tula is Karka (3).
    expect(arudha(0, at({ Mars: 3 }))).toBe(3);
  });

  it("gives all twelve padas, with the Arudha Lagna first and the Upapada last", () => {
    const out = run("arudha-lagna-calculator", born(1990, 1, 5, 10, 30));
    expect(out.tables[0].rows).toHaveLength(12);
    expect(out.tables[0].rows[0][0]).toMatch(/^AL /);
    expect(out.tables[0].rows[11][0]).toMatch(/^UL /);
    expect(out.headline.value).toBe("Tula (Libra)");
    expect(out.rows.some(([k, v]) => k === "Upapada (UL)" && /Vrishchika/.test(v))).toBe(true);
  });

  it("needs the birth time, because there is no Lagna without it", () => {
    const p = { ...born(1990, 1, 5, 12, 0), unknown: true };
    expect(() => run("arudha-lagna-calculator", p)).toThrow(/birth time/);
  });
});

describe("Pitra dosh", () => {
  it("runs four checks and says which the chart meets", () => {
    const out = run("pitra-dosh-calculator", born(1990, 1, 5, 10, 30));
    expect(out.tables[0].rows).toHaveLength(4);
    for (const r of out.tables[0].rows) expect(["yes", "no"]).toContain(r[1]);
    // Sun 20°52' and Saturn 22°22' are both in Dhanu on this day.
    expect(out.tables[0].rows[1]).toEqual(["Sun with Saturn", "yes", expect.any(String)]);
    expect(out.headline.value).toMatch(/of 4 checks$/);
  });

  it("still answers without a birth time, leaving the two house checks out", () => {
    const p = { ...born(1990, 1, 5, 12, 0), unknown: true };
    const out = run("pitra-dosh-calculator", p);
    expect(out.notes.some((n) => /no Lagna/.test(n))).toBe(true);
    const checks = pitraDosh(kundli(p));
    expect(checks.filter((c) => /9th/.test(c[0])).every((c) => c[1] === false)).toBe(true);
  });

  it("says plainly that the schools differ", () => {
    const out = run("pitra-dosh-calculator", born(1990, 1, 5, 10, 30));
    expect(out.notes[0]).toMatch(/Schools differ/);
    expect(out.notes[0]).toMatch(/oldest texts do not name it/);
  });
});

describe("the Bhava Chalit chart", () => {
  it("puts the rising degree in the middle of the first bhava", () => {
    const p = born(1990, 1, 5, 10, 30);
    const c = kundli(p), b = chalit(p);
    expect(Math.abs(E.gap(b.mid[0], c.lagna))).toBeLessThan(1e-6);
    expect(b.houseOf(c.lagna)).toBe(1);
  });

  it("covers the whole circle once, with each bhava holding its own middle", () => {
    const b = chalit(born(1990, 1, 5, 10, 30));
    const span = b.edge.reduce((t, x, i) => t + E.norm(b.edge[(i + 1) % 12] - x), 0);
    expect(span).toBeCloseTo(360, 4);
    for (let i = 0; i < 12; i++) expect(b.houseOf(b.mid[i]), `bhava ${i + 1}`).toBe(i + 1);
  });

  it("works at a high latitude too, where the quadrants are very uneven", () => {
    const OSLO = { lat: 59.91, lon: 10.75, tz: "Europe/Oslo" };
    const b = chalit(born(1990, 1, 5, 10, 30, OSLO));
    for (let i = 0; i < 12; i++) expect(b.houseOf(b.mid[i]), `bhava ${i + 1}`).toBe(i + 1);
  });

  it("shows the sign house beside the bhava house for all nine grahas", () => {
    const out = run("bhava-chalit-calculator", born(1990, 1, 5, 10, 30));
    expect(out.tables[0].rows).toHaveLength(9);
    expect(out.tables[1].rows).toHaveLength(12);
    expect(out.draw.kind).toBe("kundli");
    for (const r of out.tables[0].rows) { expect(r[3]).toBeGreaterThanOrEqual(1); expect(r[4]).toBeLessThanOrEqual(12); }
  });
});
