// Distributions and plots: the pure functions behind the distribution calculators and the chart tools.
// Nothing here touches the page. Anything random takes an `rng` so it can be tested.
import { lgamma, normCdf, invNorm, secureRng, wilson } from "./probability.js";

// ─── Special functions ─────────────────────────────────────────────────────────
const EPS = 1e-14, TINY = 1e-300;

/** Regularized lower incomplete gamma P(a, x). */
export function gammaP(a, x) {
  if (x <= 0) return 0;
  if (!Number.isFinite(x)) return 1;
  if (x < a + 1) {
    let ap = a, sum = 1 / a, del = sum;
    for (let i = 0; i < 2000; i++) { ap += 1; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * EPS) break; }
    return sum * Math.exp(-x + a * Math.log(x) - lgamma(a));
  }
  let b = x + 1 - a, c = 1 / TINY, d = 1 / b, h = d;
  for (let i = 1; i < 2000; i++) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b; if (Math.abs(d) < TINY) d = TINY;
    c = b + an / c; if (Math.abs(c) < TINY) c = TINY;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return 1 - Math.exp(-x + a * Math.log(x) - lgamma(a)) * h;
}

function betaCf(x, a, b) {
  const qab = a + b, qap = a + 1, qam = a - 1;
  let c = 1, d = 1 - (qab * x) / qap;
  if (Math.abs(d) < TINY) d = TINY;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= 2000; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < TINY) d = TINY;
    c = 1 + aa / c; if (Math.abs(c) < TINY) c = TINY;
    d = 1 / d; h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d; if (Math.abs(d) < TINY) d = TINY;
    c = 1 + aa / c; if (Math.abs(c) < TINY) c = TINY;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}

/** Regularized incomplete beta I_x(a, b). */
export function betaI(x, a, b) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? (bt * betaCf(x, a, b)) / a : 1 - (bt * betaCf(1 - x, b, a)) / b;
}

/** Find x with cdf(x) = p by bisection on [lo, hi]; the bounds grow when they do not bracket p. */
export function bisect(cdf, p, lo, hi, { growLo = false, growHi = false } = {}) {
  let n = 0;
  while (growHi && cdf(hi) < p && n++ < 200) hi = hi * 2 + 1;
  n = 0;
  while (growLo && cdf(lo) > p && n++ < 200) lo = lo * 2 - 1;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (cdf(mid) < p) lo = mid; else hi = mid;
    if (hi - lo <= 1e-13 * Math.max(1, Math.abs(mid))) break;
  }
  return (lo + hi) / 2;
}

export const chiSquareCdf = (x, df) => gammaP(df / 2, x / 2);
export const chiSquareSf = (x, df) => (x <= 0 ? 1 : 1 - gammaP(df / 2, x / 2));
export const chiSquareInv = (p, df) => bisect((x) => chiSquareCdf(x, df), p, 0, Math.max(10, df * 3), { growHi: true });
export const tCdf = (t, df) => {
  const x = df / (df + t * t), tail = 0.5 * betaI(x, df / 2, 0.5);
  return t > 0 ? 1 - tail : tail;
};
export const tInv = (p, df) => bisect((t) => tCdf(t, df), p, -10, 10, { growLo: true, growHi: true });

// ─── Parsing a list of numbers ─────────────────────────────────────────────────
export const MAX_DATA = 100000;

/** Numbers from text separated by spaces, commas, semicolons or new lines. Throws a plain sentence when a piece is not a number. */
export function parseData(text, { min = 1 } = {}) {
  const bits = String(text ?? "").split(/[\s,;]+/).filter(Boolean);
  if (bits.length > MAX_DATA) throw new Error(`Use ${MAX_DATA.toLocaleString("en-US")} numbers or fewer.`);
  const out = [];
  for (const b of bits) {
    if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(b)) throw new Error(`"${b.slice(0, 20)}" is not a number.`);
    out.push(Number(b));
  }
  if (out.length < min) throw new Error(min === 1 ? "Enter at least one number." : `Enter at least ${min} numbers.`);
  return out;
}

// ─── Descriptive pieces ────────────────────────────────────────────────────────
export const sum = (a) => a.reduce((s, x) => s + x, 0);
export const mean = (a) => sum(a) / a.length;
export const sortedCopy = (a) => [...a].sort((x, y) => x - y);
export function sampleSd(a) {
  if (a.length < 2) return NaN;
  const m = mean(a);
  return Math.sqrt(sum(a.map((x) => (x - m) ** 2)) / (a.length - 1));
}
const median = (s) => (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2);

/** Quartiles of sorted data. "halves": median of each half without the middle value. "inclusive": linear steps, as in a spreadsheet's QUARTILE.INC. */
export function quartiles(s, method = "halves") {
  const n = s.length;
  if (method === "inclusive") {
    const at = (p) => { const h = (n - 1) * p, lo = Math.floor(h); return s[lo] + (h - lo) * ((s[lo + 1] ?? s[lo]) - s[lo]); };
    return { q1: at(0.25), q2: at(0.5), q3: at(0.75) };
  }
  const lower = s.slice(0, Math.floor(n / 2)), upper = s.slice(Math.ceil(n / 2));
  return { q1: lower.length ? median(lower) : s[0], q2: median(s), q3: upper.length ? median(upper) : s[n - 1] };
}

/** Five numbers, fences and the odd values out for a box plot. */
export function boxStats(data, { method = "halves", k = 1.5 } = {}) {
  const s = sortedCopy(data);
  const { q1, q2, q3 } = quartiles(s, method);
  const iqr = q3 - q1, lowFence = q1 - k * iqr, highFence = q3 + k * iqr;
  const inside = s.filter((x) => x >= lowFence && x <= highFence);
  return {
    n: s.length, min: s[0], q1, median: q2, q3, max: s[s.length - 1], iqr, lowFence, highFence,
    whiskerLow: inside[0], whiskerHigh: inside[inside.length - 1], outliers: s.filter((x) => x < lowFence || x > highFence),
    mean: mean(s), range: s[s.length - 1] - s[0],
  };
}

