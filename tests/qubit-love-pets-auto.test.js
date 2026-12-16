import { describe, it, expect } from "vitest";
import { lovePercent, flames, together, ymd, addDays, lettersOf, loveMessage } from "@/lib/qubit/love.js";
import { humanAge, dogClockAge, lifeStage, feeding } from "@/lib/qubit/pets.js";
import { parseCron, nextRuns, describeCron, parseTable, templateFields, fillTemplates } from "@/lib/qubit/automation.js";
import { QUBIT_TOOLS, toolsIn } from "@/lib/qubit-tools.js";

describe("love", () => {
  it("gives the same percentage whatever the order, and ignores case, spaces and accents", () => {
    expect(lovePercent("Asha", "Ravi")).toBe(lovePercent("ravi", "ASHA"));
    expect(lovePercent("Zoë Ann", "Ravi")).toBe(lovePercent("zoe ann", "Ravi"));
    expect(lettersOf("Zoë-Ann 2")).toBe("zoeann");
  });
  it("stays between 1 and 100 and is null without letters", () => {
    for (const [a, b] of [["a", "b"], ["Ram", "Sita"], ["Love Love", "Loves Loves"], ["x", "y"]]) { const p = lovePercent(a, b); expect(p).toBeGreaterThanOrEqual(1); expect(p).toBeLessThanOrEqual(100); }
    expect(lovePercent("", "Ravi")).toBeNull();
    expect(lovePercent("123", "!!")).toBeNull();
    expect(typeof loveMessage(50)).toBe("string");
  });
  it("runs FLAMES", () => {
    expect(flames("Asha", "Ravi").result.name).toBe("Marriage");
    expect(flames("Ram", "Ram").count).toBe(0);
    expect(flames("Ram", "Ram").result.name).toBe("Enemies");
    expect(flames("", "x")).toBeNull();
  });
  it("counts days together", () => {
    const r = together({ y: 2024, m: 2, d: 14 }, { y: 2026, m: 12, d: 15 });
    expect(r.days).toBe(1035);
    expect([r.spanYears, r.spanMonths, r.spanDays]).toEqual([2, 10, 1]);
    expect(r.next).toEqual({ y: 2027, m: 2, d: 14 });
    expect(r.nextDays).toBe(61);
    expect(r.milestones[0]).toMatchObject({ n: 1000, passed: true });
    expect(r.milestones.slice(1).every((m) => !m.passed)).toBe(true);
    expect(together({ y: 2026, m: 12, d: 15 }, { y: 2026, m: 12, d: 15 })).toMatchObject({ days: 0, nextDays: 0 });
  });
  it("handles a future date, a 29 Feb start and spans across month ends", () => {
    expect(together({ y: 2028, m: 1, d: 1 }, { y: 2026, m: 12, d: 15 })).toEqual({ future: true, daysUntil: 382 });
    expect(together({ y: 2020, m: 2, d: 29 }, { y: 2026, m: 12, d: 15 }).next).toEqual({ y: 2027, m: 2, d: 28 });
    expect(ymd({ y: 2025, m: 1, d: 31 }, { y: 2025, m: 3, d: 1 })).toEqual({ years: 0, months: 1, days: 1 });
    expect(addDays(2024, 2, 14, 100)).toEqual({ y: 2024, m: 5, d: 24 });
  });
});

describe("pets", () => {
  it("converts pet years", () => {
    expect(humanAge("dog", 1)).toBe(15);
    expect(humanAge("dog", 2)).toBe(24);
    expect(humanAge("cat", 10)).toBe(56);
    expect(humanAge("dog", 5, "large")).toBe(42);
    expect(humanAge("dog", 5, "small")).toBe(36);
    expect(humanAge("dog", 0)).toBeNull();
    expect(dogClockAge(5)).toBeCloseTo(56.75, 1);
    expect(dogClockAge(0.2)).toBeNull();
    expect(lifeStage("cat", 0.5)).toBe("Kitten");
    expect(lifeStage("dog", 5, "large")).toBe("Adult");
    expect(lifeStage("dog", 8, "large")).toBe("Senior");
  });
  it("works out feeding", () => {
    const r = feeding({ type: "dog", weightKg: 20, stage: "neutered", kcalPer100g: 350, meals: 2 });
    expect(Math.round(r.rer)).toBe(662);
    expect(Math.round(r.kcal)).toBe(1059);
    expect(Math.round(r.gramsPerDay)).toBe(303);
    expect(Math.round(r.gramsPerMeal)).toBe(151);
    expect(feeding({ type: "cat", weightKg: 4, stage: "neutered" }).gramsPerDay).toBeUndefined();
    expect(feeding({ type: "cat", weightKg: 0, stage: "neutered" })).toBeNull();
    expect(feeding({ type: "dog", weightKg: 10, stage: "kitten" })).toBeNull();
  });
});

