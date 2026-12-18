"use client";

import * as P from "@/lib/qubit/probability.js";
import * as D from "@/lib/qubit/distributions.js";
import { Calc } from "./prob-kit.jsx";
import { BarsPlot, BoxPlotChart, CurvePlot, DotPlotChart, GroupBars, HistPlot, PieChart, PolygonPlot } from "./dist-plots.jsx";

// The tools that start from a list of numbers or a table: charts, frequency tables, tests and the like.

const { fmt, pct } = P;
const opts = (list) => list.map(([value, label]) => ({ value, label }));
const num = (x, d = 6) => fmt(x, d);
const share = (x, d = 5) => pct(x, d);
const CONF = opts([["0.8", "80%"], ["0.9", "90%"], ["0.95", "95%"], ["0.98", "98%"], ["0.99", "99%"], ["0.999", "99.9%"]]);
const SAMPLE = "12 15 11 18 20 22 25 25 27 30 31 33 35 38 41 44 47 52 58 95";

/** Bins from the usual choice: a number of bins or a bin width with an optional first edge. */
const BIN_FIELDS = [
  { key: "binMode", label: "Make the bins by", type: "select", def: "count", options: opts([["count", "Number of bins"], ["width", "Bin width"]]) },
  { key: "bins", label: "Number of bins", type: "int", def: "6", min: 1, show: (v) => v.binMode === "count" },
  { key: "width", label: "Bin width", type: "num", def: "10", min: 0, show: (v) => v.binMode === "width" },
  { key: "start", label: "First bin starts at (optional)", type: "num", def: "", optional: true, show: (v) => v.binMode === "width", hint: "Leave blank to start at the smallest value." },
];
const edgesFor = (data, v) => D.makeEdges(data, { mode: v.binMode, count: v.bins, width: v.width, start: Number.isFinite(v.start) ? v.start : undefined });
const DATA_FIELD = (def = SAMPLE, label = "Your numbers") => ({ key: "data", label, type: "area", def, hint: "Separate numbers with spaces, commas or new lines.", wide: true });

const classRows = (rows) => rows.map((r) => [r.label, String(r.freq), num(r.rel, 5), `${num(r.rel * 100, 4)}%`, String(r.cum), `${num(r.cumRel * 100, 4)}%`]);
const CLASS_HEAD = ["Class", "Frequency", "Relative", "Percent", "Cumulative", "Cumulative %"];

// ─── Frequency distribution, relative frequency, histogram, polygon ───────────
const FREQ_FIELDS = [
  { key: "kind", label: "Your data is", type: "select", def: "numbers", wide: true, options: opts([["numbers", "Numbers, grouped into classes"], ["values", "Numbers, counting each value"], ["words", "Words or categories"]]) },
  { ...DATA_FIELD(), show: (v) => v.kind === "numbers" },
  { key: "text", label: "Your values", type: "area", def: "3 4 4 5 5 5 6 6 7", hint: "Separate with spaces, commas or new lines.", wide: true, show: (v) => v.kind === "values" },
  { key: "words", label: "Your words", type: "area", def: "red\nblue\nred\ngreen\nred\nblue", hint: "One per line, or separated by commas.", wide: true, show: (v) => v.kind === "words" },
  ...BIN_FIELDS.map((f) => ({ ...f, show: (v) => v.kind === "numbers" && (!f.show || f.show(v)) })),
];
function frequency(v) {
  if (v.kind === "numbers") {
    const data = D.parseData(v.data), edges = edgesFor(data, v), rows = D.frequencyRows(data, edges);
    return {
      headline: { label: "Values counted", value: String(data.length), note: `${rows.length} classes, each ${num(edges[1] - edges[0], 6)} wide.` },
      plot: <HistPlot edges={edges} counts={rows.map((r) => r.freq)} label="Histogram of the classes" />,
      tables: [{ title: "Frequency distribution", head: CLASS_HEAD, rows: classRows(rows) }],
      notes: ["Each class includes its lower limit and leaves out its upper limit, except the last class, which includes both."],
    };
  }
  const c = v.kind === "values" ? D.categoryCounts(D.parseData(v.text).join("\n"), { numeric: true }) : D.categoryCounts(v.words);
  if (c.rows.length > 200) throw new Error("There are more than 200 different values. Group them into classes instead.");
  return {
    headline: { label: "Values counted", value: String(c.n), note: `${c.rows.length} different values.` },
    plot: <BarsPlot items={c.rows.slice(0, 60).map((r) => ({ label: r.label.slice(0, 8), y: r.freq }))} xLabel="Value" yLabel="Frequency" label="Bar chart of the counts" />,
    tables: [{ title: "Frequency distribution", head: ["Value", "Frequency", "Relative", "Percent", "Cumulative", "Cumulative %"], rows: c.rows.map((r) => [r.label, String(r.freq), num(r.rel, 5), `${num(r.rel * 100, 4)}%`, String(r.cum), `${num(r.cumRel * 100, 4)}%`]) }],
  };
}
export const FrequencyDistributionCalculator = () => <Calc name="frequency-distribution" fields={FREQ_FIELDS} compute={frequency} examples={[{ label: "Exam marks", values: { kind: "numbers", data: SAMPLE, binMode: "count", bins: "6" } }, { label: "Dice rolls", values: { kind: "values", text: "1 3 3 4 6 2 5 5 5 3 1 6 6 4 2" } }, { label: "Colours", values: { kind: "words", words: "red\nblue\nred\ngreen\nred\nblue" } }]} />;

