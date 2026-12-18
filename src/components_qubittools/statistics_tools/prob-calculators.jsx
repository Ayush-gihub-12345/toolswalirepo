"use client";

import * as P from "@/lib/qubit/probability.js";
import { Calc, both } from "./prob-kit.jsx";

// The probability and odds calculators that are a form and an answer. Each has its fields, its example buttons and one
// function that turns the numbers into rows. Wrong input becomes a plain sentence, never a crash.

const { fmt, pct, oneIn, fmtBig } = P;
const opts = (list) => list.map(([value, label]) => ({ value, label }));
const num = (x, d = 6) => (Number.isNaN(x) ? "n/a" : fmt(x, d));
const share = (x) => (Number.isNaN(x) ? "n/a" : pct(x, 5));
const money = (x) => (Number.isNaN(x) ? "n/a" : fmt(x, 8));
const CONF = opts([["0.9", "90%"], ["0.95", "95%"], ["0.99", "99%"]]);

/** A list of chances separated by spaces, commas or new lines. */
function chanceList(text) {
  const bits = String(text || "").split(/[\s,;]+/).filter(Boolean);
  if (!bits.length) throw new Error("Enter at least one chance.");
  if (bits.length > 30) throw new Error("Use 30 chances or fewer.");
  return bits.map((b) => {
    const p = P.parseProb(b);
    if (Number.isNaN(p)) throw new Error(`"${b}" is not a chance. Use 0.25, 25% or 1/4.`);
    return p;
  });
}

// ─── Birthday paradox ──────────────────────────────────────────────────────────
const BIRTHDAY_FIELDS = [
  { key: "mode", label: "What do you want?", type: "select", def: "chance", options: opts([["chance", "The chance that two people share a birthday"], ["people", "How many people for a chosen chance"]]), wide: true },
  { key: "people", label: "People in the group", type: "int", def: "23", min: 1, max: 100000, show: (v) => v.mode === "chance" },
  { key: "target", label: "Chance you want", type: "prob", def: "50%", show: (v) => v.mode === "people" },
  { key: "days", label: "Days in the year", type: "int", def: "365", min: 1, max: 100000, hint: "365 for a normal year." },
];
function birthday(v) {
  const sizes = [5, 10, 15, 20, 23, 25, 30, 40, 50, 57, 60, 70, 80, 90, 100].filter((n) => n <= v.days + 1);
  const table = { title: "Chance by group size", head: ["People", "Chance of a shared birthday"], rows: sizes.map((n) => [n, share(P.birthdayProbability(n, v.days))]) };
  if (v.mode === "people") {
    const n = P.birthdayPeopleFor(v.target, v.days);
    return { headline: { label: `People needed for ${pct(v.target)}`, value: `${n}`, note: "The smallest group that reaches that chance." }, rows: [[`Chance with ${n} people`, share(P.birthdayProbability(n, v.days))], [`Chance with ${n - 1} people`, share(P.birthdayProbability(n - 1, v.days))]], tables: [table], notes: ["Everyone is assumed to be equally likely to be born on any day."] };
  }
  const p = P.birthdayProbability(v.people, v.days);
  const pairs = (v.people * (v.people - 1)) / 2;
  return { headline: { label: "Chance two people share a birthday", value: share(p), note: oneIn(p) }, rows: [["Chance that nobody shares", share(1 - p)], ["Pairs of people to compare", pairs.toLocaleString("en-US")], ["Expected number of shared pairs", num(pairs / v.days, 4)]], tables: [table], notes: ["It feels too high because you are not comparing one person with the rest, you are comparing every pair. 23 people make 253 pairs."] };
}
export const BirthdayParadox = () => <Calc name="birthday-paradox" fields={BIRTHDAY_FIELDS} compute={birthday} examples={[{ label: "23 people", values: { mode: "chance", people: "23" } }, { label: "Class of 30", values: { mode: "chance", people: "30" } }, { label: "99% chance", values: { mode: "people", target: "99%" } }]} />;

// ─── Boy or girl paradox ───────────────────────────────────────────────────────
const BOYGIRL_FIELDS = [
  { key: "condition", label: "What do you know about the two children?", type: "select", def: "oneBoy", wide: true, options: opts([["oneBoy", "At least one is a boy"], ["olderBoy", "The older one is a boy"], ["oneBoyDay", "At least one is a boy born on a certain weekday"], ["youngerGirl", "The younger one is a girl"]]) },
  { key: "day", label: "Weekday", type: "select", def: "1", options: P.WEEKDAYS.map((d, i) => ({ value: String(i), label: d })), show: (v) => v.condition === "oneBoyDay" },
];
function boyGirl(_, raw) {
  const r = P.boyGirl(raw.condition, Number(raw.day));
  const families = [["Boy", "Boy"], ["Boy", "Girl"], ["Girl", "Boy"], ["Girl", "Girl"]];
  const fits = (o, y) => (raw.condition === "olderBoy" ? o === "Boy" : raw.condition === "oneBoy" ? o === "Boy" || y === "Boy" : raw.condition === "youngerGirl" ? y === "Girl" : true);
  const notes = { oneBoy: "Three families fit (older boy and younger boy, boy and girl, girl and boy), and only one of them is two boys, so it is 1/3.", olderBoy: "Knowing which child is the boy removes two families and leaves two equally likely ones, so it is 1/2.", oneBoyDay: "Adding the weekday makes a boy born that day more common among families with two boys, and the answer moves from 1/3 toward 1/2.", youngerGirl: "If the younger child is a girl, two boys is impossible." };
  return {
    headline: { label: "Chance both children are boys", value: r.fraction, note: `${pct(r.p, 5)}. ${r.favourable} of the ${r.total} equally likely cases that fit.` },
    rows: [["Cases that fit what you know", String(r.total)], ["Of those, two boys", String(r.favourable)]],
    tables: raw.condition === "oneBoyDay" ? [] : [{ title: "The four families", head: ["Older", "Younger", "Fits?"], rows: families.map(([o, y]) => [o, y, fits(o, y) ? "Yes" : "No"]) }],
    notes: [notes[raw.condition]],
  };
}
export const BoyOrGirlParadox = () => <Calc name="boy-or-girl" fields={BOYGIRL_FIELDS} compute={boyGirl} />;