// ─── Classes, frequencies, histograms ──────────────────────────────────────────
export const MAX_BINS = 200;

/** Decimal places a number needs (up to 10). */
export const decimalsOf = (x) => { for (let d = 0; d <= 10; d++) if (Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-9) return d; return 10; };
export const roundTo = (x, d) => Number(x.toFixed(Math.min(d, 15)));

/** Class width for a number of classes: the raw width and the next width at the data's own precision. */
export function classWidth({ min, max, classes, decimals = 0 }) {
  if (!(max > min)) throw new Error("The largest value must be bigger than the smallest.");
  if (!Number.isInteger(classes) || classes < 1 || classes > MAX_BINS) throw new Error(`Use 1 to ${MAX_BINS} classes.`);
  const raw = (max - min) / classes, step = 10 ** -decimals;
  let width = Math.ceil(raw / step - 1e-9) * step;
  if (Math.abs(width - raw) < 1e-9) width += step;
  width = roundTo(width, decimals + 2);
  const rows = [];
  for (let i = 0; i < classes; i++) {
    const lo = roundTo(min + i * width, decimals + 2);
    rows.push({ lo, hi: roundTo(lo + width - step, decimals + 2), upper: roundTo(lo + width, decimals + 2), mid: roundTo(lo + (width - step) / 2, decimals + 3) });
  }
  return { raw, width, rows, covers: roundTo(min + classes * width - step, decimals + 2) };
}

/** Bin edges that cover the data: by number of bins or by bin width. The last bin includes its upper edge. */
export function makeEdges(data, { mode = "count", count = 10, width, start } = {}) {
  let lo = data[0], hi = data[0];
  for (const x of data) { if (x < lo) lo = x; if (x > hi) hi = x; }
  if (mode === "width") {
    if (!(width > 0)) throw new Error("The bin width must be above 0.");
    const s = Number.isFinite(start) ? start : lo;
    if (s > lo) throw new Error("The first bin must start at or below the smallest value.");
    const bins = Math.max(1, Math.ceil((hi - s) / width - 1e-12));
    if (bins > MAX_BINS) throw new Error(`That makes ${bins} bins. Use a wider bin (the limit is ${MAX_BINS}).`);
    return Array.from({ length: bins + 1 }, (_, i) => roundTo(s + i * width, 10));
  }
  if (!Number.isInteger(count) || count < 1 || count > MAX_BINS) throw new Error(`Use 1 to ${MAX_BINS} bins.`);
  if (hi === lo) return [lo - 0.5, lo + 0.5];
  const w = (hi - lo) / count;
  return Array.from({ length: count + 1 }, (_, i) => (i === count ? hi : roundTo(lo + i * w, 10)));
}

/** Count values per bin. Bins are [low, high) except the last one, which includes its high edge. */
export function binCounts(data, edges) {
  const counts = new Array(edges.length - 1).fill(0);
  for (const x of data) {
    if (x < edges[0] || x > edges[edges.length - 1]) continue;
    let lo = 0, hi = counts.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (x >= edges[mid]) lo = mid; else hi = mid - 1; }
    counts[lo]++;
  }
  return counts;
}

export function frequencyRows(data, edges) {
  const counts = binCounts(data, edges), n = data.length, p = (v) => +v.toPrecision(6);
  let cum = 0;
  return counts.map((f, i) => {
    cum += f;
    const lo = edges[i], hi = edges[i + 1], last = i === counts.length - 1;
    return { lo, hi, label: `${p(lo)} to ${last ? "" : "under "}${p(hi)}`, mid: (lo + hi) / 2, freq: f, rel: f / n, cum, cumRel: cum / n, density: f / n / (hi - lo) };
  });
}

/** Count of each distinct value or word, most frequent first or in the order first seen. */
export function categoryCounts(text, { numeric = false } = {}) {
  const tokens = String(text ?? "").split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean);
  if (!tokens.length) throw new Error("Enter at least one value.");
  if (tokens.length > MAX_DATA) throw new Error(`Use ${MAX_DATA.toLocaleString("en-US")} values or fewer.`);
  const map = new Map();
  for (const t of tokens) map.set(t, (map.get(t) || 0) + 1);
  let rows = [...map].map(([label, freq]) => ({ label, freq }));
  if (numeric) rows = rows.sort((a, b) => Number(a.label) - Number(b.label));
  const n = tokens.length;
  let cum = 0;
  return { n, rows: rows.map((r) => { cum += r.freq; return { ...r, rel: r.freq / n, cum, cumRel: cum / n }; }) };
}

/** Lines such as "Apples 12" as labels with numbers. */
export function parseLabelled(text) {
  const rows = String(text ?? "").split(/\n+/).map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = l.match(/^(.*?)[\s,;:=\t]+(-?\d+(?:\.\d+)?(?:e[+-]?\d+)?)\s*$/i);
    if (!m) throw new Error(`Line "${l.slice(0, 30)}" needs a label and a number, like: Apples 12`);
    return { label: m[1].trim(), value: Number(m[2]) };
  });
  if (!rows.length) throw new Error("Enter at least one line.");
  if (rows.length > 60) throw new Error("Use 60 slices or fewer.");
  return rows;
}

