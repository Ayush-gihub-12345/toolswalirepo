"use client";

import { useState } from "react";
import * as P from "@/lib/qubit/probability.js";
import * as D from "@/lib/qubit/distributions.js";
import { Calc } from "./prob-kit.jsx";
import { CurvePlot, BarsPlot, HistPlot } from "./dist-plots.jsx";
import { Panel, ErrorNote } from "../../kit.jsx";

// The distribution calculators: one builder for the continuous ones, one for the counting ones, then each family is
// only its parameters and how to make the distribution from them. Plus the tools that sit beside them (inverse normal,
// continuity correction, sampling distributions and the central limit theorem).

const { fmt, pct } = P;
const opts = (list) => list.map(([value, label]) => ({ value, label }));
const num = (x, d = 6) => fmt(x, d);
const share = (x) => pct(x, 6);

const CONT_MODES = opts([["lt", "Below: P(X ≤ x)"], ["gt", "Above: P(X ≥ x)"], ["between", "Between: P(x₁ ≤ X ≤ x₂)"], ["outside", "Outside x₁ and x₂"], ["quantile", "Find x for a chance (inverse)"]]);

function contHeadline(mode, a, b, pr) {
  const lo = Math.min(a, b), hi = Math.max(a, b);
  const label = { lt: `P(X ≤ ${num(a, 5)})`, gt: `P(X ≥ ${num(a, 5)})`, between: `P(${num(lo, 5)} ≤ X ≤ ${num(hi, 5)})`, outside: `P(X < ${num(lo, 5)} or X > ${num(hi, 5)})` }[mode];
  return { label, value: share(pr), note: `As a decimal: ${num(pr, 8)}` };
}

function contShades(mode, a, b) {
  const lo = Math.min(a, b), hi = Math.max(a, b);
  return { lt: [{ from: -Infinity, to: a }], gt: [{ from: a, to: Infinity }], between: [{ from: lo, to: hi }], outside: [{ from: -Infinity, to: lo }, { from: hi, to: Infinity }] }[mode];
}

const statRows = (d) => [["Mean", num(d.mean)], ["Variance", num(d.variance)], ["Standard deviation", num(Math.sqrt(d.variance))], ["Median", d.median === undefined ? "n/a" : num(d.median)], ...(d.mode === null || d.mode === undefined ? [] : [["Mode", num(d.mode)]])];

/** A calculator for a continuous distribution. `make(values)` returns the distribution; `extra(values, d)` may add rows. */
function continuous({ name, title, params, make, extra, examples = [], xDef = ["1", "2"], notes = [] }) {
  const fields = [
    ...params,
    { key: "mode", label: "What do you want to find?", type: "select", def: "lt", wide: true, options: CONT_MODES },
    { key: "x", label: (v) => (v.mode === "between" || v.mode === "outside" ? "x₁ (lower)" : "x"), type: "num", def: xDef[0], show: (v) => v.mode !== "quantile" },
    { key: "x2", label: "x₂ (upper)", type: "num", def: xDef[1], show: (v) => v.mode === "between" || v.mode === "outside" },
    { key: "p", label: "Chance P(X ≤ x)", type: "prob", def: "95%", show: (v) => v.mode === "quantile" },
  ];
  const compute = (v) => {
    const d = make(v), [from, to] = d.view;
    const rows = [];
    let headline, shades = [], marks = [];
    if (v.mode === "quantile") {
      if (!(v.p > 0 && v.p < 1)) throw new Error("Use a chance above 0 and below 1.");
      const x = d.quantile(v.p);
      headline = { label: `x where P(X ≤ x) = ${pct(v.p, 6)}`, value: num(x, 8) };
      shades = [{ from: -Infinity, to: x }];
      marks = [{ x, label: `x = ${num(x, 4)}` }];
    } else {
      const pr = D.continuousProbability(d, v.mode, v.x, v.mode === "between" || v.mode === "outside" ? v.x2 : v.x);
      headline = contHeadline(v.mode, v.x, v.x2, pr);
      shades = contShades(v.mode, v.x, v.x2);
      marks = [{ x: v.x }, ...(v.mode === "between" || v.mode === "outside" ? [{ x: v.x2 }] : [])];
      rows.push(["Density at x" + (v.mode === "between" || v.mode === "outside" ? "₁" : ""), num(d.pdf(v.x), 6)]);
      rows.push(["Chance of the opposite", share(1 - pr)]);
      if (extra) rows.push(...extra(v, d));
    }
    rows.push(...statRows(d));
    return { headline, rows, plot: <CurvePlot fn={d.pdf} from={from} to={to} shades={shades} marks={marks} label={`${title} curve`} />, notes };
  };
  return function Component() { return <Calc name={name} fields={fields} compute={compute} examples={examples} />; };
}