// ─── Chebyshev ─────────────────────────────────────────────────────────────────
const CHEB_FIELDS = [
  { key: "mean", label: "Mean", type: "num", def: "100" },
  { key: "sd", label: "Standard deviation", type: "num", def: "10" },
  { key: "mode", label: "Work from", type: "select", def: "k", wide: true, options: opts([["k", "A number of standard deviations (k)"], ["interval", "An interval around the mean"], ["inside", "A share of the data you want inside"]]) },
  { key: "k", label: "k (standard deviations)", type: "num", def: "2", show: (v) => v.mode === "k" },
  { key: "lower", label: "Lower end", type: "num", def: "70", show: (v) => v.mode === "interval" },
  { key: "upper", label: "Upper end", type: "num", def: "130", show: (v) => v.mode === "interval" },
  { key: "inside", label: "Share inside", type: "prob", def: "75%", show: (v) => v.mode === "inside" },
];
function chebyshev(v) {
  const r = P.chebyshev({ mean: v.mean, sd: v.sd, k: v.mode === "k" ? v.k : undefined, lower: v.mode === "interval" ? v.lower : undefined, upper: v.mode === "interval" ? v.upper : undefined, inside: v.mode === "inside" ? v.inside : undefined });
  return {
    headline: r.useful ? { label: `At least this share lies within ${num(r.k, 5)} standard deviations`, value: share(r.insideMin), note: `Between ${num(r.lower)} and ${num(r.upper)}.` } : { label: "No guarantee", value: "0%", note: "With k of 1 or less the rule says nothing: 1/k² is 100% or more." },
    rows: [["k", num(r.k, 6)], ["Range", `${num(r.lower)} to ${num(r.upper)}`], ["At most outside the range", share(r.outsideMax)], ["At least inside the range", share(r.insideMin)], ["If the data were a normal curve, inside", share(r.normalInside)]],
    notes: ["Chebyshev's rule holds for any distribution with a known mean and standard deviation, so it is cautious. A normal curve keeps far more inside the same range."],
  };
}
export const ChebyshevCalculator = () => <Calc name="chebyshev" fields={CHEB_FIELDS} compute={chebyshev} examples={[{ label: "k = 2", values: { mode: "k", k: "2" } }, { label: "k = 3", values: { mode: "k", k: "3" } }, { label: "Want 90% inside", values: { mode: "inside", inside: "90%" } }]} />;

// ─── Coin flip probability and streaks ─────────────────────────────────────────
const COINP_FIELDS = [
  { key: "n", label: "Number of flips", type: "int", def: "10", min: 1, max: 100000 },
  { key: "k", label: "Number of heads", type: "int", def: "5", min: 0 },
  { key: "p", label: "Chance of heads on one flip", type: "prob", def: "0.5", hint: "0.5 for a fair coin." },
];
function coinProb(v) {
  const r = P.coinFlipProbabilities(v.n, v.k, v.p);
  const bars = v.n <= 30 ? Array.from({ length: v.n + 1 }, (_, k) => ({ label: `${k} heads`, p: P.binomPmf(v.n, k, v.p) })) : undefined;
  return {
    headline: { label: `Exactly ${v.k} heads in ${v.n} flips`, value: share(r.exactly), note: oneIn(r.exactly) },
    rows: [["At most", `${share(r.atMost)} (${v.k} or fewer heads)`], ["At least", `${share(r.atLeast)} (${v.k} or more heads)`], ["Fewer than", share(r.fewerThan)], ["More than", share(r.moreThan)], ["Average number of heads", num(r.mean, 6)], ["Standard deviation", num(r.sd, 5)]],
    bars,
  };
}
export const CoinFlipProbability = () => <Calc name="coin-flip-probability" fields={COINP_FIELDS} compute={coinProb} examples={[{ label: "5 of 10", values: { n: "10", k: "5", p: "0.5" } }, { label: "10 of 10", values: { n: "10", k: "10", p: "0.5" } }, { label: "60 of 100", values: { n: "100", k: "60", p: "0.5" } }]} />;

const STREAK_FIELDS = [
  { key: "n", label: "Number of flips", type: "int", def: "100", min: 1, max: 20000 },
  { key: "run", label: "Run length (in a row)", type: "int", def: "6", min: 1, max: 1000 },
  { key: "which", label: "Which run counts?", type: "select", def: "heads", options: opts([["heads", "Heads only"], ["either", "Heads or tails (the same face)"]]) },
  { key: "p", label: "Chance of heads on one flip", type: "prob", def: "0.5" },
];
function streak(v) {
  const p = P.streakProbability(v.n, v.run, v.p, v.which);
  const rows = [["Chance of such a run", share(p)], ["Roughly", oneIn(p)]];
  if (v.which === "heads") rows.push([`Average flips until ${v.run} heads in a row`, num(P.expectedFlipsForRun(v.run, v.p), 6)]);
  else if (v.p === 0.5) rows.push([`Average flips until ${v.run} of the same face in a row`, String(2 ** v.run - 1)]);
  const table = { title: `Chance of a run in ${v.n} flips`, head: ["Run length", "Chance"], rows: [2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20].filter((r) => r <= v.n).map((r) => [r, share(P.streakProbability(v.n, r, v.p, v.which))]) };
  return { headline: { label: `A run of ${v.run} in ${v.n} flips`, value: share(p), note: v.which === "either" ? "Heads or tails counts." : "Only heads counts." }, rows, tables: [table], notes: ["Streaks are far more common than they feel. In 100 fair flips a run of 6 or more of the same face is more likely than not."] };
}
export const CoinTossStreak = () => <Calc name="coin-toss-streak" fields={STREAK_FIELDS} compute={streak} examples={[{ label: "6 in 100", values: { n: "100", run: "6", which: "either" } }, { label: "10 heads in 1000", values: { n: "1000", run: "10", which: "heads" } }]} />;

// ─── Combination and permutation ───────────────────────────────────────────────
const COUNT_FIELDS = (rep) => [
  { key: "n", label: "Items to choose from (n)", type: "int", def: "10", min: 0, max: P.MAX_COUNT },
  { key: "r", label: "Items chosen (r)", type: "int", def: "3", min: 0, max: P.MAX_COUNT },
  { key: "repeat", label: rep, type: "check", def: false },
];
const digitsOf = (b) => b.toString().length;
function counting(kind) {
  return (v) => {
    const big = kind === "c" ? P.combination(v.n, v.r, v.repeat) : P.permutation(v.n, v.r, v.repeat);
    const formula = kind === "c"
      ? (v.repeat ? `C(${v.n} + ${v.r} − 1, ${v.r}) = (${v.n + v.r - 1})! / (${v.r}! × ${v.n - 1}!)` : `C(${v.n}, ${v.r}) = ${v.n}! / (${v.r}! × ${v.n - v.r}!)`)
      : (v.repeat ? `${v.n}^${v.r}` : `P(${v.n}, ${v.r}) = ${v.n}! / ${v.n - v.r}!`);
    const rows = [["Formula", formula], ["Digits", String(digitsOf(big))]];
    if (digitsOf(big) <= 300) rows.push(["Full number", big.toString()]);
    if (kind === "p" && !v.repeat) rows.push([`Ways to line up all ${v.n}`, fmtBig(P.factorialBig(v.n))]);
    if (kind === "c" && !v.repeat && v.r > 0) rows.push(["Chance of one exact pick", share(P.ratioBig(1n, big))]);
    return { headline: { label: kind === "c" ? `Ways to choose ${v.r} from ${v.n}` : `Ways to arrange ${v.r} from ${v.n}`, value: fmtBig(big), note: kind === "c" ? "Order does not matter." : "Order matters." }, rows };
  };
}
const COMB_FIELDS = COUNT_FIELDS("Items can be chosen more than once (with repetition)");
const PERM_FIELDS = COUNT_FIELDS("Items can be used more than once (with repetition)");
const combCompute = counting("c"), permCompute = counting("p");
export const CombinationCalculator = () => <Calc name="combination" fields={COMB_FIELDS} compute={combCompute} examples={[{ label: "Lotto 6 from 49", values: { n: "49", r: "6", repeat: false } }, { label: "Poker hand", values: { n: "52", r: "5", repeat: false } }, { label: "Ice cream scoops", values: { n: "8", r: "3", repeat: true } }]} />;
export const PermutationCalculator = () => <Calc name="permutation" fields={PERM_FIELDS} compute={permCompute} examples={[{ label: "Podium of 3 from 10", values: { n: "10", r: "3", repeat: false } }, { label: "4-digit PIN", values: { n: "10", r: "4", repeat: true } }, { label: "Shuffle a deck", values: { n: "52", r: "52", repeat: false } }]} />;