export function pieSlices(rows) {
  if (rows.some((r) => r.value < 0)) throw new Error("A pie chart cannot have a negative value.");
  const total = sum(rows.map((r) => r.value));
  if (!(total > 0)) throw new Error("The values must add up to more than 0.");
  let start = 0;
  return rows.map((r) => { const share = r.value / total, deg = share * 360, row = { ...r, share, deg, start }; start += deg; return row; });
}

/** Stem and leaf rows. The leaf is the last digit of each value measured in `unit`s (1 = ones, 0.1 = tenths). */
export function stemLeaf(data, { unit = 1 } = {}) {
  if (!(unit > 0)) throw new Error("The leaf unit must be above 0.");
  const s = sortedCopy(data.map((x) => Math.round(x / unit)));
  const lo = Math.floor(s[0] / 10), hi = Math.floor(s[s.length - 1] / 10);
  if (hi - lo > 300) throw new Error("The data is spread too wide for a stem and leaf plot. Use a bigger leaf unit.");
  const rows = [];
  for (let st = lo; st <= hi; st++) rows.push({ stem: st, leaves: s.filter((v) => Math.floor(v / 10) === st).map((v) => ((v % 10) + 10) % 10) });
  return { rows, unit, n: s.length };
}

// ─── Benford's law ─────────────────────────────────────────────────────────────
export const benfordExpected = (d) => Math.log10(1 + 1 / d);

/** The first digit counts of the numbers against Benford's law. */
export function benford(data) {
  const usable = data.map((x) => Math.abs(x)).filter((x) => x > 0 && Number.isFinite(x));
  const digits = usable.map((x) => Number(x.toExponential()[0]));
  const n = digits.length;
  if (n < 1) throw new Error("Enter some numbers that are not zero.");
  const counts = Array(9).fill(0);
  for (const d of digits) counts[d - 1]++;
  let chi = 0, mad = 0;
  const rows = counts.map((c, i) => {
    const d = i + 1, e = benfordExpected(d), exp = e * n, obs = c / n;
    chi += (c - exp) ** 2 / exp; mad += Math.abs(obs - e);
    return { digit: d, count: c, observed: obs, expected: e, expectedCount: exp, diff: obs - e };
  });
  mad /= 9;
  const conformity = mad <= 0.006 ? "Close conformity" : mad <= 0.012 ? "Acceptable conformity" : mad <= 0.015 ? "Marginal conformity" : "Nonconformity";
  return { n, rows, chi, df: 8, p: chiSquareSf(chi, 8), mad, conformity, skipped: data.length - n };
}

// ─── Chi-square ────────────────────────────────────────────────────────────────
/** Goodness of fit: observed counts against expected counts or expected shares (they are scaled to the total). */
export function chiSquareFit(observed, expected, { estimated = 0 } = {}) {
  if (observed.length < 2) throw new Error("Use at least two categories.");
  if (expected.length !== observed.length) throw new Error(`There are ${observed.length} observed counts but ${expected.length} expected values.`);
  if (observed.some((o) => o < 0)) throw new Error("Counts cannot be negative.");
  if (expected.some((e) => !(e > 0))) throw new Error("Every expected value must be above 0.");
  const total = sum(observed), eTotal = sum(expected);
  const exp = expected.map((e) => (e / eTotal) * total);
  const rows = observed.map((o, i) => ({ observed: o, expected: exp[i], residual: (o - exp[i]) / Math.sqrt(exp[i]), part: (o - exp[i]) ** 2 / exp[i] }));
  const chi = sum(rows.map((r) => r.part)), df = observed.length - 1 - estimated;
  if (df < 1) throw new Error("There are no degrees of freedom left. Use fewer estimated parameters.");
  return { rows, chi, df, p: chiSquareSf(chi, df), total, lowExpected: exp.filter((e) => e < 5).length };
}

/** Test of independence for a table of counts (rows of equal length). */
export function chiSquareIndependence(table) {
  const r = table.length, c = table[0]?.length || 0;
  if (r < 2 || c < 2) throw new Error("Use a table with at least 2 rows and 2 columns.");
  if (table.some((row) => row.length !== c)) throw new Error("Every row needs the same number of columns.");
  if (table.some((row) => row.some((x) => x < 0))) throw new Error("Counts cannot be negative.");
  const rowT = table.map(sum), colT = table[0].map((_, j) => sum(table.map((row) => row[j]))), total = sum(rowT);
  if (!(total > 0)) throw new Error("The counts must add up to more than 0.");
  if (rowT.some((x) => x === 0) || colT.some((x) => x === 0)) throw new Error("A row or column adds up to 0. Remove it or add counts.");
  const expected = table.map((_, i) => colT.map((ct) => (rowT[i] * ct) / total));
  let chi = 0;
  const parts = table.map((row, i) => row.map((o, j) => { const p = (o - expected[i][j]) ** 2 / expected[i][j]; chi += p; return p; }));
  const df = (r - 1) * (c - 1);
  return { expected, parts, chi, df, p: chiSquareSf(chi, df), total, rowT, colT, cramersV: Math.sqrt(chi / (total * Math.min(r - 1, c - 1))), lowExpected: expected.flat().filter((e) => e < 5).length };
}

export const chiSquareCritical = (alpha, df) => chiSquareInv(1 - alpha, df);

// ─── Confidence intervals and effect size ──────────────────────────────────────
export function meanInterval({ mean: m, sd, n, conf = 0.95, sdKnown = false }) {
  if (!(n >= 1) || (!sdKnown && !(n >= 2))) throw new Error(sdKnown ? "The sample size must be at least 1." : "Use a sample of at least 2.");
  if (!(sd >= 0)) throw new Error("The standard deviation cannot be negative.");
  if (!(conf > 0 && conf < 1)) throw new Error("The confidence level must be between 0 and 1.");
  const se = sd / Math.sqrt(n), a = (1 + conf) / 2;
  const crit = sdKnown ? invNorm(a) : tInv(a, n - 1), moe = crit * se;
  return { se, crit, moe, lower: m - moe, upper: m + moe, df: sdKnown ? null : n - 1, kind: sdKnown ? "z" : "t" };
}