const COUNT_MODES = opts([["eq", "Exactly: P(X = k)"], ["lte", "At most: P(X ≤ k)"], ["lt", "Fewer than: P(X < k)"], ["gte", "At least: P(X ≥ k)"], ["gt", "More than: P(X > k)"], ["between", "Between: P(k₁ ≤ X ≤ k₂)"]]);

const eventTest = (kind, a, b) => (k) => ({ eq: k === a, lte: k <= a, lt: k < a, gte: k >= a, gt: k > a, between: k >= Math.min(a, b) && k <= Math.max(a, b) }[kind]);

/** A calculator for a distribution of counts. `make(values)` returns the distribution. */
function discrete({ name, title, params, make, kLabel = "k", examples = [], kDef = ["3", "5"], notes = [], extra }) {
  const fields = [
    ...params,
    { key: "mode", label: "What do you want to find?", type: "select", def: "eq", wide: true, options: COUNT_MODES },
    { key: "k", label: (v) => (v.mode === "between" ? `${kLabel}₁ (lower)` : kLabel), type: "int", def: kDef[0] },
    { key: "k2", label: `${kLabel}₂ (upper)`, type: "int", def: kDef[1], show: (v) => v.mode === "between" },
  ];
  const compute = (v) => {
    const d = make(v);
    const a = v.k, b = v.mode === "between" ? v.k2 : v.k, lo = Math.min(a, b), hi = Math.max(a, b);
    const pr = D.discreteProbability(d, v.mode, a, b);
    let [from, to] = d.view;
    if (hi - lo < 150) { from = Math.min(from, lo); to = Math.max(to, hi); }
    from = Math.max(d.lo, from); to = d.hi === null ? to : Math.min(d.hi, to);
    if (to - from > 150) { from = Math.max(d.lo, d.view[0]); to = Math.min(d.hi ?? Infinity, d.view[1]); if (to - from > 150) to = from + 150; }
    const table = D.pmfTable(d, from, to, 160), inEvent = eventTest(v.mode, a, b);
    const label = { eq: `P(X = ${a})`, lte: `P(X ≤ ${a})`, lt: `P(X < ${a})`, gte: `P(X ≥ ${a})`, gt: `P(X > ${a})`, between: `P(${lo} ≤ X ≤ ${hi})` }[v.mode];
    return {
      headline: { label, value: share(pr), note: `As a decimal: ${num(pr, 8)}${pr > 0 && pr < 1 ? `. ${P.oneIn(pr)}` : ""}` },
      rows: [["Chance of the opposite", share(1 - pr)], ...(extra ? extra(v, d) : []), ["Mean", num(d.mean)], ["Variance", num(d.variance)], ["Standard deviation", num(Math.sqrt(d.variance))], ["Most likely value (mode)", num(d.mode)]],
      plot: <BarsPlot items={table.map((r) => ({ label: String(r.k), y: r.p, hl: inEvent(r.k) }))} xLabel={kLabel} yLabel="Chance" label={`${title} chances`} />,
      tables: [{ title: "Chances near your value", head: [kLabel, `P(X = ${kLabel})`, `P(X ≤ ${kLabel})`, `P(X ≥ ${kLabel})`], rows: table.slice(0, 100).map((r) => [String(r.k), num(r.p, 6), num(r.cdf, 6), num(r.sf, 6)]) }],
      notes,
    };
  };
  return function Component() { return <Calc name={name} fields={fields} compute={compute} examples={examples} />; };
}

// ─── Continuous families ───────────────────────────────────────────────────────
export const NormalDistribution = continuous({
  name: "normal-distribution", title: "Normal distribution",
  params: [{ key: "mu", label: "Mean (μ)", type: "num", def: "100" }, { key: "s", label: "Standard deviation (σ)", type: "num", def: "15", min: 0 }],
  make: (v) => D.normalDist(v.mu, v.s), xDef: ["115", "130"],
  extra: (v, d) => [["Z-score of x" + (v.mode === "between" || v.mode === "outside" ? "₁" : ""), num((v.x - v.mu) / v.s, 6)], ...(v.mode === "between" || v.mode === "outside" ? [["Z-score of x₂", num((v.x2 - v.mu) / v.s, 6)]] : [])],
  examples: [{ label: "IQ below 115", values: { mu: "100", s: "15", mode: "lt", x: "115" } }, { label: "Within 1 SD", values: { mu: "0", s: "1", mode: "between", x: "-1", x2: "1" } }, { label: "Top 5% cut-off", values: { mu: "0", s: "1", mode: "quantile", p: "95%" } }],
  notes: ["The area under the curve between two values is the chance of landing there. The curve is symmetric around the mean."],
});

