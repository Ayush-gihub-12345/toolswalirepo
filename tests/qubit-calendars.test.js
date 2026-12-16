import { describe, it, expect } from "vitest";
import {
  isLeapYear, daysInMonth, gregToJdn, jdnToGreg, weekdayOf, isoWeek, addDays, addMonths, daysBetween, ymdDiff, weekdaysBetween, dayOfYear,
  jdnToHijri, hijriToJdn, hijriMonth, islamicEventsInYear, worldDateText, worldToJdn,
  panchang, festivalsOn, hinduMonth, PLACES, defaultPlaceFor, FESTIVALS, sunTimes, newMoon,
} from "@/lib/qubit/calendars.js";

const delhi = PLACES[0];
const ymd = (j) => { const g = jdnToGreg(j); return [g.y, g.m, g.d]; };
const hhmm = (date, tz) => date.toLocaleTimeString("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit" });

describe("gregorian date maths", () => {
  it("handles leap years and month lengths", () => {
    expect(isLeapYear(2000)).toBe(true);
    expect(isLeapYear(1900)).toBe(false);
    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(2025, 2)).toBe(28);
  });
  it("round-trips day numbers and finds weekdays", () => {
    expect(ymd(gregToJdn(2025, 3, 30))).toEqual([2025, 3, 30]);
    expect(weekdayOf(2024, 4, 9)).toBe(2); // Tuesday
    expect(dayOfYear(2024, 12, 31)).toBe(366);
  });
  it("counts differences", () => {
    expect(ymdDiff({ y: 2025, m: 1, d: 31 }, { y: 2025, m: 3, d: 1 })).toEqual({ years: 0, months: 1, days: 1 });
    expect(daysBetween({ y: 2024, m: 1, d: 1 }, { y: 2025, m: 1, d: 1 })).toBe(366);
    expect(weekdaysBetween({ y: 2025, m: 1, d: 1 }, { y: 2025, m: 1, d: 31 })).toBe(22);
    expect(addMonths({ y: 2025, m: 1, d: 31 }, 1)).toEqual({ y: 2025, m: 2, d: 28 });
    expect(addDays({ y: 2024, m: 12, d: 31 }, 1)).toEqual({ y: 2025, m: 1, d: 1 });
  });
  it("gets ISO weeks across year ends", () => {
    expect(isoWeek(2024, 12, 30)).toEqual({ week: 1, year: 2025 });
    expect(isoWeek(2021, 1, 3)).toEqual({ week: 53, year: 2020 });
  });
});

describe("hijri", () => {
  it("converts with Umm al-Qura and the tabular calendar", () => {
    const j = gregToJdn(2025, 3, 30);
    expect(jdnToHijri(j, { method: "umalqura" })).toMatchObject({ y: 1446, m: 10, d: 1 });
    expect(jdnToHijri(j, { method: "civil" })).toMatchObject({ y: 1446, m: 9, d: 30 });
    expect(jdnToHijri(j, { method: "umalqura", adjust: -1 })).toMatchObject({ y: 1446, m: 9, d: 29 });
    expect(ymd(hijriToJdn(1446, 9, 1, { method: "civil" }))).toEqual([2025, 3, 1]);
    expect(ymd(hijriToJdn(1446, 12, 10, { method: "umalqura" }))).toEqual([2025, 6, 6]);
  });
  it("rejects dates that do not exist and sizes months", () => {
    expect(hijriToJdn(1446, 2, 30, { method: "civil" })).toBeNull();
    const m = hijriMonth(1446, 9, { method: "umalqura" });
    expect([29, 30]).toContain(m.days);
  });
  it("lists the Islamic events of a year in order", () => {
    const ev = islamicEventsInYear(2026, { method: "umalqura" });
    const by = Object.fromEntries(ev.map((e) => [e.id, e.greg]));
    expect(by.ramadan).toMatchObject({ m: 2, d: 18 });
    expect(by.fitr).toMatchObject({ m: 3, d: 20 });
    expect(by.adha).toMatchObject({ m: 5, d: 27 });
    expect(ev.map((e) => e.jdn)).toEqual([...ev.map((e) => e.jdn)].sort((a, b) => a - b));
  });
});

describe("other calendars", () => {
  it("writes a date in the browser's calendars", () => {
    const j = gregToJdn(2025, 3, 21);
    expect(worldDateText(j, "hebrew")).toContain("5785");
    expect(worldDateText(j, "persian")).toContain("1404");
  });
  it("converts back from numeric-month calendars", () => {
    expect(ymd(worldToJdn("persian", 1404, 1, 1))).toEqual([2025, 3, 21]);
    expect(ymd(worldToJdn("indian", 1947, 1, 1))).toEqual([2025, 3, 22]);
    expect(worldToJdn("persian", 1404, 13, 1)).toBeNull();
  });
});