export function proportionInterval({ x, n, conf = 0.95, method = "wilson" }) {
  if (!Number.isInteger(n) || n < 1) throw new Error("The sample size must be a whole number of 1 or more.");
  if (!Number.isInteger(x) || x < 0 || x > n) throw new Error("The successes must be a whole number from 0 up to the sample size.");
  if (!(conf > 0 && conf < 1)) throw new Error("The confidence level must be between 0 and 1.");
  const p = x / n, z = invNorm((1 + conf) / 2), se = Math.sqrt((p * (1 - p)) / n);
  if (method === "wald") { const moe = z * se; return { p, se, moe, lower: Math.max(0, p - moe), upper: Math.min(1, p + moe), z, method }; }
  const w = wilson(x, n, conf), lo = x === 0 ? 0 : w[0], hi = x === n ? 1 : w[1];
  return { p, se, moe: (hi - lo) / 2, lower: lo, upper: hi, z, method };
}

/** Standardised difference of two means. */
export function effectSize({ m1, s1, n1, m2, s2, n2 }) {
  if (!(n1 >= 2) || !(n2 >= 2)) throw new Error("Each group needs at least 2 values.");
  if (!(s1 >= 0) || !(s2 >= 0)) throw new Error("A standard deviation cannot be negative.");
  const sp = Math.sqrt(((n1 - 1) * s1 ** 2 + (n2 - 1) * s2 ** 2) / (n1 + n2 - 2));
  if (!(sp > 0)) throw new Error("Both standard deviations are 0, so the effect size is not defined.");
  const d = (m1 - m2) / sp, df = n1 + n2 - 2, g = d * (1 - 3 / (4 * df - 1));
  const se = Math.sqrt((n1 + n2) / (n1 * n2) + d ** 2 / (2 * (n1 + n2))), z = invNorm(0.975);
  const a = Math.abs(d);
  return { d, g, sp, glassControl: s2 > 0 ? (m1 - m2) / s2 : NaN, glassFirst: s1 > 0 ? (m1 - m2) / s1 : NaN, r: d / Math.sqrt(d ** 2 + 4), se, lower: d - z * se, upper: d + z * se, u3: normCdf(d), overlap: 2 * normCdf(-a / 2), size: a < 0.2 ? "negligible" : a < 0.5 ? "small" : a < 0.8 ? "medium" : "large" };
}

// ─── Distributions ─────────────────────────────────────────────────────────────
// A continuous distribution is { name, lo, hi, pdf, cdf, quantile, mean, variance, median, mode, view }.
export function normalDist(mu, s) {
  if (!(s > 0)) throw new Error("The standard deviation must be above 0.");
  return { name: "Normal", lo: -Infinity, hi: Infinity, pdf: (x) => Math.exp(-0.5 * ((x - mu) / s) ** 2) / (s * Math.sqrt(2 * Math.PI)), cdf: (x) => normCdf((x - mu) / s), quantile: (p) => mu + s * invNorm(p), mean: mu, variance: s * s, median: mu, mode: mu, view: [mu - 4 * s, mu + 4 * s] };
}

export function lognormalDist(mu, s) {
  if (!(s > 0)) throw new Error("σ must be above 0.");
  return { name: "Lognormal", lo: 0, hi: Infinity, pdf: (x) => (x <= 0 ? 0 : Math.exp(-0.5 * ((Math.log(x) - mu) / s) ** 2) / (x * s * Math.sqrt(2 * Math.PI))), cdf: (x) => (x <= 0 ? 0 : normCdf((Math.log(x) - mu) / s)), quantile: (p) => Math.exp(mu + s * invNorm(p)), mean: Math.exp(mu + (s * s) / 2), variance: (Math.exp(s * s) - 1) * Math.exp(2 * mu + s * s), median: Math.exp(mu), mode: Math.exp(mu - s * s), view: [0, Math.exp(mu + 2.5 * s)] };
}

export function exponentialDist(rate) {
  if (!(rate > 0)) throw new Error("The rate must be above 0.");
  return { name: "Exponential", lo: 0, hi: Infinity, pdf: (x) => (x < 0 ? 0 : rate * Math.exp(-rate * x)), cdf: (x) => (x <= 0 ? 0 : -Math.expm1(-rate * x)), quantile: (p) => -Math.log1p(-p) / rate, mean: 1 / rate, variance: 1 / rate ** 2, median: Math.LN2 / rate, mode: 0, view: [0, 5 / rate] };
}

export function uniformDist(a, b) {
  if (!(b > a)) throw new Error("b must be larger than a.");
  return { name: "Uniform", lo: a, hi: b, pdf: (x) => (x < a || x > b ? 0 : 1 / (b - a)), cdf: (x) => (x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a)), quantile: (p) => a + p * (b - a), mean: (a + b) / 2, variance: (b - a) ** 2 / 12, median: (a + b) / 2, mode: null, view: [a - (b - a) * 0.15, b + (b - a) * 0.15] };
}