export const LognormalDistribution = continuous({
  name: "lognormal-distribution", title: "Lognormal distribution",
  params: [{ key: "mu", label: "μ (mean of ln X)", type: "num", def: "0" }, { key: "s", label: "σ (standard deviation of ln X)", type: "num", def: "1", min: 0 }],
  make: (v) => D.lognormalDist(v.mu, v.s), xDef: ["2", "5"],
  examples: [{ label: "μ 0, σ 1", values: { mu: "0", s: "1", mode: "lt", x: "2" } }, { label: "Incomes", values: { mu: "10.5", s: "0.6", mode: "between", x: "20000", x2: "60000" } }],
  notes: ["X is lognormal when ln X is normal. μ and σ describe ln X, not X itself, so the mean of X is e^(μ + σ²/2)."],
});

export const ExponentialDistribution = continuous({
  name: "exponential-distribution", title: "Exponential distribution",
  params: [{ key: "by", label: "I know the", type: "select", def: "rate", options: opts([["rate", "Rate (λ)"], ["mean", "Mean waiting time (1/λ)"]]) }, { key: "val", label: (v) => (v.by === "mean" ? "Mean (1/λ)" : "Rate (λ)"), type: "num", def: "0.5" }],
  make: (v) => D.exponentialDist(v.by === "mean" ? 1 / v.val : v.val), xDef: ["2", "5"],
  extra: (v) => [["Rate (λ)", num(v.by === "mean" ? 1 / v.val : v.val)]],
  examples: [{ label: "Rate 0.5, wait ≤ 2", values: { by: "rate", val: "0.5", mode: "lt", x: "2" } }, { label: "Mean 10 minutes", values: { by: "mean", val: "10", mode: "gt", x: "15" } }],
  notes: ["The exponential distribution is memoryless: having waited a while does not change how much longer you wait."],
});

export const UniformDistribution = continuous({
  name: "uniform-distribution", title: "Uniform distribution",
  params: [{ key: "a", label: "Lowest value (a)", type: "num", def: "2" }, { key: "b", label: "Highest value (b)", type: "num", def: "10" }],
  make: (v) => D.uniformDist(v.a, v.b), xDef: ["3", "7"],
  examples: [{ label: "Between 3 and 7", values: { a: "2", b: "10", mode: "between", x: "3", x2: "7" } }, { label: "Standard (0 to 1)", values: { a: "0", b: "1", mode: "lt", x: "0.25" } }],
  notes: ["Every value between a and b is equally likely, so the chance of a range is its length divided by b − a."],
});

export const BetaDistribution = continuous({
  name: "beta-distribution", title: "Beta distribution",
  params: [{ key: "al", label: "Shape α", type: "num", def: "2" }, { key: "be", label: "Shape β", type: "num", def: "5" }],
  make: (v) => D.betaDist(v.al, v.be), xDef: ["0.3", "0.6"],
  examples: [{ label: "α 2, β 5", values: { al: "2", be: "5", mode: "lt", x: "0.5" } }, { label: "Flat (1, 1)", values: { al: "1", be: "1", mode: "between", x: "0.2", x2: "0.7" } }, { label: "U-shape (0.5, 0.5)", values: { al: "0.5", be: "0.5", mode: "lt", x: "0.1" } }],
  notes: ["The beta distribution lives between 0 and 1, so it suits proportions and probabilities."],
});

export const WeibullDistribution = continuous({
  name: "weibull-distribution", title: "Weibull distribution",
  params: [{ key: "k", label: "Shape (k)", type: "num", def: "1.5" }, { key: "lam", label: "Scale (λ)", type: "num", def: "100" }],
  make: (v) => D.weibullDist(v.k, v.lam), xDef: ["80", "150"],
  extra: (v, d) => [["Failure rate (hazard) at x", num(d.hazard(v.x), 6)]],
  examples: [{ label: "Component life", values: { k: "1.5", lam: "100", mode: "gt", x: "120" } }, { label: "k = 1 (exponential)", values: { k: "1", lam: "10", mode: "lt", x: "5" } }],
  notes: ["With k below 1 the failure rate falls over time, at 1 it is constant, and above 1 it rises as things wear out."],
});