const REL_FIELDS = [
  { key: "data", label: "Your values", type: "area", def: "red\nblue\nred\ngreen\nred\nblue\nblue\nred", hint: "Words or numbers, one per line or separated by commas.", wide: true },
  { key: "sort", label: "Order the table", type: "select", def: "first", options: opts([["first", "As first seen"], ["most", "Most frequent first"], ["alpha", "Alphabetical"]]) },
];
function relative(v) {
  const c = D.categoryCounts(v.data);
  if (c.rows.length > 200) throw new Error("There are more than 200 different values. Group numbers into classes with the frequency distribution tool.");
  let rows = c.rows.map((r) => ({ ...r }));
  if (v.sort === "most") rows.sort((a, b) => b.freq - a.freq || a.label.localeCompare(b.label));
  else if (v.sort === "alpha") rows.sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));
  let cum = 0;
  rows = rows.map((r) => { cum += r.freq; return { ...r, cum, cumRel: cum / c.n }; });
  const top = [...rows].sort((a, b) => b.freq - a.freq)[0];
  return {
    headline: { label: "Most common", value: top.label, note: `${top.freq} of ${c.n}, a relative frequency of ${num(top.rel, 5)} (${num(top.rel * 100, 4)}%).` },
    rows: [["Total count", String(c.n)], ["Different values", String(rows.length)]],
    plot: <BarsPlot items={rows.slice(0, 60).map((r) => ({ label: r.label.slice(0, 8), y: r.rel }))} xLabel="Value" yLabel="Relative frequency" label="Bar chart of relative frequencies" />,
    tables: [{ title: "Relative frequencies", head: ["Value", "Frequency", "Relative frequency", "Percent", "Cumulative relative"], rows: rows.map((r) => [r.label, String(r.freq), num(r.rel, 6), `${num(r.rel * 100, 4)}%`, num(r.cumRel, 6)]) }],
    notes: ["Relative frequency is a count divided by the total, so the relative frequencies add up to 1."],
  };
}
export const RelativeFrequencyCalculator = () => <Calc name="relative-frequency" fields={REL_FIELDS} compute={relative} examples={[{ label: "Colours", values: { data: "red\nblue\nred\ngreen\nred\nblue\nblue\nred" } }, { label: "Survey answers", values: { data: "yes, no, yes, yes, maybe, no, yes, yes" } }]} />;

const HIST_FIELDS = [DATA_FIELD(), ...BIN_FIELDS, { key: "curve", label: "Draw a normal curve over the bars", type: "check", def: false }];
function histogram(v) {
  const data = D.parseData(v.data), edges = edgesFor(data, v), rows = D.frequencyRows(data, edges), w = edges[1] - edges[0];
  const s = D.sortedCopy(data), sd = D.sampleSd(data), peak = rows.reduce((a, r) => (r.freq > a.freq ? r : a), rows[0]);
  return {
    headline: { label: "Tallest bar", value: peak.label, note: `${peak.freq} of ${data.length} values (${num(peak.rel * 100, 4)}%).` },
    rows: [["Count", String(data.length)], ["Smallest", num(s[0])], ["Largest", num(s[s.length - 1])], ["Mean", num(D.mean(data))], ["Median", num(D.quartiles(s).q2)], ["Standard deviation (sample)", num(sd)], ["Bins", String(rows.length)], ["Bin width", num(w, 6)]],
    plot: <HistPlot edges={edges} counts={rows.map((r) => r.freq)} overlay={v.curve ? D.normalOverlay(data, w) : null} label="Histogram" />,
    tables: [{ title: "Bins", head: CLASS_HEAD, rows: classRows(rows) }],
    notes: ["Bars include their lower edge and leave out their upper edge, except the last bar, which includes both."],
  };
}
export const HistogramCalculator = () => <Calc name="histogram" fields={HIST_FIELDS} compute={histogram} examples={[{ label: "6 bins", values: { data: SAMPLE, binMode: "count", bins: "6" } }, { label: "Width 10", values: { data: SAMPLE, binMode: "width", width: "10", start: "10" } }]} />;

const POLY_FIELDS = [DATA_FIELD(), ...BIN_FIELDS, { key: "bars", label: "Show the histogram bars behind the line", type: "check", def: true }];
function polygon(v) {
  const data = D.parseData(v.data), edges = edgesFor(data, v), rows = D.frequencyRows(data, edges);
  return {
    headline: { label: "Classes", value: String(rows.length), note: `${data.length} values. The line joins the class midpoints and returns to 0 one class beyond each end.` },
    plot: <PolygonPlot edges={edges} mids={rows.map((r) => r.mid)} freqs={rows.map((r) => r.freq)} bars={v.bars} />,
    tables: [{ title: "Points of the polygon", head: ["Class", "Midpoint", "Frequency", "Cumulative"], rows: rows.map((r) => [r.label, num(r.mid, 6), String(r.freq), String(r.cum)]) }],
  };
}
export const FrequencyPolygonCalculator = () => <Calc name="frequency-polygon" fields={POLY_FIELDS} compute={polygon} examples={[{ label: "Exam marks", values: { data: SAMPLE, binMode: "count", bins: "6" } }]} />;