export function betaDist(al, be) {
  if (!(al > 0) || !(be > 0)) throw new Error("α and β must both be above 0.");
  const lb = lgamma(al) + lgamma(be) - lgamma(al + be), F = (x) => betaI(x, al, be);
  return {
    name: "Beta", lo: 0, hi: 1,
    pdf: (x) => {
      if (x < 0 || x > 1) return 0;
      if (x === 0) return al < 1 ? Infinity : al === 1 ? be : 0;
      if (x === 1) return be < 1 ? Infinity : be === 1 ? al : 0;
      return Math.exp((al - 1) * Math.log(x) + (be - 1) * Math.log(1 - x) - lb);
    },
    cdf: F, quantile: (p) => bisect(F, p, 0, 1), mean: al / (al + be), variance: (al * be) / ((al + be) ** 2 * (al + be + 1)), median: bisect(F, 0.5, 0, 1),
    mode: al > 1 && be > 1 ? (al - 1) / (al + be - 2) : al <= 1 && be > 1 ? 0 : be <= 1 && al > 1 ? 1 : null, view: [0, 1],
  };
}

export function weibullDist(k, lam) {
  if (!(k > 0) || !(lam > 0)) throw new Error("The shape k and the scale λ must both be above 0.");
  const g = (z) => Math.exp(lgamma(z));
  return { name: "Weibull", lo: 0, hi: Infinity, pdf: (x) => (x < 0 ? 0 : x === 0 ? (k < 1 ? Infinity : k === 1 ? 1 / lam : 0) : (k / lam) * (x / lam) ** (k - 1) * Math.exp(-((x / lam) ** k))), cdf: (x) => (x <= 0 ? 0 : -Math.expm1(-((x / lam) ** k))), quantile: (p) => lam * (-Math.log1p(-p)) ** (1 / k), mean: lam * g(1 + 1 / k), variance: lam ** 2 * (g(1 + 2 / k) - g(1 + 1 / k) ** 2), median: lam * Math.LN2 ** (1 / k), mode: k > 1 ? lam * ((k - 1) / k) ** (1 / k) : 0, hazard: (x) => (k / lam) * (x / lam) ** (k - 1), view: [0, lam * (k < 1 ? 4 : 2.5)] };
}

export function rayleighDist(s) {
  if (!(s > 0)) throw new Error("σ must be above 0.");
  return { name: "Rayleigh", lo: 0, hi: Infinity, pdf: (x) => (x < 0 ? 0 : (x / (s * s)) * Math.exp(-(x * x) / (2 * s * s))), cdf: (x) => (x <= 0 ? 0 : -Math.expm1(-(x * x) / (2 * s * s))), quantile: (p) => s * Math.sqrt(-2 * Math.log1p(-p)), mean: s * Math.sqrt(Math.PI / 2), variance: ((4 - Math.PI) / 2) * s * s, median: s * Math.sqrt(2 * Math.LN2), mode: s, view: [0, s * 4.5] };
}

export const standardDeviation = (d) => Math.sqrt(d.variance);

/** Chance a continuous variable is below, above, between or outside. */
export function continuousProbability(d, kind, a, b) {
  const F = d.cdf;
  if (kind === "lt") return F(a);
  if (kind === "gt") return 1 - F(a);
  const [lo, hi] = a <= b ? [a, b] : [b, a];
  if (kind === "between") return F(hi) - F(lo);
  if (kind === "outside") return 1 - (F(hi) - F(lo));
  throw new Error("Unknown kind of probability.");
}

/** Points of a curve for a chart. */
export function curve(fn, from, to, n = 200) {
  const xs = [], ys = [];
  for (let i = 0; i <= n; i++) { const x = from + ((to - from) * i) / n; xs.push(x); const y = fn(x); ys.push(Number.isFinite(y) ? y : 0); }
  return { xs, ys };
}

// A discrete distribution is { name, lo, hi (null = no upper limit), pmf, mean, variance, mode, view }.
const lchoose = (n, k) => lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1);
export const MAX_COUNT_DIST = 1e6;

function windowAround(m, s, lo, hi) {
  const a = Math.max(lo, Math.floor(m - 4 * s - 1)), b = Math.ceil(m + 4 * s + 1);
  const end = Math.max(b, a + 10);
  return [a, hi === null ? end : Math.min(hi, end)];
}

export function binomialDist(n, p) {
  if (!Number.isInteger(n) || n < 0 || n > MAX_COUNT_DIST) throw new Error(`n must be a whole number from 0 to ${MAX_COUNT_DIST.toLocaleString("en-US")}.`);
  if (!(p >= 0 && p <= 1)) throw new Error("The chance must be from 0 to 1.");
  return { name: "Binomial", lo: 0, hi: n, pmf: (k) => (k < 0 || k > n || !Number.isInteger(k) ? 0 : p === 0 ? (k === 0 ? 1 : 0) : p === 1 ? (k === n ? 1 : 0) : Math.exp(lchoose(n, k) + k * Math.log(p) + (n - k) * Math.log1p(-p))), mean: n * p, variance: n * p * (1 - p), mode: Math.min(n, Math.floor((n + 1) * p)), view: windowAround(n * p, Math.sqrt(n * p * (1 - p)), 0, n) };
}

export function poissonDist(lam) {
  if (!(lam > 0) || lam > MAX_COUNT_DIST) throw new Error(`λ must be above 0 and at most ${MAX_COUNT_DIST.toLocaleString("en-US")}.`);
  return { name: "Poisson", lo: 0, hi: null, pmf: (k) => (k < 0 || !Number.isInteger(k) ? 0 : Math.exp(k * Math.log(lam) - lam - lgamma(k + 1))), mean: lam, variance: lam, mode: Math.floor(lam), view: windowAround(lam, Math.sqrt(lam), 0, null) };
}

