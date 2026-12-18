import { describe, expect, it } from "vitest";
import * as D from "../src/lib/qubit/distributions.js";
import { seededRng } from "../src/lib/qubit/probability.js";

const close = (a, b, tol = 1e-6) => expect(Math.abs(a - b)).toBeLessThan(tol);

describe("special functions", () => {
  it("incomplete gamma and beta match known values", () => {
    close(D.gammaP(1, 1), 1 - Math.exp(-1), 1e-12);
    close(D.betaI(0.5, 2, 3), 0.6875, 1e-12);
    close(D.betaI(0.5, 2, 5), 57 / 64, 1e-12);
  });
  it("chi-square and t quantiles match tables", () => {
    close(D.chiSquareInv(0.95, 1), 3.841459, 1e-5);
    close(D.chiSquareInv(0.95, 8), 15.50731, 1e-4);
    close(D.chiSquareSf(3.841459, 1), 0.05, 1e-6);
    close(D.tInv(0.975, 10), 2.228139, 1e-5);
    close(D.tInv(0.975, 30), 2.042272, 1e-5);
    close(D.tCdf(0, 5), 0.5, 1e-12);
  });
});

describe("parsing", () => {
  it("reads numbers separated by anything", () => {
    expect(D.parseData("1, 2;3\n4  5.5 -6 1e2")).toEqual([1, 2, 3, 4, 5.5, -6, 100]);
  });
  it("names the piece that is not a number", () => {
    expect(() => D.parseData("1 2 x3")).toThrow('"x3" is not a number');
    expect(() => D.parseData("")).toThrow();
    expect(() => D.parseData("5", { min: 2 })).toThrow("at least 2");
  });
});

