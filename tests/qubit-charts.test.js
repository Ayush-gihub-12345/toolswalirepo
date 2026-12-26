// The chart calculators, checked against published charts, almanacs and eclipse lists, and drawn once each.
import { describe, it, expect, vi } from "vitest";
import { PANCHANG_DATES } from "../src/lib/qubit/panchang-day.js";
import React from "react";
import { renderToString } from "react-dom/server";
import * as E from "../src/lib/qubit/ephem.js";
import { WEST, voidMoon } from "../src/lib/qubit/charts-west.js";
import { VEDIC, kundli, vimshottari, gunaMilan, ashtakavarga, BAV, YONI_PTS, varga, choghadiya } from "../src/lib/qubit/charts-vedic.js";
import { CHINA, fourPillars, dayPillar, pText, kua, luckyHours, tenGod } from "../src/lib/qubit/charts-china.js";
import { matrix, arc, MATRIX } from "../src/lib/qubit/destiny-matrix.js";
import { YEAR_PAGES } from "../src/lib/qubit-tools-horoscope.js";
import { CHART_TOOLS } from "../src/lib/qubit-tools-charts.js";

vi.mock("@/components_qubittools/utils.js", () => ({ copyText: async () => {}, saveBlob: () => {} }));
vi.stubGlobal("React", React);
const { ChartScreen, CHARTS } = await import("../src/components_qubittools/astro/astrology_tools/chart-tools.jsx");

const DELHI = { lat: 28.6139, lon: 77.209, tz: "Asia/Kolkata" };
const born = (y, m, d, hh, mm, at = DELHI) => ({ y, m, d, hh, mm, at, unknown: false, date: E.instantAt(y, m, d, hh, mm, at.tz) });
const near = (a, b, tol = 0.05) => expect(Math.abs(E.gap(a, b))).toBeLessThan(tol);
const now = E.utc(2026, 12, 23, 7, 30), today = { y: 2026, m: 12, d: 23 };

describe("positions", () => {
  const d = E.utc(1879, 3, 14, 10, 50); // Einstein, Ulm, 11:30 local mean time
  it("match the published chart of Albert Einstein", () => {
    near(E.lon("Sun", d), 353.5); near(E.lon("Moon", d), 254.53); near(E.lon("Mercury", d), 3.14); near(E.lon("Saturn", d), 4.18); near(E.lon("Pluto", d), 54.73);
    const a = E.angles(d, 48.4, 10); near(a.asc, 101.65, 0.1); near(a.mc, 342.83, 0.1);
  });
  it("cut houses in the right order and agree at the angles", () => {
    for (const [s] of E.HOUSE_SYSTEMS) for (const lat of [-45, 0, 28.6, 60]) { const c = E.houses(d, lat, 77, s); expect(c.reduce((t, x, i) => t + E.norm(c[(i + 1) % 12] - x), 0), `${s} ${lat}`).toBeCloseTo(360, 4); for (let i = 0; i < 12; i++) expect(E.houseOf(E.norm(c[i] + 0.01), c)).toBe(i + 1); }
    expect(() => E.houses(d, 75, 0, "placidus")).toThrow(/pole/);
  });
  it("use the clock rules of the day", () => {
    expect(E.instantAt(1995, 7, 1, 12, 0, "America/New_York").toISOString()).toBe("1995-07-01T16:00:00.000Z");
    expect(E.instantAt(1943, 7, 1, 12, 0, "Asia/Kolkata").toISOString()).toBe("1943-07-01T05:30:00.000Z");
  });
  it("find the 2026 eclipses and Mercury retrogrades", () => {
    expect(E.eclipses(E.utc(2026, 1, 1), E.utc(2027, 1, 1)).map((e) => `${e.date.toISOString().slice(0, 10)} ${e.kind}`)).toEqual(["2026-02-17 annular", "2026-03-03 total", "2026-08-12 total", "2026-08-28 partial"]);
    expect(E.stations("Mercury", E.utc(2026, 1, 1), E.utc(2027, 1, 1)).map((s) => s.date.toISOString().slice(0, 10))).toEqual(["2026-02-26", "2026-03-20", "2026-06-29", "2026-07-23", "2026-10-24", "2026-11-13"]);
  });
  it("find the known Saturn sign changes in the sidereal zodiac", () => {
    const l = E.ingresses("Saturn", E.utc(2022, 1, 1), E.utc(2026, 1, 1), E.sidLon).map((x) => [x.sign, x.date.toISOString().slice(0, 10)]);
    expect(l).toEqual([[10, "2022-04-29"], [9, "2022-07-12"], [10, "2023-01-17"], [11, "2025-03-29"]]);
  });
  it("end every void Moon at a sign change", () => { for (const v of voidMoon(E.utc(2026, 12, 1), E.utc(2027, 1, 1))) { expect(v.to >= v.from).toBe(true); near(E.lon("Moon", v.to) % 30 > 15 ? 0 : E.lon("Moon", v.to) % 30, 0, 0.01); } });
});