/** Geometric: the number of trials up to and including the first success (k = 1, 2, ...). */
export function geometricDist(p) {
  if (!(p > 0 && p <= 1)) throw new Error("The chance must be above 0 and at most 1.");
  return { name: "Geometric", lo: 1, hi: null, pmf: (k) => (k < 1 || !Number.isInteger(k) ? 0 : p === 1 ? (k === 1 ? 1 : 0) : Math.exp((k - 1) * Math.log1p(-p)) * p), mean: 1 / p, variance: (1 - p) / (p * p), mode: 1, view: [1, Math.max(8, Math.ceil(1 / p + 4 * Math.sqrt((1 - p) / (p * p))))] };
}

/** Negative binomial: the number of trials needed to get r successes (k = r, r+1, ...). */
export function negativeBinomialDist(r, p) {
  if (!Number.isInteger(r) || r < 1 || r > 100000) throw new Error("r must be a whole number from 1 to 100,000.");
  if (!(p > 0 && p <= 1)) throw new Error("The chance must be above 0 and at most 1.");
  const s = Math.sqrt((r * (1 - p)) / (p * p));
  return { name: "Negative binomial", lo: r, hi: null, pmf: (k) => (k < r || !Number.isInteger(k) ? 0 : p === 1 ? (k === r ? 1 : 0) : Math.exp(lchoose(k - 1, r - 1) + r * Math.log(p) + (k - r) * Math.log1p(-p))), mean: r / p, variance: (r * (1 - p)) / (p * p), mode: r > 1 ? Math.floor(1 + (r - 1) / p) : 1, view: [r, Math.ceil(r / p + 4 * s + 2)] };
}

export function hypergeometricDist(N, K, n) {
  for (const [v, nm] of [[N, "The population N"], [K, "The successes K"], [n, "The sample n"]]) if (!Number.isInteger(v) || v < 0 || v > MAX_COUNT_DIST) throw new Error(`${nm} must be a whole number from 0 to ${MAX_COUNT_DIST.toLocaleString("en-US")}.`);
  if (K > N) throw new Error("K cannot be larger than N.");
  if (n > N) throw new Error("The sample n cannot be larger than the population N.");
  const lo = Math.max(0, n - (N - K)), hi = Math.min(n, K);
  return { name: "Hypergeometric", lo, hi, pmf: (k) => (k < lo || k > hi || !Number.isInteger(k) ? 0 : Math.exp(lchoose(K, k) + lchoose(N - K, n - k) - lchoose(N, n))), mean: N ? (n * K) / N : 0, variance: N > 1 ? n * (K / N) * (1 - K / N) * ((N - n) / (N - 1)) : 0, mode: Math.floor(((n + 1) * (K + 1)) / (N + 2)), view: [lo, hi] };
}

/** Chance for a discrete variable: exactly, at most, below, at least, above or between (both ends included). */
export function discreteProbability(d, kind, a, b) {
  const sumTo = (from, to) => {
    const f = Math.max(from, d.lo);
    let t = d.hi === null ? to : Math.min(to, d.hi);
    if (d.hi === null && t > d.mean + 60 * Math.sqrt(d.variance) + 100) t = Math.ceil(d.mean + 60 * Math.sqrt(d.variance) + 100);
    if (t - f > 5e6) throw new Error("That range is too large to add up.");
    let s = 0;
    for (let k = f; k <= t; k++) s += d.pmf(k);
    return Math.min(1, s);
  };
  if (kind === "eq") return d.pmf(a);
  if (kind === "lte") return sumTo(d.lo, a);
  if (kind === "lt") return sumTo(d.lo, a - 1);
  if (kind === "gte") return Math.max(0, 1 - sumTo(d.lo, a - 1));
  if (kind === "gt") return Math.max(0, 1 - sumTo(d.lo, a));
  if (kind === "between") { const [x, y] = a <= b ? [a, b] : [b, a]; return sumTo(x, y); }
  throw new Error("Unknown kind of probability.");
}

/** The table of chances for a chart and a list: k, P(X = k), P(X ≤ k), P(X ≥ k). */
export function pmfTable(d, from, to, maxRows = 200) {
  const rows = [];
  const start = Math.max(d.lo, Math.floor(from)), end = Math.min(d.hi === null ? Infinity : d.hi, Math.ceil(to));
  let cum = 0;
  for (let k = d.lo; k < start; k++) cum += d.pmf(k);
  for (let k = start; k <= end && rows.length < maxRows; k++) { const p = d.pmf(k); cum += p; rows.push({ k, p, cdf: Math.min(1, cum), sf: Math.max(0, 1 - cum + p) }); }
  return rows;
}

/** Smallest k whose cumulative chance is at least p. */
export function discreteQuantile(d, p) {
  let cum = 0;
  const stop = d.hi === null ? d.lo + 5e6 : d.hi;
  for (let k = d.lo; k <= stop; k++) { cum += d.pmf(k); if (cum >= p - 1e-12) return k; }
  return stop;
}