export const RayleighDistribution = continuous({
  name: "rayleigh-distribution", title: "Rayleigh distribution",
  params: [{ key: "s", label: "Scale (σ)", type: "num", def: "2", min: 0 }],
  make: (v) => D.rayleighDist(v.s), xDef: ["2", "5"],
  examples: [{ label: "σ 2, below 3", values: { s: "2", mode: "lt", x: "3" } }, { label: "Wind speed", values: { s: "5", mode: "gt", x: "10" } }],
  notes: ["The Rayleigh distribution is the length of a two-dimensional vector whose parts are independent normal numbers with the same σ."],
});

// ─── Counting families ─────────────────────────────────────────────────────────
export const BinomialDistribution = discrete({
  name: "binomial-distribution", title: "Binomial distribution", kLabel: "k (successes)",
  params: [{ key: "n", label: "Number of trials (n)", type: "int", def: "10", min: 0 }, { key: "p", label: "Chance of success each trial (p)", type: "prob", def: "0.5" }],
  make: (v) => D.binomialDist(v.n, v.p), kDef: ["3", "6"],
  examples: [{ label: "5 heads in 10", values: { n: "10", p: "0.5", mode: "eq", k: "5" } }, { label: "At least 8 of 10", values: { n: "10", p: "50%", mode: "gte", k: "8" } }, { label: "Free throws", values: { n: "20", p: "75%", mode: "between", k: "14", k2: "17" } }],
  notes: ["Use it when there are a fixed number of independent trials, each with the same chance of success."],
});

export const PoissonDistribution = discrete({
  name: "poisson-distribution", title: "Poisson distribution", kLabel: "k (events)",
  params: [{ key: "lam", label: "Average number of events (λ)", type: "num", def: "3", min: 0 }],
  make: (v) => D.poissonDist(v.lam), kDef: ["2", "5"],
  examples: [{ label: "Exactly 2 at λ = 3", values: { lam: "3", mode: "eq", k: "2" } }, { label: "5 or more", values: { lam: "3", mode: "gte", k: "5" } }, { label: "Calls per hour", values: { lam: "8", mode: "between", k: "5", k2: "10" } }],
  notes: ["The Poisson distribution counts events in a fixed time or space when they happen independently at a steady average rate."],
});

export const GeometricDistribution = discrete({
  name: "geometric-distribution", title: "Geometric distribution", kLabel: "k (trial number)",
  params: [{ key: "p", label: "Chance of success each trial (p)", type: "prob", def: "0.2" }],
  make: (v) => D.geometricDist(v.p), kDef: ["3", "6"],
  examples: [{ label: "First six on roll 3", values: { p: "1/6", mode: "eq", k: "3" } }, { label: "Within 5 tries", values: { p: "20%", mode: "lte", k: "5" } }],
  notes: ["k counts the trial on which the first success happens, so k = 1 means it succeeded straight away."],
});

/** Trials (k = r, r + 1, ...) or failures before the r-th success (k = 0, 1, ...). */
function negBin(v) {
  const base = D.negativeBinomialDist(v.r, v.p);
  if (v.count === "trials") return base;
  const r = v.r;
  return { ...base, name: "Negative binomial (failures)", lo: 0, pmf: (k) => base.pmf(k + r), mean: (r * (1 - v.p)) / v.p, mode: Math.max(0, base.mode - r), view: [0, base.view[1] - r] };
}
export const NegativeBinomialDistribution = discrete({
  name: "negative-binomial-distribution", title: "Negative binomial distribution", kLabel: "k",
  params: [
    { key: "r", label: "Successes wanted (r)", type: "int", def: "3", min: 1 }, { key: "p", label: "Chance of success each trial (p)", type: "prob", def: "0.5" },
    { key: "count", label: "k counts", type: "select", def: "trials", wide: true, options: opts([["trials", "The number of trials until the r-th success"], ["failures", "The number of failures before the r-th success"]]) },
  ],
  make: negBin, kDef: ["5", "8"],
  examples: [{ label: "3rd success on trial 5", values: { r: "3", p: "0.5", count: "trials", mode: "eq", k: "5" } }, { label: "At most 2 failures", values: { r: "3", p: "0.5", count: "failures", mode: "lte", k: "2" } }],
  notes: ["It generalises the geometric distribution (r = 1) to waiting for more than one success."],
});

