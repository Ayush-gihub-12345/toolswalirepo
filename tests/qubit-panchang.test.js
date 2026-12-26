import { describe, it, expect, vi } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
import { ekadashis, panchangDay, PANCHANG_DATES, steps, tithiOf } from "../src/lib/qubit/panchang-day.js";
import { panchang } from "../src/lib/qubit/calendars.js";
import { elong, instantAt } from "../src/lib/qubit/ephem.js";
import { VEDIC, gunaMilan, nameRashi } from "../src/lib/qubit/charts-vedic.js";
import { DIRS, ROOMS, homeScore, rate } from "../src/lib/qubit/vastu.js";
import { friendship, nameMatch } from "../src/lib/qubit/name-match.js";
import { nameVariants } from "../src/lib/qubit/numerology-more.js";
import { FAITH_TOOLS, PANCHANG_PAGES } from "../src/lib/qubit-tools-faith.js";
import { FAITH_SEO } from "../src/lib/qubit-seo/tools-faith.js";

vi.mock("@/components_qubittools/utils.js", () => ({ copyText: async () => {}, saveBlob: () => {} }));
globalThis.React = React;
const { PanchangToday } = await import("../src/components_qubittools/astro/panchang_tools/panchang-tools.jsx");
const V = await import("../src/components_qubittools/astro/vastu_tools/vastu-tools.jsx");
const { NamePair } = await import("../src/components_qubittools/tools/love_tools/name-match.jsx");
const { LuckyName } = await import("../src/components_qubittools/astro/numerology_tools/num-tools.jsx");
const DELHI = { name: "New Delhi", lat: 28.6139, lon: 77.209, tz: "Asia/Kolkata" }, NY = { name: "New York", lat: 40.7128, lon: -74.006, tz: "America/New_York" };
const near = (a, b, min) => expect(Math.abs(a - b) / 60000).toBeLessThan(min);

describe("the panchang of a day", () => {
  it("agrees with the older panchang tool", () => {
    for (const [y, m, d] of [[2026, 12, 23], [2027, 3, 15], [2024, 2, 29], [2026, 6, 5]]) {
      const a = panchangDay({ y, m, d }, DELHI), b = panchang(y, m, d, DELHI);
      expect(a.tithi[0].i + 1).toBe(b.tithi.number); expect(a.nakshatra[0].name).toBe(b.nakshatra.name); expect(a.yoga[0].name).toBe(b.yoga.name); expect(a.karana[0].name).toBe(b.karana.name);
      near(a.tithi[0].to, b.tithi.ends, 3); near(a.nakshatra[0].to, b.nakshatra.ends, 4); near(a.rahu.from, b.rahuKalam.from, 2); near(a.rise, b.sunrise, 2);
    }
  });
  it("has no gaps: each part runs on from the one before and covers sunrise to sunrise", () => {
    for (const at of [DELHI, NY]) for (let d = 1; d < 29; d += 3) {
      const p = panchangDay({ y: 2027, m: 2, d }, at);
      for (const k of ["tithi", "nakshatra", "yoga", "karana"]) { const l = p[k]; expect(l[0].from <= p.rise, k).toBe(true); expect(l.at(-1).to >= p.next, k).toBe(true); for (let i = 1; i < l.length; i++) expect(+l[i].from).toBe(+l[i - 1].to); }
      expect(p.hora).toHaveLength(24); expect(p.choghadiya).toHaveLength(16);
    }
  });
  it("starts each tithi at a multiple of 12 degrees", () => { for (const s of steps(elong, 12, instantAt(2026, 12, 23, 6, 0, DELHI.tz), instantAt(2026, 12, 25, 6, 0, DELHI.tz))) { const x = elong(s.from); expect(Math.min(x % 12, 12 - (x % 12))).toBeLessThan(0.01); } expect(tithiOf(14).name).toBe("Purnima"); expect(tithiOf(29).name).toBe("Amavasya"); });
});

