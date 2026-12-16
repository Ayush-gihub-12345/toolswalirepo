import { describe, expect, it } from "vitest";
import { QUBIT_TOOLS, TOOL_CATEGORIES } from "@/lib/qubit-tools.js";
import { CHALDEAN, PYTHAGOREAN, bhagyank, cleanName, fullReport, lifePath, mulank, nameNumbers, nameTotal, personalYear, reduceNumber } from "@/lib/qubit/numerology.js";
import { ZODIAC, birthInstant, chineseZodiac, compatibility, moonLongitude, moonPhase, nextPhase, sunLongitude, sunSign, vedicChart } from "@/lib/qubit/astro.js";

describe("registry", () => {
  it("has the numerology and astrology tools", () => {
    const ids = ["numerology-calculator", "name-number", "mulank-bhagyank", "zodiac-sign", "moon-sign", "moon-phase", "zodiac-compatibility"];
    for (const id of ids) expect(QUBIT_TOOLS.find((t) => t.id === id), id).toBeTruthy();
    expect(TOOL_CATEGORIES.map((c) => c.id)).toEqual(expect.arrayContaining(["numerology", "astrology"]));
    for (const t of QUBIT_TOOLS) expect(TOOL_CATEGORIES.some((c) => c.id === t.cat), t.id).toBe(true);
  });
});

