// Probability and odds: the pure functions behind the probability calculators. Nothing here touches the page.
// Anything random takes an `rng` (a function giving a number from 0 up to, not including, 1), so it can be tested.

// ─── Numbers in and out ────────────────────────────────────────────────────────
/** A number from text: "1,000" and "2.5" are fine. NaN when it is not a plain number. */
export function parseNum(input) {
  const s = String(input ?? "").trim().replace(/(\d),(?=\d{3}(\D|$))/g, "$1");
  if (!s || !/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s.replace(",", "."))) return NaN;
  return Number(s.replace(",", "."));
}

/** A probability from "0.25", "25%" or "1/4". A plain number must be from 0 to 1. NaN otherwise. */
export function parseProb(input) {
  const s = String(input ?? "").trim();
  if (!s) return NaN;
  let p;
  if (s.endsWith("%")) p = parseNum(s.slice(0, -1)) / 100;
  else if (s.includes("/")) {
    const [a, b] = s.split("/").map((x) => parseNum(x));
    p = b === 0 ? NaN : a / b;
  } else p = parseNum(s);
  return p >= 0 && p <= 1 ? p : NaN;
}

/** Digits without the noise: 0.1 + 0.2 shows as 0.3, tiny numbers as 1.2e-7. */
export function fmt(x, digits = 6) {
  if (x === null || x === undefined || Number.isNaN(x)) return "n/a";
  if (x === Infinity) return "∞";
  if (x === -Infinity) return "-∞";
  if (x === 0) return "0";
  const a = Math.abs(x);
  if (a < 1e-6 || a >= 1e15) return Number(x.toPrecision(digits)).toExponential().replace("e+", "e").replace(/\.?0+e/, "e");
  return String(Number(x.toPrecision(digits)));
}

export const pct = (p, digits = 6) => (Number.isNaN(p) ? "n/a" : `${fmt(p * 100, digits)}%`);

/** "1 in 4" for 0.25. Very rare events show as a rounded count with commas. */
export function oneIn(p) {
  if (!(p > 0)) return "never";
  if (p >= 1) return "always";
  const n = 1 / p;
  return `1 in ${n < 10 ? fmt(n, 3) : Math.round(n).toLocaleString("en-US")}`;
}

/** A BigInt with commas, or in scientific form when it is very long. */
export function fmtBig(b) {
  const s = b.toString();
  if (s.length <= 40) return b.toLocaleString("en-US");
  return `${s[0]}.${s.slice(1, 7)}e${s.length - 1}`;
}

/** a / b for BigInts that may be far too large for a Number. */
export function ratioBig(a, b) {
  if (b === 0n) return NaN;
  return Number((a * 10n ** 30n) / b) / 1e30;
}

/** Whole fraction text for a ratio of integers: 26/52 is 1/2. */
export function fractionText(n, d) {
  const g = (x, y) => (y ? g(y, x % y) : x);
  const k = g(n, d) || 1;
  return `${n / k}/${d / k}`;
}

/** The closest simple fraction to x with a denominator up to `maxDen`. */
export function toFraction(x, maxDen = 1000) {
  if (!Number.isFinite(x)) return "n/a";
  const sign = x < 0 ? "-" : "";
  let v = Math.abs(x);
  let [h1, h0, k1, k0] = [1, 0, 0, 1];
  let b = v;
  for (let i = 0; i < 40; i++) {
    const a = Math.floor(b);
    const h = a * h1 + h0, k = a * k1 + k0;
    if (k > maxDen) break;
    [h0, h1, k0, k1] = [h1, h, k1, k];
    if (Math.abs(v - h / k) < 1e-12) break;
    b = 1 / (b - a);
    if (!Number.isFinite(b)) break;
  }
  return k1 === 1 ? `${sign}${h1}` : `${sign}${h1}/${k1}`;
}

// ─── Random numbers ────────────────────────────────────────────────────────────
/** A number from 0 up to 1 from the browser's secure source. */
export function secureRng() {
  const a = new Uint32Array(2);
  globalThis.crypto.getRandomValues(a);
  return ((a[0] >>> 5) * 67108864 + (a[1] >>> 6)) / 9007199254740992;
}

/** A small repeatable generator, for tests. */
export const seededRng = (seed) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const randInt = (rng, n) => Math.floor(rng() * n);

/** `count` random numbers from min to max (whole numbers, or with `decimals` places). */
export function randomNumbers({ min, max, count, unique = false, decimals = 0 }, rng = secureRng) {
  if (!(Number.isFinite(min) && Number.isFinite(max))) throw new Error("Enter a lowest and a highest number.");
  if (min > max) throw new Error("The lowest number is higher than the highest.");
  if (!Number.isInteger(count) || count < 1 || count > 100000) throw new Error("Ask for 1 to 100,000 numbers.");
  const places = Math.max(0, Math.min(10, Math.floor(decimals)));
  const scale = 10 ** places;
  const lo = Math.ceil(min * scale), hi = Math.floor(max * scale);
  if (lo > hi) throw new Error("There is no number between the lowest and the highest.");
  const span = hi - lo + 1;
  if (span > 2 ** 52) throw new Error("That range is too wide. Use numbers below about 4.5 quadrillion.");
  if (unique && count > span) throw new Error(`There are only ${span.toLocaleString("en-US")} different numbers in that range, so ${count.toLocaleString("en-US")} cannot all be different.`);
  const out = [];
  if (unique) {
    const seen = new Set();
    if (span <= 2 * count + 100) {
      const all = Array.from({ length: span }, (_, i) => lo + i);
      for (let i = 0; i < count; i++) { const j = i + randInt(rng, span - i); [all[i], all[j]] = [all[j], all[i]]; out.push(all[i]); }
    } else {
      while (out.length < count) { const v = lo + randInt(rng, span); if (!seen.has(v)) { seen.add(v); out.push(v); } }
    }
  } else for (let i = 0; i < count; i++) out.push(lo + randInt(rng, span));
  return out.map((v) => v / scale);
}

