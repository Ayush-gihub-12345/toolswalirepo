import { describe, expect, it } from "vitest";
import { CAT_GROUPS, TOOL_SECTIONS, catsInSection, groupsInSection, sectionById, sectionBySlug, sectionOf } from "@/lib/qubit-tools-groups.js";
import { TOOL_CATEGORIES } from "@/lib/qubit-tools.js";
import { countIn } from "@/lib/qubit-tools-tally.js";
import { TOOL_TOTAL } from "@/lib/qubit-tools-kits-count.js";
import { pageRoute } from "@/lib/routing.js";

// QubitTools is three sections: the tools and calculators, Canvas for design and Astro for panchang. Every kind of tool
// belongs to exactly one of them, and each has a home page of its own.
describe("the three sections", () => {
  it("are Tools, Canvas and Astro, and the first one is the hub itself", () => {
    expect(TOOL_SECTIONS.map((s) => s.id)).toEqual(["tools", "canvas", "astro"]);
    expect(TOOL_SECTIONS[0].slug).toBe("");
    expect(TOOL_SECTIONS.map((s) => s.tab)).toEqual(["Tools", "Canvas", "Astro"]);
    for (const s of TOOL_SECTIONS) {
      expect(s.name.startsWith("QubitTools"), s.id).toBe(true);
      expect(s.accent, s.id).toMatch(/^#[0-9a-f]{6}$/);
      expect(s.about.length, s.id).toBeGreaterThan(14);
      expect(s.title.length, s.id).toBeLessThanOrEqual(34);
      expect(groupsInSection(s.id).length, s.id).toBeGreaterThan(0);
    }
    expect(sectionBySlug("canvas").id).toBe("canvas");
    expect(sectionBySlug("pdf")).toBe(null);
    expect(sectionById("nope").id).toBe("tools"); // anything unknown is the hub
  });

  it("hold every kind of tool once, and every tool with it", () => {
    const all = TOOL_SECTIONS.flatMap((s) => catsInSection(s.id).map((c) => c.id));
    expect(new Set(all).size).toBe(all.length);
    expect(new Set(all)).toEqual(new Set(TOOL_CATEGORIES.map((c) => c.id)));
    expect(all.length).toBe(TOOL_CATEGORIES.length);
    const tools = TOOL_SECTIONS.reduce((n, s) => n + catsInSection(s.id).reduce((m, c) => m + countIn(c.id), 0), 0);
    expect(tools).toBe(TOOL_TOTAL);
  });

  it("each own their groups, and each group sits in a section", () => {
    for (const g of CAT_GROUPS) {
      expect(TOOL_SECTIONS.some((s) => s.id === g.section), g.id).toBe(true);
      expect(g.cats.length, g.id).toBeGreaterThan(0);
      for (const c of g.cats) expect(sectionOf(c.id), c.id).toBe(g.section);
    }
    expect(CAT_GROUPS.filter((g) => g.section === "tools").map((g) => g.id))
      .toEqual(["files", "money", "health", "science", "engineering", "home", "text", "code", "web", "media"]);
    expect(groupsInSection("canvas").map((g) => g.label)).toEqual(["Colour and CSS", "Symbols and screens"]);
    expect(groupsInSection("astro").map((g) => g.label)).toEqual(["Today", "Birth chart", "Readings", "Faith and festivals"]);
  });

  it("put design in Canvas and panchang in Astro, and leave the rest in Tools", () => {
    for (const id of ["css", "paint", "characters", "screen-sizes"]) expect(sectionOf(id), id).toBe("canvas");
    for (const id of ["panchang", "horoscopes", "astrology", "numerology", "tarot", "palmistry", "hindu", "islamic", "festival-dates"]) expect(sectionOf(id), id).toBe("astro");
    for (const id of ["pdf", "image", "video", "finance", "health", "math", "radio", "sample-files", "moon", "astronomy"]) expect(sectionOf(id), id).toBe("tools");
  });

  it("have a home page of their own at a free address", () => {
    for (const s of TOOL_SECTIONS.filter((x) => x.slug)) {
      expect(TOOL_CATEGORIES.some((c) => c.id === s.slug), s.slug).toBe(false);
      expect(pageRoute(`/${s.slug}`), s.slug).toEqual({ lang: "en", rewrite: `/en/qubittools/${s.slug}` });
      expect(pageRoute(`/en/qubittools/${s.slug}`).redirectPath, s.slug).toBe(`/${s.slug}`);
    }
  });
});
