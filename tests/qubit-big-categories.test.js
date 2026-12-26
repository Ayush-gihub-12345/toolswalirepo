import { describe, expect, it } from "vitest";
import { PER_PAGE, headingsIn, headingsOnPage, pageAt, pageCount } from "@/lib/qubit-tools-subs.js";
import { allToolsIn } from "@/lib/qubit-tools-all.js";
import { TOOL_CATEGORIES } from "@/lib/qubit-tools.js";

// The biggest kinds. A Worker has a few hundred milliseconds of processor time, so their pages must neither group
// tools by walking the whole list once per heading nor try to draw twelve thousand cards at once.
const BIG = ["city-times", "cooking-weights", "diamond-sizes", "gemstones", "shaft-tolerances", "hole-tolerances", "gear-drawings"];

describe("a kind with thousands of tools", () => {
  it("puts every tool under exactly one heading", () => {
    for (const cat of [...BIG, "pdf", "physics", "math", "conversion", "health", "finance"]) {
      const tools = allToolsIn(cat), groups = headingsIn(cat, []);
      const placed = groups.flatMap((g) => g.tools);
      expect(placed.length, cat).toBe(tools.length);
      expect(new Set(placed.map((t) => t.id)).size, cat).toBe(tools.length);
      for (const g of groups) expect(g.tools.length, `${cat}/${g.id}`).toBeGreaterThan(0);
    }
  });

  it("leaves a tool out of a heading only when nothing claims it", () => {
    // "More" is the last heading and only appears when some tool matched none of the others.
    for (const cat of TOOL_CATEGORIES.map((c) => c.id)) {
      const groups = headingsIn(cat, []);
      const more = groups.findIndex((g) => g.id === "more");
      if (more !== -1) expect(more, cat).toBe(groups.length - 1);
    }
  });

  it("splits into pages of a size a Worker can draw", () => {
    expect(PER_PAGE).toBeLessThanOrEqual(1000);
    for (const cat of BIG) {
      const n = allToolsIn(cat).length, pages = pageCount(n);
      expect(pages, cat).toBeGreaterThan(1);
      const groups = headingsIn(cat, []);
      let seen = 0;
      for (let at = 1; at <= pages; at++) {
        const from = (at - 1) * PER_PAGE, to = Math.min(from + PER_PAGE, n);
        const on = headingsOnPage(groups, from, to);
        const count = on.reduce((s, g) => s + g.tools.length, 0);
        expect(count, `${cat} page ${at}`).toBe(to - from);
        expect(count, `${cat} page ${at}`).toBeLessThanOrEqual(PER_PAGE);
        seen += count;
      }
      expect(seen, cat).toBe(n); // every tool is on exactly one page
    }
  });

  it("shows every tool once across the pages, in the order the headings give", () => {
    const cat = "cooking-weights";
    const groups = headingsIn(cat, []), n = allToolsIn(cat).length;
    const flat = groups.flatMap((g) => g.tools.map((t) => t.id));
    const paged = [];
    for (let at = 1; at <= pageCount(n); at++) {
      const from = (at - 1) * PER_PAGE;
      paged.push(...headingsOnPage(groups, from, Math.min(from + PER_PAGE, n)).flatMap((g) => g.tools.map((t) => t.id)));
    }
    expect(paged).toEqual(flat);
  });

  it("reads ?page= safely", () => {
    expect(pageAt(undefined, 21)).toBe(1);
    expect(pageAt("3", 21)).toBe(3);
    expect(pageAt("0", 21)).toBe(1);
    expect(pageAt("-4", 21)).toBe(1);
    expect(pageAt("999", 21)).toBe(21);
    expect(pageAt("nonsense", 21)).toBe(1);
    expect(pageAt("2.7", 21)).toBe(2);
    expect(pageCount(0)).toBe(1);
    expect(pageCount(PER_PAGE)).toBe(1);
    expect(pageCount(PER_PAGE + 1)).toBe(2);
  });

  it("groups the headings of a huge kind in well under a Worker's budget", () => {
    allToolsIn("city-times"); // the kit set is built by the page before the headings are asked for
    const a = Date.now();
    const groups = headingsIn("city-times", []);
    const took = Date.now() - a;
    expect(groups.length).toBeGreaterThan(1);
    expect(took, `${took}ms to group 12,464 tools`).toBeLessThan(120);
  });
});
