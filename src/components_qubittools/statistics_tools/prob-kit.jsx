"use client";

import { useMemo, useRef, useState } from "react";
import { CopyButton, ErrorNote, Panel, Toggle } from "../kit.jsx";
import { saveBlob } from "../utils.js";
import { fmt, parseNum, parseProb, pct } from "@/lib/qubit/probability.js";

// One screen for every probability calculator: a list of inputs on the left, the answer on the right as soon as the
// numbers make sense. A tool only says which inputs it has and how to turn them into rows. Nothing leaves this browser.

const READ = {
  prob: parseProb,
  num: parseNum,
  int: (s) => { const n = parseNum(s); return Number.isInteger(n) ? n : NaN; },
};
const BAD = { prob: "Use 0.25, 25% or 1/4 (from 0 to 1).", num: "Enter a number.", int: "Enter a whole number." };

/** "25% (0.25)": both ways of writing a chance. */
export const both = (p) => (Number.isNaN(p) ? "n/a" : `${pct(p)} (${fmt(p)})`);

const csvCell = (c) => { const s = String(c ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };

export function toText(res) {
  const out = [];
  if (res.headline) out.push(`${res.headline.label}: ${res.headline.value}`);
  for (const [l, v] of res.rows || []) out.push(`${l}: ${v}`);
  for (const t of res.tables || []) {
    out.push("");
    if (t.title) out.push(t.title);
    out.push(t.head.join("\t"));
    for (const r of t.rows) out.push(r.join("\t"));
  }
  return out.join("\n");
}

export function toCsv(res) {
  const out = [];
  if (res.headline) out.push([res.headline.label, res.headline.value].map(csvCell).join(","));
  for (const [l, v] of res.rows || []) out.push([l, v].map(csvCell).join(","));
  for (const t of res.tables || []) {
    out.push("");
    if (t.title) out.push(csvCell(t.title));
    out.push(t.head.map(csvCell).join(","));
    for (const r of t.rows) out.push(r.map(csvCell).join(","));
  }
  return out.join("\n");
}

export function Bars({ items }) {
  return (
    <ul className="grid gap-1.5" aria-label="Chart">
      {items.map((b) => (
        <li key={b.label} className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-2 text-xs sm:grid-cols-[6rem_1fr_auto]">
          <span className="truncate tabular-nums">{b.label}</span>
          <span className="h-3 overflow-hidden rounded-full bg-[var(--line)]"><span className="block h-full rounded-full" style={{ width: `${Math.max(0.5, Math.min(100, b.p * 100))}%`, background: "var(--tool, #7c3aed)" }} /></span>
          <span className="tabular-nums text-muted">{pct(b.p, 4)}</span>
        </li>
      ))}
    </ul>
  );
}

/** A chart with a button to save it as an SVG picture. */
function PlotBox({ name, children, save: canSave = true }) {
  const ref = useRef(null);
  const save = () => {
    const svg = ref.current?.querySelector("svg");
    if (!svg) return;
    const copy = svg.cloneNode(true);
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy.setAttribute("style", "color:#111827;background:#fff;font-family:system-ui,sans-serif");
    const text = new XMLSerializer().serializeToString(copy).replaceAll("var(--tool,#7c3aed)", "#7c3aed").replaceAll("var(--card,#fff)", "#ffffff");
    saveBlob(new Blob([text], { type: "image/svg+xml" }), `${name}.svg`);
  };
  return (
    <div className="grid gap-2">
      <div ref={ref} className="rounded-xl border border-[var(--line)] p-2">{children}</div>
      {canSave && <div><button type="button" className="btn btn-soft btn-sm" onClick={save}>Download chart (SVG)</button></div>}
    </div>
  );
}

export function Result({ res, name = "result" }) {
  return (
    <Panel title="Result">
      <div className="grid gap-4" aria-live="polite">
        {res.headline && (
          <div className="rounded-2xl bg-[var(--tool,#7c3aed)]/10 px-4 py-3">
            <div className="text-muted text-sm font-semibold">{res.headline.label}</div>
            <div className="break-words text-3xl font-extrabold tabular-nums">{res.headline.value}</div>
            {res.headline.note && <div className="text-muted mt-1 text-sm">{res.headline.note}</div>}
          </div>
        )}
        {res.rows?.length > 0 && (
          <dl className="grid gap-y-1.5 text-sm">
            {res.rows.map(([l, v], i) => (
              <div key={`${l}-${i}`} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 border-b border-[var(--line)] pb-1.5 last:border-0">
                <dt className="text-muted">{l}</dt>
                <dd className="break-words text-right font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        )}
        {res.plot && <PlotBox name={name} save={res.plotSave !== false}>{res.plot}</PlotBox>}
        {res.bars && <Bars items={res.bars} />}
        {res.tables?.map((t, i) => (
          <div key={i} className="grid gap-1.5">
            {t.title && <h3 className="text-sm font-bold">{t.title}</h3>}
            <div className="max-h-96 overflow-auto rounded-xl border border-[var(--line)]">
              <table className="w-full text-left text-sm tabular-nums">
                <thead className="sticky top-0 bg-[var(--card,#fff)]"><tr>{t.head.map((h) => <th key={h} className="border-b border-[var(--line)] px-3 py-1.5 font-semibold">{h}</th>)}</tr></thead>
                <tbody>{t.rows.map((r, k) => <tr key={k} className="odd:bg-[var(--line)]/30">{r.map((c, j) => <td key={j} className="whitespace-nowrap px-3 py-1">{c}</td>)}</tr>)}</tbody>
              </table>
            </div>
          </div>
        ))}
        {res.notes?.map((n, i) => <p key={i} className="text-muted text-sm leading-relaxed">{n}</p>)}
        <div className="flex flex-wrap gap-2">
          <CopyButton text={toText(res)} label="Copy result" />
          <button type="button" className="btn btn-soft btn-sm" onClick={() => saveBlob(new Blob(["\ufeff", toCsv(res)], { type: "text/csv" }), `${name}.csv`)}>Download CSV</button>
        </div>
      </div>
    </Panel>
  );
}

/**
 * fields: [{ key, label (text, or a function of the values), type: "prob" | "num" | "int" | "text" | "area" | "select" | "check", def, hint, options, show(v), min, max, optional, wide }]
 * compute(parsed, raw, run) returns { headline?, rows?, plot?, plotSave?, bars?, tables?, notes? } or throws an Error with a message for the reader.
 * `rerun` (a button label) adds a button that runs the compute again; `run` counts the presses, for tools that draw random numbers.
 */
export function Calc({ fields, compute, examples = [], name = "result", intro, rerun }) {
  const [v, setV] = useState(() => Object.fromEntries(fields.map((f) => [f.key, f.def ?? (f.type === "check" ? false : "")])));
  const [run, setRun] = useState(0);
  const set = (k, x) => setV((o) => ({ ...o, [k]: x }));
  const shown = fields.filter((f) => !f.show || f.show(v));
  const lab = (f) => (typeof f.label === "function" ? f.label(v) : f.label);

  const { parsed, errors, missing } = useMemo(() => {
    const parsed = {}, errors = {};
    let missing = false;
    for (const f of fields) {
      if (f.show && !f.show(v)) continue;
      const raw = v[f.key];
      if (READ[f.type]) {
        const s = String(raw ?? "").trim();
        if (!s) { if (!f.optional) missing = true; parsed[f.key] = NaN; continue; }
        const n = READ[f.type](s);
        if (Number.isNaN(n)) { errors[f.key] = BAD[f.type]; continue; }
        if (f.min !== undefined && n < f.min) { errors[f.key] = `Use ${fmt(f.min)} or more.`; continue; }
        if (f.max !== undefined && n > f.max) { errors[f.key] = `Use ${fmt(f.max)} or less.`; continue; }
        parsed[f.key] = n;
      } else parsed[f.key] = raw;
    }
    return { parsed, errors, missing };
  }, [fields, v]);

  const out = useMemo(() => {
    if (missing || Object.keys(errors).length) return null;
    try { return { res: compute(parsed, v, run) }; } catch (e) { return { error: String(e.message || e) }; }
  }, [compute, parsed, v, missing, errors, run]);

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
      <Panel title="Your numbers">
        <div className="grid gap-4">
          {intro && <p className="text-muted text-sm leading-relaxed">{intro}</p>}
          {examples.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-muted text-xs font-semibold">Try:</span>
              {examples.map((e) => <button key={e.label} type="button" className="pill" onClick={() => setV((o) => ({ ...o, ...e.values }))}>{e.label}</button>)}
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            {shown.map((f) => (
              <div key={f.key} className={f.wide || f.type === "area" ? "sm:col-span-2" : ""}>
                {f.type === "check" ? (
                  <Toggle checked={!!v[f.key]} onChange={(x) => set(f.key, x)}>{lab(f)}</Toggle>
                ) : (
                  <label className="grid gap-1.5 text-sm">
                    <span className="font-semibold">{lab(f)}</span>
                    {f.type === "select" ? (
                      <select className="input" value={v[f.key]} onChange={(e) => set(f.key, e.target.value)}>
                        {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                    ) : f.type === "area" ? (
                      <textarea className="input min-h-[150px] w-full resize-y font-mono text-sm" value={v[f.key]} onChange={(e) => set(f.key, e.target.value)} spellCheck={false} />
                    ) : (
                      <input className="input" value={v[f.key]} onChange={(e) => set(f.key, e.target.value)} inputMode={f.type === "text" ? "text" : "decimal"} autoComplete="off" aria-invalid={!!errors[f.key]} placeholder={f.placeholder} />
                    )}
                    {errors[f.key] ? <span className="text-xs font-medium text-[#b42318] dark:text-[#ff8a8a]">{errors[f.key]}</span>
                      : (f.hint || (f.type === "prob" && "0.25, 25% or 1/4")) && <span className="text-muted text-xs">{f.hint || "0.25, 25% or 1/4"}</span>}
                  </label>
                )}
              </div>
            ))}
          </div>
          {rerun && <div><button type="button" className="btn btn-primary" onClick={() => setRun((n) => n + 1)}>{rerun}</button></div>}
        </div>
      </Panel>
      <div className="grid gap-4">
        {out?.error && <ErrorNote>{out.error}</ErrorNote>}
        {out?.res && <Result res={out.res} name={name} />}
        {!out && <Panel title="Result"><p className="text-muted text-sm">{Object.keys(errors).length ? "Fix the highlighted number to see the result." : "Fill in the numbers on the left to see the result."}</p></Panel>}
      </div>
    </div>
  );
}