// ─── Normal approximations and sampling distributions ──────────────────────────
/** Normal approximation to a binomial or Poisson count, with and without the 0.5 continuity correction. */
export function continuityCorrection({ family, n, p, lam, kind, a, b }) {
  const dist = family === "poisson" ? poissonDist(lam) : binomialDist(n, p);
  const m = dist.mean, s = Math.sqrt(dist.variance);
  if (!(s > 0)) throw new Error("The spread is 0, so there is nothing to approximate.");
  const N = normalDist(m, s), lo = Math.min(a, b), hi = Math.max(a, b);
  let exact, plain, corrected, text;
  if (kind === "lte") { exact = discreteProbability(dist, "lte", a); plain = N.cdf(a); corrected = N.cdf(a + 0.5); text = `P(X ≤ ${a})`; }
  else if (kind === "lt") { exact = discreteProbability(dist, "lt", a); plain = N.cdf(a); corrected = N.cdf(a - 0.5); text = `P(X < ${a})`; }
  else if (kind === "gte") { exact = discreteProbability(dist, "gte", a); plain = 1 - N.cdf(a); corrected = 1 - N.cdf(a - 0.5); text = `P(X ≥ ${a})`; }
  else if (kind === "gt") { exact = discreteProbability(dist, "gt", a); plain = 1 - N.cdf(a); corrected = 1 - N.cdf(a + 0.5); text = `P(X > ${a})`; }
  else if (kind === "eq") { exact = dist.pmf(a); plain = 0; corrected = N.cdf(a + 0.5) - N.cdf(a - 0.5); text = `P(X = ${a})`; }
  else { exact = discreteProbability(dist, "between", lo, hi); plain = N.cdf(hi) - N.cdf(lo); corrected = N.cdf(hi + 0.5) - N.cdf(lo - 0.5); text = `P(${lo} ≤ X ≤ ${hi})`; }
  return { text, exact, plain, corrected, mean: m, sd: s, errPlain: plain - exact, errCorrected: corrected - exact, okRule: family === "poisson" ? lam >= 10 : n * p >= 5 && n * (1 - p) >= 5 };
}

/** Sampling distribution of a sample mean (and so of a sample total). */
export function samplingMean({ mu, sigma, n, population }) {
  if (!(sigma > 0)) throw new Error("The standard deviation must be above 0.");
  if (!Number.isInteger(n) || n < 1) throw new Error("The sample size must be a whole number of 1 or more.");
  let fpc = 1;
  if (Number.isFinite(population)) {
    if (!Number.isInteger(population) || population < n) throw new Error("The population size must be a whole number at least as big as the sample.");
    fpc = population > 1 ? Math.sqrt((population - n) / (population - 1)) : 1;
  }
  const se = (sigma / Math.sqrt(n)) * fpc;
  return { se, mean: mu, total: { mean: n * mu, sd: se * n }, fpc, dist: normalDist(mu, se), totalDist: normalDist(n * mu, se * n) };
}

export function samplingProportion({ p, n }) {
  if (!(p > 0 && p < 1)) throw new Error("The population proportion must be between 0 and 1 (not 0 or 1).");
  if (!Number.isInteger(n) || n < 1) throw new Error("The sample size must be a whole number of 1 or more.");
  const se = Math.sqrt((p * (1 - p)) / n);
  return { se, mean: p, np: n * p, nq: n * (1 - p), normalOk: n * p >= 10 && n * (1 - p) >= 10, dist: normalDist(p, se) };
}

export const CLT_POPULATIONS = {
  uniform: { label: "Flat (uniform 0 to 1)", mean: 0.5, sd: Math.sqrt(1 / 12), draw: (r) => r() },
  exponential: { label: "Skewed (exponential, mean 1)", mean: 1, sd: 1, draw: (r) => -Math.log(1 - r()) },
  coin: { label: "Two values (coin: 0 or 1)", mean: 0.5, sd: 0.5, draw: (r) => (r() < 0.5 ? 0 : 1) },
  die: { label: "A fair die (1 to 6)", mean: 3.5, sd: Math.sqrt(35 / 12), draw: (r) => 1 + Math.floor(r() * 6) },
  ushape: { label: "U-shaped (arcsine)", mean: 0.5, sd: Math.sqrt(1 / 8), draw: (r) => Math.sin((Math.PI * r()) / 2) ** 2 },
};

/** Draw many samples and keep each sample's mean. */
export function simulateMeans({ population, n, samples }, rng = secureRng) {
  const pop = CLT_POPULATIONS[population];
  if (!pop) throw new Error("Choose a population.");
  if (!Number.isInteger(n) || n < 1 || n > 1000) throw new Error("The sample size must be a whole number from 1 to 1,000.");
  if (!Number.isInteger(samples) || samples < 10 || samples > 20000) throw new Error("Use 10 to 20,000 samples.");
  const means = new Array(samples);
  for (let i = 0; i < samples; i++) { let s = 0; for (let j = 0; j < n; j++) s += pop.draw(rng); means[i] = s / n; }
  return { means, popMean: pop.mean, popSd: pop.sd, theorySe: pop.sd / Math.sqrt(n), simMean: mean(means), simSd: sampleSd(means) };
}

// ─── Empirical rule, growth, control limits, SMp(x) ───────────────────────────
export function empiricalRule({ mean: m, sd: s }) {
  if (!(s > 0)) throw new Error("The standard deviation must be above 0.");
  const share = { 1: 0.68, 2: 0.95, 3: 0.997 };
  return [1, 2, 3].map((k) => ({ k, lower: m - k * s, upper: m + k * s, rule: share[k], exact: normCdf(k) - normCdf(-k), outside: 1 - (normCdf(k) - normCdf(-k)) }));
}

/** Growth by a percent each period (or continuously) from a starting value. */
export function exponentialGrowth({ x0, rate, t, continuous = false }) {
  if (!(x0 !== 0)) throw new Error("The starting value cannot be 0.");
  if (!Number.isFinite(rate) || rate <= -100) throw new Error("The growth rate must be above -100%.");
  const r = rate / 100;
  const at = (time) => (continuous ? x0 * Math.exp(r * time) : x0 * (1 + r) ** time);
  const k = continuous ? r : Math.log1p(r);
  return { value: at(t), at, k, factor: continuous ? Math.exp(r) : 1 + r, doubling: k > 0 ? Math.LN2 / k : NaN, halving: k < 0 ? Math.LN2 / -k : NaN, change: at(t) - x0 };
}

