import { describe, it, expect } from "vitest";
import { ASTRO_PAGES, astroPage, SYSTEMS } from "../src/lib/qubit/astro-index.js";
import { buildPage, choices, jdn, tzolkin, haab, longCount, mayanNumerals, monthStarts, pinnacles, maturity, yearsOf, lifePathMatches } from "../src/lib/qubit/astro-build.js";
import { ASTRO_SEO } from "../src/lib/qubit-seo/tools-astro.js";
import { subsIn, toolById, toolsIn } from "../src/lib/qubit-tools.js";

describe("the astrology pages", () => {
  it("make four groups of about a hundred pages each, with unique ids and names", () => {
    expect(SYSTEMS).toHaveLength(4);
    expect(new Set(ASTRO_PAGES.map((p) => p.id)).size).toBe(ASTRO_PAGES.length);
    expect(new Set(ASTRO_PAGES.map((p) => p.name)).size).toBe(ASTRO_PAGES.length);
    for (const s of SYSTEMS) {
      const n = ASTRO_PAGES.filter((p) => p.sub === s.id).length;
      expect(n, s.id).toBeGreaterThanOrEqual(100);
      expect(n, s.id).toBeLessThanOrEqual(110);
    }
  });
  it("have a section for each system, with every page under a heading and the older tools placed too", () => {
    expect(subsIn("astrology").map((x) => x.id)).toEqual(["astro-charts", "astro-sky", "astro-matrix", "astro-western", "astro-pairs"]);
    const cats = ["horoscopes", "astrology", "vedic-astrology", "chinese-astrology", "mayan-astrology", "panchang", "vastu"];
    expect(cats.map((c) => toolsIn(c).length)).toEqual([9, 145, 127, 108, 101, 24, 5]);
    for (const c of cats.slice(0, 6)) { const subs = subsIn(c).map((s) => s.id); for (const t of toolsIn(c)) expect(subs, t.id).toContain(t.sub); for (const s of subs) expect(toolsIn(c).some((t) => t.sub === s), s).toBe(true); }
    expect(toolById("zodiac-sign").sub).toBe("astro-western");
    expect(toolById("moon-sign").sub).toBe("astro-vedic");
    expect(toolById("vedic-panchang").cat).toBe("panchang");
    expect(toolById("kua-number-calculator").cat).toBe("vastu");
  });
  it("build real content for every page: lead text, facts, no blanks, no 'undefined'", () => {
    for (const p of ASTRO_PAGES) {
      if (/^(m-tzolkin|m-haab|m-long|m-num|n-pinnacle|n-maturity)$/.test(p.kind)) continue;
      const page = buildPage(p);
      const all = JSON.stringify(page);
      expect(page.lead.length, p.id).toBeGreaterThan(20);
      expect(page.facts.length, p.id).toBeGreaterThan(1);
      expect(all, p.id).not.toMatch(/undefined|NaN|\[object|null/);
      for (const [k, v] of page.facts) { expect(String(k).length, p.id).toBeGreaterThan(0); expect(String(v).length, `${p.id} ${k}`).toBeGreaterThan(0); }
    }
  });
  it("give each page its own title, three steps and at least two answers, never saying free in them", () => {
    const titles = new Set();
    for (const p of ASTRO_PAGES) {
      const seo = ASTRO_SEO[p.id];
      expect(seo.steps, p.id).toHaveLength(3);
      expect(seo.faq.length, p.id).toBeGreaterThanOrEqual(2);
      expect(JSON.stringify([seo.steps, seo.faq]), p.id).not.toMatch(/\bfree\b/i);
      titles.add(seo.title);
    }
    expect(titles.size).toBe(ASTRO_PAGES.length);
  });
  it("lets every picker show every choice without breaking", () => {
    for (const p of ASTRO_PAGES) {
      const c = choices(p.kind);
      if (!c) continue;
      for (let i = 0; i < c.first.length; i += Math.max(1, Math.floor(c.first.length / 7))) {
        const page = buildPage(p, i, c.second ? 3 % c.second.length : p.j);
        expect(JSON.stringify(page), `${p.id} ${i}`).not.toMatch(/undefined|NaN/);
      }
    }
  });
});

describe("the Mayan sums", () => {
  it("count 21 December 2012 as 13.0.0.0.0, 4 Ajaw, 3 K'ank'in", () => {
    const jd = jdn(2012, 12, 21);
    expect(longCount(jd)).toEqual([13, 0, 0, 0, 0]);
    expect(tzolkin(jd)).toEqual({ number: 4, sign: 19 });
    expect(haab(jd)).toEqual({ month: 13, day: 3 });
  });
  it("starts at 0.0.0.0.0 on 4 Ajaw 8 Kumk'u", () => {
    const jd = 584283;
    expect(longCount(jd)).toEqual([0, 0, 0, 0, 0]);
    expect(tzolkin(jd)).toEqual({ number: 4, sign: 19 });
    expect(haab(jd)).toEqual({ month: 17, day: 8 });
  });
  it("moves a day at a time", () => {
    const a = jdn(2026, 12, 23), b = tzolkin(a), c = tzolkin(a + 1);
    expect(c.number).toBe((b.number % 13) + 1);
    expect(c.sign).toBe((b.sign + 1) % 20);
    expect(longCount(a)[4]).toBeGreaterThanOrEqual(0);
  });
  it("writes numbers in dots, bars and shells", () => {
    expect(mayanNumerals(0)).toEqual([{ value: 0, bars: 0, dots: 0, shell: true }]);
    expect(mayanNumerals(19)[0]).toMatchObject({ bars: 3, dots: 4 });
    expect(mayanNumerals(20).map((r) => r.value)).toEqual([1, 0]);
    expect(mayanNumerals(2026).map((r) => r.value)).toEqual([5, 1, 6]);
  });
  it("finds a Haab' month start in a year", () => {
    const s = monthStarts(0, 2026);
    expect(s.length).toBeGreaterThanOrEqual(1);
    expect(s[0].startsWith("2026")).toBe(true);
  });
});

describe("the numerology and Chinese sums", () => {
  it("works out pinnacles and challenges", () => {
    const r = pinnacles(1990, 3, 14);
    expect(r.lp).toBe(9);
    expect(r.pinnacles).toHaveLength(4);
    expect(r.challenges).toHaveLength(4);
    expect(r.ages[0]).toEqual([0, 27]);
    expect(maturity(9, 7)).toBe(7);
  });
  it("pairs life path numbers", () => {
    const m = lifePathMatches(1);
    expect(m.good.length + m.hard.length + m.neutral.length).toBe(9);
    expect(m.good).not.toContain(1);
  });
  it("lists the right years for an animal", () => {
    expect(yearsOf(0, null, 1990, 2030).map(([y]) => y)).toEqual([1996, 2008, 2020]);
    expect(yearsOf(0, 0, 1924, 2043).map(([y]) => y)).toEqual([1924, 1984]);
  });
  it("finds a page by id", () => {
    expect(astroPage("aries-and-leo-compatibility").kind).toBe("w-pair");
    expect(astroPage("nope")).toBeNull();
  });
});