export const HypergeometricDistribution = discrete({
  name: "hypergeometric-distribution", title: "Hypergeometric distribution", kLabel: "k (successes in the sample)",
  params: [
    { key: "N", label: "Population size (N)", type: "int", def: "50", min: 0 }, { key: "K", label: "Successes in the population (K)", type: "int", def: "5", min: 0 }, { key: "n", label: "Sample size (n)", type: "int", def: "10", min: 0 },
  ],
  make: (v) => D.hypergeometricDist(v.N, v.K, v.n), kDef: ["1", "2"],
  examples: [{ label: "Exactly 1 defective", values: { N: "50", K: "5", n: "10", mode: "eq", k: "1" } }, { label: "Lottery: 4 of 6", values: { N: "49", K: "6", n: "6", mode: "gte", k: "4" } }],
  notes: ["Unlike the binomial, the draws are made without replacement, so each draw changes the chances of the next."],
});

// ─── Inverse normal ────────────────────────────────────────────────────────────
const INV_AREAS = opts([["left", "Left tail: P(X ≤ x) = p"], ["right", "Right tail: P(X ≥ x) = p"], ["central", "Middle: P(x₁ ≤ X ≤ x₂) = p"], ["outside", "Both tails together: P(X < x₁ or X > x₂) = p"]]);
const INV_FIELDS = [
  { key: "mu", label: "Mean (μ)", type: "num", def: "0" }, { key: "s", label: "Standard deviation (σ)", type: "num", def: "1", min: 0 },
  { key: "area", label: "The area p is", type: "select", def: "left", wide: true, options: INV_AREAS },
  { key: "p", label: "Area under the curve (p)", type: "prob", def: "95%" },
];
function inverseNormal(v) {
  if (!(v.p > 0 && v.p < 1)) throw new Error("Use a chance above 0 and below 1.");
  const d = D.normalDist(v.mu, v.s), z = (x) => (x - v.mu) / v.s;
  let rows, headline, shades;
  if (v.area === "left") { const x = d.quantile(v.p); headline = { label: `x where P(X ≤ x) = ${pct(v.p, 6)}`, value: num(x, 8) }; rows = [["Z-score", num(z(x), 8)]]; shades = [{ from: -Infinity, to: x }]; }
  else if (v.area === "right") { const x = d.quantile(1 - v.p); headline = { label: `x where P(X ≥ x) = ${pct(v.p, 6)}`, value: num(x, 8) }; rows = [["Z-score", num(z(x), 8)]]; shades = [{ from: x, to: Infinity }]; }
  else {
    const mid = v.area === "central", a = d.quantile(mid ? (1 - v.p) / 2 : v.p / 2), b = d.quantile(mid ? 1 - (1 - v.p) / 2 : 1 - v.p / 2);
    headline = { label: mid ? `Middle ${pct(v.p, 6)} lies between` : `Both tails (${pct(v.p, 6)}) lie beyond`, value: `${num(a, 7)} and ${num(b, 7)}` };
    rows = [["x₁", num(a, 8)], ["x₂", num(b, 8)], ["Z-scores", `${num(z(a), 7)} and ${num(z(b), 7)}`]];
    shades = mid ? [{ from: a, to: b }] : [{ from: -Infinity, to: a }, { from: b, to: Infinity }];
  }
  return { headline, rows, plot: <CurvePlot fn={d.pdf} from={d.view[0]} to={d.view[1]} shades={shades} label="Normal curve with the area shaded" />, notes: ["This is the inverse of the normal cumulative distribution: you give the area, it gives the value."] };
}
export const InverseNormalDistribution = () => <Calc name="inverse-normal" fields={INV_FIELDS} compute={inverseNormal} examples={[{ label: "95% z-score", values: { mu: "0", s: "1", area: "left", p: "95%" } }, { label: "Middle 95%", values: { mu: "0", s: "1", area: "central", p: "95%" } }, { label: "Top 10% of IQ", values: { mu: "100", s: "15", area: "right", p: "10%" } }]} />;