/** Periods needed for a value to grow (or shrink) from x0 to x1. */
export function growthTime({ x0, x1, rate, continuous = false }) {
  if (!(x0 > 0) || !(x1 > 0)) throw new Error("Both values must be above 0.");
  const k = continuous ? rate / 100 : Math.log1p(rate / 100);
  if (k === 0) throw new Error("With 0% growth the value never changes.");
  const t = Math.log(x1 / x0) / k;
  if (t < 0) throw new Error("With this rate the value moves away from the target.");
  return t;
}

export const A2_TABLE = { 2: 1.88, 3: 1.023, 4: 0.729, 5: 0.577, 6: 0.483, 7: 0.419, 8: 0.373, 9: 0.337, 10: 0.308 };
export const D_TABLE = { 2: [0, 3.267], 3: [0, 2.574], 4: [0, 2.282], 5: [0, 2.114], 6: [0, 2.004], 7: [0.076, 1.924], 8: [0.136, 1.864], 9: [0.184, 1.816], 10: [0.223, 1.777] };

/** Control limits of a control chart. `kind`: xbar-sigma, xbar-r, individuals, p, np, c, u. `L` is the number of sigmas (3 is usual). */
export function controlLimits({ kind, center, sigma, n, rbar, mrbar, L = 3 }) {
  if (!(L > 0)) throw new Error("The number of sigmas must be above 0.");
  const out = (c, s, floorZero = false) => { const ucl = c + L * s, lcl = c - L * s; return { center: c, ucl, lcl: floorZero ? Math.max(0, lcl) : lcl, rawLcl: lcl, sigmaHat: s, L }; };
  if (kind === "xbar-sigma") {
    if (!(sigma > 0) || !(n >= 1)) throw new Error("Enter σ above 0 and a subgroup size of 1 or more.");
    return out(center, sigma / Math.sqrt(n));
  }
  if (kind === "xbar-r") {
    if (!(rbar >= 0)) throw new Error("The average range cannot be negative.");
    if (!Number.isInteger(n) || n < 2 || n > 10) throw new Error("The subgroup size must be a whole number from 2 to 10 for the range method.");
    const a2 = (A2_TABLE[n] * L) / 3, [d3, d4] = D_TABLE[n];
    return { center, ucl: center + a2 * rbar, lcl: center - a2 * rbar, rawLcl: center - a2 * rbar, sigmaHat: (a2 * rbar) / L, L, a2, range: { center: rbar, ucl: d4 * rbar, lcl: d3 * rbar } };
  }
  if (kind === "individuals") {
    if (!(mrbar >= 0)) throw new Error("The average moving range cannot be negative.");
    return out(center, mrbar / 1.128);
  }
  if (kind === "p") {
    if (!(center >= 0 && center <= 1)) throw new Error("The average fraction defective must be from 0 to 1.");
    if (!(n >= 1)) throw new Error("The sample size must be 1 or more.");
    const o = out(center, Math.sqrt((center * (1 - center)) / n), true);
    return { ...o, ucl: Math.min(1, o.ucl) };
  }
  if (kind === "np") {
    if (!(center >= 0) || !(n >= 1) || center > n) throw new Error("The average number defective must be from 0 up to the sample size.");
    const p = center / n;
    return out(center, Math.sqrt(n * p * (1 - p)), true);
  }
  if (kind === "c") {
    if (!(center >= 0)) throw new Error("The average number of defects cannot be negative.");
    return out(center, Math.sqrt(center), true);
  }
  if (kind === "u") {
    if (!(center >= 0) || !(n > 0)) throw new Error("Enter the average defects per unit and a unit count above 0.");
    return out(center, Math.sqrt(center / n), true);
  }
  throw new Error("Choose a kind of chart.");
}

/** The six-parameter SMp(x) function of the Statistical Models Project, with its area, mean and spread by numerical integration. */
export function smpx({ xmin, xmax, ml, p1, p2, max }) {
  if (!(xmax > xmin)) throw new Error("Xmax must be larger than PXmin.");
  if (!(ml >= xmin && ml <= xmax)) throw new Error("ML must lie between PXmin and Xmax.");
  if (!(p1 > 0) || !(p2 > 0)) throw new Error("p₁ and p₂ must be above 0.");
  if (!(max > 0)) throw new Error("Max must be above 0.");
  const f = (x) => {
    if (x < xmin || x > xmax) return 0;
    if (x <= ml) return ml === xmin ? max : ((x - xmin) / (ml - xmin)) ** p1 * max;
    return ml === xmax ? max : ((xmax - x) / (xmax - ml)) ** p2 * max;
  };
  const N = 4000, h = (xmax - xmin) / N;
  let area = 0, m1 = 0, m2 = 0;
  const cum = [0];
  for (let i = 0; i < N; i++) {
    const x0 = xmin + i * h, x1 = x0 + h, xm = x0 + h / 2, y = (f(x0) + 4 * f(xm) + f(x1)) / 6;
    area += y * h; m1 += y * xm * h; m2 += y * xm * xm * h; cum.push(area);
  }
  const mu = m1 / area;
  const cdfAt = (x) => {
    if (x <= xmin) return 0;
    if (x >= xmax) return 1;
    const pos = ((x - xmin) / (xmax - xmin)) * N, i = Math.floor(pos);
    return (cum[i] + (cum[i + 1] - cum[i]) * (pos - i)) / area;
  };
  return { f, area, mean: mu, variance: Math.max(0, m2 / area - mu * mu), mode: ml, cdfAt };
}

/** A normal curve scaled to sit over a histogram: its height is the expected count per bin. */
export function normalOverlay(data, width, n = 120) {
  const m = mean(data), s = sampleSd(data);
  if (!(s > 0)) return null;
  const d = normalDist(m, s), lo = Math.min(...data) - s, hi = Math.max(...data) + s;
  return { ...curve((x) => d.pdf(x) * data.length * width, lo, hi, n), mean: m, sd: s };
}