describe("sun and moon", () => {
  it("finds sunrise and sunset in Delhi", () => {
    const t = sunTimes(2024, 4, 9, delhi.lat, delhi.lon);
    const hm = (d) => hhmm(d, "Asia/Kolkata");
    const [h, m] = hm(t.sunrise).split(":").map(Number);
    expect(h * 60 + m).toBeGreaterThanOrEqual(6 * 60 - 3);
    expect(h * 60 + m).toBeLessThanOrEqual(6 * 60 + 4);
    const [sh, sm] = hm(t.sunset).split(":").map(Number);
    expect(Math.abs(sh * 60 + sm - (18 * 60 + 43))).toBeLessThanOrEqual(4);
  });
  it("finds the new moon of April 2024 within a few minutes", () => {
    const nm = newMoon(new Date(Date.UTC(2024, 3, 9)), -1);
    const known = Date.UTC(2024, 3, 8, 18, 21);
    expect(Math.abs(nm.getTime() - known)).toBeLessThan(6 * 60000);
  });
});

describe("panchang", () => {
  it("matches a known day (9 April 2024, New Delhi)", () => {
    const p = panchang(2024, 4, 9, delhi);
    expect(p.tithi.name).toBe("Pratipada");
    expect(p.paksha).toBe("Shukla");
    expect(p.month.name).toBe("Chaitra");
    expect(p.month.adhika).toBe(false);
    expect(p.vikram).toBe(2081);
    expect(p.shaka).toBe(1946);
    expect(p.vara).toBe("Mangalavara");
    expect(p.yoga.name).toBe("Vaidhriti");
    expect(hhmm(p.tithi.ends, "Asia/Kolkata")).toMatch(/^20:[2-4]\d$/);
    expect(p.rahuKalam.to - p.rahuKalam.from).toBeGreaterThan(60 * 60000);
  });
  it("starts the Vikram year at Chaitra", () => {
    const p = panchang(2025, 3, 30, delhi);
    expect([p.vikram, p.shaka, p.month.name]).toEqual([2082, 1947, "Chaitra"]);
  });
  it("marks the extra month", () => {
    expect(panchang(2023, 7, 25, delhi).month).toMatchObject({ name: "Shravana", adhika: true });
    expect(panchang(2023, 8, 20, delhi).month).toMatchObject({ name: "Shravana", adhika: false });
    expect(panchang(2026, 5, 25, delhi).month).toMatchObject({ name: "Jyeshtha", adhika: true });
  });
  it("has no Abhijit muhurta on Wednesday", () => {
    expect(panchang(2024, 4, 10, delhi).abhijit).toBeNull();
    expect(panchang(2024, 4, 9, delhi).abhijit).not.toBeNull();
  });
});

describe("festivals", () => {
  const years = new Map();
  const scan = (y) => {
    if (!years.has(y)) {
      const map = new Map();
      const cache = new Map();
      for (let j = gregToJdn(y, 1, 1); j <= gregToJdn(y, 12, 31); j++) {
        const g = jdnToGreg(j);
        for (const f of festivalsOn(g.y, g.m, g.d, delhi, cache)) map.set(f.id, [...(map.get(f.id) || []), [g.m, g.d]]);
      }
      years.set(y, map);
    }
    return years.get(y);
  };
  const find = (y, id) => scan(y).get(id) || [];
  it("places each festival once on the expected 2024 day", () => {
    const expected = { ugadi: [4, 9], "ram-navami": [4, 17], "akshaya-tritiya": [5, 10], "guru-purnima": [7, 21], "raksha-bandhan": [8, 19], "ganesh-chaturthi": [9, 7], navratri: [10, 3], dussehra: [10, 12], diwali: [10, 31], holi: [3, 25], "maha-shivaratri": [3, 8] };
    for (const [id, md] of Object.entries(expected)) expect(find(2024, id), id).toEqual([md]);
  }, 120000);
  it("places Diwali 2025 on 20 October", () => {
    expect(find(2025, "diwali")).toEqual([[10, 20]]);
  }, 120000);
  it("covers every festival in the list exactly once in 2024", () => {
    for (const f of FESTIVALS) expect(find(2024, f.id).length, f.id).toBe(1);
  }, 120000);
});

describe("hindu month view", () => {
  it("lists every day with a tithi and flags Sankranti", () => {
    const days = hinduMonth(2025, 1, delhi);
    expect(days).toHaveLength(31);
    expect(days.every((d) => d.tithi && d.nakshatra)).toBe(true);
    expect(days[13].marks.join(" ")).toMatch(/Makar Sankranti/); // 14 Jan 2025
  });
  it("picks a default place from a time zone", () => {
    expect(defaultPlaceFor("Asia/Calcutta").id).toBe("delhi");
    expect(defaultPlaceFor("Europe/London").id).toBe("london");
    expect(defaultPlaceFor("Antarctica/Troll").id).toBe("delhi");
  });
});