// ─── Conditional and joint probability ────────────────────────────────────────
const COND_FIELDS = [
  { key: "mode", label: "What do you know?", type: "select", def: "joint", wide: true, options: opts([["joint", "P(A and B) and P(B)"], ["bayes", "P(B | A), P(A) and P(B)"]]) },
  { key: "ab", label: "P(A and B)", type: "prob", def: "0.2", show: (v) => v.mode === "joint" },
  { key: "pba", label: "P(B | A)", type: "prob", def: "0.8", show: (v) => v.mode === "bayes" },
  { key: "pa", label: "P(A)", type: "prob", def: "0.25", show: (v) => v.mode === "bayes" },
  { key: "pb", label: "P(B)", type: "prob", def: "0.4" },
];
function conditional(v) {
  if (v.pb === 0) throw new Error("P(B) is 0, so a chance given B is not defined.");
  let joint, pa = NaN;
  if (v.mode === "joint") { joint = v.ab; if (joint > v.pb) throw new Error("P(A and B) cannot be more than P(B)."); }
  else { joint = v.pba * v.pa; pa = v.pa; if (joint > v.pb + 1e-12) throw new Error("Those numbers do not fit: P(B | A) × P(A) is more than P(B)."); }
  const r = joint / v.pb;
  const rows = [["P(A and B)", both(joint)], ["P(not A | B)", both(1 - r)]];
  if (!Number.isNaN(pa)) rows.push([r > pa ? "A becomes more likely once B is known" : r < pa ? "A becomes less likely once B is known" : "A and B are independent", `${pct(pa)} → ${pct(r)}`]);
  return { headline: { label: "P(A | B)", value: share(r), note: v.mode === "bayes" ? "P(B | A) × P(A) ÷ P(B), which is Bayes' rule." : "P(A and B) ÷ P(B)." }, rows };
}
export const ConditionalProbability = () => <Calc name="conditional-probability" fields={COND_FIELDS} compute={conditional} examples={[{ label: "Two from a joint", values: { mode: "joint", ab: "0.2", pb: "0.4" } }, { label: "Bayes' rule", values: { mode: "bayes", pba: "0.8", pa: "0.25", pb: "0.4" } }]} />;

const JOINT_FIELDS = [
  { key: "mode", label: "Events are", type: "select", def: "independent", wide: true, options: opts([["independent", "Independent (a list of chances)"], ["chain", "Dependent, one after another (P(A), then P(B | A) …)"], ["union", "Two events, from P(A), P(B) and P(A or B)"]]) },
  { key: "list", label: (v) => (v.mode === "chain" ? "P(A), then each P(next | all before)" : "Chances, separated by commas"), type: "text", def: "50%, 40%, 25%", wide: true, show: (v) => v.mode !== "union", hint: "Each as 0.25, 25% or 1/4." },
  { key: "a", label: "P(A)", type: "prob", def: "0.5", show: (v) => v.mode === "union" },
  { key: "b", label: "P(B)", type: "prob", def: "0.4", show: (v) => v.mode === "union" },
  { key: "either", label: "P(A or B)", type: "prob", def: "0.6", show: (v) => v.mode === "union" },
];
function joint(v) {
  if (v.mode === "union") {
    const r = P.twoEvents({ a: v.a, b: v.b, relation: "either", value: v.either });
    return { headline: { label: "P(A and B)", value: share(r.both), note: "P(A) + P(B) − P(A or B)" }, rows: [["P(A | B)", both(r.aGivenB)], ["P(B | A)", both(r.bGivenA)], ["Independent?", r.independent ? "Yes: P(A and B) = P(A) × P(B)" : "No: P(A) × P(B) would be " + share(v.a * v.b)]] };
  }
  const ps = chanceList(v.list);
  if (v.mode === "chain") {
    let run = 1;
    const steps = ps.map((p, i) => { run *= p; return [i === 0 ? "A" : `…and step ${i + 1}`, share(p), share(run)]; });
    return { headline: { label: "All of them happen", value: share(run), note: oneIn(run) }, tables: [{ title: "Step by step", head: ["Event", "Chance given the earlier ones", "Running total"], rows: steps }], notes: ["Each chance after the first must already assume the earlier events happened."] };
  }
  const all = ps.reduce((a, b) => a * b, 1), none = ps.reduce((a, b) => a * (1 - b), 1), d = P.countDistribution(ps);
  return { headline: { label: "All of them happen", value: share(all), note: oneIn(all) }, rows: [["None of them happen", share(none)], ["At least one happens", share(1 - none)], ["Exactly one happens", share(d[1] ?? 0)]], tables: ps.length > 1 ? [{ title: "How many of them happen", head: ["Number", "Chance"], rows: d.map((x, k) => [k, share(x)]) }] : [] };
}
export const JointProbability = () => <Calc name="joint-probability" fields={JOINT_FIELDS} compute={joint} examples={[{ label: "Three coin flips", values: { mode: "independent", list: "0.5, 0.5, 0.5" } }, { label: "Two cards", values: { mode: "chain", list: "4/52, 3/51" } }]} />;

