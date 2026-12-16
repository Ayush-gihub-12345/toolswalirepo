import { describe, it, expect } from "vitest";
import { THEMES, QUBIT_TOOLS, themeById, toolsForTheme } from "@/lib/qubit-tools.js";

describe("themes", () => {
  it("has Business and Students among unique, named themes", () => {
    const ids = THEMES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(expect.arrayContaining(["business", "students"]));
    for (const t of THEMES) { expect(t.label).toBeTruthy(); expect(t.about).toBeTruthy(); expect(t.icon).toBeTruthy(); expect(t.tone).toMatch(/^#/); }
  });
  it("only suggests tools that exist, once each", () => {
    const known = new Set(QUBIT_TOOLS.map((t) => t.id));
    for (const t of THEMES) {
      expect(t.tools.length).toBeGreaterThanOrEqual(8);
      expect(new Set(t.tools).size).toBe(t.tools.length);
      for (const id of t.tools) expect(known.has(id), `${t.id}: ${id}`).toBe(true);
    }
  });
  it("returns a theme's tools in its own order", () => {
    expect(toolsForTheme("business").map((t) => t.id)).toEqual(themeById("business").tools);
    expect(toolsForTheme("business")[0].id).toBe("merge-pdf");
    expect(toolsForTheme("nope")).toEqual([]);
    expect(themeById("nope")).toBeNull();
  });
});