// ─── Class width ───────────────────────────────────────────────────────────────
const CW_FIELDS = [
  { key: "min", label: "Smallest value", type: "num", def: "12" }, { key: "max", label: "Largest value", type: "num", def: "95" },
  { key: "classes", label: "Number of classes", type: "int", def: "6", min: 1, max: 200 },
  { key: "dec", label: "Decimal places in your data", type: "int", def: "0", min: 0, max: 6 },
];
function classWidth(v) {
  const r = D.classWidth({ min: v.min, max: v.max, classes: v.classes, decimals: v.dec });
  return {
    headline: { label: "Class width", value: num(r.width, 8), note: `(${num(v.max)} − ${num(v.min)}) ÷ ${v.classes} = ${num(r.raw, 8)}, rounded up to ${v.dec} decimal place${v.dec === 1 ? "" : "s"}.` },
    rows: [["Range", num(v.max - v.min)], ["Exact width before rounding", num(r.raw, 8)], ["The classes reach up to", num(r.covers)]],
    tables: [{ title: "Classes", head: ["Class", "Lower limit", "Upper limit", "Midpoint"], rows: r.rows.map((c, i) => [String(i + 1), num(c.lo), num(c.hi), num(c.mid)]) }],
    notes: ["The width is rounded up, and made one step bigger when the division is exact, so that the largest value always falls inside the last class."],
  };
}
export const ClassWidthCalculator = () => <Calc name="class-width" fields={CW_FIELDS} compute={classWidth} examples={[{ label: "Marks 12 to 95", values: { min: "12", max: "95", classes: "6", dec: "0" } }, { label: "Heights in m", values: { min: "1.45", max: "1.98", classes: "5", dec: "2" } }]} />;

// ─── Box plot ──────────────────────────────────────────────────────────────────
const BOX_FIELDS = [
  DATA_FIELD(),
  { key: "method", label: "Quartile method", type: "select", def: "halves", options: opts([["halves", "Median of each half (textbook)"], ["inclusive", "Linear steps (spreadsheet QUARTILE.INC)"]]) },
  { key: "k", label: "Whisker multiplier", type: "num", def: "1.5", min: 0, hint: "1.5 is the usual choice for finding outliers." },
];
function boxPlot(v) {
  const data = D.parseData(v.data), s = D.boxStats(data, { method: v.method, k: v.k });
  return {
    headline: { label: "Median", value: num(s.median), note: `Middle half of the data from ${num(s.q1)} to ${num(s.q3)}.` },
    rows: [["Count", String(s.n)], ["Minimum", num(s.min)], ["First quartile (Q1)", num(s.q1)], ["Median (Q2)", num(s.median)], ["Third quartile (Q3)", num(s.q3)], ["Maximum", num(s.max)], ["Interquartile range (IQR)", num(s.iqr)], ["Range", num(s.range)], ["Mean", num(s.mean)], ["Lower fence", num(s.lowFence)], ["Upper fence", num(s.highFence)], ["Whiskers reach", `${num(s.whiskerLow)} to ${num(s.whiskerHigh)}`], ["Outliers", s.outliers.length ? `${s.outliers.slice(0, 30).map((o) => num(o)).join(", ")}${s.outliers.length > 30 ? ` and ${s.outliers.length - 30} more` : ""}` : "None"]],
    plot: <BoxPlotChart s={s} />,
    notes: ["The box runs from Q1 to Q3 with a line at the median. The whiskers stop at the furthest values within the fences (Q1 − k × IQR and Q3 + k × IQR). Anything beyond is an outlier, drawn as a red ring. The orange dot is the mean."],
  };
}
export const BoxPlotCalculator = () => <Calc name="box-plot" fields={BOX_FIELDS} compute={boxPlot} examples={[{ label: "With an outlier", values: { data: SAMPLE } }, { label: "Simple", values: { data: "1 2 3 4 5 6 7 8 9" } }]} />;

// ─── Dot plot ──────────────────────────────────────────────────────────────────
const DOT_FIELDS = [DATA_FIELD("3 4 4 5 5 5 6 6 6 6 7 7 8 8 9", "Your numbers")];
function dotPlot(v) {
  const data = D.parseData(v.data), counts = new Map();
  for (const x of data) counts.set(x, (counts.get(x) || 0) + 1);
  if (counts.size > 150) throw new Error("There are more than 150 different values. Round them first, or use the histogram.");
  const tallest = Math.max(...counts.values());
  if (tallest > 45) throw new Error("One value repeats more than 45 times, which is too many dots to stack. Use the histogram instead.");
  const modes = [...counts].filter(([, c]) => c === tallest).map(([x]) => x);
  return {
    headline: { label: "Most common value", value: modes.length > 3 ? `${modes.slice(0, 3).map((m) => num(m)).join(", ")} and more` : modes.map((m) => num(m)).join(", "), note: tallest > 1 ? `Appears ${tallest} times.` : "Every value appears once." },
    rows: [["Dots", String(data.length)], ["Different values", String(counts.size)], ["Smallest", num(Math.min(...data))], ["Largest", num(Math.max(...data))], ["Mean", num(D.mean(data))]],
    plot: <DotPlotChart values={data} />,
    tables: [{ title: "Dots at each value", head: ["Value", "Dots"], rows: [...counts].sort((a, b) => a[0] - b[0]).slice(0, 200).map(([x, c]) => [num(x), String(c)]) }],
  };
}
export const DotPlotCalculator = () => <Calc name="dot-plot" fields={DOT_FIELDS} compute={dotPlot} examples={[{ label: "Shoe sizes", values: { data: "6 7 7 8 8 8 9 9 9 9 10 10 11" } }]} />;