// ─── Confusion matrix, sensitivity and specificity ─────────────────────────────
const CM_FIELDS = [
  { key: "tp", label: "True positives (TP)", type: "num", def: "40", min: 0 },
  { key: "fp", label: "False positives (FP)", type: "num", def: "10", min: 0 },
  { key: "fn", label: "False negatives (FN)", type: "num", def: "20", min: 0 },
  { key: "tn", label: "True negatives (TN)", type: "num", def: "30", min: 0 },
];
function confusion(v) {
  const m = P.confusionMetrics(v);
  return {
    headline: { label: "Accuracy", value: share(m.accuracy), note: `${(v.tp + v.tn).toLocaleString("en-US")} of ${m.total.toLocaleString("en-US")} were right.` },
    tables: [{ title: "Confusion matrix", head: ["", "Predicted yes", "Predicted no", "Total"], rows: [["Actually yes", v.tp, v.fn, v.tp + v.fn], ["Actually no", v.fp, v.tn, v.fp + v.tn], ["Total", v.tp + v.fp, v.fn + v.tn, m.total]] }],
    rows: [["Precision (positive predictive value)", share(m.precision)], ["Recall (sensitivity, true positive rate)", share(m.sensitivity)], ["Specificity (true negative rate)", share(m.specificity)], ["Negative predictive value", share(m.npv)], ["F1 score", num(m.f1, 5)], ["Balanced accuracy", share(m.balancedAccuracy)], ["Matthews correlation (MCC)", num(m.mcc, 5)], ["False positive rate", share(m.fpr)], ["False negative rate", share(m.fnr)], ["False discovery rate", share(m.fdr)], ["Prevalence", share(m.prevalence)], ["Positive likelihood ratio", num(m.lrPos, 5)], ["Negative likelihood ratio", num(m.lrNeg, 5)], ["Youden's J", num(m.youden, 5)]],
    notes: ["n/a means the score divides by zero for these counts, for example precision when nothing was predicted positive."],
  };
}
export const ConfusionMatrixCalculator = () => <Calc name="confusion-matrix" fields={CM_FIELDS} compute={confusion} examples={[{ label: "Balanced", values: { tp: "40", fp: "10", fn: "20", tn: "30" } }, { label: "Rare disease", values: { tp: "9", fp: "99", fn: "1", tn: "891" } }]} />;

const SS_FIELDS = [
  { key: "mode", label: "You have", type: "select", def: "counts", wide: true, options: opts([["counts", "Counts of test results"], ["rates", "Sensitivity, specificity and how common the condition is"]]) },
  { key: "tp", label: "True positives", type: "num", def: "90", min: 0, show: (v) => v.mode === "counts" },
  { key: "fn", label: "False negatives", type: "num", def: "10", min: 0, show: (v) => v.mode === "counts" },
  { key: "tn", label: "True negatives", type: "num", def: "160", min: 0, show: (v) => v.mode === "counts" },
  { key: "fp", label: "False positives", type: "num", def: "40", min: 0, show: (v) => v.mode === "counts" },
  { key: "sens", label: "Sensitivity", type: "prob", def: "90%", show: (v) => v.mode === "rates" },
  { key: "spec", label: "Specificity", type: "prob", def: "80%", show: (v) => v.mode === "rates" },
  { key: "prev", label: "How common the condition is", type: "prob", def: "10%", show: (v) => v.mode === "rates" },
];
function sensSpec(v) {
  if (v.mode === "rates") {
    const o = P.testOutcomes({ prevalence: v.prev, sensitivity: v.sens, specificity: v.spec, population: 100000 });
    return { headline: { label: "Chance you have it after a positive test", value: share(o.ppv), note: "Positive predictive value." }, rows: [["Chance you are clear after a negative test", share(o.npv)], ["Positive likelihood ratio", num(v.sens / (1 - v.spec), 5)], ["Negative likelihood ratio", num((1 - v.sens) / v.spec, 5)]], tables: [{ title: "Out of 100,000 people", head: ["", "Test positive", "Test negative"], rows: [["Have it", Math.round(o.tp).toLocaleString("en-US"), Math.round(o.fn).toLocaleString("en-US")], ["Do not have it", Math.round(o.fp).toLocaleString("en-US"), Math.round(o.tn).toLocaleString("en-US")]] }] };
  }
  const m = P.confusionMetrics(v);
  const [sl, sh] = P.wilson(v.tp, v.tp + v.fn), [pl, ph] = P.wilson(v.tn, v.tn + v.fp);
  const ci = (lo, hi) => (Number.isNaN(lo) ? "n/a" : `95% CI ${pct(lo, 4)} to ${pct(hi, 4)}`);
  return { headline: { label: "Sensitivity", value: share(m.sensitivity), note: ci(sl, sh) }, rows: [["Specificity", `${share(m.specificity)} (${ci(pl, ph)})`], ["Positive predictive value", share(m.ppv)], ["Negative predictive value", share(m.npv)], ["Accuracy", share(m.accuracy)], ["Prevalence in this group", share(m.prevalence)], ["Positive likelihood ratio", num(m.lrPos, 5)], ["Negative likelihood ratio", num(m.lrNeg, 5)]], notes: ["Sensitivity is the share of people with the condition whom the test catches. Specificity is the share without it whom the test clears."] };
}
export const SensitivitySpecificity = () => <Calc name="sensitivity-specificity" fields={SS_FIELDS} compute={sensSpec} />;

// ─── Dice ──────────────────────────────────────────────────────────────────────
const DAVG_FIELDS = [{ key: "roll", label: "Roll", type: "text", def: "2d6+3", wide: true, hint: "Like 2d6+3, 1d8+1d4, 4d6kh3 (keep 3 highest), 2d20kl1 (keep lowest) or 4d6dl1 (drop lowest)." }];
function diceAvg(v) {
  const r = P.diceAverage(P.parseDice(v.roll));
  const rows = [["Lowest total", fmt(r.min)], ["Highest total", fmt(r.max)]];
  rows.push(["Standard deviation", Number.isNaN(r.sd) ? "not worked out when dice are kept or dropped" : num(r.sd, 5)]);
  return { headline: { label: `Average of ${v.roll.replace(/\s+/g, "")}`, value: num(r.mean, 8) }, rows };
}
export const DiceAverageCalculator = () => <Calc name="dice-average" fields={DAVG_FIELDS} compute={diceAvg} examples={[{ label: "Advantage (2d20kh1)", values: { roll: "2d20kh1" } }, { label: "Disadvantage", values: { roll: "2d20kl1" } }, { label: "Ability score 4d6dl1", values: { roll: "4d6dl1" } }, { label: "Fireball 8d6", values: { roll: "8d6" } }]} />;

const DPROB_FIELDS = [
  { key: "n", label: "Number of dice", type: "int", def: "2", min: 1, max: P.MAX_DICE },
  { key: "sides", label: "Sides on each die", type: "int", def: "6", min: 2, max: P.MAX_SIDES },
  { key: "total", label: "Total you are asking about", type: "int", def: "7" },
];
function diceProb(v) {
  const r = P.diceProbabilities(v.n, v.sides, v.total);
  const mid = Math.round(r.mean);
  let rowsAll = r.dist;
  if (rowsAll.length > 400) rowsAll = rowsAll.filter((x) => Math.abs(x.total - mid) <= 200);
  let cum = 0;
  const cumBefore = new Map();
  for (const x of r.dist) { cumBefore.set(x.total, cum); cum += x.p; }
  return {
    headline: { label: `Total of exactly ${v.total}`, value: share(r.exactly), note: oneIn(r.exactly) },
    rows: [["Total of at most", share(r.atMost)], ["Total of at least", share(r.atLeast)], ["Below", share(r.fewerThan)], ["Above", share(r.moreThan)], ["Average total", num(r.mean, 6)], ["Standard deviation", num(Math.sqrt(r.variance), 5)], ["Most likely total", String(r.mostLikely)], ["Lowest and highest total", `${r.min} and ${r.max}`]],
    bars: r.dist.length <= 40 ? r.dist.map((x) => ({ label: String(x.total), p: x.p })) : undefined,
    tables: [{ title: r.dist.length > 400 ? "Chances near the average" : "Every total", head: ["Total", "Exactly", "At most", "At least"], rows: rowsAll.map((x) => [x.total, share(x.p), share(Math.min(1, cumBefore.get(x.total) + x.p)), share(Math.min(1, 1 - cumBefore.get(x.total)))]) }],
  };
}
export const DiceProbabilityCalculator = () => <Calc name="dice-probability" fields={DPROB_FIELDS} compute={diceProb} examples={[{ label: "7 on two dice", values: { n: "2", sides: "6", total: "7" } }, { label: "18 on 3d6", values: { n: "3", sides: "6", total: "18" } }, { label: "10 or more on 3d6", values: { n: "3", sides: "6", total: "10" } }]} />;