describe("numerology", () => {
  it("reduces numbers and keeps master numbers only when asked", () => {
    expect(reduceNumber(38)).toBe(11);
    expect(reduceNumber(38, false)).toBe(2);
    expect(reduceNumber(29)).toBe(11);
    expect(reduceNumber(44)).toBe(8);
    expect(reduceNumber(0)).toBe(0);
  });
  it("calculates the life path", () => {
    expect(lifePath(1990, 7, 15)).toBe(5);
    expect(lifePath(1985, 11, 29)).toBe(9);
    expect(lifePath(2000, 1, 1)).toBe(4);
  });
  it("calculates Mulank and Bhagyank, never as master numbers", () => {
    expect(mulank(29)).toBe(2);
    expect(mulank(7)).toBe(7);
    expect(bhagyank(1990, 7, 15)).toBe(5);
    expect(bhagyank(1985, 11, 29)).toBe(9);
  });
  it("calculates the personal year", () => {
    expect(personalYear(7, 15, 2026)).toBe(reduceNumber(7 + 6 + 10));
  });
  it("cleans names and handles accents", () => {
    expect(cleanName("  José-Ana 99 ")).toBe("JOSEANA");
    expect(cleanName("")).toBe("");
    expect(cleanName(null)).toBe("");
  });
  it("computes name numbers on both charts", () => {
    const n = nameNumbers("John Smith");
    expect(n.expression).toEqual({ total: 44, number: 8 });
    expect(n.soulUrge).toEqual({ total: 15, number: 6 });
    expect(n.personality).toEqual({ total: 29, number: 11 });
    expect(nameTotal("A", "chaldean")).toBe(1);
    expect(nameTotal("ab", "pythagorean")).toBe(3);
    expect(nameNumbers("Bob", "chaldean").expression.number).toBeLessThanOrEqual(9);
  });
  it("has a value for every letter and Chaldean has no 9", () => {
    for (const ch of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") { expect(PYTHAGOREAN[ch]).toBeGreaterThan(0); expect(CHALDEAN[ch]).toBeGreaterThan(0); expect(CHALDEAN[ch]).toBeLessThan(9); }
  });
  it("builds a full report, with and without a name", () => {
    const withName = fullReport({ name: "John Smith", y: 1990, m: 7, d: 15, year: 2026 });
    expect(withName).toMatchObject({ lifePath: 5, expression: 8, soulUrge: 6, personality: 11, birthday: 6 });
    expect(withName.maturity).toBe(reduceNumber(5 + 8));
    const bare = fullReport({ y: 1990, m: 7, d: 15 });
    expect(bare.expression).toBeUndefined();
    expect(bare.personalYear).toBeNull();
  });
});

describe("astrology", () => {
  it("finds the sun sign, including the edges", () => {
    expect(sunSign(7, 15).name).toBe("Cancer");
    expect(sunSign(1, 19).name).toBe("Capricorn");
    expect(sunSign(1, 20).name).toBe("Aquarius");
    expect(sunSign(12, 22).name).toBe("Capricorn");
    expect(sunSign(12, 31).name).toBe("Capricorn");
    expect(sunSign(3, 20).name).toBe("Pisces");
    expect(sunSign(3, 21).name).toBe("Aries");
    expect(ZODIAC).toHaveLength(12);
  });
  it("finds the Chinese zodiac around the lunar new year", () => {
    expect(chineseZodiac(2000, 2, 4).animal.name).toBe("Rabbit");
    expect(chineseZodiac(2000, 2, 6).animal.name).toBe("Dragon");
    const rat = chineseZodiac(1984, 6, 1);
    expect([rat.animal.name, rat.element, rat.polarity]).toEqual(["Rat", "Wood", "Yang"]);
  });
  it("puts the Sun and Moon where they are at J2000", () => {
    const j2000 = new Date(Date.UTC(2000, 0, 1, 12));
    expect(Math.abs(sunLongitude(j2000) - 280.37)).toBeLessThan(0.1);
    expect(Math.abs(moonLongitude(j2000) - 223.32)).toBeLessThan(0.5);
  });
  it("finds the next full and new moon within the hour", () => {
    const full = nextPhase(new Date(Date.UTC(2024, 0, 20)), 180);
    expect(Math.abs(full - new Date(Date.UTC(2024, 0, 25, 17, 54)))).toBeLessThan(60 * 60000);
    const fresh = nextPhase(new Date(Date.UTC(2024, 0, 5)), 0);
    expect(Math.abs(fresh - new Date(Date.UTC(2024, 0, 11, 11, 57)))).toBeLessThan(60 * 60000);
  });
  it("names the phase and the tithi", () => {
    const p = moonPhase(new Date(Date.UTC(2024, 0, 25, 18)));
    expect(p.name).toBe("Full Moon");
    expect(p.illumination).toBeGreaterThan(0.99);
    expect(p.tithi).toMatchObject({ number: 15, name: "Purnima" });
    const n = moonPhase(new Date(Date.UTC(2024, 0, 11, 12)));
    expect(n.name).toBe("New Moon");
    expect(n.illumination).toBeLessThan(0.01);
  });
  it("finds the Vedic moon sign and flags edges", () => {
    const c = vedicChart(birthInstant(2000, 1, 1, 17, 30, 330));
    expect(c.moon.rashi.name).toBe("Tula");
    expect(c.sun.rashi.name).toBe("Dhanu");
    expect(c.moon.nakshatra.pada).toBeGreaterThanOrEqual(1);
    expect(c.moon.nakshatra.pada).toBeLessThanOrEqual(4);
    expect(c.moon.edge.nakshatra).toBeLessThan(0.6); // 14.96 nakshatras: right at a border
    expect(c.ayanamsa).toBeGreaterThan(23.8);
    expect(c.ayanamsa).toBeLessThan(23.95);
  });
  it("turns a local birth time into the right moment", () => {
    expect(birthInstant(2000, 1, 1, 17, 30, 330).toISOString()).toBe("2000-01-01T12:00:00.000Z");
  });
  it("scores compatibility between 30 and 98, in both orders", () => {
    for (const a of ZODIAC) for (const b of ZODIAC) {
      const r = compatibility(a, b);
      expect(r.score).toBeGreaterThanOrEqual(30); expect(r.score).toBeLessThanOrEqual(98);
      expect(r.text.length).toBeGreaterThan(10);
      expect(compatibility(b, a).score).toBe(r.score);
    }
    const [aries, , , , leo, , , , , , , pisces] = ZODIAC;
    expect(compatibility(aries, leo).score).toBeGreaterThan(compatibility(aries, pisces).score);
  });
});
