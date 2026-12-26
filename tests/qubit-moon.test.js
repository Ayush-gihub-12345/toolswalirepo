import { describe, expect, it, vi } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
import * as M from "@/lib/qubit/moon.js";
import { MOON_TOOLS } from "@/lib/qubit-tools-moon.js";
import { MOON_SEO } from "@/lib/qubit-seo/tools-moon.js";
import { MOON_SPECS } from "@/components_qubittools/tools/moon_tools/moon-tools.jsx";

// The components are written for Next's automatic JSX; here they need React in scope.
vi.stubGlobal("React", React);

const at = { name: "Delhi", lat: 28.61, lon: 77.21, tz: "Asia/Kolkata" };
const start = (f) => (typeof f.d === "function" ? f.d() : f.d ?? { datetime: "", "datetime-local": "2026-03-10T21:00", date: "2026-03-10", place: at }[f.t]);

describe("Moon tools", () => {
  it("each have a screen and page text", () => {
    const ids = MOON_TOOLS.map((t) => t.id).sort();
    expect(ids).toHaveLength(40);
    expect(Object.keys(MOON_SPECS).sort()).toEqual(ids);
    for (const id of ids) { expect(MOON_SEO[id].faq[0], id).toHaveLength(2); expect(MOON_SEO[id].steps, id).toHaveLength(3); }
  });
  it("each answer from the starting values", () => {
    for (const [id, s] of Object.entries(MOON_SPECS)) {
      const out = s.run(Object.fromEntries(s.f.map((f) => [f.k, start(f)])));
      if (out.art) expect(renderToString(out.art), id).not.toMatch(/undefined|NaN|Infinity/);
      expect(JSON.stringify([out.lead, out.facts, out.rows, out.note]) || "", id).not.toMatch(/undefined|NaN|Infinity|Invalid/);
    }
  }, 120000);
  it("know real dates and figures", () => {
    // The full Moon of 3 March 2026 was a total eclipse.
    expect(M.nextPhase(180, new Date("2026-03-01T00:00Z")).toISOString().slice(0, 10)).toBe("2026-03-03");
    expect(M.lunarEclipses(new Date("2026-03-01T00:00Z"), 1)[0].kind).toBe("total");
    expect(M.moonNow(new Date("2026-03-03T11:38Z")).name).toBe("Full Moon");
    expect(M.weightOnMoon(100)).toBeCloseTo(16.5, 0);
    expect(M.escapeSpeed(M.MOON.mass, M.MOON.radius)).toBeCloseTo(2.38, 1);
    expect(M.orbitDays(M.MOON.meanDist)).toBeCloseTo(27.3, 0);
    expect(M.shutterText(M.moonShutter(11, 100, 0))).toBe("1/100 s");
    // The Sun is overhead on the eastern half at first quarter.
    expect(M.subsolarLon(90)).toBe(90);
  });
});