// ─── Continuity correction ─────────────────────────────────────────────────────
const CC_FIELDS = [
  { key: "family", label: "Count that follows a", type: "select", def: "binomial", options: opts([["binomial", "Binomial distribution"], ["poisson", "Poisson distribution"]]) },
  { key: "n", label: "Trials (n)", type: "int", def: "20", min: 1, show: (v) => v.family === "binomial" },
  { key: "p", label: "Chance each trial (p)", type: "prob", def: "0.5", show: (v) => v.family === "binomial" },
  { key: "lam", label: "Average events (λ)", type: "num", def: "12", min: 0, show: (v) => v.family === "poisson" },
  { key: "kind", label: "What do you want?", type: "select", def: "lte", wide: true, options: COUNT_MODES },
  { key: "a", label: (v) => (v.kind === "between" ? "k₁ (lower)" : "k"), type: "int", def: "8" },
  { key: "b", label: "k₂ (upper)", type: "int", def: "12", show: (v) => v.kind === "between" },
];
function continuity(v) {
  const r = D.continuityCorrection({ family: v.family, n: v.n, p: v.p, lam: v.lam, kind: v.kind, a: v.a, b: v.kind === "between" ? v.b : v.a });
  const err = (x) => `${x >= 0 ? "+" : ""}${num(x * 100, 4)} points`;
  return {
    headline: { label: `${r.text} with the continuity correction`, value: share(r.corrected), note: `Normal curve with mean ${num(r.mean, 6)} and standard deviation ${num(r.sd, 6)}.` },
    rows: [["Exact answer", share(r.exact)], ["Normal approximation, corrected", `${share(r.corrected)} (${err(r.errCorrected)})`], ["Normal approximation, no correction", `${share(r.plain)} (${err(r.errPlain)})`], ["Rule of thumb for the approximation", r.okRule ? "Met: a normal curve is a good fit." : "Not met: the approximation may be poor."]],
    notes: ["A count takes whole numbers but the normal curve is smooth, so each whole number k is treated as the range from k − 0.5 to k + 0.5. That is the continuity correction.", v.family === "binomial" ? "The usual rule of thumb is that both n·p and n·(1 − p) should be at least 5." : "The usual rule of thumb is that λ should be at least 10."],
  };
}
export const ContinuityCorrectionCalculator = () => <Calc name="continuity-correction" fields={CC_FIELDS} compute={continuity} examples={[{ label: "At most 8 of 20", values: { family: "binomial", n: "20", p: "0.5", kind: "lte", a: "8" } }, { label: "Exactly 12 (Poisson)", values: { family: "poisson", lam: "12", kind: "eq", a: "12" } }, { label: "Between 40 and 60", values: { family: "binomial", n: "100", p: "0.5", kind: "between", a: "40", b: "60" } }]} />;

// ─── Sampling distributions and the central limit theorem ─────────────────────
const SAMPLE_MODES = opts([["lt", "Sample mean below x"], ["gt", "Sample mean above x"], ["between", "Sample mean between x₁ and x₂"], ["outside", "Sample mean outside x₁ and x₂"]]);
function samplingFields(withTotal) {
  return [
    { key: "mu", label: "Population mean (μ)", type: "num", def: "100" }, { key: "sigma", label: "Population standard deviation (σ)", type: "num", def: "15", min: 0 },
    { key: "n", label: "Sample size (n)", type: "int", def: "25", min: 1 },
    { key: "pop", label: "Population size (N), optional", type: "int", def: "", optional: true, hint: "Leave blank if the population is very large. A size makes the finite population correction." },
    ...(withTotal ? [{ key: "stat", label: "The statistic is the", type: "select", def: "mean", options: opts([["mean", "Sample mean"], ["total", "Sample total (sum)"]]) }] : []),
    { key: "mode", label: "Chance that the value is", type: "select", def: "lt", wide: true, options: opts([["lt", "Below x"], ["gt", "Above x"], ["between", "Between x₁ and x₂"], ["outside", "Outside x₁ and x₂"]]) },
    { key: "x", label: (v) => (v.mode === "between" || v.mode === "outside" ? "x₁ (lower)" : "x"), type: "num", def: "103" },
    { key: "x2", label: "x₂ (upper)", type: "num", def: "108", show: (v) => v.mode === "between" || v.mode === "outside" },
  ];
}
function samplingCompute(v) {
  const s = D.samplingMean({ mu: v.mu, sigma: v.sigma, n: v.n, population: Number.isNaN(v.pop) ? undefined : v.pop });
  const total = v.stat === "total", d = total ? s.totalDist : s.dist, name = total ? "total" : "mean";
  const two = v.mode === "between" || v.mode === "outside";
  const pr = D.continuousProbability(d, v.mode, v.x, two ? v.x2 : v.x);
  const z = (x) => (x - d.mean) / Math.sqrt(d.variance);
  const lo = Math.min(v.x, v.x2), hi = Math.max(v.x, v.x2);
  const label = { lt: `P(sample ${name} ≤ ${num(v.x, 5)})`, gt: `P(sample ${name} ≥ ${num(v.x, 5)})`, between: `P(${num(lo, 5)} ≤ sample ${name} ≤ ${num(hi, 5)})`, outside: `P(sample ${name} outside ${num(lo, 5)} to ${num(hi, 5)})` }[v.mode];
  return {
    headline: { label, value: share(pr), note: `As a decimal: ${num(pr, 8)}` },
    rows: [[total ? "Mean of the sample total" : "Mean of the sample mean", num(d.mean)], [total ? "Standard deviation of the total" : "Standard error (σ/√n)", num(Math.sqrt(d.variance))], ...(s.fpc !== 1 ? [["Finite population correction", num(s.fpc, 6)]] : []), ["Z-score of x" + (two ? "₁" : ""), num(z(v.x), 6)], ...(two ? [["Z-score of x₂", num(z(v.x2), 6)]] : []), ["Rule of thumb", v.n >= 30 ? "n is 30 or more: the normal curve is a good fit for any population shape." : "n is under 30: the normal curve is a good fit only if the population is roughly normal."]],
    plot: <CurvePlot fn={d.pdf} from={d.view[0]} to={d.view[1]} shades={contShades(v.mode, v.x, v.x2)} marks={[{ x: v.x }, ...(two ? [{ x: v.x2 }] : [])]} xLabel={total ? "Sample total" : "Sample mean"} label={`Sampling distribution of the ${name}`} />,
    notes: ["By the central limit theorem the sample mean is close to normal with mean μ and standard deviation σ/√n once the sample is big enough, whatever the shape of the population."],
  };
}
const CLT_EXAMPLES = [{ label: "IQ, n = 25", values: { mu: "100", sigma: "15", n: "25", mode: "gt", x: "104" } }, { label: "n = 100", values: { mu: "50", sigma: "10", n: "100", mode: "between", x: "48", x2: "52" } }];