// ─── Expected value ────────────────────────────────────────────────────────────
const EV_FIELDS = [
  { key: "text", label: "Outcomes: a value, then its chance, one per line", type: "area", def: "100, 0.1\n0, 0.9", hint: "Chances as 0.1, 10% or 1/10. Use negative values for losses." },
  { key: "weights", label: "Treat the second number as a weight, not a chance", type: "check", def: false },
  { key: "cost", label: "Cost to play", type: "num", def: "", optional: true, hint: "Optional. Taken off to give the net value." },
];
function expected(v) {
  const rows = P.parseOutcomes(v.text, v.weights);
  const r = P.expectedValue(rows, v.weights);
  const net = Number.isNaN(v.cost) ? undefined : r.ev - v.cost;
  return {
    headline: { label: "Expected value", value: money(r.ev), note: net === undefined ? "The long-run average per play." : `Net of the cost: ${money(net)} per play.` },
    rows: [["Variance", num(r.variance, 7)], ["Standard deviation", num(r.sd, 6)], ["Best outcome", money(r.best)], ["Worst outcome", money(r.worst)], ["Chances add up to", v.weights ? `${num(r.sum)} (scaled to 100%)` : share(r.sum)]],
    tables: [{ title: "Outcomes", head: ["Value", "Chance", "Value × chance"], rows: rows.map((x, i) => [num(x.value), share(r.probs[i]), num(x.value * r.probs[i], 7)]) }],
  };
}
export const ExpectedValueCalculator = () => <Calc name="expected-value" fields={EV_FIELDS} compute={expected} examples={[{ label: "Fair die", values: { text: "1, 1/6\n2, 1/6\n3, 1/6\n4, 1/6\n5, 1/6\n6, 1/6", weights: false, cost: "" } }, { label: "Lottery ticket", values: { text: "1000000, 0.0000001\n0, 0.9999999", weights: false, cost: "2" } }, { label: "Weights", values: { text: "10, 1\n20, 3", weights: true, cost: "" } }]} />;

// ─── Tests: false positives and post-test probability ─────────────────────────
const FP_FIELDS = [
  { key: "prev", label: "How common the condition is", type: "prob", def: "1%" },
  { key: "sens", label: "Sensitivity (catches the condition)", type: "prob", def: "99%" },
  { key: "spec", label: "Specificity (clears the healthy)", type: "prob", def: "95%" },
  { key: "pop", label: "People tested", type: "int", def: "10000", min: 1, max: 1000000000 },
];
function falsePos(v) {
  const o = P.testOutcomes({ prevalence: v.prev, sensitivity: v.sens, specificity: v.spec, population: v.pop });
  const r = (x) => Math.round(x).toLocaleString("en-US");
  return {
    headline: { label: "After a positive test, you really have it", value: share(o.ppv), note: o.positives > 0 ? `${share(o.falseAmongPositive)} of positive results are false alarms.` : "Nobody tests positive." },
    rows: [["After a negative test, you are really clear", share(o.npv)], ["People with the condition", r(o.sick)], ["Positive results", r(o.positives)], ["Of those, real", r(o.tp)], ["Of those, false alarms", r(o.fp)]],
    tables: [{ title: `Among ${v.pop.toLocaleString("en-US")} people`, head: ["", "Test positive", "Test negative"], rows: [["Have it", r(o.tp), r(o.fn)], ["Do not have it", r(o.fp), r(o.tn)]] }],
    notes: ["When a condition is rare, even a very accurate test gives many more false alarms than real cases, because far more people are healthy than sick."],
  };
}
export const FalsePositiveParadox = () => <Calc name="false-positive-paradox" fields={FP_FIELDS} compute={falsePos} examples={[{ label: "99% test, 1% rare", values: { prev: "1%", sens: "99%", spec: "99%" } }, { label: "Common condition", values: { prev: "30%", sens: "90%", spec: "90%" } }]} />;

const POST_FIELDS = [
  { key: "pre", label: "Chance before the test", type: "prob", def: "10%" },
  { key: "mode", label: "The test is described by", type: "select", def: "rates", options: opts([["rates", "Sensitivity and specificity"], ["lr", "Likelihood ratios"]]) },
  { key: "sens", label: "Sensitivity", type: "prob", def: "90%", show: (v) => v.mode === "rates" },
  { key: "spec", label: "Specificity", type: "prob", def: "80%", show: (v) => v.mode === "rates" },
  { key: "lrp", label: "Positive likelihood ratio (LR+)", type: "num", def: "4.5", min: 0, show: (v) => v.mode === "lr" },
  { key: "lrn", label: "Negative likelihood ratio (LR−)", type: "num", def: "0.125", min: 0, show: (v) => v.mode === "lr" },
];
function postTest(v) {
  const lrPos = v.mode === "rates" ? v.sens / (1 - v.spec) : v.lrp;
  const lrNeg = v.mode === "rates" ? (1 - v.sens) / v.spec : v.lrn;
  const r = P.postTestProbability({ pre: v.pre, lrPos, lrNeg });
  return { headline: { label: "Chance after a positive test", value: share(r.postPositive), note: `Up from ${pct(v.pre)}.` }, rows: [["Chance after a negative test", share(r.postNegative)], ["Odds before the test", num(r.preOdds, 6)], ["LR+", num(lrPos, 5)], ["LR−", num(lrNeg, 5)], ["Odds after a positive test", num(r.postOddsPositive, 6)], ["Odds after a negative test", num(r.postOddsNegative, 6)]], notes: ["Post-test odds = pre-test odds × likelihood ratio. The result is only as good as the chance you start with."] };
}
export const PostTestProbability = () => <Calc name="post-test-probability" fields={POST_FIELDS} compute={postTest} />;