// ─── Stem and leaf ─────────────────────────────────────────────────────────────
const STEM_FIELDS = [
  DATA_FIELD("12 15 21 23 23 27 31 34 34 38 45 52 58 61", "Your numbers"),
  { key: "unit", label: "Leaf digit", type: "select", def: "auto", options: opts([["auto", "Choose for me"], ["0.01", "Hundredths"], ["0.1", "Tenths"], ["1", "Ones"], ["10", "Tens"], ["100", "Hundreds"]]) },
];
function stemLeaf(v) {
  const data = D.parseData(v.data);
  if (data.some((x) => x < 0)) throw new Error("Stem and leaf plots here need values of 0 or more.");
  let unit = Number(v.unit);
  if (v.unit === "auto") {
    unit = 10 ** -Math.min(3, Math.max(...data.map(D.decimalsOf)));
    while ((Math.max(...data) - Math.min(...data)) / (unit * 10) > 40) unit *= 10;
  }
  const r = D.stemLeaf(data, { unit }), exampleStem = r.rows.find((x) => x.leaves.length) || r.rows[0], leaf = exampleStem.leaves[0] ?? 0;
  const shown = (stem, l) => num((stem * 10 + l) * unit, 8);
  return {
    headline: { label: "Values plotted", value: String(data.length), note: `Key: ${exampleStem.stem} | ${leaf} means ${shown(exampleStem.stem, leaf)}.` },
    tables: [{ title: "Stem and leaf plot", head: ["Stem", "Leaves"], rows: r.rows.map((x) => [String(x.stem), x.leaves.join(" ")]) }],
    rows: [["Smallest", num(Math.min(...data))], ["Largest", num(Math.max(...data))], ["Median", num(D.quartiles(D.sortedCopy(data)).q2)]],
    notes: ["Each value is split into a stem (all digits but the last) and a leaf (the last digit). Reading the leaves from left to right gives the values in order, and the length of each row shows the shape of the data."],
  };
}
export const StemAndLeafPlot = () => <Calc name="stem-and-leaf" fields={STEM_FIELDS} compute={stemLeaf} examples={[{ label: "Marks", values: { data: "12 15 21 23 23 27 31 34 34 38 45 52 58 61", unit: "auto" } }, { label: "Decimals", values: { data: "1.2 1.5 2.1 2.3 2.3 3.4 3.8 4.5", unit: "auto" } }]} />;

// ─── Pie chart ─────────────────────────────────────────────────────────────────
const PIE_FIELDS = [{ key: "data", label: "Slices (a label and a number on each line)", type: "area", def: "Rent 1200\nFood 450\nTransport 180\nFun 220\nSavings 300", wide: true, hint: "For example: Apples 12" }];
function pie(v) {
  const slices = D.pieSlices(D.parseLabelled(v.data)), big = slices.reduce((a, s) => (s.share > a.share ? s : a), slices[0]), total = D.sum(slices.map((s) => s.value));
  return {
    headline: { label: "Largest slice", value: big.label, note: `${num(big.share * 100, 4)}% of the total, an angle of ${num(big.deg, 5)}°.` },
    rows: [["Total", num(total)], ["Slices", String(slices.length)]],
    plot: <PieChart slices={slices} />,
    tables: [{ title: "Slices", head: ["Label", "Value", "Percent", "Angle"], rows: slices.map((s) => [s.label, num(s.value), `${num(s.share * 100, 5)}%`, `${num(s.deg, 6)}°`]) }],
  };
}
export const PieChartCalculator = () => <Calc name="pie-chart" fields={PIE_FIELDS} compute={pie} examples={[{ label: "Budget", values: { data: "Rent 1200\nFood 450\nTransport 180\nFun 220\nSavings 300" } }, { label: "Votes", values: { data: "Alice 412\nBen 388\nChen 120" } }]} />;

// ─── Benford's law ─────────────────────────────────────────────────────────────
const BENFORD_FIELDS = [{ key: "data", label: "Your numbers", type: "area", def: Array.from({ length: 60 }, (_, i) => Math.round(1.18 ** (i + 1))).join(" "), hint: "Prices, populations, invoice totals or any figures that span several orders of magnitude. Zeros are skipped.", wide: true }];
function benford(v) {
  const data = D.parseData(v.data), b = D.benford(data);
  return {
    headline: { label: "Fit to Benford's law", value: b.conformity, note: `Mean absolute deviation ${num(b.mad, 4)} across the nine first digits.` },
    rows: [["Numbers used", String(b.n)], ...(b.skipped ? [["Skipped (zero)", String(b.skipped)]] : []), ["Chi-square", num(b.chi, 6)], ["Degrees of freedom", "8"], ["p-value", num(b.p, 6)], ["Chi-square verdict (5%)", b.p < 0.05 ? "The first digits differ from Benford's law." : "No clear difference from Benford's law."]],
    plot: <GroupBars labels={b.rows.map((r) => String(r.digit))} a={b.rows.map((r) => r.observed)} b={b.rows.map((r) => r.expected)} aName="Your data" bName="Benford's law" xLabel="First digit" yLabel="Share" label="First digit shares against Benford's law" />,
    tables: [{ title: "First digits", head: ["Digit", "Count", "Observed", "Expected", "Difference"], rows: b.rows.map((r) => [String(r.digit), String(r.count), `${num(r.observed * 100, 4)}%`, `${num(r.expected * 100, 4)}%`, `${r.diff >= 0 ? "+" : ""}${num(r.diff * 100, 3)} points`]) }],
    notes: ["Benford's law says that in many real data sets the first digit is 1 about 30% of the time and 9 only about 5%. The verdict uses the mean absolute deviation (up to 0.006 is close, up to 0.012 acceptable, up to 0.015 marginal). With a lot of numbers the chi-square test can flag tiny differences, so read both.", b.n < 100 ? "With fewer than 100 numbers the result is shaky." : "A difference does not prove fraud. Rounded, capped or narrow-range data often breaks the law."],
  };
}
export const BenfordsLaw = () => <Calc name="benfords-law" fields={BENFORD_FIELDS} compute={benford} examples={[{ label: "Growth numbers", values: { data: Array.from({ length: 60 }, (_, i) => Math.round(1.18 ** (i + 1))).join(" ") } }, { label: "Ages (breaks it)", values: { data: Array.from({ length: 60 }, (_, i) => 20 + ((i * 7) % 45)).join(" ") } }]} />;