// ─── Special functions ─────────────────────────────────────────────────────────
const LANCZOS = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
/** ln of the gamma function. */
export function lgamma(x) {
  if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
  x -= 1;
  let a = 0.99999999999980993;
  const t = x + 7.5;
  for (let i = 0; i < 8; i++) a += LANCZOS[i] / (x + i + 1);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

export function erf(x) {
  const a = Math.abs(x);
  if (a > 6) return Math.sign(x);
  // erf(x) = 2/√π · e^(−x²) · Σ 2ⁿ x^(2n+1) / (2n+1)!!   (all terms positive, so it is steady)
  let term = a, sum = a;
  for (let n = 1; n < 200; n++) {
    term *= (2 * a * a) / (2 * n + 1);
    sum += term;
    if (term < sum * 1e-17) break;
  }
  return Math.sign(x) * (2 / Math.sqrt(Math.PI)) * Math.exp(-a * a) * sum;
}

/** Share of a standard normal curve below z. */
export function normCdf(z) {
  if (z < -6) {
    // continued fraction for the far tail
    const x = -z;
    let f = 0;
    for (let n = 60; n >= 1; n--) f = (n / 2) / (x + f);
    return (Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI)) / (x + f);
  }
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

/** The z for which a standard normal curve has share p below it (Acklam's method, polished once). */
export function invNorm(p) {
  if (!(p > 0 && p < 1)) return p <= 0 ? -Infinity : Infinity;
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  let x;
  if (p < 0.02425) { const q = Math.sqrt(-2 * Math.log(p)); x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  else if (p > 1 - 0.02425) { const q = Math.sqrt(-2 * Math.log(1 - p)); x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  else { const q = p - 0.5, r = q * q; x = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
  const e = normCdf(x) - p;
  const u = e * Math.sqrt(2 * Math.PI) * Math.exp(x * x / 2);
  return x - u / (1 + x * u / 2);
}

/** The z that leaves `conf` (like 0.95) in the middle of the curve. */
export const zForConfidence = (conf) => invNorm(1 - (1 - conf) / 2);

// ─── Counting ──────────────────────────────────────────────────────────────────
export const MAX_COUNT = 5000;

export function factorialBig(n) {
  let r = 1n;
  for (let i = 2n; i <= BigInt(n); i++) r *= i;
  return r;
}

/** Ways to choose k of n, order ignored. */
export function nCr(n, k) {
  n = BigInt(n); k = BigInt(k);
  if (k < 0n || k > n) return 0n;
  if (k > n - k) k = n - k;
  let r = 1n;
  for (let i = 1n; i <= k; i++) r = (r * (n - k + i)) / i;
  return r;
}

/** Ways to line up k of n, order counted. */
export function nPr(n, k) {
  n = BigInt(n); k = BigInt(k);
  if (k < 0n || k > n) return 0n;
  let r = 1n;
  for (let i = 0n; i < k; i++) r *= n - i;
  return r;
}

const checkCount = (n, k) => {
  if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0 || k < 0) throw new Error("Use whole numbers that are not negative.");
  if (n > MAX_COUNT || k > MAX_COUNT) throw new Error(`Keep n and r at ${MAX_COUNT.toLocaleString("en-US")} or less.`);
};

export function combination(n, k, repeat = false) {
  checkCount(n, k);
  if (repeat) return n === 0 ? (k === 0 ? 1n : 0n) : nCr(n + k - 1, k);
  if (k > n) throw new Error("You cannot choose more items than there are: r must be at most n.");
  return nCr(n, k);
}

export function permutation(n, k, repeat = false) {
  checkCount(n, k);
  if (repeat) return BigInt(n) ** BigInt(k);
  if (k > n) throw new Error("You cannot arrange more items than there are: r must be at most n.");
  return nPr(n, k);
}

// ─── Binomial and coins ────────────────────────────────────────────────────────
export function binomPmf(n, k, p) {
  if (k < 0 || k > n) return 0;
  if (p === 0) return k === 0 ? 1 : 0;
  if (p === 1) return k === n ? 1 : 0;
  return Math.exp(lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1) + k * Math.log(p) + (n - k) * Math.log(1 - p));
}

export function binomRange(n, lo, hi, p) {
  let s = 0;
  for (let k = Math.max(0, lo); k <= Math.min(n, hi); k++) s += binomPmf(n, k, p);
  return Math.min(1, s);
}

/** The chances for the number of heads in n flips. */
export function coinFlipProbabilities(n, k, p = 0.5) {
  if (!Number.isInteger(n) || n < 1 || n > 100000) throw new Error("Flips must be a whole number from 1 to 100,000.");
  if (!Number.isInteger(k) || k < 0 || k > n) throw new Error("The number of heads must be a whole number from 0 up to the number of flips.");
  const eq = binomPmf(n, k, p);
  const le = binomRange(n, 0, k, p), ge = binomRange(n, k, n, p);
  return { exactly: eq, atMost: le, atLeast: ge, fewerThan: Math.max(0, le - eq), moreThan: Math.max(0, ge - eq), mean: n * p, sd: Math.sqrt(n * p * (1 - p)) };
}

export const flipCoins = (n, p = 0.5, rng = secureRng) => Array.from({ length: n }, () => rng() < p);

/** Chance of a run of `run` in a row (heads, or the same face) somewhere in n flips. */
export function streakProbability(n, run, p = 0.5, which = "heads") {
  if (!Number.isInteger(n) || n < 1 || n > 20000) throw new Error("Flips must be a whole number from 1 to 20,000.");
  if (!Number.isInteger(run) || run < 1 || run > 1000) throw new Error("The run length must be a whole number from 1 to 1,000.");
  if (run > n) return 0;
  if (run === 1) return 1;
  const q = 1 - p;
  // H[j]: the chance that the flips so far end in exactly j heads in a row (j below the run length) and no run was made
  // yet. T[j] is the same for tails, used when a run of either face counts. State 0 of H means the last flip was tails.
  let H = new Float64Array(run), T = new Float64Array(run);
  if (which === "either") { H[1] = p; T[1] = q; } else { H[0] = q; H[1] = p; }
  let done = 0;
  for (let i = 2; i <= n; i++) {
    const nH = new Float64Array(run), nT = new Float64Array(run);
    if (which === "either") {
      let h = 0, t = 0;
      for (let j = 1; j < run; j++) { h += H[j]; t += T[j]; }
      nH[1] = t * p; nT[1] = h * q;
      for (let j = 1; j < run - 1; j++) { nH[j + 1] = H[j] * p; nT[j + 1] = T[j] * q; }
      done += H[run - 1] * p + T[run - 1] * q;
    } else {
      let all = 0;
      for (let j = 0; j < run; j++) all += H[j];
      nH[0] = all * q;
      for (let j = 0; j < run - 1; j++) nH[j + 1] = H[j] * p;
      done += H[run - 1] * p;
    }
    H = nH; T = nT;
  }
  return Math.min(1, done);
}

/** Average number of flips until the first run of `run` heads. */
export const expectedFlipsForRun = (run, p = 0.5) => (p <= 0 ? Infinity : p >= 1 ? run : (1 - p ** run) / ((1 - p) * p ** run));

// ─── Birthday ──────────────────────────────────────────────────────────────────
export function birthdayProbability(people, days = 365) {
  if (!Number.isInteger(people) || people < 0) throw new Error("People must be a whole number that is not negative.");
  if (!Number.isInteger(days) || days < 1) throw new Error("Days must be a whole number of at least 1.");
  if (people > days) return 1;
  let q = 1;
  for (let i = 0; i < people; i++) q *= (days - i) / days;
  return 1 - q;
}

/** The smallest group where a shared birthday has the chance `target`. */
export function birthdayPeopleFor(target, days = 365) {
  if (!(target > 0 && target < 1)) throw new Error("Pick a chance above 0% and below 100%.");
  let q = 1;
  for (let n = 1; n <= days + 1; n++) { q *= (days - (n - 1)) / days; if (1 - q >= target) return n; }
  return days + 1;
}

export function simulateBirthday(people, days, trials, rng = secureRng) {
  let hit = 0;
  for (let t = 0; t < trials; t++) {
    const seen = new Set();
    for (let i = 0; i < people; i++) { const d = randInt(rng, days); if (seen.has(d)) { hit++; break; } seen.add(d); }
  }
  return hit / trials;
}

// ─── Boy or girl ───────────────────────────────────────────────────────────────
export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** Two children, each a boy or girl born on one of seven days. How likely are two boys, given what you were told? */
export function boyGirl(condition, day = 1) {
  let favourable = 0, total = 0;
  const days = condition === "oneBoyDay" ? 7 : 1; // weekdays only matter when the question is about one
  for (let s1 = 0; s1 < 2; s1++) for (let s2 = 0; s2 < 2; s2++) for (let d1 = 0; d1 < days; d1++) for (let d2 = 0; d2 < days; d2++) {
    // child 1 is the older. sex 0 is a boy.
    const boy1 = s1 === 0, boy2 = s2 === 0;
    const holds = condition === "olderBoy" ? boy1
      : condition === "oneBoy" ? boy1 || boy2
      : condition === "oneBoyDay" ? (boy1 && d1 === day) || (boy2 && d2 === day)
      : condition === "youngerGirl" ? !boy2
      : true;
    if (!holds) continue;
    total++;
    if (boy1 && boy2) favourable++;
  }
  return { favourable, total, p: favourable / total, fraction: fractionText(favourable, total) };
}

// ─── Chebyshev ─────────────────────────────────────────────────────────────────
export function chebyshev({ mean, sd, k, lower, upper, inside }) {
  if (!(sd > 0)) throw new Error("The standard deviation must be more than 0.");
  let kk = k;
  if (Number.isFinite(inside)) {
    if (!(inside >= 0 && inside < 1)) throw new Error("The share inside must be from 0% up to, but not including, 100%.");
    kk = 1 / Math.sqrt(1 - inside);
  } else if (Number.isFinite(lower) && Number.isFinite(upper)) {
    if (!(lower < upper)) throw new Error("The lower end must be below the upper end.");
    if (!(lower < mean && mean < upper)) throw new Error("The mean must lie between the two ends.");
    kk = Math.min(mean - lower, upper - mean) / sd;
  }
  if (!(kk > 0)) throw new Error("k must be more than 0.");
  const bound = Math.min(1, 1 / (kk * kk));
  return { k: kk, outsideMax: bound, insideMin: 1 - bound, lower: mean - kk * sd, upper: mean + kk * sd, normalInside: kk > 0 ? erf(kk / Math.SQRT2) : 0, useful: kk > 1 };
}

// ─── Test results ──────────────────────────────────────────────────────────────
const div = (a, b) => (b === 0 ? NaN : a / b);

export function wilson(x, n, conf = 0.95) {
  if (n === 0) return [NaN, NaN];
  const z = zForConfidence(conf), p = x / n, z2 = z * z;
  const centre = (p + z2 / (2 * n)) / (1 + z2 / n);
  const half = (z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / (1 + z2 / n);
  return [Math.max(0, centre - half), Math.min(1, centre + half)];
}

/** Every score you can get from the four boxes of a test result table. */
export function confusionMetrics({ tp, fp, fn, tn }) {
  for (const v of [tp, fp, fn, tn]) if (!Number.isFinite(v) || v < 0) throw new Error("Each count must be a number that is not negative.");
  const total = tp + fp + fn + tn;
  if (total === 0) throw new Error("Enter at least one count above 0.");
  const sensitivity = div(tp, tp + fn), specificity = div(tn, tn + fp);
  const ppv = div(tp, tp + fp), npv = div(tn, tn + fn);
  const f1 = div(2 * tp, 2 * tp + fp + fn);
  const mcc = div(tp * tn - fp * fn, Math.sqrt((tp + fp) * (tp + fn) * (tn + fp) * (tn + fn)));
  const lrPos = div(sensitivity, 1 - specificity), lrNeg = div(1 - sensitivity, specificity);
  return {
    total, accuracy: (tp + tn) / total, errorRate: (fp + fn) / total, prevalence: (tp + fn) / total,
    sensitivity, specificity, precision: ppv, ppv, npv, f1, mcc,
    fpr: div(fp, fp + tn), fnr: div(fn, fn + tp), fdr: div(fp, fp + tp), forate: div(fn, fn + tn),
    balancedAccuracy: (sensitivity + specificity) / 2, youden: sensitivity + specificity - 1, threat: div(tp, tp + fp + fn),
    lrPos, lrNeg, dor: div(lrPos, lrNeg),
  };
}

/** A population split by a test, from how common the condition is and how good the test is. */
export function testOutcomes({ prevalence, sensitivity, specificity, population = 100000 }) {
  const sick = population * prevalence, healthy = population - sick;
  const tp = sick * sensitivity, fn = sick - tp, tn = healthy * specificity, fp = healthy - tn;
  const positives = tp + fp, negatives = tn + fn;
  return { population, sick, healthy, tp, fn, tn, fp, positives, negatives, ppv: div(tp, positives), npv: div(tn, negatives), falseAmongPositive: div(fp, positives) };
}

/** Chance of the condition after a test, from the chance before it and the test's likelihood ratios. */
export function postTestProbability({ pre, lrPos, lrNeg }) {
  if (!(pre > 0 && pre < 1)) throw new Error("The chance before the test must be above 0% and below 100%.");
  const odds = pre / (1 - pre);
  const toP = (o) => (Number.isFinite(o) ? o / (1 + o) : 1);
  return { preOdds: odds, postPositive: toP(odds * lrPos), postNegative: toP(odds * lrNeg), postOddsPositive: odds * lrPos, postOddsNegative: odds * lrNeg };
}

/** Two groups, one that was exposed and one that was not. */
export function relativeRisk({ a, n1, c, n2, conf = 0.95 }) {
  for (const v of [a, n1, c, n2]) if (!Number.isInteger(v) || v < 0) throw new Error("Use whole numbers that are not negative.");
  if (a > n1 || c > n2) throw new Error("The people with the outcome cannot be more than the people in the group.");
  if (n1 === 0 || n2 === 0) throw new Error("Each group needs at least one person.");
  const z = zForConfidence(conf);
  const r1 = a / n1, r2 = c / n2, b = n1 - a, d = n2 - c;
  const rr = div(r1, r2), rd = r1 - r2, or = div(a * d, b * c);
  const seLogRr = a > 0 && c > 0 ? Math.sqrt(1 / a - 1 / n1 + 1 / c - 1 / n2) : NaN;
  const seLogOr = a > 0 && b > 0 && c > 0 && d > 0 ? Math.sqrt(1 / a + 1 / b + 1 / c + 1 / d) : NaN;
  const seRd = Math.sqrt((r1 * (1 - r1)) / n1 + (r2 * (1 - r2)) / n2);
  return {
    r1, r2, rr, rrLow: Math.exp(Math.log(rr) - z * seLogRr), rrHigh: Math.exp(Math.log(rr) + z * seLogRr),
    rd, rdLow: rd - z * seRd, rdHigh: rd + z * seRd, or, orLow: Math.exp(Math.log(or) - z * seLogOr), orHigh: Math.exp(Math.log(or) + z * seLogOr),
    rrr: 1 - rr, nnt: rd === 0 ? Infinity : 1 / Math.abs(rd), harmful: rd > 0,
  };
}

/** The share of a sample, with its margin of error. */
export function pHat({ x, n, conf = 0.95 }) {
  if (!Number.isInteger(n) || n < 1) throw new Error("The sample size must be a whole number of at least 1.");
  if (!Number.isInteger(x) || x < 0 || x > n) throw new Error("The count must be a whole number from 0 up to the sample size.");
  if (!(conf > 0 && conf < 1)) throw new Error("The confidence level must be above 0% and below 100%.");
  const p = x / n, z = zForConfidence(conf), se = Math.sqrt((p * (1 - p)) / n), margin = z * se;
  const [wLow, wHigh] = wilson(x, n, conf);
  return { p, q: 1 - p, z, se, margin, low: Math.max(0, p - margin), high: Math.min(1, p + margin), wilsonLow: wLow, wilsonHigh: wHigh };
}

// ─── Dice ──────────────────────────────────────────────────────────────────────
export const MAX_DICE = 200, MAX_SIDES = 1000;

const checkDice = (n, sides) => {
  if (!Number.isInteger(n) || n < 1 || n > MAX_DICE) throw new Error(`Use 1 to ${MAX_DICE} dice.`);
  if (!Number.isInteger(sides) || sides < 2 || sides > MAX_SIDES) throw new Error(`A die needs 2 to ${MAX_SIDES} sides.`);
};

/** The chance of each total for n dice with the given sides. Index i is the total n + i. */
export function diceDistribution(n, sides) {
  checkDice(n, sides);
  let dist = Float64Array.of(1); // zero dice: total 0
  for (let d = 1; d <= n; d++) {
    const len = d * (sides - 1) + 1;
    const next = new Float64Array(len);
    const prefix = new Float64Array(dist.length + 1);
    for (let i = 0; i < dist.length; i++) prefix[i + 1] = prefix[i] + dist[i];
    for (let t = 0; t < len; t++) {
      const hi = Math.min(t, dist.length - 1), lo = Math.max(0, t - (sides - 1));
      next[t] = (prefix[hi + 1] - prefix[lo]) / sides;
    }
    dist = next;
  }
  return Array.from(dist, (p, i) => ({ total: n + i, p }));
}

/** Exact chances about the total of n dice: equal to, at most, at least. */
export function diceProbabilities(n, sides, total) {
  const dist = diceDistribution(n, sides);
  let eq = 0, le = 0, ge = 0;
  for (const r of dist) { if (r.total === total) eq = r.p; if (r.total <= total) le += r.p; if (r.total >= total) ge += r.p; }
  const mean = (n * (sides + 1)) / 2;
  let best = dist[0];
  for (const r of dist) if (r.p > best.p + 1e-15) best = r;
  return { dist, exactly: eq, atMost: Math.min(1, le), atLeast: Math.min(1, ge), fewerThan: Math.max(0, le - eq), moreThan: Math.max(0, ge - eq), mean, variance: (n * (sides * sides - 1)) / 12, mostLikely: best.total, min: n, max: n * sides };
}

/** The average of the k highest (or lowest) of n dice, worked out exactly. */
export function keepAverage(n, sides, k, high = true) {
  let total = 0;
  for (let j = 1; j <= n; j++) {
    // average of the j-th smallest die: the sum over v of P(it is at least v)
    let e = 0;
    for (let v = 1; v <= sides; v++) e += binomRange(n, n - j + 1, n, (sides - v + 1) / sides);
    const inKept = high ? j > n - k : j <= k;
    if (inKept) total += e;
  }
  return total;
}

/** Dice notation such as "2d6+1d8+3", "4d6kh3" (keep the 3 highest) or "2d20kl1" (keep the lowest). */
export function parseDice(text) {
  const src = String(text || "").toLowerCase().replace(/\s+/g, "");
  if (!src) throw new Error("Type a roll such as 2d6+3.");
  const parts = src.split(/(?=[+-])/).filter(Boolean);
  if (parts.length > 20) throw new Error("That is too many terms. Use 20 or fewer.");
  const terms = [];
  for (const part of parts) {
    let m = /^([+-])?(\d+)?d(\d+)(?:(kh|kl|k|dh|dl)(\d+))?$/.exec(part);
    if (m) {
      const count = m[2] === undefined ? 1 : Number(m[2]), sides = Number(m[3]);
      if (count < 1 || count > 1000) throw new Error("Use 1 to 1,000 dice in each term.");
      if (sides < 2 || sides > 1000000) throw new Error("A die needs 2 to 1,000,000 sides.");
      let keep = count, high = true;
      if (m[4]) {
        const n = Number(m[5]);
        if (m[4] === "dh" || m[4] === "dl") { keep = count - n; high = m[4] === "dl"; } // drop the lowest keeps the highest
        else { keep = n; high = m[4] !== "kl"; }
        if (keep < 1 || keep > count) throw new Error(`In ${part.replace(/^[+-]/, "")} you cannot keep ${keep} of ${count} dice.`);
      }
      terms.push({ type: "dice", sign: m[1] === "-" ? -1 : 1, count, sides, keep, high });
      continue;
    }
    m = /^([+-])?(\d+(?:\.\d+)?)$/.exec(part);
    if (m) { terms.push({ type: "const", sign: m[1] === "-" ? -1 : 1, value: Number(m[2]) }); continue; }
    throw new Error(`I could not read "${part}". Use parts like 2d6, 4d6kh3 or +3.`);
  }
  if (!terms.some((t) => t.type === "dice")) throw new Error("Add at least one die, such as 1d6.");
  return terms;
}

export function diceAverage(terms) {
  let mean = 0, min = 0, max = 0, variance = 0, exactSpread = true;
  for (const t of terms) {
    if (t.type === "const") { mean += t.sign * t.value; min += t.sign * t.value; max += t.sign * t.value; continue; }
    const kept = t.keep < t.count;
    const m = kept ? (t.count <= 200 && t.sides <= 1000 ? keepAverage(t.count, t.sides, t.keep, t.high) : NaN) : (t.count * (t.sides + 1)) / 2;
    const lo = t.keep, hi = t.keep * t.sides;
    mean += t.sign * m;
    min += t.sign > 0 ? lo : -hi;
    max += t.sign > 0 ? hi : -lo;
    if (kept) exactSpread = false; else variance += (t.count * (t.sides * t.sides - 1)) / 12;
  }
  return { mean, min, max, variance: exactSpread ? variance : NaN, sd: exactSpread ? Math.sqrt(variance) : NaN };
}

export function rollDice(terms, rng = secureRng) {
  let total = 0;
  const parts = [];
  for (const t of terms) {
    if (t.type === "const") { total += t.sign * t.value; parts.push({ label: `${t.sign < 0 ? "-" : "+"}${t.value}`, dice: [], subtotal: t.sign * t.value }); continue; }
    const rolls = Array.from({ length: t.count }, () => 1 + randInt(rng, t.sides));
    const order = rolls.map((v, i) => i).sort((a, b) => (t.high ? rolls[b] - rolls[a] : rolls[a] - rolls[b]) || a - b);
    const keepSet = new Set(order.slice(0, t.keep));
    const dice = rolls.map((v, i) => ({ v, kept: keepSet.has(i) }));
    const sub = t.sign * dice.filter((d) => d.kept).reduce((s, d) => s + d.v, 0);
    total += sub;
    parts.push({ label: `${t.sign < 0 ? "-" : ""}${t.count}d${t.sides}${t.keep < t.count ? `${t.high ? "kh" : "kl"}${t.keep}` : ""}`, dice, subtotal: sub });
  }
  return { total, parts };
}

// ─── Expected value ────────────────────────────────────────────────────────────
/** Lines of "value, chance" (or "value chance"). Chances may be 0.25, 25% or 1/4, or plain weights when `weights` is on. */
export function parseOutcomes(text, weights = false) {
  const rows = [];
  for (const [i, raw] of String(text || "").split(/\r?\n/).entries()) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const bits = line.split(/[,;\t]|\s+(?=\S+$)/).map((x) => x.trim()).filter(Boolean);
    if (bits.length !== 2) throw new Error(`Line ${i + 1}: write a value and a chance, like "100, 0.25".`);
    const value = parseNum(bits[0]);
    if (Number.isNaN(value)) throw new Error(`Line ${i + 1}: "${bits[0]}" is not a number.`);
    const p = weights ? parseNum(bits[1]) : parseProb(bits[1]);
    if (Number.isNaN(p) || p < 0) throw new Error(`Line ${i + 1}: "${bits[1]}" is not a ${weights ? "weight" : "chance (use 0.25, 25% or 1/4)"}.`);
    rows.push({ value, p });
  }
  if (!rows.length) throw new Error("Add at least one line, like \"100, 0.25\".");
  return rows;
}

export function expectedValue(rows, weights = false) {
  const sum = rows.reduce((s, r) => s + r.p, 0);
  if (sum <= 0) throw new Error("The chances add up to 0.");
  if (!weights && Math.abs(sum - 1) > 1e-9) throw new Error(`The chances add up to ${pct(sum)}, not 100%. Fix them, or turn on "Treat chances as weights".`);
  const probs = rows.map((r) => r.p / sum);
  const ev = rows.reduce((s, r, i) => s + r.value * probs[i], 0);
  const variance = rows.reduce((s, r, i) => s + (r.value - ev) ** 2 * probs[i], 0);
  return { ev, variance, sd: Math.sqrt(variance), sum, probs, best: Math.max(...rows.map((r) => r.value)), worst: Math.min(...rows.map((r) => r.value)) };
}

// ─── Odds ──────────────────────────────────────────────────────────────────────
/** Every way of writing a chance as odds. */
export function oddsFromProbability(p) {
  if (!(p >= 0 && p <= 1)) throw new Error("A chance must be from 0 to 1.");
  const decimal = p === 0 ? Infinity : 1 / p;
  const american = p === 0 ? Infinity : p === 1 ? -Infinity : p >= 0.5 ? -Math.round((100 * p) / (1 - p)) : Math.round((100 * (1 - p)) / p);
  return {
    p, percent: p * 100, decimal,
    fractional: p === 0 ? "n/a" : p === 1 ? "0/1" : toFraction((1 - p) / p, 1000).replace(/^(-?\d+)$/, "$1/1"),
    american, oddsFor: p === 1 ? Infinity : p / (1 - p), oddsAgainst: p === 0 ? Infinity : (1 - p) / p,
    forText: p === 0 || p === 1 ? "n/a" : toFraction(p / (1 - p), 1000).replace("/", ":").replace(/^(\d+)$/, "$1:1"),
    againstText: p === 0 || p === 1 ? "n/a" : toFraction((1 - p) / p, 1000).replace("/", ":").replace(/^(\d+)$/, "$1:1"),
  };
}

/** A chance from odds written one way. kind: decimal, fractional, american, for, against, probability. */
export function probabilityFromOdds(kind, text) {
  const s = String(text ?? "").trim();
  if (!s) throw new Error("Enter a value.");
  const ratio = () => {
    const m = /^(\d+(?:\.\d+)?)\s*[:/]\s*(\d+(?:\.\d+)?)$/.exec(s);
    if (m) return [Number(m[1]), Number(m[2])];
    const n = parseNum(s);
    if (!Number.isNaN(n)) return [n, 1];
    throw new Error('Write odds like 5/2 or 5:2.');
  };
  if (kind === "probability") { const p = parseProb(s); if (Number.isNaN(p)) throw new Error("Write a chance like 0.25, 25% or 1/4."); return p; }
  if (kind === "decimal") { const d = parseNum(s); if (!(d >= 1)) throw new Error("Decimal odds must be 1 or more."); return 1 / d; }
  if (kind === "american") {
    const a = parseNum(s.replace(/^\+/, ""));
    if (Number.isNaN(a) || a === 0 || Math.abs(a) < 100) throw new Error("American odds are +100 or more, or -100 or less, such as +150 or -200.");
    return a > 0 ? 100 / (a + 100) : -a / (-a + 100);
  }
  const [x, y] = ratio();
  if (kind === "fractional") { if (!(y > 0 && x >= 0)) throw new Error("Write fractional odds like 5/2."); return y / (x + y); }
  if (kind === "against") { if (!(y > 0 && x >= 0)) throw new Error("Write the odds like 3:1."); return y / (x + y); }
  if (kind === "for") { if (!(y > 0 && x >= 0)) throw new Error("Write the odds like 1:3."); return x / (x + y); }
  throw new Error("Pick how the odds are written.");
}

/** A bookmaker's odds for each outcome: the total chance they add to, the margin and the fair chances. */
export function overround(probs) {
  const sum = probs.reduce((s, p) => s + p, 0);
  return { sum, margin: sum - 1, fair: probs.map((p) => p / sum) };
}

// ─── Several events ────────────────────────────────────────────────────────────
/** The chance of exactly k of the events happening, when they are independent. Index k of the result. */
export function countDistribution(probs) {
  let dist = [1];
  for (const p of probs) {
    const next = new Array(dist.length + 1).fill(0);
    dist.forEach((v, k) => { next[k] += v * (1 - p); next[k + 1] += v * p; });
    dist = next;
  }
  return dist;
}

/** Everything about two events, given P(A), P(B) and how they relate. */
export function twoEvents({ a, b, relation, value }) {
  let both;
  if (relation === "independent") both = a * b;
  else if (relation === "exclusive") both = 0;
  else if (relation === "both") both = value;
  else if (relation === "either") both = a + b - value;
  else if (relation === "aGivenB") both = value * b;
  else if (relation === "bGivenA") both = value * a;
  else throw new Error("Pick how the two events relate.");
  const eps = 1e-12;
  if (both < -eps || both > Math.min(a, b) + eps) throw new Error("Those numbers cannot all be true together. P(A and B) would be " + (both < 0 ? "below 0" : "more than the smaller of P(A) and P(B)") + ".");
  if (a + b - both > 1 + eps) throw new Error("Those numbers cannot all be true together: P(A or B) would be more than 100%.");
  both = Math.min(Math.max(both, 0), Math.min(a, b));
  const either = a + b - both;
  return { both, either, notA: 1 - a, notB: 1 - b, neither: 1 - either, onlyA: a - both, onlyB: b - both, exactlyOne: either - both, aGivenB: div(both, b), bGivenA: div(both, a), independent: Math.abs(both - a * b) < 1e-9, exclusive: both === 0 };
}

export function threeEvents({ a, b, c, relation }) {
  const p = [a, b, c];
  if (relation === "exclusive") {
    if (a + b + c > 1 + 1e-12) throw new Error("Events that cannot happen together must have chances adding to 100% or less.");
    const any = a + b + c;
    return { all: 0, none: 1 - any, atLeastOne: any, exactlyOne: any, exactlyTwo: 0, atLeastTwo: 0, ab: 0, ac: 0, bc: 0 };
  }
  const d = countDistribution(p);
  return { all: d[3], none: d[0], atLeastOne: 1 - d[0], exactlyOne: d[1], exactlyTwo: d[2], atLeastTwo: d[2] + d[3], ab: a * b, ac: a * c, bc: b * c };
}

// ─── Lottery ───────────────────────────────────────────────────────────────────
export const LOTTERY_PRESETS = [
  { id: "649", label: "6 from 49 (Lotto)", pick: 6, pool: 49, bonusPick: 0, bonusPool: 0 },
  { id: "power", label: "Powerball (5 from 69, 1 from 26)", pick: 5, pool: 69, bonusPick: 1, bonusPool: 26 },
  { id: "mega", label: "Mega Millions (5 from 70, 1 from 25)", pick: 5, pool: 70, bonusPick: 1, bonusPool: 25 },
  { id: "euro", label: "EuroMillions (5 from 50, 2 from 12)", pick: 5, pool: 50, bonusPick: 2, bonusPool: 12 },
  { id: "645", label: "6 from 45", pick: 6, pool: 45, bonusPick: 0, bonusPool: 0 },
  { id: "535", label: "5 from 35", pick: 5, pool: 35, bonusPick: 0, bonusPool: 0 },
];

/** Odds of matching j main numbers (and i extra numbers) when you pick `pick` of `pool`, plus `bonusPick` of `bonusPool`. */
export function lottery({ pick, pool, bonusPick = 0, bonusPool = 0 }) {
  for (const v of [pick, pool, bonusPick, bonusPool]) if (!Number.isInteger(v) || v < 0) throw new Error("Use whole numbers that are not negative.");
  if (pick < 1 || pool < pick) throw new Error("Numbers drawn must be at least 1 and no more than the numbers to choose from.");
  if (pool > 500 || bonusPool > 500) throw new Error("Keep the pools at 500 numbers or fewer.");
  if (bonusPick > bonusPool) throw new Error("The extra numbers drawn cannot be more than the extra pool.");
  const total = nCr(pool, pick) * (bonusPick ? nCr(bonusPool, bonusPick) : 1n);
  const rows = [];
  for (let j = pick; j >= 0; j--) {
    const main = nCr(pick, j) * nCr(pool - pick, pick - j);
    if (main === 0n) continue;
    for (let i = bonusPick; i >= 0; i--) {
      const extra = bonusPick ? nCr(bonusPick, i) * nCr(bonusPool - bonusPick, bonusPick - i) : 1n;
      if (extra === 0n) continue;
      const ways = main * extra;
      rows.push({ main: j, extra: i, ways, p: ratioBig(ways, total), odds: ways === 0n ? 0n : total / ways });
    }
  }
  return { total, rows, jackpot: rows[0] };
}

/** The chance that at least one of `tickets` independent tickets wins an event of chance p. */
export const atLeastOne = (p, n) => 1 - Math.pow(1 - p, n);

// ─── Paradoxes: Monty Hall, Parrondo, two envelopes ───────────────────────────
export function montyHall({ doors, opened, knows = true }) {
  if (!Number.isInteger(doors) || doors < 3 || doors > 1000) throw new Error("Use 3 to 1,000 doors.");
  if (!Number.isInteger(opened) || opened < 1 || opened > doors - 2) throw new Error(`The host opens 1 to ${doors - 2} doors.`);
  if (knows) return { stay: 1 / doors, switchAll: (doors - 1) / (doors * (doors - 1 - opened)), perDoor: (doors - 1) / (doors * (doors - 1 - opened)), remaining: doors - 1 - opened };
  const stay = 1 / (doors - opened);
  return { stay, switchAll: stay, perDoor: stay, remaining: doors - 1 - opened };
}

export function simulateMonty({ doors, opened, trials, knows = true }, rng = secureRng) {
  let stay = 0, swit = 0, used = 0;
  for (let t = 0; t < trials; t++) {
    const car = randInt(rng, doors), pick = randInt(rng, doors);
    const others = [];
    for (let d = 0; d < doors; d++) if (d !== pick) others.push(d);
    let shown;
    if (knows) {
      const goats = others.filter((d) => d !== car);
      for (let i = goats.length - 1; i > 0; i--) { const j = randInt(rng, i + 1); [goats[i], goats[j]] = [goats[j], goats[i]]; }
      shown = goats.slice(0, opened);
    } else {
      for (let i = others.length - 1; i > 0; i--) { const j = randInt(rng, i + 1); [others[i], others[j]] = [others[j], others[i]]; }
      shown = others.slice(0, opened);
      if (shown.includes(car)) continue; // the car was shown: this round does not count
    }
    used++;
    const left = others.filter((d) => !shown.includes(d));
    const swapTo = left[randInt(rng, left.length)];
    if (pick === car) stay++;
    if (swapTo === car) swit++;
  }
  return { stay: used ? stay / used : NaN, switchAll: used ? swit / used : NaN, rounds: used };
}

/** Parrondo's games: A is a slightly unfair coin, B depends on whether your money is a multiple of 3. */
export function simulateParrondo({ eps = 0.005, turns = 1000, trials = 500, strategy = "mix", points = 100 }, rng = secureRng) {
  const A = 0.5 - eps, B0 = 0.1 - eps, B1 = 0.75 - eps;
  const every = Math.max(1, Math.floor(turns / points));
  const path = [];
  let final = 0;
  const sums = new Float64Array(Math.floor(turns / every) + 1);
  for (let t = 0; t < trials; t++) {
    let money = 0;
    sums[0] += 0;
    for (let i = 1; i <= turns; i++) {
      let playA;
      if (strategy === "A") playA = true;
      else if (strategy === "B") playA = false;
      else if (strategy === "mix") playA = rng() < 0.5;
      else playA = (i - 1) % 4 < 2; // AABB
      const p = playA ? A : money % 3 === 0 ? B0 : B1;
      money += rng() < p ? 1 : -1;
      if (i % every === 0) sums[i / every] += money;
    }
    final += money;
  }
  for (let k = 0; k < sums.length; k++) path.push({ turn: k * every, mean: sums[k] / trials });
  return { mean: final / trials, path };
}

/** One envelope holds x, the other 2x. You pick one at random. Compare keeping, always swapping and a threshold rule. */
export function simulateEnvelopes({ trials, maxAmount = 100, threshold }, rng = secureRng) {
  let keep = 0, swap = 0, rule = 0, keepBig = 0, ruleBig = 0;
  const t = Number.isFinite(threshold) ? threshold : (maxAmount * 3) / 2;
  for (let i = 0; i < trials; i++) {
    const x = 1 + randInt(rng, maxAmount);
    const mine = rng() < 0.5 ? x : 2 * x, other = mine === x ? 2 * x : x;
    keep += mine; swap += other;
    const got = mine < t ? other : mine;
    rule += got;
    if (mine === 2 * x) keepBig++;
    if (got === 2 * x) ruleBig++;
  }
  return { keep: keep / trials, swap: swap / trials, rule: rule / trials, keepBig: keepBig / trials, ruleBig: ruleBig / trials, threshold: t };
}

// ─── Passwords ─────────────────────────────────────────────────────────────────
export const CHAR_SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~",
  space: " ",
};

export function passwordCombinations({ sets = [], custom = "", minLength, maxLength, guessesPerSecond }) {
  const chars = new Set();
  for (const id of sets) for (const ch of CHAR_SETS[id] || "") chars.add(ch);
  for (const ch of Array.from(String(custom))) chars.add(ch);
  const size = chars.size;
  if (!size) throw new Error("Pick at least one kind of character.");
  if (!Number.isInteger(minLength) || !Number.isInteger(maxLength) || minLength < 1 || maxLength < minLength || maxLength > 1000) throw new Error("Use a length from 1 to 1,000 characters, with the shortest not above the longest.");
  const S = BigInt(size);
  let combos = 0n;
  for (let L = minLength; L <= maxLength; L++) combos += S ** BigInt(L);
  const bits = Math.log2(size) * maxLength + (maxLength > minLength ? Math.log2(1 + ratioBig(combos - S ** BigInt(maxLength), S ** BigInt(maxLength))) : 0);
  let seconds = NaN;
  if (guessesPerSecond > 0) seconds = Number(combos / 2n) / guessesPerSecond; // on average half are tried
  return { size, combos, bits, seconds: Number.isFinite(seconds) ? seconds : combos / 2n > 10n ** 300n ? Infinity : seconds };
}

export function fmtDuration(seconds) {
  if (!Number.isFinite(seconds)) return "longer than anything you can count";
  if (seconds < 1) return "less than a second";
  const units = [["year", 31557600], ["day", 86400], ["hour", 3600], ["minute", 60], ["second", 1]];
  if (seconds >= 31557600 * 1e6) return `${fmt(seconds / 31557600, 3)} years`;
  for (const [name, s] of units) {
    if (seconds >= s) { const v = seconds / s; const r = v >= 100 ? Math.round(v).toLocaleString("en-US") : fmt(v, 3); return `${r} ${name}${r === "1" ? "" : "s"}`; }
  }
  return "less than a second";
}

// ─── Roulette ──────────────────────────────────────────────────────────────────
export const ROULETTE_BETS = [
  { id: "straight", label: "Straight up (1 number)", numbers: 1, pays: 35 },
  { id: "split", label: "Split (2 numbers)", numbers: 2, pays: 17 },
  { id: "street", label: "Street (3 numbers)", numbers: 3, pays: 11 },
  { id: "corner", label: "Corner (4 numbers)", numbers: 4, pays: 8 },
  { id: "sixline", label: "Six line (6 numbers)", numbers: 6, pays: 5 },
  { id: "dozen", label: "Dozen (12 numbers)", numbers: 12, pays: 2 },
  { id: "column", label: "Column (12 numbers)", numbers: 12, pays: 2 },
  { id: "even", label: "Red/black, odd/even, low/high (18 numbers)", numbers: 18, pays: 1 },
];

export function roulette({ wheel, bet, stake, spins = 1 }) {
  const slots = wheel === "american" ? 38 : 37;
  const b = ROULETTE_BETS.find((x) => x.id === bet);
  if (!b) throw new Error("Pick a bet.");
  if (!(stake > 0)) throw new Error("The stake must be more than 0.");
  if (!Number.isInteger(spins) || spins < 1 || spins > 1000000) throw new Error("Spins must be a whole number from 1 to 1,000,000.");
  const p = b.numbers / slots;
  const profit = stake * b.pays;
  const ev = p * profit - (1 - p) * stake;
  return { slots, p, pays: b.pays, profit, back: profit + stake, ev, edge: -ev / stake, spins, expectedTotal: ev * spins, atLeastOne: atLeastOne(p, spins), oneIn: 1 / p };
}

// ─── Risk ──────────────────────────────────────────────────────────────────────
export function cumulativeRisk(p, times) {
  if (!(p >= 0 && p <= 1)) throw new Error("A chance must be from 0% to 100%.");
  if (!(times >= 0) || !Number.isFinite(times)) throw new Error("The number of times must be 0 or more.");
  return { atLeastOne: 1 - Math.pow(1 - p, times), expected: p * times, none: Math.pow(1 - p, times), exactlyOne: Number.isInteger(times) ? binomPmf(times, 1, p) : NaN };
}

/** Risk after a relative risk is applied to a baseline risk. */
export function riskWithRelative(baseline, rr) {
  if (!(baseline >= 0 && baseline <= 1)) throw new Error("The baseline risk must be from 0% to 100%.");
  if (!(rr >= 0)) throw new Error("The relative risk must be 0 or more.");
  const risk = Math.min(1, baseline * rr);
  return { risk, change: risk - baseline, capped: baseline * rr > 1, nnt: risk === baseline ? Infinity : 1 / Math.abs(risk - baseline) };
}

// ─── Quizzes ───────────────────────────────────────────────────────────────────
/** A dice-average question: the average of a roll like 3d8+2, or the highest k of n dice. */
export function diceQuizQuestion(rng = secureRng) {
  const sides = [4, 6, 8, 10, 12, 20][randInt(rng, 6)];
  const count = 1 + randInt(rng, 6);
  const mod = randInt(rng, 3) === 0 ? 0 : randInt(rng, 9) - 3;
  const keep = count >= 3 && randInt(rng, 3) === 0 ? 1 + randInt(rng, count - 1) : count;
  const text = `${count}d${sides}${keep < count ? `kh${keep}` : ""}${mod > 0 ? `+${mod}` : mod < 0 ? `${mod}` : ""}`;
  const answer = diceAverage(parseDice(text)).mean;
  return { text, prompt: `What is the average of ${text}?${keep < count ? ` (kh${keep} means keep the ${keep} highest dice.)` : ""}`, answer, tolerance: keep < count ? 0.05 : 0.01 };
}

export function lotteryQuizQuestion(rng = secureRng) {
  const kind = randInt(rng, 3);
  const pool = [20, 25, 30, 35, 40, 45, 49][randInt(rng, 7)];
  const pick = 2 + randInt(rng, 4);
  if (kind === 0) return { prompt: `You choose ${pick} numbers from ${pool}. How many different tickets are possible?`, answer: Number(nCr(pool, pick)), tolerance: 0, unit: "tickets" };
  if (kind === 1) return { prompt: `You pick ${pick} numbers from ${pool}. What are the odds of the jackpot, as "1 in …"? Enter the number after "1 in".`, answer: Number(nCr(pool, pick)), tolerance: 0, unit: "" };
  const j = 1 + randInt(rng, pick - 1);
  const ways = nCr(pick, j) * nCr(pool - pick, pick - j);
  return { prompt: `You pick ${pick} numbers from ${pool}. In how many different draws do you match exactly ${j} of them?`, answer: Number(ways), tolerance: 0, unit: "draws" };
}
