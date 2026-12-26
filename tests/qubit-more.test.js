import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { MORE_TOOLS } from "@/lib/qubit-tools-more.js";
import { COMPONENTS, FORMULA_GROUP, MONEY, loadFormula } from "@/components_qubittools/shared/more_tools/registry.js";
import { inCurrency, runFormula, sampleInputs } from "@/components_qubittools/shared/more_tools/formula.js";
import { YOUTUBE_CALLS } from "@/lib/qubit/youtube-calls.js";
import { isSearch, youtubeUrl } from "@/lib/qubit/youtube.js";
import { fromOwnSite, makeCache } from "@/lib/qubit/own-site.js";
import { COUNTRY_CODES } from "@/customization/regions/countries.js";
import { currencyLabel } from "@/customization/regions/currencies.js";
import { allTools, allToolsIn, anyTool } from "@/lib/qubit-tools-all.js";
const ALL_TOOLS_ = allTools();
import { TOOL_CATEGORIES } from "@/lib/qubit-tools.js";
import { CALC_TOOLS } from "@/lib/qubit-tools-calc.js";
import { ALIASES } from "@/lib/qubit-tools-alias.js";
import { HEADINGS, headingsIn } from "@/lib/qubit-tools-subs.js";
import { toolSeo } from "@/lib/qubit-seo";
import { FILES } from "@/components_qubittools/shared/calc/files.js";
import { readInput, run, startValues } from "@/components_qubittools/shared/calc/engine.js";

const src = (p) => fs.readFileSync(path.resolve(p), "utf8");
const formulaIds = Object.keys(FORMULA_GROUP);

describe("the added tools", () => {
  it("each have exactly one runner, an icon that exists and one line of text", () => {
    const icons = src("src/components/Icon.jsx");
    for (const t of MORE_TOOLS) {
      expect(Boolean(COMPONENTS[t.id]) !== Boolean(FORMULA_GROUP[t.id]), t.id).toBe(true);
      expect(icons.includes(`\n  ${t.icon}:`), `${t.id}: ${t.icon}`).toBe(true);
      expect(t.about.length, t.id).toBeGreaterThan(20);
      expect(t.about.length, t.id).toBeLessThan(156);
    }
    expect(Object.keys(COMPONENTS).length + formulaIds.length).toBe(MORE_TOOLS.length);
  });

  it("never mention the old site or call themselves free", () => {
    for (const t of MORE_TOOLS) expect(JSON.stringify(t), t.id).not.toMatch(/\bfree\b|qubetool/i);
  });

  it("have a tool behind every YouTube lookup", () => {
    for (const id of Object.keys(YOUTUBE_CALLS)) expect(MORE_TOOLS.some((t) => t.id === id), id).toBe(true);
  });

  it("say nothing about where data goes", () => {
    for (const t of ALL_TOOLS_) { expect(t.privacy, t.id).toBeUndefined(); expect(`${t.about} ${JSON.stringify(toolSeo(t))}`, t.id).not.toMatch(/\bour server|never leaves? (your|this)|not uploaded|nothing is (sent|uploaded|saved)|YouTube Data API/i); }
    // Every tool there is passes through here, so this one needs longer than the usual five seconds.
  }, 60000);
});

it("leaves out AI helpers and movie tools", () => {
  expect(MORE_TOOLS.filter((t) => /-ai-|movie|\bAI\b/.test(`${t.id} ${t.name} ${t.about}`))).toEqual([]);
});