// ─── Chi-square ────────────────────────────────────────────────────────────────
const CHI_FIELDS = [
  { key: "test", label: "Which test?", type: "select", def: "fit", wide: true, options: opts([["fit", "Goodness of fit: do counts match what was expected?"], ["indep", "Independence: are two categories linked?"]]) },
  { key: "obs", label: "Observed counts", type: "area", def: "20 30 50", hint: "One count per category.", wide: true, show: (v) => v.test === "fit" },
  { key: "exp", label: "Expected counts or shares (optional)", type: "area", def: "", optional: true, hint: "Leave blank to expect equal counts. Shares like 0.2 0.3 0.5 also work.", wide: true, show: (v) => v.test === "fit" },
  { key: "est", label: "Parameters estimated from the data", type: "int", def: "0", optional: true, min: 0, show: (v) => v.test === "fit", hint: "Usually 0. They each take away a degree of freedom." },
  { key: "table", label: "Table of counts", type: "area", def: "10 20\n30 40", hint: "One row per line, one count per column.", wide: true, show: (v) => v.test === "indep" },
  { key: "alpha", label: "Significance level (α)", type: "select", def: "0.05", options: opts([["0.1", "0.10"], ["0.05", "0.05"], ["0.01", "0.01"]]) },
];
function chiSquare(v) {
  const alpha = Number(v.alpha);
  const verdict = (p, wording) => (p < alpha ? `Reject H₀ at α = ${v.alpha}: ${wording[0]}` : `Fail to reject H₀ at α = ${v.alpha}: ${wording[1]}`);
  if (v.test === "fit") {
    const obs = D.parseData(v.obs, { min: 2 }), exp = String(v.exp || "").trim() ? D.parseData(v.exp) : obs.map(() => 1);
    const r = D.chiSquareFit(obs, exp, { estimated: Number.isNaN(v.est) ? 0 : v.est });
    return {
      headline: { label: "Chi-square (χ²)", value: num(r.chi, 6), note: `p-value ${num(r.p, 6)}` },
      rows: [["Degrees of freedom", String(r.df)], ["p-value", num(r.p, 6)], [`Critical value at α = ${v.alpha}`, num(D.chiSquareCritical(alpha, r.df), 6)], ["Decision", verdict(r.p, ["the counts do not match the expected ones.", "the counts are consistent with the expected ones."])], ["Total count", num(r.total)]],
      tables: [{ title: "Category by category", head: ["Category", "Observed", "Expected", "Residual", "Share of χ²"], rows: r.rows.map((x, i) => [String(i + 1), num(x.observed), num(x.expected, 6), num(x.residual, 4), num(x.part, 5)]) }],
      notes: [...(r.lowExpected ? [`${r.lowExpected} expected count${r.lowExpected > 1 ? "s are" : " is"} below 5, so the chi-square approximation may be poor.`] : []), "H₀ is that the counts follow the expected distribution."],
    };
  }
  const table = String(v.table).split(/\n+/).map((l) => l.trim()).filter(Boolean).map((l) => D.parseData(l));
  const r = D.chiSquareIndependence(table);
  return {
    headline: { label: "Chi-square (χ²)", value: num(r.chi, 6), note: `p-value ${num(r.p, 6)}` },
    rows: [["Degrees of freedom", String(r.df)], ["p-value", num(r.p, 6)], [`Critical value at α = ${v.alpha}`, num(D.chiSquareCritical(alpha, r.df), 6)], ["Decision", verdict(r.p, ["the two categories are linked.", "no clear link between the two categories."])], ["Cramér's V (strength of link)", num(r.cramersV, 5)], ["Total count", num(r.total)]],
    tables: [{ title: "Expected counts if there is no link", head: ["", ...table[0].map((_, j) => `Column ${j + 1}`)], rows: r.expected.map((row, i) => [`Row ${i + 1}`, ...row.map((x) => num(x, 6))]) }, { title: "Share of χ² from each cell", head: ["", ...table[0].map((_, j) => `Column ${j + 1}`)], rows: r.parts.map((row, i) => [`Row ${i + 1}`, ...row.map((x) => num(x, 5))]) }],
    notes: [...(r.lowExpected ? [`${r.lowExpected} expected count${r.lowExpected > 1 ? "s are" : " is"} below 5, so the chi-square approximation may be poor.`] : []), "H₀ is that the rows and the columns are independent."],
  };
}
export const ChiSquareCalculator = () => <Calc name="chi-square" fields={CHI_FIELDS} compute={chiSquare} examples={[{ label: "Fair die?", values: { test: "fit", obs: "8 12 9 11 10 10", exp: "" } }, { label: "Shares expected", values: { test: "fit", obs: "20 30 50", exp: "0.25 0.25 0.5" } }, { label: "2×2 table", values: { test: "indep", table: "10 20\n30 40" } }, { label: "3×3 table", values: { test: "indep", table: "30 20 10\n20 25 15\n10 15 35" } }]} />;

