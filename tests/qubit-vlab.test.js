import { describe, expect, it, vi } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
import * as L from "@/lib/qubit/vlab.js";
import { BENCH_TOOLS, VLAB_TOOLS } from "@/lib/qubit-tools-vlab.js";
import { VLAB_SEO } from "@/lib/qubit-seo/tools-vlab.js";
import { LABS } from "@/components_qubittools/tools/simulator_tools/bench-specs.jsx";
import { EXPERIMENTS, accepts, resultRight, shown } from "@/components_qubittools/tools/vlab_tools/experiments.js";
import Instrument from "@/components_qubittools/tools/vlab_tools/instruments.jsx";

// The components are written for Next's automatic JSX; here they need React in scope.
vi.stubGlobal("React", React);
const html = (el) => renderToString(el);

describe("virtual labs and their simulators", () => {
  it("each have a screen and page text", () => {
    expect(VLAB_TOOLS).toHaveLength(20);
    expect(Object.keys(LABS).sort()).toEqual(BENCH_TOOLS.map((t) => t.id).sort());
    expect(Object.keys(EXPERIMENTS).map((b) => `${b}-virtual-lab`).sort()).toEqual(VLAB_TOOLS.map((t) => t.id).sort());
    for (const t of [...VLAB_TOOLS, ...BENCH_TOOLS]) for (const [q, a] of VLAB_SEO[t.id].faq) { expect(q, t.id).toMatch(/\?$/); expect(a.length, t.id).toBeGreaterThan(20); }
  });
  it("draw every simulator at its lowest, starting and highest settings", () => {
    for (const [id, lab] of Object.entries(LABS)) {
      const starts = Object.fromEntries(lab.c.map((c) => [c.k, c.d]));
      const tries = [starts, ...["min", "max"].map((end) => Object.fromEntries(lab.c.map((c) => [c.k, c.options ? c.options.at(end === "min" ? 0 : -1)[0] : c[end]])))];
      for (const v of tries) {
        expect(JSON.stringify([lab.read(v), lab.row(v)]), id).not.toMatch(/undefined|NaN|null/);
        expect(html(React.createElement("svg", null, lab.scene(v, 1.5))), id).not.toMatch(/NaN|undefined/);
      }
    }
  });
  it("can each be finished by a student who reads carefully", () => {
    for (const [base, exp] of Object.entries(EXPERIMENTS)) {
      const bench = LABS[`${base}-simulator`], rows = [];
      exp.steps.forEach((step, i) => {
        let v = step.v;
        if (step.adjust) {
          // The knob must have a position that counts, and must not already be there.
          const { k, min, max, step: by, ok } = step.adjust;
          expect(ok(v), `${base} step ${i + 1} starts solved`).toBe(false);
          let found = null;
          for (let x = min; x <= max + 1e-9 && found == null; x += by) if (ok({ ...v, [k]: Number(x.toFixed(2)) })) found = Number(x.toFixed(2));
          expect(found, `${base} step ${i + 1} cannot be done`).not.toBeNull();
          v = { ...v, [k]: found };
        }
        expect(html(React.createElement("svg", null, bench.scene(v, 1))), base).not.toMatch(/NaN|undefined/);
        const read = shown(exp, i, v), typed = read.kind === "choice" ? read.answer : String(read.value);
        expect(accepts(read, typed), `${base} step ${i + 1}`).toBe(true);
        if (read.kind === "choice") expect(read.options, base).toContain(read.answer);
        else {
          expect(accepts(read, ""), base).toBe(false);
          expect(accepts(read, String(read.value + read.step * 3)), base).toBe(false);
          if (read.kind === "dial") expect(read.value >= read.min && read.value <= read.max, `${base} off the dial: ${read.value}`).toBe(true);
          expect(html(React.createElement(Instrument, { read })), base).not.toMatch(/NaN|undefined/);
        }
        const value = read.kind === "choice" ? read.answer : read.value;
        rows.push({ v, r: value });
        expect(JSON.stringify(exp.cols(v, value, i)), base).not.toMatch(/undefined|NaN|null|Infinity/);
      });
      const truth = exp.result.value(rows);
      expect(Number.isFinite(truth), base).toBe(true);
      expect(resultRight(exp.result, truth, String(Number(truth.toFixed(3)))), base).toBe(true);
      expect(exp.viva, base).toHaveLength(3);
    }
  });
  it("give results close to the textbook from their own readings", () => {
    const result = (base) => { const exp = EXPERIMENTS[base]; return exp.result.value(exp.steps.map((s, i) => ({ v: s.v, r: shown(exp, i, s.v).value }))); };
    expect(result("simple-pendulum")).toBeCloseTo(9.8, 0);
    expect(result("hookes-law")).toBeCloseTo(25, 0);
    expect(result("convex-lens")).toBeCloseTo(15, 0);
    expect(result("refraction-snells-law")).toBeCloseTo(1.5, 1);
    expect(result("ohms-law")).toBeCloseTo(20, 0);
  });
  it("get textbook answers", () => {
    expect(L.pendulumPeriod(1, 9.81)).toBeCloseTo(2.007, 2);
    expect(L.lens(15, 30)).toMatchObject({ v: 30, m: -1 });
    expect(L.refract(30, 1, 1.5).angle).toBeCloseTo(19.47, 1);
    expect(L.refract(60, 1.5, 1).angle).toBeNull();
    expect(L.ohm(6, 10)).toBe(0.6);
    expect(L.network(9, 10, 20, "parallel").total).toBeCloseTo(6.667, 2);
    expect(L.bridge(100, 100, 47, 47).balanced).toBe(true);
    expect(L.titration(0.1, 25, 0.1, 25).ph).toBeCloseTo(7, 5);
    expect(L.pressure(1, 0, 22.414)).toBeCloseTo(101.3, 0);
  });
});