describe("dates of the year", () => {
  // Known days for New Delhi in 2026.
  it("find the known Ekadashis", () => { const l = Object.fromEntries(ekadashis(2026, DELHI).map((e) => [e.name, `${e.d.y}-${e.d.m}-${e.d.d}`])); expect(l).toMatchObject({ Shattila: "2026-1-14", Padmini: "2026-5-27", Parama: "2026-6-11", Nirjala: "2026-6-25", Yogini: "2026-7-10", Devshayani: "2026-7-25", Utpanna: "2026-12-4", Mokshada: "2026-12-20" }); });
  it("give full lists for many years and places", () => {
    for (const at of [DELHI, NY]) for (const y of [1950, 2023, 2026, 2027, 2028, 2095]) for (const [id, t] of Object.entries(PANCHANG_DATES)) {
      const f = Object.fromEntries(t.fields.map((q) => [q.key, q.type === "place" ? at : q.type === "month" ? `${y}-11` : q.type === "date" ? { y, m: 11, d: 1 } : y])), r = t.run({ f, p: [], now: instantAt(y, 11, 5, 9, 0, at.tz), today: { y, m: 11, d: 5 } }), n = r.tables[0].rows.length;
      expect(JSON.stringify(r), `${id} ${y}`).not.toMatch(/NaN|undefined|null|Invalid/);
      const [lo, hi] = { "ekadashi-dates": [23, 26], "purnima-amavasya-dates": [24, 26], "pradosh-vrat-dates": [23, 26], "sankashti-chaturthi-dates": [12, 13], "sankranti-dates": [12, 12], "bhadra-kaal-dates": [7, 10], "monthly-panchang": [30, 30], "sunrise-sunset-times": [30, 30] }[id];
      expect(n, `${id} ${y}`).toBeGreaterThanOrEqual(lo); expect(n, `${id} ${y}`).toBeLessThanOrEqual(hi);
    }
  }, 60000);
});

describe("the new kundli tools", () => {
  it("match two stars the same way as a kundli", () => { const r = VEDIC["nakshatra-matching-calculator"].run({ p: [], f: { gn: "3", gp: "1", bn: "13", bp: "1" } }), S = 360 / 27, g = gunaMilan((3 + 0.125) * S, (13 + 0.125) * S); expect(r.headline.value).toBe(`${g.total} / 36`); });
  it("find the rashi of a name by its sound", () => { expect(nameRashi("Chetan")[0]).toMatchObject({ sound: "Che", sign: 0, nak: 0 }); expect(nameRashi("Rohan")[0].nak).toBe(14); expect(nameRashi("123")).toEqual([]); for (const c of "abcdefghijklmnopqrstuvwxyz") for (const r of nameRashi(c + "a")) expect(r.sign).toBeLessThan(12); });
});

describe("vastu and name games", () => {
  it("have a best direction for every room, and never the centre", () => { for (const [k, r] of Object.entries(ROOMS)) { expect(r.best.length, k).toBeGreaterThan(0); for (const d of [...r.best, ...r.fine]) expect(DIRS, k).toContain(d); expect(rate(k, "C")).toBe("avoid"); expect(r.best.some((d) => r.fine.includes(d)), k).toBe(false); } expect(homeScore({ kitchen: "SE", pooja: "NE" }).score).toBe(100); expect(homeScore({}).score).toBeNull(); });
  it("do not care about the order of two names", () => { for (const [a, b] of [["Asha", "Rohan"], ["Zoë", "Max"], ["A", "B"], ["Christopher Fred", "Friedrich Sends"]]) { expect(friendship(a, b).score).toBe(friendship(b, a).score); expect(nameMatch(a, b).score).toBe(nameMatch(b, a).score); for (const s of [friendship(a, b).score, nameMatch(a, b).score]) { expect(s).toBeGreaterThan(0); expect(s).toBeLessThanOrEqual(100); } } expect(friendship("", "x")).toBeNull(); expect(nameMatch("१", "x")).toBeNull(); });
  it("suggest spellings with a fitting number", () => { const r = nameVariants("Asha Verma", [1, 5]); expect(r.list.filter((x) => x.good).every((x) => [1, 5].includes(x.number))).toBe(true); expect(r.list.length).toBeGreaterThan(5); expect(nameVariants("", [1]).now).toBeNull(); expect(nameVariants("२", [1]).now).toBeNull(); });
});

describe("the screens", () => {
  it("draw every page with no blanks", () => { for (const [id, C] of [...PANCHANG_PAGES.map((id) => [id, PanchangToday]), ["r", V.RoomChecker], ["s", V.HomeScore], ["d", V.SleepDirection], ["b", V.BaguaMap], ["friendship-calculator", NamePair], ["name-compatibility-calculator", NamePair], ["l", LuckyName]]) { const h = renderToString(React.createElement(C, { id })); expect(h.length, id).toBeGreaterThan(800); expect(h, id).not.toMatch(/NaN|undefined|\[object|>null|Invalid/); } }, 30000);
  it("have their own words for search", () => { for (const t of FAITH_TOOLS) { const s = FAITH_SEO[t.id]; expect(s.steps, t.id).toHaveLength(3); expect(s.faq.length, t.id).toBeGreaterThanOrEqual(2); for (const x of [s.title, ...s.steps, ...s.faq.flat()]) expect(x, t.id).toBeTruthy(); } });
});