// ─── Confidence interval ───────────────────────────────────────────────────────
const CI_FIELDS = [
  { key: "what", label: "Interval for", type: "select", def: "mean", wide: true, options: opts([["mean", "A mean, from its summary"], ["data", "A mean, from your numbers"], ["prop", "A proportion"]]) },
  { key: "mean", label: "Sample mean", type: "num", def: "50", show: (v) => v.what === "mean" },
  { key: "sd", label: "Standard deviation", type: "num", def: "10", min: 0, show: (v) => v.what === "mean" },
  { key: "n", label: "Sample size (n)", type: "int", def: "25", min: 1, show: (v) => v.what === "mean" },
  { key: "known", label: "The standard deviation is", type: "select", def: "sample", options: opts([["sample", "From the sample (use t)"], ["pop", "The known population value (use z)"]]), show: (v) => v.what === "mean" || v.what === "data" },
  { ...DATA_FIELD("48 52 55 49 51 60 47 53 50 54", "Your numbers"), show: (v) => v.what === "data" },
  { key: "x", label: "Successes (x)", type: "int", def: "40", min: 0, show: (v) => v.what === "prop" },
  { key: "pn", label: "Sample size (n)", type: "int", def: "100", min: 1, show: (v) => v.what === "prop" },
  { key: "method", label: "Method", type: "select", def: "wilson", options: opts([["wilson", "Wilson (better for small samples)"], ["wald", "Wald (the classic formula)"]]), show: (v) => v.what === "prop" },
  { key: "conf", label: "Confidence level", type: "select", def: "0.95", options: CONF },
];
function confidence(v) {
  const conf = Number(v.conf), cl = `${num(conf * 100, 4)}%`;
  if (v.what === "prop") {
    const r = D.proportionInterval({ x: v.x, n: v.pn, conf, method: v.method });
    return {
      headline: { label: `${cl} confidence interval for the proportion`, value: `${share(r.lower, 5)} to ${share(r.upper, 5)}`, note: `${num(r.lower, 6)} to ${num(r.upper, 6)}` },
      rows: [["Sample proportion (p̂)", `${share(r.p, 6)} (${num(r.p, 6)})`], ["Standard error", num(r.se, 6)], ["Margin of error", `${num(r.moe * 100, 5)} points`], ["z for this level", num(r.z, 6)]],
      notes: [v.method === "wilson" ? "The Wilson interval stays inside 0 to 1 and behaves well even with few trials or proportions near 0 or 1." : "The Wald interval is simple but can be too narrow for small samples."],
    };
  }
  let m, sd, n;
  if (v.what === "data") {
    const data = D.parseData(v.data, { min: 2 });
    m = D.mean(data); sd = D.sampleSd(data); n = data.length;
  } else { m = v.mean; sd = v.sd; n = v.n; }
  const r = D.meanInterval({ mean: m, sd, n, conf, sdKnown: v.known === "pop" });
  return {
    headline: { label: `${cl} confidence interval for the mean`, value: `${num(r.lower, 7)} to ${num(r.upper, 7)}`, note: `${num(m, 7)} ± ${num(r.moe, 6)}` },
    rows: [["Sample mean", num(m, 8)], ...(v.what === "data" ? [["Sample standard deviation", num(sd, 7)], ["Sample size", String(n)]] : []), ["Standard error", num(r.se, 6)], [r.kind === "t" ? `t critical value (${r.df} degrees of freedom)` : "z critical value", num(r.crit, 6)], ["Margin of error", num(r.moe, 6)]],
    notes: [`If you repeated the sampling many times, about ${num(conf * 100, 4)}% of intervals built this way would contain the true mean.`],
  };
}
export const ConfidenceIntervalCalculator = () => <Calc name="confidence-interval" fields={CI_FIELDS} compute={confidence} examples={[{ label: "Mean, n = 25", values: { what: "mean", mean: "50", sd: "10", n: "25", known: "sample" } }, { label: "From data", values: { what: "data", data: "48 52 55 49 51 60 47 53 50 54" } }, { label: "Poll: 40 of 100", values: { what: "prop", x: "40", pn: "100" } }]} />;

// ─── Effect size ───────────────────────────────────────────────────────────────
const ES_FIELDS = [
  { key: "m1", label: "Group 1 mean", type: "num", def: "10" }, { key: "s1", label: "Group 1 standard deviation", type: "num", def: "2", min: 0 }, { key: "n1", label: "Group 1 size", type: "int", def: "30", min: 2 },
  { key: "m2", label: "Group 2 mean", type: "num", def: "8" }, { key: "s2", label: "Group 2 standard deviation", type: "num", def: "2", min: 0 }, { key: "n2", label: "Group 2 size", type: "int", def: "30", min: 2 },
];
function effect(v) {
  const e = D.effectSize(v);
  return {
    headline: { label: "Cohen's d", value: num(e.d, 6), note: `A ${e.size} effect.` },
    rows: [["Hedges' g (small-sample corrected)", num(e.g, 6)], ["Glass's Δ (using group 2's SD)", num(e.glassControl, 6)], ["Pooled standard deviation", num(e.sp, 6)], ["Effect-size correlation (r)", num(e.r, 6)], ["95% interval for d", `${num(e.lower, 5)} to ${num(e.upper, 5)}`], ["Chance a random person in group 1 scores above one in group 2", share(P.normCdf(e.d / Math.SQRT2), 4)], ["Overlap of the two groups", share(e.overlap, 4)], ["Group 1 average is above this share of group 2 (U₃)", share(e.u3, 4)]],
    notes: ["Cohen's d is the difference between the means measured in pooled standard deviations. As a rough guide, 0.2 is small, 0.5 is medium and 0.8 is large, but what counts as big depends on the field."],
  };
}
export const EffectSizeCalculator = () => <Calc name="effect-size" fields={ES_FIELDS} compute={effect} examples={[{ label: "Large effect", values: { m1: "10", s1: "2", n1: "30", m2: "8", s2: "2", n2: "30" } }, { label: "Small effect", values: { m1: "100", s1: "15", n1: "50", m2: "97", s2: "15", n2: "50" } }]} />;