describe("formula tools", () => {
  it.each(formulaIds)("%s works out its example", async (id) => {
    const def = await loadFormula(id);
    const ids = def.inputs.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    const out = runFormula(def, sampleInputs(def.inputs));
    expect(out).toBeTruthy();
    expect(out.Error).toBeUndefined();
    const text = JSON.stringify(out, (_, v) => (typeof v === "number" && !Number.isFinite(v) ? "NOT_FINITE" : v));
    expect(text).not.toMatch(/NaN|undefined|Infinity|NOT_FINITE|\[object/);
    expect(runFormula(def, {})).toBeTruthy(); // nothing typed: a message or a result, never a crash
  });

  it("get well-known answers right", async () => {
    const run = async (id, v) => runFormula(await loadFormula(id), v);
    const text = async (id, v) => JSON.stringify(await run(id, v));
    expect(await text("vat-calculator", sampleInputs((await loadFormula("vat-calculator")).inputs))).toMatch(/\d/);
    expect(await text("gst-calculator", { amount: "1000", rate: "18", mode: "Add GST" })).toMatch(/1,?180/);
    expect(await text("gcf-calculator", { numbers: "12, 18" })).toMatch(/"6"|: ?6/);
    expect(await text("fps-frame-time-calculator", { value: "144", mode: "FPS to frame time (ms)" })).toMatch(/6\.94 ms/);
  });
});

describe("money", () => {
  it("shows amounts in the visitor's currency and leaves other text alone", () => {
    expect(inCurrency("$1,200.50", "₹")).toBe("₹1,200.50");
    expect(inCurrency("$5 to $9", "€")).toBe("€5 to €9");
    expect(inCurrency("$5", "$")).toBe("$5");
    expect(inCurrency("$1234567.50", "$")).toBe("$1,234,567.50");
    expect(inCurrency("$12400.00", "₹")).toBe("₹12,400.00");
    expect(inCurrency("US$5", "₹")).toBe("US$5");
    expect(MONEY["income-tax-calculator"]).toBe("$");
    expect(MONEY["mortgage-calculator"]).toBe("auto");
    expect(MONEY["youtube-money-calculator"]).toBe("US$");
    expect(MONEY["decision-matrix"]).toBeUndefined();
  });
  it("knows a currency for every country", () => {
    for (const c of COUNTRY_CODES) expect(currencyLabel(c).code, c).toMatch(/^[A-Z]{3}$/);
    expect(currencyLabel("IN")).toEqual({ code: "INR", name: "Indian Rupee", symbol: "₹" });
    expect(currencyLabel("DE").symbol).toBe("€");
  });
});

describe("YouTube lookups", () => {
  it("only make the calls each tool lists", () => {
    const url = youtubeUrl("youtube-video-stats", "default", { videoId: "dQw4w9WgXcQ" });
    expect(url.origin + url.pathname).toBe("https://www.googleapis.com/youtube/v3/videos");
    expect(url.searchParams.get("id")).toBe("dQw4w9WgXcQ");
    expect(url.href).not.toMatch(/key=|env/);
    for (const [t, e] of [["nope", "default"], ["youtube-video-stats", "other"], ["__proto__", "default"], ["youtube-video-stats", "constructor"]]) expect(youtubeUrl(t, e, {})).toBeNull();
    const sneaky = youtubeUrl("youtube-video-stats", "default", { videoId: "x&key=1#", part: "all" });
    expect([...sneaky.searchParams.keys()].sort()).toEqual(["id", "part"]);
    expect(sneaky.searchParams.get("id")).toBe("x&key=1#");
  });
  it("know which calls are searches", () => {
    expect(isSearch(youtubeUrl("youtube-video-search", Object.keys(YOUTUBE_CALLS["youtube-video-search"])[0], { query: "a" }))).toBe(true);
  });
});

describe("server helpers", () => {
  const req = (h) => ({ headers: new Headers(h) });
  it("accept both of the site's addresses and nobody else", () => {
    expect(fromOwnSite(req({ origin: "https://www.qubittools.bookqubit.com", "sec-fetch-site": "same-origin", host: "worker.dev" }))).toBe(true);
    expect(fromOwnSite(req({ origin: "https://qubittools.bookqubit.com", host: "worker.dev" }))).toBe(true);
    expect(fromOwnSite(req({ origin: "https://evil.example", host: "worker.dev" }))).toBe(false);
    expect(fromOwnSite(req({ origin: "https://www.qubittools.bookqubit.com", "sec-fetch-site": "cross-site", host: "worker.dev" }))).toBe(false);
  });
  it("forget cached answers after a while and stay small", () => {
    const c = makeCache(100, 2);
    c.set("a", 1, 0); expect(c.get("a", 50)).toBe(1); expect(c.get("a", 200)).toBeUndefined();
    c.set("a", 1, 0); c.set("b", 2, 0); c.set("c", 3, 0); expect(c.get("a", 1)).toBeUndefined(); expect(c.get("c", 1)).toBe(3);
  });
});

describe("category headings", () => {
  it("name only tools that exist, and leave none of a listed category over", () => {
    for (const [cat, rows] of Object.entries(HEADINGS)) {
      const ids = new Set(allToolsIn(cat).flatMap((t) => [t.id, t.id.replace(/-(calculator|converter)$/, "")]));
      for (const v of Object.values(rows)) for (const id of ([v].flat()[1] || "").split(" ").filter((x) => x && x !== "*")) expect(ids.has(id), `${cat}: ${id}`).toBe(true);
      expect(headingsIn(cat).filter((g) => g.id === "more").flatMap((g) => g.tools.map((t) => t.id)), cat).toEqual([]);
    }
  });
  it("show every tool of a category once", () => {
    for (const { id } of TOOL_CATEGORIES) expect(headingsIn(id).flatMap((g) => g.tools.map((t) => t.id)).sort(), id).toEqual(allToolsIn(id).map((t) => t.id).sort());
  });
});

describe("the calculators", () => {
  const cases = JSON.parse(src("tests/calc-cases.json"));
  it("have one address each, a known category and an icon that exists", () => {
    const icons = src("src/components/Icon.jsx"), cats = new Set(TOOL_CATEGORIES.map((c) => c.id));
    expect(new Set(ALL_TOOLS_.map((t) => t.id)).size).toBe(ALL_TOOLS_.length);
    for (const t of CALC_TOOLS) {
      expect(cats.has(t.cat), t.id).toBe(true);
      expect(icons.includes(`\n  ${t.icon}:`), `${t.id}: ${t.icon}`).toBe(true);
      expect(JSON.stringify([t.name, t.about]), t.id).not.toMatch(/(?<!-)\bfree\b(?! (sulphur|fall|float|throws|cash|carriers|path|space|testosterone))|omni/i);
    }
  });
  it("get their known answers right", async () => {
    const files = {}, wrong = [];
    for (const t of CALC_TOOLS) {
      if (!t.file) { if (!anyTool(t.like)) wrong.push(`${t.id} opens nothing`); continue; } // another name for an older tool
      const def = ((files[t.file] ??= (await FILES[t.file]()).default))[t.id];
      if (!def) { wrong.push(`${t.id} is missing`); continue; }
      const want = cases[t.id]?.[1];
      if (want === undefined) continue;
      const values = startValues(def), got = run(def, Object.fromEntries(def.in.map((i) => [i.k, readInput(i, values[i.k])])))[0].v, n = Number(want);
      const ok = Number.isFinite(n) && typeof got === "number" ? Math.abs(got - n) <= Math.max(Math.abs(n) * 0.006, 1e-12) : String(got) === want;
      if (!ok) wrong.push(`${t.id}: ${got}, not ${want}`);
    }
    expect(wrong).toEqual([]);
  }, 60000);
  it("send other addresses to a tool that exists", () => {
    for (const [from, to] of Object.entries(ALIASES)) { expect(anyTool(to), `${from} → ${to}`).toBeTruthy(); expect(anyTool(from), from).toBeNull(); }
  });
});
