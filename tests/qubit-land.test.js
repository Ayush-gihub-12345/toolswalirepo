import { describe, expect, it, vi } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
import * as L from "@/lib/qubit/land.js";
import { LAND_SUBS, LAND_TOOLS } from "@/lib/qubit-tools-land.js";
import { LAND_SEO } from "@/lib/qubit-seo/tools-land.js";
import LandTool, { screenOf } from "@/components_qubittools/tools/land_tools/land-tools.jsx";

vi.mock("@/components_qubittools/utils.js", () => ({ copyText: async () => {}, saveBlob: () => {} }));
vi.stubGlobal("React", React);
const at = (n, f, t, place) => L.convert(n, f, t, L.region(place));

describe("land units", () => {
  it("open every page, with its own text", () => {
    const subs = new Set(LAND_SUBS.map((s) => s.id));
    for (const t of LAND_TOOLS) {
      expect(subs.has(t.sub), t.id).toBe(true); expect(screenOf(t.id), t.id).toBeTruthy();
      expect(renderToString(React.createElement(LandTool, { id: t.id })), t.id).not.toMatch(/undefined|NaN|\[object/);
      expect(JSON.stringify(LAND_SEO[t.id]), t.id).not.toMatch(/undefined|NaN|–/); expect(LAND_SEO[t.id].steps, t.id).toHaveLength(3);
    }
    for (const s of subs) expect(LAND_TOOLS.some((t) => t.sub === s), s).toBe(true);
  });
  it("know the sizes used in each place", () => {
    expect(at(1, "acre", "bigha", "up")).toBeCloseTo(1.6, 6); expect(at(1, "bigha", "gaj", "up")).toBe(3025); expect(at(1, "acre", "bigha", "hp")).toBeCloseTo(5, 6); expect(at(1, "acre", "bigha", "delhi")).toBeCloseTo(4.8, 6);
    expect(at(1, "bigha", "guntha", "gujarat")).toBe(16); expect(at(1, "bigha", "katha", "bihar")).toBe(20); expect(at(1, "katha", "dhur", "bihar")).toBe(20); expect(at(1, "katha", "decimal", "bihar")).toBeCloseTo(3.125, 6);
    expect(at(1, "bigha", "katha", "assam")).toBe(5); expect(at(1, "bigha", "lessa", "assam")).toBe(100); expect(at(1, "katha", "chatak", "wb")).toBe(16); expect(at(1, "bigha", "decimal", "wb")).toBeCloseTo(33.06, 2);
    expect(at(1, "acre", "kanal", "punjab")).toBe(8); expect(at(1, "kanal", "marla", "punjab")).toBe(20); expect(at(1, "marla", "sarsai", "punjab")).toBe(9); expect(at(1, "acre", "guntha", "mh")).toBe(40);
    expect(at(1, "ropani", "sqm", "nepal")).toBeCloseTo(508.74, 1); expect(at(1, "bigha", "sqm", "nepal")).toBeCloseTo(6772.6, 0); expect(at(1, "acre", "perch", "britain")).toBe(160); expect(at(1, "township", "section", "usa")).toBe(36); expect(at(1, "hectare", "acre", "usa")).toBeCloseTo(2.4711, 4);
  });
  it("carry areas in steps, whose sizes agree with the units", () => {
    for (const [id, s] of Object.entries(L.STEPS)) for (const p of s.places) s.per.forEach((n, i) => expect(at(1, s.units[i], s.units[i + 1], p), `${id} ${p}`).toBeCloseTo(n, 6));
    const per = [20, 20]; expect(L.toSteps(L.toSmall([3, 12, 5], per) + L.toSmall([1, 15, 18], per), per)).toEqual([5, 8, 3]); expect(L.toSteps(L.toSmall([1.5, 0, 0], per), per)).toEqual([1, 10, 0]); expect(L.toSteps(L.toSmall([0.1, 0.2, 0], per), per)).toEqual([0, 2, 4]);
  });
  it("say an area in a sensible unit", () => { expect(L.mainUnit(9745, L.region("up"))).toBe("bigha"); expect(L.mainUnit(500, L.region("up"))).toBe("biswa"); expect(L.mainUnit(5, L.region("mh"))).toBe("sqft"); expect(L.usual(L.region("mh"))).toBe("guntha"); expect(L.usual(L.region("usa"))).toBe("acre"); });
  it("measure plots", () => {
    expect(L.fourSides(30, 40, 30, 40, 50)).toMatchObject({ area: 1200, exact: true }); expect(L.threeSides(3, 4, 5)).toBe(6);
    const lean = L.fourSides(100, 100, 100, 100, 120), flat = L.fourSides(100, 100, 100, 100, 0); expect(lean.area).toBeCloseTo(9600, 6); expect(flat).toMatchObject({ area: 10000, exact: false, most: 10000 });
    lean.corners.forEach((p, i) => { const q = lean.corners[(i + 1) % 4]; expect(Math.hypot(p[0] - q[0], p[1] - q[1])).toBeCloseTo(100, 6); });
    expect(() => L.fourSides(10, 10, 10, 10, 50)).toThrow(); expect(() => L.fourSides(100, 10, 10, 10, 0)).toThrow(); expect(() => L.threeSides(1, 1, 5)).toThrow();
  });
  it("read shares and American descriptions", () => {
    expect(["1/4", "25%", "0.25", "3"].map(L.share)).toEqual([0.25, 0.25, 0.25, 3]); expect(() => L.share("half")).toThrow(); expect(() => L.share("1/0")).toThrow();
    expect(L.aliquot("NE1/4 of the SW1/4")).toMatchObject({ acres: 40, box: [0.25, 0.5, 0.25, 0.25] }); expect(L.aliquot("N½ NW¼").acres).toBe(80); expect(L.aliquot("N/2 of SE/4").box).toEqual([0.5, 0.5, 0.5, 0.25]); expect(() => L.aliquot("N1/4")).toThrow(/usual/); expect(() => L.aliquot("Lot 4")).toThrow();
  });
});