// ─── Empirical rule ────────────────────────────────────────────────────────────
const EMP_FIELDS = [
  { key: "mean", label: "Mean", type: "num", def: "100" }, { key: "sd", label: "Standard deviation", type: "num", def: "15", min: 0 },
  { key: "x", label: "A value to place (optional)", type: "num", def: "", optional: true, hint: "Shows how many standard deviations it is from the mean." },
];
function empirical(v) {
  const r = D.empiricalRule(v), d = D.normalDist(v.mean, v.sd);
  return {
    headline: { label: "About 68% of values lie between", value: `${num(r[0].lower, 7)} and ${num(r[0].upper, 7)}`, note: `95% between ${num(r[1].lower, 7)} and ${num(r[1].upper, 7)}. 99.7% between ${num(r[2].lower, 7)} and ${num(r[2].upper, 7)}.` },
    rows: Number.isFinite(v.x) ? [["Z-score of your value", num((v.x - v.mean) / v.sd, 6)], ["Share of values below it (normal curve)", share(d.cdf(v.x), 5)]] : [],
    plot: <CurvePlot fn={d.pdf} from={v.mean - 4 * v.sd} to={v.mean + 4 * v.sd} shades={[3, 2, 1].map((k) => ({ from: v.mean - k * v.sd, to: v.mean + k * v.sd }))} marks={Number.isFinite(v.x) ? [{ x: v.x, label: "your value" }] : []} label="Normal curve with the 68-95-99.7 bands" />,
    tables: [{ title: "The 68-95-99.7 rule", head: ["Within", "From", "To", "Rule says", "Exact (normal)", "Outside"], rows: r.map((x) => [`${x.k} SD`, num(x.lower, 7), num(x.upper, 7), `${num(x.rule * 100, 3)}%`, `${num(x.exact * 100, 5)}%`, `${num(x.outside * 100, 5)}%`]) }],
    notes: ["The empirical rule only holds for data that follows a bell-shaped curve. For any other shape, use Chebyshev's theorem."],
  };
}
export const EmpiricalRuleCalculator = () => <Calc name="empirical-rule" fields={EMP_FIELDS} compute={empirical} examples={[{ label: "IQ scores", values: { mean: "100", sd: "15", x: "130" } }, { label: "Heights (cm)", values: { mean: "170", sd: "8", x: "" } }]} />;

// ─── Exponential growth ────────────────────────────────────────────────────────
const GROW_FIELDS = [
  { key: "x0", label: "Starting value", type: "num", def: "100" }, { key: "rate", label: "Growth rate per period (%)", type: "num", def: "10", hint: "Use a negative rate for decay." },
  { key: "t", label: "Number of periods (t)", type: "num", def: "10", min: 0 },
  { key: "model", label: "Growth happens", type: "select", def: "discrete", options: opts([["discrete", "At the end of each period: x₀(1 + r)ᵗ"], ["continuous", "Continuously: x₀eʳᵗ"]]) },
  { key: "target", label: "Target value (optional)", type: "num", def: "", optional: true, hint: "Shows how long it takes to reach it." },
];
function growth(v) {
  const cont = v.model === "continuous", g = D.exponentialGrowth({ x0: v.x0, rate: v.rate, t: v.t, continuous: cont });
  const rows = [["Change", num(g.change, 8)], ["Total change", `${num((g.value / v.x0 - 1) * 100, 6)}%`], [cont ? "Growth constant (per period)" : "Growth factor per period", num(g.factor, 8)], ...(g.k > 0 ? [["Doubling time", num(g.doubling, 6)]] : g.k < 0 ? [["Half-life", num(g.halving, 6)]] : [])];
  if (Number.isFinite(v.target)) rows.push([`Time to reach ${num(v.target)}`, num(D.growthTime({ x0: v.x0, x1: v.target, rate: v.rate, continuous: cont }), 6)]);
  const end = v.t > 0 ? v.t : 1, steps = Number.isInteger(v.t) && v.t <= 20 ? v.t : 10;
  return {
    headline: { label: `Value after ${num(v.t)} period${v.t === 1 ? "" : "s"}`, value: num(g.value, 9), note: `Starting from ${num(v.x0)} at ${num(v.rate)}% per period.` },
    rows,
    plot: <CurvePlot fn={g.at} from={0} to={end} xLabel="Periods" yLabel="Value" label="Exponential growth curve" />,
    tables: [{ title: "Over time", head: ["Period", "Value"], rows: Array.from({ length: steps + 1 }, (_, i) => { const tt = (end * i) / steps; return [num(tt, 6), num(g.at(tt), 9)]; }) }],
  };
}
export const ExponentialGrowthPrediction = () => <Calc name="exponential-growth" fields={GROW_FIELDS} compute={growth} examples={[{ label: "Savings at 5%", values: { x0: "1000", rate: "5", t: "20", model: "discrete", target: "2000" } }, { label: "Bacteria", values: { x0: "500", rate: "40", t: "8", model: "continuous", target: "" } }, { label: "Decay −8%", values: { x0: "200", rate: "-8", t: "10", model: "discrete", target: "100" } }]} />;

