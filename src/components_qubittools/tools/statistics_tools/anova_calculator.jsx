"use client";

import { useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { CopyButton, ErrorNote, Field, Panel, ResultCard, Segmented, Toggle, textareaCls } from "../../kit.jsx";
import { anovaReport, anovaToCsv, anovaToJson, fmtNum, fmtP, pairwiseComparisons, parseTable, parseWide } from "@/lib/qubit/stats.js";

// One-way ANOVA: do the averages of two or more groups differ more than chance would explain?
// Everything runs in this browser: nothing is uploaded.

const Note = ({ children }) => <p className="text-muted text-xs">{children}</p>;

const SAMPLE_WIDE = "Method A,Method B,Method C\n23,28,35\n25,30,38\n21,27,33\n27,31,36\n24,29,40\n26,26,34";
const SAMPLE_LONG = "group,score\nMethod A,23\nMethod A,25\nMethod A,21\nMethod B,28\nMethod B,30\nMethod B,27\nMethod C,35\nMethod C,38\nMethod C,33";

const FORMATS = [
  { value: "wide", label: "One column per group" },
  { value: "long", label: "Group and value columns" },
];

function groupsFromText(text, format, groupCol, valueCol) {
  if (format === "wide") return parseWide(text).columns.map((c) => ({ name: c.name, values: c.values }));
  const t = parseTable(text);
  if (t.width < 2) throw new Error("Long format needs two columns: the group name and the value.");
  const order = [];
  const map = new Map();
  let skipped = 0;
  for (const r of t.rows) {
    const key = String(r[groupCol] ?? "").trim();
    const raw = r[valueCol];
    const v = Number(raw);
    if (!key || raw === undefined || raw === "" || !Number.isFinite(v)) { skipped++; continue; }
    if (!map.has(key)) { map.set(key, []); order.push(key); }
    map.get(key).push(v);
  }
  if (order.length < 2) throw new Error(`Found ${order.length} group${order.length === 1 ? "" : "s"}. Pick the right columns, or add another group.${skipped ? ` ${skipped} rows had no usable value.` : ""}`);
  return order.map((name) => ({ name, values: map.get(name) }));
}

export function AnovaCalculator() {
  const [text, setText] = useState("");
  const [format, setFormat] = useState("wide");
  const [groupCol, setGroupCol] = useState(0);
  const [valueCol, setValueCol] = useState(1);
  const [posthoc, setPosthoc] = useState(true);
  const [exported, setExported] = useState(null);
  const open = useRef(null);

  const header = useMemo(() => {
    if (!text.trim()) return [];
    try { return parseTable(text).header; } catch { return []; }
  }, [text]);

  const result = useMemo(() => {
    if (!text.trim()) return null;
    try {
      const groups = groupsFromText(text, format, groupCol, valueCol);
      const report = anovaReport(groups);
      return { ok: true, report, pairs: pairwiseComparisons(report.perGroup, report.msWithin, report.dfWithin) };
    } catch (e) {
      return { ok: false, error: String((e && e.message) || e) };
    }
  }, [text, format, groupCol, valueCol]);

  const r = result && result.ok ? result.report : null;
  const reset = () => setExported(null);
  const load = (t, f) => { setText(t); setFormat(f); setGroupCol(0); setValueCol(1); reset(); };
  const onFile = async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (f) { setText(await f.text()); reset(); }
  };
  const summary = r ? `One-way ANOVA: F(${r.dfBetween}, ${r.dfWithin}) = ${fmtNum(r.F, 3)}, p ${r.p < 0.0001 ? "< 0.0001" : "= " + fmtNum(r.p, 4)}, η² = ${fmtNum(r.etaSquared, 3)}` : "";
  const download = (kind) => {
    if (!r) return;
    const ph = result.pairs;
    const body = kind === "csv" ? anovaToCsv(r, posthoc ? ph : []) : anovaToJson(r, posthoc ? ph : []);
    setExported({ blob: new Blob([body], { type: kind === "csv" ? "text/csv" : "application/json" }), name: `anova-report.${kind}`, extra: summary });
  };
  const size = r ? (r.etaSquared >= 0.14 ? "large" : r.etaSquared >= 0.06 ? "medium" : r.etaSquared >= 0.01 ? "small" : "very small") : "";

  return (
    <div className="grid gap-4">
      <Panel title="Your data">
        <div className="grid gap-4">
          <Segmented label="Layout" value={format} onChange={(v) => { setFormat(v); reset(); }} options={FORMATS} />
          <Field label={format === "wide" ? "One column for each group, with the group name in the first row" : "One row per measurement: the group name, then the value"}>
            <textarea className={textareaCls} style={{ minHeight: 200 }} value={text} onChange={(e) => { setText(e.target.value); reset(); }} spellCheck={false} placeholder={format === "wide" ? "Group A,Group B,Group C\n12,15,20\n14,18,22" : "group,value\nA,12\nA,14\nB,15"} />
          </Field>
          {format === "long" && header.length >= 2 && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Group column"><select className="input w-full" value={groupCol} onChange={(e) => { setGroupCol(Number(e.target.value)); reset(); }}>{header.map((h, i) => <option key={i} value={i}>{h}</option>)}</select></Field>
              <Field label="Value column"><select className="input w-full" value={valueCol} onChange={(e) => { setValueCol(Number(e.target.value)); reset(); }}>{header.map((h, i) => <option key={i} value={i}>{h}</option>)}</select></Field>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-soft btn-sm" onClick={() => load(format === "wide" ? SAMPLE_WIDE : SAMPLE_LONG, format)}>Try an example</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => open.current && open.current.click()}>Open a file</button>
            <button type="button" className="btn btn-ghost btn-sm" disabled={!text} onClick={() => load("", format)}>Clear</button>
            <input ref={open} type="file" hidden accept=".csv,.tsv,.txt,text/*" onChange={onFile} />
          </div>
          <Note>Use commas, semicolons or tabs. Empty cells are skipped, so groups may have different sizes. Lines starting with # are ignored.</Note>
        </div>
      </Panel>

      {result && !result.ok && <ErrorNote>{result.error}</ErrorNote>}

      {r && (
        <>
          <Panel title="Result" out>
            <div className="grid gap-3">
              <p className="text-base font-semibold" role="status" aria-live="polite">
                {r.significant
                  ? "The group averages differ by more than chance would explain (at the 5% level)."
                  : "No clear difference between the group averages (at the 5% level)."}
              </p>
              <dl className="grid gap-2 sm:grid-cols-4">
                {[["F", fmtNum(r.F, 3)], ["p-value", fmtP(r.p)], ["Effect size η²", `${fmtNum(r.etaSquared, 3)} (${size})`], ["Effect size ω²", fmtNum(r.omegaSquared, 3)]].map(([k, v]) => (
                  <div key={k} className="card p-3"><dt className="text-muted text-xs">{k}</dt><dd className="text-lg font-bold tabular-nums">{v}</dd></div>
                ))}
              </dl>
              <Note>{r.k} groups, {r.N} values. A small p-value says the averages are not all equal. It does not say which groups differ: see the pairwise table below. η² is the share of the total variation that comes from the group differences.</Note>
            </div>
          </Panel>

          <Panel title="ANOVA table">
            <div className="overflow-x-auto">
              <table className="w-full text-sm tabular-nums">
                <thead><tr className="text-left"><th className="py-2 pr-3 font-semibold">Source</th><th className="pr-3 text-right font-semibold">SS</th><th className="pr-3 text-right font-semibold">df</th><th className="pr-3 text-right font-semibold">MS</th><th className="pr-3 text-right font-semibold">F</th><th className="text-right font-semibold">p</th></tr></thead>
                <tbody>
                  <tr className="border-t border-[var(--line)]"><td className="py-1.5 pr-3">Between groups</td><td className="pr-3 text-right">{fmtNum(r.ssBetween, 3)}</td><td className="pr-3 text-right">{r.dfBetween}</td><td className="pr-3 text-right">{fmtNum(r.msBetween, 3)}</td><td className="pr-3 text-right">{fmtNum(r.F, 3)}</td><td className="text-right">{fmtP(r.p)}</td></tr>
                  <tr className="border-t border-[var(--line)]"><td className="py-1.5 pr-3">Within groups</td><td className="pr-3 text-right">{fmtNum(r.ssWithin, 3)}</td><td className="pr-3 text-right">{r.dfWithin}</td><td className="pr-3 text-right">{fmtNum(r.msWithin, 3)}</td><td className="pr-3 text-right">–</td><td className="text-right">–</td></tr>
                  <tr className="border-t border-[var(--line)] font-semibold"><td className="py-1.5 pr-3">Total</td><td className="pr-3 text-right">{fmtNum(r.ssTotal, 3)}</td><td className="pr-3 text-right">{r.dfBetween + r.dfWithin}</td><td className="pr-3 text-right">–</td><td className="pr-3 text-right">–</td><td className="text-right">–</td></tr>
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel title="Groups">
            <div className="overflow-x-auto">
              <table className="w-full text-sm tabular-nums">
                <thead><tr className="text-left"><th className="py-2 pr-3 font-semibold">Group</th><th className="pr-3 text-right font-semibold">n</th><th className="pr-3 text-right font-semibold">Mean</th><th className="pr-3 text-right font-semibold">SD</th><th className="pr-3 text-right font-semibold">Min</th><th className="text-right font-semibold">Max</th></tr></thead>
                <tbody>{r.perGroup.map((g) => (
                  <tr key={g.name} className="border-t border-[var(--line)]"><td className="py-1.5 pr-3">{g.name}</td><td className="pr-3 text-right">{g.n}</td><td className="pr-3 text-right">{fmtNum(g.mean, 3)}</td><td className="pr-3 text-right">{fmtNum(g.sd, 3)}</td><td className="pr-3 text-right">{fmtNum(g.min, 3)}</td><td className="text-right">{fmtNum(g.max, 3)}</td></tr>
                ))}</tbody>
              </table>
            </div>
            <Note>Grand mean {fmtNum(r.grandMean, 3)}.</Note>
          </Panel>

          <Panel title="Which groups differ?">
            <div className="grid gap-3">
              <Toggle checked={posthoc} onChange={(v) => { setPosthoc(v); reset(); }}>Show pairwise comparisons (Bonferroni)</Toggle>
              {posthoc && (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm tabular-nums">
                      <thead><tr className="text-left"><th className="py-2 pr-3 font-semibold">Pair</th><th className="pr-3 text-right font-semibold">Mean difference</th><th className="pr-3 text-right font-semibold">t</th><th className="pr-3 text-right font-semibold">p</th><th className="pr-3 text-right font-semibold">p adjusted</th><th className="text-right font-semibold">Differs?</th></tr></thead>
                      <tbody>{result.pairs.map((c) => (
                        <tr key={`${c.groupA}|${c.groupB}`} className="border-t border-[var(--line)]">
                          <td className="py-1.5 pr-3">{c.groupA} vs {c.groupB}</td><td className="pr-3 text-right">{fmtNum(c.diff, 3)}</td><td className="pr-3 text-right">{fmtNum(c.t, 3)}</td><td className="pr-3 text-right">{fmtP(c.p)}</td><td className="pr-3 text-right">{fmtP(c.pAdj)}</td>
                          <td className="text-right font-semibold" style={{ color: c.pAdj < 0.05 ? "#16a34a" : "var(--muted)" }}>{c.pAdj < 0.05 ? "Yes" : "No"}</td>
                        </tr>))}</tbody>
                    </table>
                  </div>
                  <Note>Each pair is a t-test using the pooled variance from all groups. The p-value is multiplied by the number of pairs so that testing many pairs does not give false alarms.</Note>
                </>
              )}
            </div>
          </Panel>

          <Panel title="Download the report">
            <div className="grid gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" className="btn btn-soft btn-sm" onClick={() => download("csv")}><Icon name="download" size={15} /> CSV report</button>
                <button type="button" className="btn btn-soft btn-sm" onClick={() => download("json")}><Icon name="download" size={15} /> JSON report</button>
                <CopyButton text={summary} label="Copy summary" />
              </div>
              {exported && <ResultCard title="Your report is ready" files={[exported]} onReset={reset} />}
            </div>
          </Panel>
        </>
      )}

      <Note>One-way ANOVA assumes independent groups, roughly normal values in each group and similar spread. With very different group sizes or spreads, treat the p-value with care.</Note>
    </div>
  );
}