export const NormalProbabilitySampling = () => <Calc name="normal-probability-sampling" fields={samplingFields(false)} compute={samplingCompute} examples={CLT_EXAMPLES} />;

function CltSimulator() {
  const [v, setV] = useState({ population: "exponential", n: "30", samples: "3000" });
  const [out, setOut] = useState(null);
  const [err, setErr] = useState("");
  const run = () => {
    try {
      const n = P.parseNum(v.n), samples = P.parseNum(v.samples);
      if (n * samples > 4e6) throw new Error("n × samples must be at most 4,000,000. Use fewer samples or a smaller n.");
      const r = D.simulateMeans({ population: v.population, n, samples });
      const edges = D.makeEdges(r.means, { mode: "count", count: 30 }), counts = D.binCounts(r.means, edges), w = edges[1] - edges[0];
      const nd = D.normalDist(r.popMean, r.theorySe), c = D.curve((x) => nd.pdf(x) * samples * w, edges[0], edges[edges.length - 1], 120);
      setOut({ r, edges, counts, overlay: c });
      setErr("");
    } catch (e) { setErr(String(e.message || e)); setOut(null); }
  };
  const set = (k, x) => setV((o) => ({ ...o, [k]: x }));
  return (
    <Panel title="See it happen">
      <div className="grid gap-4">
        <p className="text-muted text-sm leading-relaxed">Draw many samples from a population, take the mean of each, and watch the means pile into a bell curve, even when the population is not bell-shaped.</p>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="grid gap-1.5 text-sm"><span className="font-semibold">Population</span>
            <select className="input" value={v.population} onChange={(e) => set("population", e.target.value)}>{Object.entries(D.CLT_POPULATIONS).map(([k, p]) => <option key={k} value={k}>{p.label}</option>)}</select></label>
          <label className="grid gap-1.5 text-sm"><span className="font-semibold">Sample size (n)</span><input className="input" inputMode="numeric" value={v.n} onChange={(e) => set("n", e.target.value)} /></label>
          <label className="grid gap-1.5 text-sm"><span className="font-semibold">Number of samples</span><input className="input" inputMode="numeric" value={v.samples} onChange={(e) => set("samples", e.target.value)} /></label>
        </div>
        <div><button type="button" className="btn btn-primary" onClick={run}>Draw the samples</button></div>
        {err && <ErrorNote>{err}</ErrorNote>}
        {out && (
          <div className="grid gap-3" aria-live="polite">
            <div className="rounded-xl border border-[var(--line)] p-2"><HistPlot edges={out.edges} counts={out.counts} overlay={out.overlay} xLabel="Sample mean" yLabel="Samples" label="Histogram of sample means with the normal curve" /></div>
            <dl className="grid gap-y-1.5 text-sm">
              {[["Population mean", num(out.r.popMean)], ["Mean of the sample means", num(out.r.simMean)], ["Predicted spread, σ/√n", num(out.r.theorySe)], ["Spread of the sample means (simulated)", num(out.r.simSd)]].map(([l, x]) => (
                <div key={l} className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-[var(--line)] pb-1.5 last:border-0"><dt className="text-muted">{l}</dt><dd className="font-semibold tabular-nums">{x}</dd></div>
              ))}
            </dl>
            <p className="text-muted text-xs">The orange curve is the normal curve the theorem predicts. Try n = 1, then n = 30, to see the bars change shape.</p>
          </div>
        )}
      </div>
    </Panel>
  );
}
export const CentralLimitTheorem = () => (
  <div className="grid gap-5">
    <Calc name="central-limit-theorem" fields={samplingFields(true)} compute={samplingCompute} examples={CLT_EXAMPLES} />
    <CltSimulator />
  </div>
);

