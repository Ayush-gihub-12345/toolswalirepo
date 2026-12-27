import { describe, expect, it } from "vitest";
import { CAT_GROUPS, HUB, TOOL_SECTIONS, catsInSection, groupsInSection, sectionById, sectionBySlug, sectionOf } from "@/lib/qubit-tools-groups.js";
import { popularIn } from "@/components_qubittools/popular.js";
import { anyTool } from "@/lib/qubit-tools-all.js";
import { TOOL_CATEGORIES } from "@/lib/qubit-tools.js";
import { countIn } from "@/lib/qubit-tools-tally.js";
import { TOOL_TOTAL } from "@/lib/qubit-tools-kits-count.js";
import { pageRoute } from "@/lib/routing.js";

// QubitTools is fifteen sections. Tools is the hub and holds every kind; the other fourteen are ways into one part
// of it. Every kind of tool is owned by exactly one of the fourteen, and each section has a home page of its own.
// Earning, Career and Habits are small on purpose: they hold what the site has of them rather than repeating a
// bigger section's tools.
describe("the sections", () => {
  it("are fifteen, and the first one is the hub itself", () => {
    expect(TOOL_SECTIONS.map((s) => s.id)).toEqual(["tools", "files", "calc", "everyday", "habits", "finance", "earning", "career", "skills", "science", "eng", "creator", "canvas", "dev", "seo"]);
    expect(TOOL_SECTIONS[0].slug).toBe("");
    expect(HUB).toBe(TOOL_SECTIONS[0]);
    expect(TOOL_SECTIONS.filter((s) => s.all).length).toBe(1);
    expect(TOOL_SECTIONS.map((s) => s.tab)).toEqual(["Tools", "Files", "Calculators", "Everyday", "Habits", "Finance", "Earning", "Career", "Skills", "Science", "Engineering", "Creator", "Canvas", "Developer tools", "SEO"]);
    for (const s of TOOL_SECTIONS) {
      expect(s.name.startsWith("QubitTools"), s.id).toBe(true);
      expect(s.accent, s.id).toMatch(/^#[0-9a-f]{6}$/);
      expect(s.about.length, s.id).toBeGreaterThan(14);
      expect(s.title.length, s.id).toBeLessThanOrEqual(34);
      expect(groupsInSection(s.id).length, s.id).toBeGreaterThan(0);
    }
    expect(new Set(TOOL_SECTIONS.map((s) => s.accent)).size).toBe(TOOL_SECTIONS.length);
    expect(new Set(TOOL_SECTIONS.map((s) => s.slug)).size).toBe(TOOL_SECTIONS.length);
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
    expect(groupsInSection("calc").map((g) => g.id)).toEqual(["sums", "stones", "health", "home"]);
    expect(groupsInSection("finance").map((g) => g.id)).toEqual(["banking", "invest", "tax"]);
    expect(groupsInSection("career").map((g) => g.id)).toEqual(["pay"]);
    expect(groupsInSection("earning").map((g) => g.id)).toEqual(["trade", "business"]);
    expect(groupsInSection("habits").map((g) => g.id)).toEqual(["work", "rest"]);
    expect(groupsInSection("skills").map((g) => g.id)).toEqual(["study", "typing", "tests"]);
    expect(groupsInSection("everyday").map((g) => g.id)).toEqual(["day", "places", "living"]);
    expect(groupsInSection("science").map((g) => g.id)).toEqual(["maths", "matter", "sky", "life", "circuits"]);
    expect(groupsInSection("creator").map((g) => g.id)).toEqual(["video", "sound", "pictures", "posts"]);
    expect(groupsInSection("eng").map((g) => g.id)).toEqual(["drawings", "trades", "systems"]);
    expect(groupsInSection("canvas").map((g) => g.label)).toEqual(["Colour and CSS", "Symbols and screens"]);
    expect(groupsInSection("dev").map((g) => g.id)).toEqual(["code", "net", "automation"]);
    expect(groupsInSection("seo").map((g) => g.id)).toEqual(["web", "site", "ads"]);
  });

  it("split the site by what a tool does, not by subject", () => {
    // Files makes or changes something you keep; Calc works out a number from what you type.
    for (const id of ["pdf", "image", "word", "text", "markdown", "gaming", "sample-files", "templates"]) expect(sectionOf(id), id).toBe("files");
    for (const id of ["health", "fitness", "construction", "calculators", "gardening", "jewellery"]) expect(sectionOf(id), id).toBe("calc");
    for (const id of ["finance", "personal-money", "property-investing", "insurance", "sales-tax-and-vat"]) expect(sectionOf(id), id).toBe("finance");
    expect(sectionOf("hr-and-payroll")).toBe("career");
    for (const id of ["small-business", "trading"]) expect(sectionOf(id), id).toBe("earning");
    for (const id of ["productivity", "sleep"]) expect(sectionOf(id), id).toBe("habits");
    for (const id of ["education", "keyboards", "personality"]) expect(sectionOf(id), id).toBe("skills");
    for (const id of ["time-zones", "countdowns", "everyday", "countries", "pets", "vehicles"]) expect(sectionOf(id), id).toBe("everyday");
    for (const id of ["math", "physics", "chemistry", "moon", "astronomy", "electronics"]) expect(sectionOf(id), id).toBe("science");
    for (const id of ["youtube", "video", "audio", "music", "photography", "social-media", "copywriting"]) expect(sectionOf(id), id).toBe("creator");
    for (const id of ["gear-drawings", "hole-tolerances", "civil-engineering", "aviation", "3d-printing"]) expect(sectionOf(id), id).toBe("eng");
    for (const id of ["css", "paint", "characters", "screen-sizes"]) expect(sectionOf(id), id).toBe("canvas");
    for (const id of ["developer", "code", "data", "network", "cyber-security", "dsa"]) expect(sectionOf(id), id).toBe("dev");
    for (const id of ["seo", "backlinks", "rankings", "online-ads", "online-store"]) expect(sectionOf(id), id).toBe("seo");
  });

  it("keep the kinds that share a section's name, at their own address", () => {
    // /calculators, /developer, /seo, /finance and /everyday are kinds of tool. The sections sit beside them, not on
    // top of them.
    for (const id of ["calculators", "developer", "seo", "finance", "everyday"]) {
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