// ─── Odds and implied probability ──────────────────────────────────────────────
const KINDS = opts([["probability", "A chance (25%, 1/4)"], ["decimal", "Decimal odds (4.00)"], ["fractional", "Fractional odds (3/1)"], ["american", "American odds (+300, −150)"], ["against", "Odds against (3:1)"], ["for", "Odds for (1:3)"]]);
const ODDS_FIELDS = [
  { key: "kind", label: "Value is a", type: "select", def: "probability", options: KINDS },
  { key: "text", label: "Value", type: "text", def: "25%", hint: "For example 25%, 4.00, 3/1, +300, 3:1." },
];
const american = (a) => (a === Infinity || a === -Infinity ? "n/a" : a > 0 ? `+${a}` : String(a));
function oddsCalc(v) {
  const p = P.probabilityFromOdds(v.kind, v.text);
  const o = P.oddsFromProbability(p);
  return { headline: { label: "Chance", value: share(p), note: oneIn(p) }, rows: [["As a number", num(p, 8)], ["Odds for", o.forText], ["Odds against", o.againstText], ["Decimal odds", num(o.decimal, 6)], ["Fractional odds", o.fractional], ["American odds", american(o.american)], ["Chance of not happening", share(1 - p)]] };
}
export const OddsCalculator = () => <Calc name="odds" fields={ODDS_FIELDS} compute={oddsCalc} examples={[{ label: "Coin flip", values: { kind: "probability", text: "50%" } }, { label: "5/2", values: { kind: "fractional", text: "5/2" } }, { label: "+150", values: { kind: "american", text: "+150" } }, { label: "1 in 6", values: { kind: "probability", text: "1/6" } }]} />;

const IMPLIED_FIELDS = [
  { key: "kind", label: "Odds are written as", type: "select", def: "decimal", options: KINDS.filter((k) => k.value !== "probability") },
  { key: "text", label: "Odds, one per line", type: "area", def: "2.50\n3.20\n2.90", hint: "One line for a single bet. Several lines for all outcomes of one event, to see the bookmaker's margin." },
];
function implied(v) {
  const lines = v.text.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  if (!lines.length) throw new Error("Enter at least one odds.");
  if (lines.length > 50) throw new Error("Use 50 lines or fewer.");
  const ps = lines.map((l, i) => { try { return P.probabilityFromOdds(v.kind, l); } catch (e) { throw new Error(`Line ${i + 1}: ${e.message}`); } });
  if (ps.length === 1) { const p = ps[0]; return { headline: { label: "Implied probability", value: share(p), note: `${oneIn(p)}. Fair odds would be ${P.oddsFromProbability(p).forText} for.` }, rows: [["Decimal", num(1 / p, 6)], ["Fractional", P.oddsFromProbability(p).fractional], ["American", american(P.oddsFromProbability(p).american)]] }; }
  const o = P.overround(ps);
  return { headline: { label: "Total of the implied chances", value: share(o.sum), note: o.margin > 0 ? `The bookmaker's margin is ${pct(o.margin, 4)}.` : "No margin: these odds are fair or better than fair." }, tables: [{ title: "Each outcome", head: ["Line", "Odds", "Implied", "Fair (margin removed)"], rows: lines.map((l, i) => [i + 1, l, share(ps[i]), share(o.fair[i])]) }], notes: ["A fair set of odds adds up to exactly 100%. Anything above is the bookmaker's built-in profit (the overround)."] };
}
export const ImpliedProbabilityCalculator = () => <Calc name="implied-probability" fields={IMPLIED_FIELDS} compute={implied} examples={[{ label: "One bet at 2.50", values: { kind: "decimal", text: "2.50" } }, { label: "Match odds", values: { kind: "decimal", text: "2.10\n3.40\n3.60" } }, { label: "American", values: { kind: "american", text: "-110\n-110" } }]} />;

// ─── Events together ───────────────────────────────────────────────────────────
const REL = opts([["independent", "Independent (one does not affect the other)"], ["exclusive", "Mutually exclusive (cannot both happen)"], ["both", "I know P(A and B)"], ["either", "I know P(A or B)"], ["aGivenB", "I know P(A | B)"], ["bGivenA", "I know P(B | A)"]]);
const PROB_FIELDS = [
  { key: "a", label: "P(A)", type: "prob", def: "0.5" },
  { key: "b", label: "P(B)", type: "prob", def: "0.4" },
  { key: "relation", label: "How are A and B related?", type: "select", def: "independent", options: REL, wide: true },
  { key: "value", label: (v) => ({ both: "P(A and B)", either: "P(A or B)", aGivenB: "P(A | B)", bGivenA: "P(B | A)" })[v.relation], type: "prob", def: "0.2", show: (v) => ["both", "either", "aGivenB", "bGivenA"].includes(v.relation) },
];
function twoEv(v) {
  const r = P.twoEvents({ a: v.a, b: v.b, relation: v.relation, value: v.value });
  return { headline: { label: "P(A or B)", value: share(r.either), note: `P(A and B) is ${pct(r.both, 5)}.` }, rows: [["P(A and B)", both(r.both)], ["P(neither)", both(r.neither)], ["P(only A)", both(r.onlyA)], ["P(only B)", both(r.onlyB)], ["P(exactly one of them)", both(r.exactlyOne)], ["P(not A)", both(r.notA)], ["P(not B)", both(r.notB)], ["P(A | B)", both(r.aGivenB)], ["P(B | A)", both(r.bGivenA)], ["Independent?", r.independent ? "Yes" : "No"], ["Mutually exclusive?", r.exclusive ? "Yes" : "No"]] };
}
export const ProbabilityCalculator = () => <Calc name="probability" fields={PROB_FIELDS} compute={twoEv} examples={[{ label: "Independent 50% and 40%", values: { a: "0.5", b: "0.4", relation: "independent" } }, { label: "Heart or king", values: { a: "13/52", b: "4/52", relation: "both", value: "1/52" } }]} />;

const THREE_FIELDS = [
  { key: "a", label: "P(A)", type: "prob", def: "0.5" },
  { key: "b", label: "P(B)", type: "prob", def: "0.4" },
  { key: "c", label: "P(C)", type: "prob", def: "0.3" },
  { key: "relation", label: "The events are", type: "select", def: "independent", options: opts([["independent", "Independent"], ["exclusive", "Mutually exclusive"]]), wide: true },
];
function threeEv(v) {
  const r = P.threeEvents(v);
  return { headline: { label: "At least one happens", value: share(r.atLeastOne) }, rows: [["All three happen", both(r.all)], ["None happen", both(r.none)], ["Exactly one happens", both(r.exactlyOne)], ["Exactly two happen", both(r.exactlyTwo)], ["At least two happen", both(r.atLeastTwo)], ["A and B", both(r.ab)], ["A and C", both(r.ac)], ["B and C", both(r.bc)]], notes: v.relation === "independent" ? ["Independent events: multiply chances for 'and', and multiply the chances of not happening for 'none'."] : ["Events that cannot happen together: the chances of 'or' simply add."] };
}
export const ProbabilityOfThreeEvents = () => <Calc name="probability-three-events" fields={THREE_FIELDS} compute={threeEv} examples={[{ label: "Three coins", values: { a: "0.5", b: "0.5", c: "0.5", relation: "independent" } }, { label: "Exclusive", values: { a: "0.2", b: "0.3", c: "0.4", relation: "exclusive" } }]} />;