// ─── Sampling distribution of the sample proportion ───────────────────────────
const PROP_FIELDS = [
  { key: "p", label: "Population proportion (p)", type: "prob", def: "0.4" }, { key: "n", label: "Sample size (n)", type: "int", def: "100", min: 1 },
  { key: "mode", label: "Chance that p̂ is", type: "select", def: "gt", wide: true, options: opts([["lt", "Below x"], ["gt", "Above x"], ["between", "Between x₁ and x₂"], ["outside", "Outside x₁ and x₂"]]) },
  { key: "x", label: (v) => (v.mode === "between" || v.mode === "outside" ? "x₁ (lower)" : "x"), type: "prob", def: "0.45" },
  { key: "x2", label: "x₂ (upper)", type: "prob", def: "0.5", show: (v) => v.mode === "between" || v.mode === "outside" },
];
function proportion(v) {
  const s = D.samplingProportion({ p: v.p, n: v.n }), two = v.mode === "between" || v.mode === "outside";
  const pr = D.continuousProbability(s.dist, v.mode, v.x, two ? v.x2 : v.x), lo = Math.min(v.x, v.x2), hi = Math.max(v.x, v.x2);
  const label = { lt: `P(p̂ ≤ ${num(v.x, 5)})`, gt: `P(p̂ ≥ ${num(v.x, 5)})`, between: `P(${num(lo, 5)} ≤ p̂ ≤ ${num(hi, 5)})`, outside: `P(p̂ outside ${num(lo, 5)} to ${num(hi, 5)})` }[v.mode];
  return {
    headline: { label, value: share(pr), note: `As a decimal: ${num(pr, 8)}` },
    rows: [["Mean of p̂", num(s.mean)], ["Standard error √(p(1 − p)/n)", num(s.se)], ["n·p", num(s.np)], ["n·(1 − p)", num(s.nq)], ["Normal approximation OK?", s.normalOk ? "Yes: n·p and n·(1 − p) are both at least 10." : "Not really: n·p or n·(1 − p) is under 10."], ["Z-score of x" + (two ? "₁" : ""), num((v.x - s.mean) / s.se, 6)], ...(two ? [["Z-score of x₂", num((v.x2 - s.mean) / s.se, 6)]] : [])],
    plot: <CurvePlot fn={s.dist.pdf} from={s.dist.view[0]} to={s.dist.view[1]} shades={contShades(v.mode, v.x, v.x2)} marks={[{ x: v.x }, ...(two ? [{ x: v.x2 }] : [])]} xLabel="Sample proportion (p̂)" label="Sampling distribution of the sample proportion" />,
    notes: ["The sample proportion p̂ is roughly normal with mean p and standard deviation √(p(1 − p)/n), as long as n·p and n·(1 − p) are both at least 10."],
  };
}
export const SamplingProportionCalculator = () => <Calc name="sampling-distribution-proportion" fields={PROP_FIELDS} compute={proportion} examples={[{ label: "p 0.4, n 100", values: { p: "0.4", n: "100", mode: "gt", x: "0.45" } }, { label: "Poll of 1000", values: { p: "0.52", n: "1000", mode: "between", x: "0.49", x2: "0.55" } }]} />;
