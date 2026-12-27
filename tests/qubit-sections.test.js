import { describe, expect, it } from "vitest";
import { CAT_GROUPS, HUB, TOOL_SECTIONS, catsInSection, groupsInSection, sectionById, sectionBySlug, sectionOf } from "@/lib/qubit-tools-groups.js";
import { popularIn } from "@/components_qubittools/popular.js";
import { anyTool } from "@/lib/qubit-tools-all.js";
import { TOOL_CATEGORIES } from "@/lib/qubit-tools.js";
import { countIn } from "@/lib/qubit-tools-tally.js";
import { TOOL_TOTAL } from "@/lib/qubit-tools-kits-count.js";
import { pageRoute } from "@/lib/routing.js";

// QubitTools is six sections. Tools is the hub and holds every kind; the other five are ways into one part of it:
// Files, Calculators, Canvas, Forge and SEO. Every kind of tool is owned by exactly one of the five, and each section
// has a home page of its own.
describe("the sections", () => {
  it("are six, and the first one is the hub itself", () => {
    expect(TOOL_SECTIONS.map((s) => s.id)).toEqual(["tools", "files", "calc", "canvas", "forge", "seo"]);
    expect(TOOL_SECTIONS[0].slug).toBe("");
    expect(HUB).toBe(TOOL_SECTIONS[0]);
    expect(TOOL_SECTIONS.filter((s) => s.all).length).toBe(1);
    expect(TOOL_SECTIONS.map((s) => s.tab)).toEqual(["Tools", "Files", "Calculators", "Canvas", "Forge", "SEO"]);
    for (const s of TOOL_SECTIONS) {
      expect(s.name.startsWith("QubitTools"), s.id).toBe(true);
      expect(s.accent, s.id).toMatch(/^#[0-9a-f]{6}$/);
      expect(s.about.length, s.id).toBeGreaterThan(14);
      expect(s.title.length, s.id).toBeLessThanOrEqual(34);
      expect((s.short || s.tab).length, s.id).toBeLessThanOrEqual(7); // what fits a tab on a phone
      expect(groupsInSection(s.id).length, s.id).toBeGreaterThan(0);
    }
    expect(new Set(TOOL_SECTIONS.map((s) => s.accent)).size).toBe(TOOL_SECTIONS.length);
    expect(sectionBySlug("canvas").id).toBe("canvas");
    expect(sectionBySlug("seo-tools").id).toBe("seo");
    expect(sectionBySlug("pdf")).toBe(null);
    expect(sectionById("nope").id).toBe("tools"); // anything unknown is the hub
  });

  it("let the hub hold every kind, and every group", () => {
    expect(groupsInSection(HUB.id)).toEqual(CAT_GROUPS);
    expect(catsInSection(HUB.id).length).toBe(TOOL_CATEGORIES.length);
    expect(catsInSection(HUB.id).reduce((n, c) => n + countIn(c.id), 0)).toBe(TOOL_TOTAL);
    // The hub shows every kind but owns none: each one belongs to one of the other five.
    expect(CAT_GROUPS.some((g) => g.section === HUB.id)).toBe(false);
    for (const c of TOOL_CATEGORIES) expect(sectionOf(c.id), c.id).not.toBe(HUB.id);
  });

  it("lead with tools that are theirs, and that exist", () => {
    for (const s of TOOL_SECTIONS) {
      const picks = popularIn(s.id);
      expect(picks.length, s.id).toBeGreaterThanOrEqual(4);
      expect(new Set(picks).size, s.id).toBe(picks.length);
      for (const id of picks) {
        const t = anyTool(id);
        expect(t, `${s.id}: ${id}`).toBeTruthy();
        if (!s.all) expect(sectionOf(t.cat), `${s.id}: ${id}`).toBe(s.id);
      }
      expect(popularIn(s.id, [picks[0]]), s.id).not.toContain(picks[0]); // a tool switched off drops out
    }
  });

  it("hold every kind of tool once, and every tool with it", () => {
    // The five that own kinds. The hub repeats them all, so it is counted on its own above.
    const all = TOOL_SECTIONS.filter((s) => !s.all).flatMap((s) => catsInSection(s.id).map((c) => c.id));
    expect(new Set(all).size).toBe(all.length);
    expect(new Set(all)).toEqual(new Set(TOOL_CATEGORIES.map((c) => c.id)));
    expect(all.length).toBe(TOOL_CATEGORIES.length);
    const tools = TOOL_SECTIONS.filter((s) => !s.all).reduce((n, s) => n + catsInSection(s.id).reduce((m, c) => m + countIn(c.id), 0), 0);
    expect(tools).toBe(TOOL_TOTAL);
  });

  it("each own their groups, and each group sits in a section", () => {
    for (const g of CAT_GROUPS) {
      expect(TOOL_SECTIONS.some((s) => s.id === g.section), g.id).toBe(true);
      expect(g.cats.length, g.id).toBeGreaterThan(0);
      for (const c of g.cats) expect(sectionOf(c.id), c.id).toBe(g.section);
    }
    expect(CAT_GROUPS.filter((g) => g.section === "files").map((g) => g.id)).toEqual(["files", "text", "media"]);
    expect(groupsInSection("calc").map((g) => g.id)).toEqual(["money", "health", "science", "engineering", "home"]);
    expect(groupsInSection("canvas").map((g) => g.label)).toEqual(["Colour and CSS", "Symbols and screens"]);
    expect(groupsInSection("forge").map((g) => g.id)).toEqual(["code", "net", "automation"]);
    expect(groupsInSection("seo").map((g) => g.id)).toEqual(["web", "site", "ads"]);
  });

  it("split the site by what a tool does, not by subject", () => {
    // Files makes or changes something you keep; Calc works out a number from what you type.
    for (const id of ["pdf", "image", "video", "word", "text", "radio", "sample-files"]) expect(sectionOf(id), id).toBe("files");
    for (const id of ["finance", "health", "math", "moon", "astronomy", "gear-drawings", "construction", "calculators"]) expect(sectionOf(id), id).toBe("calc");
    for (const id of ["css", "paint", "characters", "screen-sizes"]) expect(sectionOf(id), id).toBe("canvas");
    for (const id of ["developer", "code", "data", "network", "cyber-security", "dsa"]) expect(sectionOf(id), id).toBe("forge");
    for (const id of ["seo", "backlinks", "rankings", "online-ads", "copywriting"]) expect(sectionOf(id), id).toBe("seo");
  });

  it("keep the kinds that share a section's name, at their own address", () => {
    // /calculators, /developer and /seo are kinds of tool. The sections sit beside them, not on top of them.
    for (const id of ["calculators", "developer", "seo"]) {
      expect(TOOL_CATEGORIES.some((c) => c.id === id), id).toBe(true);
      expect(pageRoute(`/${id}`), id).toEqual({ lang: "en", rewrite: `/en/qubittools/${id}` });
    }
  });

  it("have a home page of their own at a free address", () => {
    for (const s of TOOL_SECTIONS.filter((x) => x.slug)) {
      expect(TOOL_CATEGORIES.some((c) => c.id === s.slug), s.slug).toBe(false);
      expect(pageRoute(`/${s.slug}`), s.slug).toEqual({ lang: "en", rewrite: `/en/qubittools/${s.slug}` });
      expect(pageRoute(`/en/qubittools/${s.slug}`).redirectPath, s.slug).toBe(`/${s.slug}`);
    }
  });
});