// ─── Upper control limit ───────────────────────────────────────────────────────
const UCL_KINDS = opts([["xbar-sigma", "X-bar chart (known σ)"], ["xbar-r", "X-bar chart (average range R̄)"], ["individuals", "Individuals chart (moving range)"], ["p", "p chart (fraction defective)"], ["np", "np chart (number defective)"], ["c", "c chart (defects per unit)"], ["u", "u chart (defects per unit, varying size)"]]);
const UCL_FIELDS = [
  { key: "kind", label: "Control chart", type: "select", def: "xbar-sigma", wide: true, options: UCL_KINDS },
  { key: "center", label: (v) => ({ "xbar-sigma": "Process mean (x̄)", "xbar-r": "Average of the subgroup means (x̿)", individuals: "Process mean (x̄)", p: "Average fraction defective (p̄)", np: "Average number defective (n·p̄)", c: "Average defects per unit (c̄)", u: "Average defects per unit (ū)" }[v.kind]), type: "num", def: "50" },
  { key: "sigma", label: "Process standard deviation (σ)", type: "num", def: "6", min: 0, show: (v) => v.kind === "xbar-sigma" },
  { key: "rbar", label: "Average range (R̄)", type: "num", def: "10", min: 0, show: (v) => v.kind === "xbar-r" },
  { key: "mrbar", label: "Average moving range (MR̄)", type: "num", def: "3", min: 0, show: (v) => v.kind === "individuals" },
  { key: "n", label: (v) => (v.kind === "u" ? "Units inspected (n)" : "Sample or subgroup size (n)"), type: "int", def: "9", min: 1, show: (v) => ["xbar-sigma", "xbar-r", "p", "np", "u"].includes(v.kind) },
  { key: "L", label: "Number of sigmas (L)", type: "num", def: "3", min: 0, hint: "3 is the usual choice." },
];
function ucl(v) {
  const r = D.controlLimits({ kind: v.kind, center: v.center, sigma: v.sigma, n: v.n, rbar: v.rbar, mrbar: v.mrbar, L: v.L });
  const rows = [["Center line", num(r.center, 8)], ["Lower control limit (LCL)", num(r.lcl, 8)], ["Estimated σ of the plotted value", num(r.sigmaHat, 8)], ["Width of the control band", num(r.ucl - r.lcl, 8)]];
  if (r.rawLcl !== undefined && r.rawLcl < 0 && r.lcl === 0) rows.push(["Note", `The calculated LCL was ${num(r.rawLcl, 6)}, shown as 0 because a count cannot be negative.`]);
  if (r.range) rows.push(["Range chart: UCL, center, LCL", `${num(r.range.ucl, 6)}, ${num(r.range.center, 6)}, ${num(r.range.lcl, 6)}`]);
  return {
    headline: { label: "Upper control limit (UCL)", value: num(r.ucl, 8), note: `Center line ${num(r.center, 6)} plus ${num(v.L)} × ${num(r.sigmaHat, 6)}.` },
    rows,
    notes: ["A point above the UCL or below the LCL signals that the process may be out of control. The limits are the center line plus or minus L standard deviations of the plotted value.", ...(v.kind === "xbar-r" ? ["The range method uses the A₂ factor for the subgroup size, with D₃ and D₄ for the range chart."] : [])],
  };
}
export const UpperControlLimitCalculator = () => <Calc name="control-limit" fields={UCL_FIELDS} compute={ucl} examples={[{ label: "X-bar, σ known", values: { kind: "xbar-sigma", center: "50", sigma: "6", n: "9" } }, { label: "X-bar and R", values: { kind: "xbar-r", center: "20", rbar: "2", n: "5" } }, { label: "p chart", values: { kind: "p", center: "0.1", n: "100" } }, { label: "c chart", values: { kind: "c", center: "9" } }]} />;

// ─── SMp(x) ────────────────────────────────────────────────────────────────────
const SMP_FIELDS = [
  { key: "xmin", label: "Lower limit (PXmin)", type: "num", def: "-4" }, { key: "xmax", label: "Upper limit (Xmax)", type: "num", def: "4" },
  { key: "ml", label: "Where SMp(x) is highest (ML)", type: "num", def: "0" },
  { key: "p1", label: "Power on the left (p₁)", type: "num", def: "2", min: 0 }, { key: "p2", label: "Power on the right (p₂)", type: "num", def: "2", min: 0 },
  { key: "max", label: "Highest value (Max)", type: "num", def: "0.4", min: 0 },
  { key: "x", label: "Evaluate at x", type: "num", def: "-1" },
  { key: "x3", label: "Chance from x₃ (optional)", type: "num", def: "-1", optional: true }, { key: "x4", label: "to x₄ (optional)", type: "num", def: "1", optional: true },
];
function smpx(v) {
  const s = D.smpx(v), both = Number.isFinite(v.x3) && Number.isFinite(v.x4);
  const rows = [["SMp(x) at your x", num(s.f(v.x), 8)], ["P(X < x)", num(s.cdfAt(v.x), 6)], ["Area under the function", num(s.area, 8)], ["Mean", num(s.mean, 7)], ["Variance", num(s.variance, 7)], ["Standard deviation", num(Math.sqrt(s.variance), 7)], ["Peak at", num(v.ml)]];
  if (both) rows.splice(1, 0, [`P(${num(Math.min(v.x3, v.x4), 5)} < X < ${num(Math.max(v.x3, v.x4), 5)})`, num(s.cdfAt(Math.max(v.x3, v.x4)) - s.cdfAt(Math.min(v.x3, v.x4)), 8)]);
  const pad = (v.xmax - v.xmin) * 0.05;
  return {
    headline: { label: `SMp(${num(v.x, 6)})`, value: num(s.f(v.x), 8) },
    rows,
    plot: <CurvePlot fn={s.f} from={v.xmin - pad} to={v.xmax + pad} shades={both ? [{ from: Math.min(v.x3, v.x4), to: Math.max(v.x3, v.x4) }] : []} marks={[{ x: v.x }]} yLabel="SMp(x)" label="The SMp(x) function" />,
    notes: ["SMp(x) rises from 0 at PXmin to Max at ML with power p₁, then falls to 0 at Xmax with power p₂. With suitable values it can imitate many shapes. Probabilities divide the area over a range by the total area, which is found numerically."],
  };
}
export const SmpxDistribution = () => <Calc name="smpx-distribution" fields={SMP_FIELDS} compute={smpx} examples={[{ label: "Bell shape", values: { xmin: "-4", xmax: "4", ml: "0", p1: "2", p2: "2", max: "0.4", x: "-1", x3: "-1", x4: "1" } }, { label: "Triangle", values: { xmin: "0", xmax: "2", ml: "1", p1: "1", p2: "1", max: "1", x: "0.5", x3: "0.5", x4: "1.5" } }, { label: "Skewed", values: { xmin: "0", xmax: "10", ml: "2", p1: "1.5", p2: "3", max: "0.3", x: "4", x3: "", x4: "" } }]} />;