// ─── Lottery ───────────────────────────────────────────────────────────────────
const LOTTO_FIELDS = [
  { key: "preset", label: "Game", type: "select", def: "649", options: [...P.LOTTERY_PRESETS.map((g) => ({ value: g.id, label: g.label })), { value: "custom", label: "My own numbers" }], wide: true },
  { key: "pick", label: "Numbers drawn", type: "int", def: "6", min: 1, max: 100, show: (v) => v.preset === "custom" },
  { key: "pool", label: "Numbers to choose from", type: "int", def: "49", min: 1, max: 500, show: (v) => v.preset === "custom" },
  { key: "bonusPick", label: "Extra numbers drawn", type: "int", def: "0", min: 0, max: 100, show: (v) => v.preset === "custom" },
  { key: "bonusPool", label: "Extra numbers to choose from", type: "int", def: "0", min: 0, max: 500, show: (v) => v.preset === "custom" },
  { key: "tickets", label: "Tickets you buy", type: "int", def: "1", min: 1, max: 1000000000 },
];
function lotto(v, raw) {
  const g = P.LOTTERY_PRESETS.find((x) => x.id === raw.preset) || v;
  const r = P.lottery({ pick: g.pick, pool: g.pool, bonusPick: g.bonusPick, bonusPool: g.bonusPool });
  const win = P.atLeastOne(r.jackpot.p, v.tickets);
  const lab = (x) => (g.bonusPick ? `${x.main} + ${x.extra}` : `${x.main}`);
  return {
    headline: { label: "Jackpot odds", value: `1 in ${fmtBig(r.jackpot.odds)}`, note: `${share(r.jackpot.p)} for one ticket.` },
    rows: [["Different tickets possible", fmtBig(r.total)], [`Chance with ${v.tickets.toLocaleString("en-US")} ticket${v.tickets === 1 ? "" : "s"}`, share(win)], ["Tickets for even odds", fmtBig(r.total / 2n)]],
    tables: [{ title: g.bonusPick ? "Matches (main + extra)" : "Matches", head: ["Matched", "Ways", "Chance", "Odds"], rows: r.rows.map((x) => [lab(x), fmtBig(x.ways), share(x.p), `1 in ${fmtBig(x.odds)}`]) }],
    notes: ["Every ticket has the same chance, whatever numbers you choose. Odds are worked out with combinations, so the order of the numbers never matters."],
  };
}
export const LotteryCalculator = () => <Calc name="lottery-odds" fields={LOTTO_FIELDS} compute={lotto} />;

// ─── Passwords ─────────────────────────────────────────────────────────────────
const PW_FIELDS = [
  { key: "lower", label: "Lowercase letters (a–z)", type: "check", def: true },
  { key: "upper", label: "Uppercase letters (A–Z)", type: "check", def: true },
  { key: "digits", label: "Digits (0–9)", type: "check", def: true },
  { key: "symbols", label: "Symbols (!@#$ and so on)", type: "check", def: false },
  { key: "space", label: "Space", type: "check", def: false },
  { key: "custom", label: "Other characters allowed", type: "text", def: "", hint: "Optional. Each different character counts once." },
  { key: "min", label: "Shortest length", type: "int", def: "8", min: 1, max: 1000 },
  { key: "max", label: "Longest length", type: "int", def: "8", min: 1, max: 1000 },
  { key: "rate", label: "Guesses per second", type: "select", def: "1e10", wide: true, options: opts([["1e3", "1,000 (an online login with limits)"], ["1e6", "1 million (a slow offline attack)"], ["1e10", "10 billion (one fast graphics card)"], ["1e12", "1 trillion (a large cracking rig)"]]) },
];
function password(v, raw) {
  const sets = ["lower", "upper", "digits", "symbols", "space"].filter((k) => raw[k]);
  const r = P.passwordCombinations({ sets, custom: raw.custom, minLength: v.min, maxLength: v.max, guessesPerSecond: Number(raw.rate) });
  const level = r.bits < 40 ? "Weak" : r.bits < 60 ? "Fair" : r.bits < 80 ? "Strong" : "Very strong";
  return { headline: { label: "Strength", value: `${num(r.bits, 4)} bits`, note: `${level}, if every character is picked at random.` }, rows: [["Characters to choose from", String(r.size)], ["Possible passwords", fmtBig(r.combos)], ["Average time to guess it", P.fmtDuration(r.seconds)], ["Worst case (the last guess)", P.fmtDuration(r.seconds * 2)]], notes: ["A longer password beats a more complicated one: each extra character multiplies the work by the number of characters. Passwords people choose themselves are far easier to guess than random ones."] };
}
export const PasswordCombinationCalculator = () => <Calc name="password-combinations" fields={PW_FIELDS} compute={password} examples={[{ label: "8 letters and digits", values: { lower: true, upper: true, digits: true, symbols: false, min: "8", max: "8" } }, { label: "12 with symbols", values: { lower: true, upper: true, digits: true, symbols: true, min: "12", max: "12" } }, { label: "4-digit PIN", values: { lower: false, upper: false, digits: true, symbols: false, min: "4", max: "4" } }]} />;

// ─── Samples, risk and roulette ────────────────────────────────────────────────
const PHAT_FIELDS = [
  { key: "x", label: "Successes in the sample (x)", type: "int", def: "45", min: 0 },
  { key: "n", label: "Sample size (n)", type: "int", def: "100", min: 1 },
  { key: "conf", label: "Confidence level", type: "select", def: "0.95", options: CONF },
];
function phat(v, raw) {
  const r = P.pHat({ x: v.x, n: v.n, conf: Number(raw.conf) });
  return { headline: { label: "Sample proportion (p̂)", value: num(r.p, 6), note: `${pct(r.p)} of the sample.` }, rows: [["q̂ (1 − p̂)", num(r.q, 6)], ["Standard error", num(r.se, 6)], ["Margin of error", `±${pct(r.margin, 4)}`], [`${Number(raw.conf) * 100}% interval (normal)`, `${pct(r.low, 4)} to ${pct(r.high, 4)}`], [`${Number(raw.conf) * 100}% interval (Wilson)`, `${pct(r.wilsonLow, 4)} to ${pct(r.wilsonHigh, 4)}`], ["z value", num(r.z, 6)]], notes: [v.n * r.p < 10 || v.n * r.q < 10 ? "The sample has fewer than 10 successes or failures, so the normal interval is unreliable. Prefer the Wilson interval." : "The sample is big enough for the normal interval to be reasonable."] };
}
export const PHatCalculator = () => <Calc name="p-hat" fields={PHAT_FIELDS} compute={phat} examples={[{ label: "45 of 100", values: { x: "45", n: "100" } }, { label: "3 of 20", values: { x: "3", n: "20" } }]} />;