describe("Vedic sums", () => {
  it("share 120 years of dasha without a gap", () => {
    const b = born(1990, 3, 14, 6, 30), d = vimshottari(kundli(b).moon, b.date);
    d.slice(1).forEach((x, i) => expect(+x.from).toBe(+d[i].to));
    expect(d[0].from <= b.date && d[0].to > b.date).toBe(true);
    d.forEach((x) => expect(Math.abs(x.subs.at(-1).to - x.to)).toBeLessThan(1000));
  });
  it("give full marks where the tables say so", () => {
    YONI_PTS.forEach((r, i) => { expect(r).toHaveLength(14); expect(r[i]).toBe(4); r.forEach((v, j) => expect(v).toBe(YONI_PTS[j][i])); });
    const g = gunaMilan(5, 5); expect(g.rows.map((r) => r[4])).toEqual([1, 2, 3, 4, 5, 6, 7, 0]); expect(g.nadi).toBe(true); expect(g.total).toBe(28);
    for (let a = 1; a < 360; a += 13.3) for (let b = 1; b < 360; b += 13.3) { const x = gunaMilan(a, b); expect(x.total).toBeGreaterThanOrEqual(0); expect(x.total).toBeLessThanOrEqual(36); x.rows.forEach((r) => expect(r[4]).toBeLessThanOrEqual(r[5])); }
  });
  it("hold the classical Ashtakavarga totals", () => {
    expect(Object.values(BAV).map((t) => t.flat().length)).toEqual([48, 49, 39, 54, 56, 52, 39]);
    expect(ashtakavarga(kundli(born(1990, 3, 14, 6, 30))).total.reduce((a, b) => a + b)).toBe(337);
  });
  it("place planets in the divisional charts", () => { expect(varga(0.1, 9)).toBe(0); expect(varga(30.1, 9)).toBe(9); expect(varga(60.1, 9)).toBe(6); expect(varga(31, 10)).toBe(9); expect(varga(6, 30)).toBe(10); });
  it("start each day with its own choghadiya", () => { const f = (d) => { const c = choghadiya({ y: 2026, m: 12, d }, DELHI); return [c[0].name, c[7].name, c[8].name]; }; expect([20, 21, 22, 23, 24, 25, 26].map(f)).toEqual([["Udveg", "Udveg", "Shubh"], ["Amrit", "Amrit", "Char"], ["Rog", "Rog", "Kaal"], ["Labh", "Labh", "Udveg"], ["Shubh", "Shubh", "Amrit"], ["Char", "Char", "Rog"], ["Kaal", "Kaal", "Labh"]]); });
});