describe("cron", () => {
  const utc = (y, m, d, h = 0, mi = 0) => new Date(Date.UTC(y, m - 1, d, h, mi));
  it("explains common schedules", () => {
    const e = (s) => describeCron(parseCron(s));
    expect(e("* * * * *")).toBe("Every minute");
    expect(e("*/15 * * * *")).toBe("Every 15 minutes");
    expect(e("0 9 * * 1-5")).toBe("At 09:00, on Monday through Friday");
    expect(e("@daily")).toBe("At 00:00, every day");
    expect(e("0 9,17 * * *")).toBe("At 09:00 and 17:00, every day");
    expect(e("0 0 1 1 *")).toBe("At 00:00, on day-of-month 1, in January");
    expect(e("5 4 * * SUN")).toBe("At 04:05, on Sunday");
    expect(e("*/10 9-17 * * *")).toBe("Every 10 minutes, during hours 09 through 17");
  });
  it("rejects bad input with a reason", () => {
    expect(parseCron("61 * * * *").error).toMatch(/minute/);
    expect(parseCron("* * * *").error).toMatch(/5 fields/);
    expect(parseCron("* * * * * *").error).toMatch(/5-field/);
    expect(parseCron("*/0 * * * *").error).toMatch(/step/);
    expect(parseCron("5-1 * * * *").error).toMatch(/backwards/);
    expect(parseCron("a * * * *").error).toMatch(/valid/);
    expect(parseCron("0 0 * * 8").error).toMatch(/day of week/);
    expect(parseCron("").error).toBe("");
  });
  it("lists next runs in UTC", () => {
    const c = parseCron("0 9 * * 1-5");
    const runs = nextRuns(c, utc(2026, 12, 15, 10), 4, true).map((d) => d.toISOString());
    expect(runs).toEqual(["2026-12-16T09:00:00.000Z", "2026-12-17T09:00:00.000Z", "2026-12-18T09:00:00.000Z", "2026-12-21T09:00:00.000Z"]);
    expect(nextRuns(parseCron("0 0 29 2 *"), utc(2026, 12, 15), 2, true).map((d) => d.toISOString())).toEqual(["2028-02-29T00:00:00.000Z", "2032-02-29T00:00:00.000Z"]);
    expect(nextRuns(parseCron("0 0 31 2 *"), utc(2026, 12, 15), 2, true)).toEqual([]);
  });
  it("uses either day field when both are set, and Sunday as 0 or 7", () => {
    const runs = nextRuns(parseCron("0 9 1,15 * MON"), utc(2026, 12, 1, 12), 3, true).map((d) => d.toISOString().slice(0, 10));
    expect(runs).toEqual(["2026-12-07", "2026-12-14", "2026-12-15"]);
    expect(nextRuns(parseCron("0 0 * * 7"), utc(2026, 12, 15), 1, true)[0].getUTCDay()).toBe(0);
  });
});

describe("template filler", () => {
  it("parses CSV with quotes, TSV and semicolons", () => {
    const t = parseTable('name,city\n"Doe, Jo",Pune\nAsha,"Hyd\nerabad"\n');
    expect(t.headers).toEqual(["name", "city"]);
    expect(t.rows).toEqual([["Doe, Jo", "Pune"], ["Asha", "Hyd\nerabad"]]);
    expect(parseTable("a\tb\n1\t2").rows).toEqual([["1", "2"]]);
    expect(parseTable("a;b\n1;2").headers).toEqual(["a", "b"]);
    expect(parseTable('a,b\r\n"x ""q""",2\r\n').rows).toEqual([['x "q"', "2"]]);
    expect(parseTable("  ")).toEqual({ headers: [], rows: [] });
  });
  it("fills placeholders and reports missing columns", () => {
    expect(templateFields("{{a}} {{ b }} {{a}}")).toEqual(["a", "b"]);
    const out = fillTemplates("Hi {{ Name }} from {{city}} {{zip}}", parseTable("name,city\nAsha,Pune\nRavi,"));
    expect(out[0]).toEqual({ text: "Hi Asha from Pune {{zip}}", missing: ["zip"] });
    expect(out[1].text).toBe("Hi Ravi from  {{zip}}");
  });
});

describe("registry", () => {
  it("lists the two tools in each new category", () => {
    for (const c of ["love", "pets", "automation"]) expect(toolsIn(c)).toHaveLength(2);
    expect(QUBIT_TOOLS.filter((t) => ["love", "pets", "automation"].includes(t.cat)).every((t) => t.privacy && t.keywords)).toBe(true);
  });
});
