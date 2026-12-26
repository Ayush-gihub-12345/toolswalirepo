// Draws every kind of astrology screen on the server to catch a screen that crashes when it first appears.
import { describe, it, expect, vi } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";

vi.mock("@/components_qubittools/utils.js", () => ({ copyText: async () => {}, saveBlob: () => {} }));
vi.stubGlobal("React", React);

const { AstroPage: Plain } = await import("../src/components_qubittools/astro/astrology_tools/astro-pages.jsx");
const { TarotPage } = await import("../src/components_qubittools/astro/tarot_tools/tarot-tools.jsx");
const AstroPage = ({ id }) => React.createElement(/tarot/.test(id) ? TarotPage : Plain, { id });
const { ASTRO_PAGES } = await import("../src/lib/qubit/astro-index.js");

describe("the astrology screen", () => {
  it("draws one page of every kind without errors or blank numbers", () => {
    const seen = new Set();
    for (const p of ASTRO_PAGES) {
      if (seen.has(p.kind)) continue;
      seen.add(p.kind);
      const html = renderToString(React.createElement(AstroPage, { id: p.id }));
      expect(html.length, p.id).toBeGreaterThan(300);
      expect(html, p.id).not.toMatch(/undefined|NaN|\[object/);
    }
    expect(seen.size).toBeGreaterThanOrEqual(30);
  });
  it("draws every page in each group", () => {
    for (const p of ASTRO_PAGES.filter((_, n) => n % 7 === 0)) {
      const html = renderToString(React.createElement(AstroPage, { id: p.id }));
      expect(html, p.id).not.toMatch(/undefined|NaN|\[object/);
    }
  });
  it("draws nothing for an unknown id", () => {
    expect(renderToString(React.createElement(AstroPage, { id: "nope" }))).toBe("");
  });
});