describe("Chinese sums", () => {
  it("name known days and years", () => {
    expect(pText(dayPillar(2000, 1, 1))).toBe("戊午 Wu Wu"); expect(pText(dayPillar(2026, 4, 29))).toBe("癸酉 Gui You"); expect(pText(dayPillar(2025, 5, 15))).toBe("甲申 Jia Shen");
    const B = { lat: 39.9, lon: 116.4, tz: "Asia/Shanghai" }, y = (m, d) => pText(fourPillars(born(2024, m, d, 12, 0, B)).year);
    expect(y(2, 3)).toBe("癸卯 Gui Mao"); expect(y(2, 5)).toBe("甲辰 Jia Chen");
    const x = fourPillars(born(2024, 2, 10, 0, 30, B)); expect([x.year, x.month, x.day, x.hour].map(pText)).toEqual(["甲辰 Jia Chen", "丙寅 Bing Yin", "甲辰 Jia Chen", "甲子 Jia Zi"]);
  });
  it("move to the next day at 23:00, or not", () => { const B = { lat: 39.9, lon: 116.4, tz: "Asia/Shanghai" }, p = born(2024, 2, 10, 23, 30, B), a = fourPillars(p), b = fourPillars(p, { late: "0" }); expect(a.day.i).toBe(b.day.i + 1); expect(a.hour.i).toBe(b.hour.i); });
  it("give Kua numbers, Ten Gods and lucky hours", () => { expect([kua(1990, true), kua(1990, false), kua(1984, true), kua(1984, false), kua(2000, true), kua(2000, false)]).toEqual([1, 8, 7, 8, 9, 6]); expect(tenGod(0, 6)).toMatch(/Seven Killings/); expect(tenGod(0, 7)).toMatch(/Direct Officer/); expect(luckyHours(0)).toEqual([0, 1, 3, 6, 8, 9]); expect(luckyHours(5)).toEqual([1, 4, 6, 7, 10, 11]); });
});

describe("the Matrix of Destiny", () => {
  it("matches a worked example and the well-known karmic tails", () => {
    const m = matrix(1995, 8, 15); expect([m.A, m.B, m.C, m.D, m.E]).toEqual([15, 8, 6, 11, 4]);
    expect(arc(40)).toBe(4); expect(arc(22)).toBe(22);
    const seen = new Set(); for (let y = 1940; y < 2011; y++) for (let mo = 1; mo < 13; mo++) for (let d = 1; d < 29; d++) seen.add(matrix(y, mo, d).tail.join("-"));
    for (const t of ["9-9-18", "18-9-9", "21-10-16", "3-7-22", "15-20-5", "6-5-17"]) expect(seen.has(t), t).toBe(true);
  });
});

describe("the chart screens", () => {
  it("have one calculator for every listed tool", () => { expect(Object.keys(CHARTS).sort()).toEqual([...CHART_TOOLS.map((t) => t.id), ...YEAR_PAGES].sort()); expect(Object.keys({ ...WEST, ...VEDIC, ...CHINA, ...MATRIX, ...PANCHANG_DATES })).toHaveLength(CHART_TOOLS.length); });
  it("draw a result for every tool, with no blanks", () => { for (const t of [...CHART_TOOLS, ...YEAR_PAGES.map((id) => ({ id }))]) { const h = renderToString(React.createElement(ChartScreen, { id: t.id })); expect(h, t.id).toContain("Copy result"); expect(h, t.id).not.toMatch(/NaN|undefined|\[object|>null/); } }, 60000);
  it("work without a birth time, or say why not, for many people", () => {
    const field = (q) => (q.type === "place" ? DELHI : q.type === "date" ? today : q.type === "month" ? "2026-12" : q.def === "year" ? 2026 : q.type === "int" || q.type === "num" ? Number(q.def) : q.def);
    for (const [id, t] of Object.entries(CHARTS)) for (const [y, mo, d, hh, un] of [[1955, 2, 3, 23, false], [2001, 12, 31, 0, true], [1988, 2, 29, 12, false]]) {
      if (!t.people.length) continue;
      const p = [born(y, mo, d, hh, 40), born(1992, 7, 28, 18, 10)].slice(0, t.people.length).map((x) => ({ ...x, unknown: un }));
      let r; try { r = t.run({ p, f: Object.fromEntries(t.fields.map((q) => [q.key, field(q)])), now, today, at: DELHI }); } catch (e) { expect(un, `${id}: ${e.stack}`).toBe(true); expect(e.message, id).toMatch(/birth time/); continue; }
      expect(JSON.stringify({ ...r, draw: 0 }), `${id} ${y}`).not.toMatch(/NaN|undefined|null|\[object/);
    }
  }, 60000);
});