describe("box plot", () => {
  it("finds quartiles by halves and finds outliers", () => {
    const b = D.boxStats([1, 2, 3, 4, 5, 6, 7, 8, 9, 100]);
    expect([b.q1, b.median, b.q3, b.iqr]).toEqual([3, 5.5, 8, 5]);
    expect(b.outliers).toEqual([100]);
    expect(b.whiskerHigh).toBe(9);
  });
  it("odd counts leave the middle out of both halves", () => {
    const b = D.boxStats([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect([b.q1, b.q3]).toEqual([2.5, 7.5]);
    const c = D.boxStats([1, 2, 3, 4, 5, 6, 7, 8, 9], { method: "inclusive" });
    expect([c.q1, c.q3]).toEqual([3, 7]);
  });
  it("works for a single value", () => {
    const b = D.boxStats([4]);
    expect([b.min, b.median, b.max, b.outliers.length]).toEqual([4, 4, 4, 0]);
  });
});

describe("classes and frequencies", () => {
  it("class width rounds up at the data's precision", () => {
    const c = D.classWidth({ min: 1, max: 100, classes: 5 });
    expect(c.width).toBe(20);
    expect(c.rows[0]).toMatchObject({ lo: 1, hi: 20 });
    expect(c.rows[4].hi).toBe(100);
    expect(D.classWidth({ min: 0, max: 100, classes: 5 }).width).toBe(21);
    expect(D.classWidth({ min: 0.5, max: 4.5, classes: 3, decimals: 1 }).width).toBe(1.4);
  });
  it("bins are open on the right except the last", () => {
    const data = [1, 2, 2, 3, 3, 3, 4, 4, 4, 4];
    const edges = D.makeEdges(data, { mode: "count", count: 3 });
    expect(edges).toEqual([1, 2, 3, 4]);
    expect(D.binCounts(data, edges)).toEqual([1, 2, 7]);
    const rows = D.frequencyRows(data, edges);
    close(rows[2].rel, 0.7, 1e-12);
    expect(rows[2].cum).toBe(10);
  });
  it("makes bins by width and covers the largest value", () => {
    expect(D.makeEdges([0, 9.5, 20], { mode: "width", width: 5 })).toEqual([0, 5, 10, 15, 20]);
    expect(D.makeEdges([3, 3, 3], { mode: "count", count: 4 })).toEqual([2.5, 3.5]);
    expect(() => D.makeEdges([0, 1000], { mode: "width", width: 1 })).toThrow("wider");
  });
  it("counts categories", () => {
    const r = D.categoryCounts("red, blue\nred; green, red");
    expect(r.n).toBe(5);
    expect(r.rows[0]).toMatchObject({ label: "red", freq: 3, cum: 3 });
    close(r.rows[2].cumRel, 1, 1e-12);
  });
  it("stem and leaf", () => {
    const s = D.stemLeaf([12, 15, 21, 34, 34]);
    expect(s.rows).toEqual([{ stem: 1, leaves: [2, 5] }, { stem: 2, leaves: [1] }, { stem: 3, leaves: [4, 4] }]);
    expect(D.stemLeaf([1.2, 1.5, 3.4], { unit: 0.1 }).rows[0]).toEqual({ stem: 1, leaves: [2, 5] });
  });
  it("pie slices add to 360 degrees", () => {
    const s = D.pieSlices([{ label: "a", value: 1 }, { label: "b", value: 3 }]);
    expect(s.map((x) => x.deg)).toEqual([90, 270]);
    expect(s[1].start).toBe(90);
    expect(() => D.pieSlices([{ label: "a", value: 0 }])).toThrow();
    expect(D.parseLabelled("Apples 12\nRed pears, 3.5")).toEqual([{ label: "Apples", value: 12 }, { label: "Red pears", value: 3.5 }]);
  });
});

describe("Benford's law", () => {
  it("powers of two follow it", () => {
    const data = Array.from({ length: 1000 }, (_, i) => 2 ** (i + 1));
    const b = D.benford(data);
    expect(b.n).toBe(1000);
    expect(b.mad).toBeLessThan(0.006);
    expect(b.p).toBeGreaterThan(0.05);
    close(b.rows[0].expected, 0.30103, 1e-5);
  });
  it("all-same leading digit fails and zeros are skipped", () => {
    const b = D.benford([0, 100, 150, 1999, 12, 1.2, -13]);
    expect(b.skipped).toBe(1);
    expect(b.rows[0].count).toBe(6);
    expect(b.conformity).toBe("Nonconformity");
  });
});

describe("chi-square", () => {
  it("goodness of fit", () => {
    const r = D.chiSquareFit([20, 30, 50], [1, 1, 1]);
    close(r.chi, 14, 1e-9);
    expect(r.df).toBe(2);
    close(r.p, Math.exp(-7), 1e-9);
    expect(() => D.chiSquareFit([1, 2], [1, 2, 3])).toThrow("2 observed");
    expect(() => D.chiSquareFit([5, 5], [0, 1])).toThrow();
  });
  it("independence", () => {
    const r = D.chiSquareIndependence([[10, 20], [30, 40]]);
    close(r.chi, 4 / 12 + 4 / 18 + 4 / 28 + 4 / 42, 1e-9);
    expect(r.df).toBe(1);
    close(r.p, 0.3730, 1e-3);
    expect(() => D.chiSquareIndependence([[1, 0], [2, 0]])).toThrow();
    expect(() => D.chiSquareIndependence([[1, 2]])).toThrow();
  });
});

describe("intervals and effect size", () => {
  it("mean interval with t and z", () => {
    const t = D.meanInterval({ mean: 50, sd: 10, n: 25, conf: 0.95 });
    close(t.crit, 2.063899, 1e-5);
    close(t.moe, 4.127798, 1e-4);
    const z = D.meanInterval({ mean: 50, sd: 10, n: 25, conf: 0.95, sdKnown: true });
    close(z.moe, 1.959964 * 2, 1e-5);
  });
  it("proportion interval", () => {
    const w = D.proportionInterval({ x: 40, n: 100, method: "wald" });
    close(w.moe, 1.959964 * Math.sqrt(0.4 * 0.6 / 100), 1e-6);
    const s = D.proportionInterval({ x: 0, n: 20 });
    expect(s.lower).toBe(0);
    expect(s.upper).toBeGreaterThan(0.1);
    expect(() => D.proportionInterval({ x: 5, n: 3 })).toThrow();
  });
  it("Cohen's d and Hedges' g", () => {
    const e = D.effectSize({ m1: 10, s1: 2, n1: 30, m2: 8, s2: 2, n2: 30 });
    close(e.d, 1, 1e-12);
    close(e.g, 1 - 3 / 231, 1e-9);
    close(e.r, 1 / Math.sqrt(5), 1e-9);
    expect(e.size).toBe("large");
    expect(() => D.effectSize({ m1: 1, s1: 0, n1: 5, m2: 2, s2: 0, n2: 5 })).toThrow();
  });
});

describe("continuous distributions", () => {
  it("normal", () => {
    const n = D.normalDist(100, 15);
    close(D.continuousProbability(n, "lt", 115), 0.841345, 1e-6);
    close(D.continuousProbability(n, "between", 85, 115), 0.682689, 1e-6);
    close(D.continuousProbability(n, "outside", 85, 115), 0.317311, 1e-6);
    close(D.normalDist(0, 1).quantile(0.975), 1.959964, 1e-5);
    expect(() => D.normalDist(0, 0)).toThrow();
  });
  it("lognormal, exponential, uniform", () => {
    const l = D.lognormalDist(0, 1);
    close(l.cdf(1), 0.5, 1e-9);
    close(l.mean, Math.exp(0.5), 1e-9);
    close(l.quantile(0.5), 1, 1e-9);
    const e = D.exponentialDist(2);
    close(e.cdf(1), 1 - Math.exp(-2), 1e-12);
    close(e.quantile(e.cdf(0.7)), 0.7, 1e-12);
    const u = D.uniformDist(2, 10);
    close(D.continuousProbability(u, "between", 3, 7), 0.5, 1e-12);
    close(u.variance, 64 / 12, 1e-12);
  });
  it("beta, weibull, rayleigh", () => {
    const b = D.betaDist(2, 5);
    close(b.cdf(0.5), 57 / 64, 1e-12);
    close(b.mean, 2 / 7, 1e-12);
    close(b.mode, 0.2, 1e-12);
    close(b.quantile(b.cdf(0.3)), 0.3, 1e-9);
    const w = D.weibullDist(2, 1);
    close(w.cdf(1), 1 - Math.exp(-1), 1e-12);
    close(w.mean, 0.886227, 1e-6);
    const r = D.rayleighDist(1);
    close(r.cdf(1), 1 - Math.exp(-0.5), 1e-12);
    close(r.mean, 1.253314, 1e-6);
  });
  it("a density integrates to about 1", () => {
    for (const d of [D.normalDist(0, 1), D.betaDist(2, 3), D.weibullDist(1.5, 2), D.lognormalDist(0, 0.5)]) {
      const c = D.curve(d.pdf, d.view[0] === -Infinity ? -8 : d.view[0], d.view[1] * 1.5 + 5, 4000);
      let area = 0;
      for (let i = 1; i < c.xs.length; i++) area += ((c.ys[i] + c.ys[i - 1]) / 2) * (c.xs[i] - c.xs[i - 1]);
      expect(area).toBeGreaterThan(0.97);
      expect(area).toBeLessThan(1.001);
    }
  });
});

describe("discrete distributions", () => {
  it("binomial", () => {
    const b = D.binomialDist(10, 0.5);
    close(b.pmf(5), 0.24609375, 1e-12);
    close(D.discreteProbability(b, "lte", 5), 0.623046875, 1e-12);
    close(D.discreteProbability(b, "gte", 8), 56 / 1024, 1e-12);
    close(D.discreteProbability(b, "between", 3, 5), (120 + 210 + 252) / 1024, 1e-12);
    expect(b.mode).toBe(5);
    expect(() => D.binomialDist(5, 1.5)).toThrow();
    expect(D.binomialDist(5, 0).pmf(0)).toBe(1);
    expect(D.binomialDist(5, 1).pmf(5)).toBe(1);
  });
  it("poisson", () => {
    const p = D.poissonDist(3);
    close(p.pmf(2), 0.2240418, 1e-7);
    close(D.discreteProbability(p, "lte", 2), 0.4231901, 1e-7);
    close(D.discreteProbability(p, "gt", 2), 1 - 0.4231901, 1e-7);
  });
  it("geometric and negative binomial", () => {
    const g = D.geometricDist(0.2);
    close(g.pmf(3), 0.8 * 0.8 * 0.2, 1e-12);
    close(D.discreteProbability(g, "lte", 3), 1 - 0.8 ** 3, 1e-12);
    expect(g.mean).toBe(5);
    const n = D.negativeBinomialDist(3, 0.5);
    close(n.pmf(5), 6 / 32, 1e-12);
    expect(n.pmf(2)).toBe(0);
    close(D.discreteProbability(n, "lte", 40), 1, 1e-6);
  });
  it("hypergeometric", () => {
    const h = D.hypergeometricDist(50, 5, 10);
    close(h.pmf(1), 0.431, 1e-3);
    close(D.discreteProbability(h, "between", 0, 5), 1, 1e-9);
    close(h.mean, 1, 1e-12);
    expect(() => D.hypergeometricDist(10, 12, 3)).toThrow("K cannot");
    expect(() => D.hypergeometricDist(10, 5, 11)).toThrow("sample");
  });
  it("tables and quantiles", () => {
    const b = D.binomialDist(4, 0.5);
    const t = D.pmfTable(b, 0, 4);
    expect(t.map((r) => r.k)).toEqual([0, 1, 2, 3, 4]);
    close(t[2].cdf, 11 / 16, 1e-12);
    close(t[2].sf, 11 / 16, 1e-12);
    expect(D.discreteQuantile(b, 0.5)).toBe(2);
  });
});

describe("normal approximation and sampling", () => {
  it("the continuity correction gets closer to the exact answer", () => {
    const r = D.continuityCorrection({ family: "binomial", n: 20, p: 0.5, kind: "lte", a: 8 });
    close(r.exact, 0.2517223, 1e-6);
    expect(Math.abs(r.errCorrected)).toBeLessThan(Math.abs(r.errPlain));
    expect(r.okRule).toBe(true);
    const e = D.continuityCorrection({ family: "poisson", lam: 12, kind: "eq", a: 12 });
    expect(Math.abs(e.corrected - e.exact)).toBeLessThan(0.005);
  });
  it("sampling distribution of a mean and a proportion", () => {
    const s = D.samplingMean({ mu: 100, sigma: 15, n: 25 });
    close(s.se, 3, 1e-12);
    close(s.total.mean, 2500, 1e-9);
    close(s.total.sd, 75, 1e-9);
    const f = D.samplingMean({ mu: 100, sigma: 15, n: 25, population: 100 });
    close(f.se, 3 * Math.sqrt(75 / 99), 1e-12);
    const p = D.samplingProportion({ p: 0.4, n: 100 });
    close(p.se, Math.sqrt(0.24 / 100), 1e-12);
    expect(p.normalOk).toBe(true);
    expect(D.samplingProportion({ p: 0.01, n: 100 }).normalOk).toBe(false);
    expect(() => D.samplingProportion({ p: 1, n: 5 })).toThrow();
  });
  it("simulated means spread like sigma over root n", () => {
    const s = D.simulateMeans({ population: "exponential", n: 30, samples: 4000 }, seededRng(7));
    expect(s.means).toHaveLength(4000);
    expect(Math.abs(s.simSd - s.theorySe) / s.theorySe).toBeLessThan(0.08);
    expect(Math.abs(s.simMean - 1)).toBeLessThan(0.05);
    expect(() => D.simulateMeans({ population: "nope", n: 3, samples: 100 })).toThrow();
  });
});

describe("empirical rule, growth, control charts, SMp(x)", () => {
  it("empirical rule", () => {
    const r = D.empiricalRule({ mean: 100, sd: 15 });
    expect(r[1]).toMatchObject({ lower: 70, upper: 130, rule: 0.95 });
    close(r[1].exact, 0.9545, 1e-4);
  });
  it("growth", () => {
    const g = D.exponentialGrowth({ x0: 100, rate: 10, t: 2 });
    close(g.value, 121, 1e-9);
    close(g.doubling, Math.LN2 / Math.log(1.1), 1e-9);
    close(D.exponentialGrowth({ x0: 1, rate: 100, t: 3, continuous: true }).value, Math.exp(3), 1e-9);
    close(D.growthTime({ x0: 100, x1: 200, rate: 100 }), 1, 1e-12);
    expect(() => D.growthTime({ x0: 100, x1: 50, rate: 5 })).toThrow();
    expect(() => D.exponentialGrowth({ x0: 5, rate: -100, t: 1 })).toThrow();
  });
  it("control limits", () => {
    const a = D.controlLimits({ kind: "xbar-sigma", center: 50, sigma: 6, n: 9 });
    expect([a.ucl, a.lcl]).toEqual([56, 44]);
    const p = D.controlLimits({ kind: "p", center: 0.1, n: 100 });
    close(p.ucl, 0.19, 1e-12);
    close(p.lcl, 0.01, 1e-12);
    expect(D.controlLimits({ kind: "p", center: 0.02, n: 50 }).lcl).toBe(0);
    const r = D.controlLimits({ kind: "xbar-r", center: 20, rbar: 2, n: 5 });
    close(r.ucl, 20 + 0.577 * 2, 1e-12);
    close(r.range.ucl, 2.114 * 2, 1e-12);
    const c = D.controlLimits({ kind: "c", center: 9 });
    expect([c.ucl, c.lcl]).toEqual([18, 0]);
    expect(() => D.controlLimits({ kind: "xbar-r", center: 1, rbar: 1, n: 11 })).toThrow();
  });
  it("SMp(x) of a triangle", () => {
    const s = D.smpx({ xmin: 0, xmax: 2, ml: 1, p1: 1, p2: 1, max: 1 });
    close(s.area, 1, 1e-6);
    close(s.mean, 1, 1e-6);
    close(s.variance, 1 / 6, 1e-5);
    expect(s.f(0.5)).toBe(0.5);
    expect(s.f(3)).toBe(0);
    close(s.cdfAt(1), 0.5, 1e-5);
    expect(() => D.smpx({ xmin: 0, xmax: 2, ml: 3, p1: 1, p2: 1, max: 1 })).toThrow();
  });
});