const RR_FIELDS = [
  { key: "a", label: "Exposed group: people with the outcome", type: "int", def: "30", min: 0 },
  { key: "n1", label: "Exposed group: total people", type: "int", def: "100", min: 1 },
  { key: "c", label: "Unexposed group: people with the outcome", type: "int", def: "10", min: 0 },
  { key: "n2", label: "Unexposed group: total people", type: "int", def: "100", min: 1 },
  { key: "conf", label: "Confidence level", type: "select", def: "0.95", options: CONF },
];
const ci = (x, lo, hi, d = 4) => `${num(x, d)} (${num(lo, d)} to ${num(hi, d)})`;
function relRisk(v, raw) {
  const r = P.relativeRisk({ a: v.a, n1: v.n1, c: v.c, n2: v.n2, conf: Number(raw.conf) });
  const lvl = `${Number(raw.conf) * 100}%`;
  return {
    headline: { label: "Relative risk", value: num(r.rr, 5), note: r.rr > 1 ? `${num(r.rr, 4)} times as likely in the exposed group.` : r.rr < 1 ? `${pct(1 - r.rr, 4)} less likely in the exposed group.` : "No difference between the groups." },
    rows: [["Risk in the exposed group", share(r.r1)], ["Risk in the unexposed group", share(r.r2)], [`Relative risk (${lvl} CI)`, ci(r.rr, r.rrLow, r.rrHigh)], [`Risk difference (${lvl} CI)`, `${pct(r.rd, 4)} (${pct(r.rdLow, 4)} to ${pct(r.rdHigh, 4)})`], [`Odds ratio (${lvl} CI)`, ci(r.or, r.orLow, r.orHigh)], ["Relative risk reduction", share(r.rrr)], [r.harmful ? "Number needed to harm" : "Number needed to treat", Number.isFinite(r.nnt) ? num(r.nnt, 4) : "n/a"]],
    notes: ["An interval that includes 1 means the difference could be down to chance. Intervals use the usual log method and need at least one case in each group."],
  };
}
export const RelativeRiskCalculator = () => <Calc name="relative-risk" fields={RR_FIELDS} compute={relRisk} examples={[{ label: "Harm", values: { a: "30", n1: "100", c: "10", n2: "100" } }, { label: "Protective", values: { a: "12", n1: "200", c: "30", n2: "200" } }]} />;

const RISK_FIELDS = [
  { key: "mode", label: "What do you want?", type: "select", def: "repeat", wide: true, options: opts([["repeat", "Risk over repeated exposures"], ["relative", "Apply a relative risk to a baseline"], ["convert", "Convert a risk to 1 in N, or back"]]) },
  { key: "p", label: "Chance each time", type: "prob", def: "1%", show: (v) => v.mode === "repeat" },
  { key: "times", label: "Number of times", type: "num", def: "100", min: 0, show: (v) => v.mode === "repeat" },
  { key: "base", label: "Baseline risk", type: "prob", def: "2%", show: (v) => v.mode === "relative" },
  { key: "rr", label: "Relative risk", type: "num", def: "1.5", min: 0, show: (v) => v.mode === "relative", hint: "2 doubles the risk, 0.5 halves it." },
  { key: "chance", label: "Risk as a chance", type: "prob", def: "0.2%", optional: true, show: (v) => v.mode === "convert" },
  { key: "oneIn", label: "or: 1 in …", type: "num", def: "", min: 1, optional: true, show: (v) => v.mode === "convert", hint: "Fill in one of the two." },
];
function risk(v) {
  if (v.mode === "repeat") {
    const r = P.cumulativeRisk(v.p, v.times);
    return { headline: { label: `At least once in ${fmt(v.times)} times`, value: share(r.atLeastOne), note: oneIn(r.atLeastOne) }, rows: [["Never", share(r.none)], ["Expected number of times", num(r.expected, 5)], ["Exactly once", Number.isNaN(r.exactlyOne) ? "n/a (needs a whole number of times)" : share(r.exactlyOne)]], notes: ["Small risks add up: a 1% risk taken 100 times is about a 63% risk of it happening at least once, not 100%."] };
  }
  if (v.mode === "relative") {
    const r = P.riskWithRelative(v.base, v.rr);
    return { headline: { label: "New risk", value: share(r.risk), note: oneIn(r.risk) }, rows: [["Change in risk", `${r.change >= 0 ? "+" : "−"}${pct(Math.abs(r.change), 5)} (absolute)`], ["Baseline", `${share(v.base)} (${oneIn(v.base)})`], ["People per case more or fewer", Number.isFinite(r.nnt) ? num(r.nnt, 5) : "n/a"]], notes: r.capped ? ["The result was capped at 100%."] : ["A big relative risk can still be a tiny absolute change when the baseline is small."] };
  }
  const p = !Number.isNaN(v.chance) ? v.chance : !Number.isNaN(v.oneIn) ? 1 / v.oneIn : NaN;
  if (Number.isNaN(p)) throw new Error("Fill in the chance, or the 1 in … box.");
  return { headline: { label: "Risk", value: share(p), note: oneIn(p) }, rows: [["As a number", num(p, 8)], ["Per 1,000 people", num(p * 1000, 6)], ["Per 100,000 people", num(p * 100000, 6)], ["Per million people", num(p * 1e6, 6)]] };
}
export const RiskCalculator = () => <Calc name="risk" fields={RISK_FIELDS} compute={risk} />;

const ROUL_FIELDS = [
  { key: "wheel", label: "Wheel", type: "select", def: "european", options: opts([["european", "European or French (one zero)"], ["american", "American (zero and double zero)"]]) },
  { key: "bet", label: "Bet", type: "select", def: "straight", options: P.ROULETTE_BETS.map((b) => ({ value: b.id, label: `${b.label}, pays ${b.pays} to 1` })) },
  { key: "stake", label: "Stake", type: "num", def: "10", min: 0 },
  { key: "spins", label: "Number of spins", type: "int", def: "1", min: 1, max: 1000000 },
];
function roul(v, raw) {
  const r = P.roulette({ wheel: raw.wheel, bet: raw.bet, stake: v.stake, spins: v.spins });
  const sign = (x) => `${x >= 0 ? "+" : "−"}${fmt(Math.abs(x), 6)}`;
  return { headline: { label: "A winning spin pays", value: fmt(r.profit, 8), note: `${fmt(r.back, 8)} back in total, including your stake. Pays ${r.pays} to 1.` }, rows: [["Chance of winning one spin", `${share(r.p)} (${oneIn(r.p)})`], ["Expected result per spin", sign(r.ev)], ["House edge", share(r.edge)], ["Numbers on the wheel", String(r.slots)], ...(v.spins > 1 ? [[`Expected result after ${v.spins.toLocaleString("en-US")} spins`, sign(r.expectedTotal)], ["Chance of at least one win", share(r.atLeastOne)]] : [])], notes: ["Every bet on a wheel has the same house edge, so a different bet changes how often you win and how much, not what you lose on average."] };
}
export const RoulettePayoutCalculator = () => <Calc name="roulette-payout" fields={ROUL_FIELDS} compute={roul} />;
