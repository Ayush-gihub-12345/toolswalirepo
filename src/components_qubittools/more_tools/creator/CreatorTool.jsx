"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CopyButton, ErrorNote } from "../../kit.jsx";
import { saveBlob } from "../../utils.js";
import DataTable from "../DataTable";
import { fieldClass, labelClass } from "../ui/field-styles.js";
import { GooglePreview, SharePreview } from "./Previews";

// One screen for the YouTube and SEO tools that take a few fields and give an answer. A tool is described like this:
//   { fields: [{ k, l, t, d, eg, o, hint }], go: "Check", run: async (values, step) => [blocks] }
//   t: text (default), long, num, date, check, pick (o: ["A", ...] or [["a", "Label"], ...]). d is the starting value, eg
//   the value "Load example" puts in. live: true works the answer out while typing, without a button.
// The blocks an answer can hold: facts, table, text, list, checks, images, links, note, google, share.
const csvCell = (v) => { const s = String(v?.t ?? v ?? ""); return /[",\n]/.test(s) || /^[=+@-]/.test(s) ? `"${(/^[=+@-]/.test(s) && Number.isNaN(Number(s)) ? `'${s}` : s).replace(/"/g, '""')}"` : s; };
export const csvOf = (head, rows) => [head, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
const saveText = (text, name) => saveBlob(new Blob([name.endsWith(".csv") ? `\ufeff${text}` : text], { type: "text/plain;charset=utf-8" }), name);
const safe = (href) => (/^https?:\/\//i.test(href || "") ? href : undefined);
const show = (v) => (v && typeof v === "object" && "t" in v ? (safe(v.href) ? <a href={v.href} target="_blank" rel="noopener nofollow" className="qt-link break-words">{v.t}</a> : v.t) : typeof v === "number" ? v.toLocaleString("en-US", { maximumFractionDigits: 2 }) : v);
const MARK = { good: ["✓", "Good", "text-[#15803d] dark:text-[#4ade80]"], warn: ["!", "Look at this", "text-[#b45309] dark:text-[#fbbf24]"], bad: ["✕", "Fix this", "text-[#b42318] dark:text-[#ff8a8a]"], info: ["i", "Note", "text-muted"] };

function Block({ b }) {
  const [all, setAll] = useState(false);
  const title = b.title && <h3 className="text-base font-bold">{b.title}</h3>;
  if (b.facts) return (
    <div>{title}
      <dl className={`grid gap-x-6 ${title ? "mt-2" : ""}`}>{b.facts.filter(([, v]) => v !== "" && v != null).map(([k, v]) => <div key={k} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 border-b border-[var(--line)] py-2.5 last:border-0"><dt className="text-muted text-sm">{k}</dt><dd className="min-w-0 break-words text-right font-semibold tabular-nums">{show(v)}</dd></div>)}</dl>
    </div>
  );
  if (b.table) {
    const { head, rows } = b.table, part = all ? rows : rows.slice(0, 50);
    return (
      <div className="min-w-0">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">{title || <span />}{b.file && rows.length > 0 && <button type="button" className="btn btn-soft btn-sm" onClick={() => saveText(csvOf(head, b.full || rows), b.file)}>Download CSV</button>}</div>
        {rows.length ? <DataTable columns={head.map((label, i) => ({ key: `c${i}`, label }))} rows={part.map((r) => Object.fromEntries(r.map((v, i) => [`c${i}`, show(v)])))} /> : <p className="text-muted text-sm">{b.empty || "Nothing to show."}</p>}
        {rows.length > part.length && <button type="button" className="btn btn-ghost btn-sm mt-3" onClick={() => setAll(true)}>Show all {rows.length}</button>}
      </div>
    );
  }
  if (b.text != null) return (
    <div className="min-w-0">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">{title || <span />}<span className="flex gap-2"><CopyButton text={b.text} />{b.file && <button type="button" className="btn btn-soft btn-sm" onClick={() => saveText(b.text, b.file)}>Download</button>}</span></div>
      <pre tabIndex={0} aria-label={b.title || "Result"} className={`max-h-[28rem] overflow-auto whitespace-pre-wrap break-words rounded-xl bg-[var(--surface-2)] p-4 text-sm leading-relaxed ${b.plain ? "font-sans" : "font-mono"}`}>{b.text}</pre>
    </div>
  );
  if (b.list) return (
    <div className="min-w-0">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">{title || <span />}{b.list.length > 0 && <span className="flex gap-2"><CopyButton text={b.list.join(b.join || "\n")} label="Copy all" />{b.file && <button type="button" className="btn btn-soft btn-sm" onClick={() => saveText(b.list.join("\r\n"), b.file)}>Download</button>}</span>}</div>
      {b.list.length ? <ul className={b.lines ? "grid gap-1.5" : "flex flex-wrap gap-2"}>{(all ? b.list : b.list.slice(0, 200)).map((x) => <li key={x} className={b.lines ? "rounded-lg bg-[var(--surface-2)] px-3 py-2 text-sm" : "max-w-full break-words rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1 text-sm"}>{x}</li>)}</ul> : <p className="text-muted text-sm">{b.empty || "Nothing found."}</p>}
      {!all && b.list.length > 200 && <button type="button" className="btn btn-ghost btn-sm mt-3" onClick={() => setAll(true)}>Show all {b.list.length}</button>}
    </div>
  );
  if (b.checks) {
    const n = (s) => b.checks.filter((c) => c[0] === s).length;
    return (
      <div>{title}
        <p className="text-muted mb-2 text-sm">{n("good")} good, {n("warn")} to look at, {n("bad")} to fix</p>
        <ul className="grid">{b.checks.map(([s, what, why]) => <li key={what} className="flex gap-3 border-b border-[var(--line)] py-2.5 last:border-0"><span className={`mt-0.5 w-4 shrink-0 text-center font-bold ${MARK[s][2]}`}><span aria-hidden>{MARK[s][0]}</span><span className="sr-only">{MARK[s][1]}: </span></span><span className="min-w-0"><b className="block text-sm">{what}</b>{why && <span className="text-muted block break-words text-sm">{why}</span>}</span></li>)}</ul>
      </div>
    );
  }
  if (b.images) return <div>{title}<ul className={`mt-2 grid gap-4 ${b.wide ? "" : "sm:grid-cols-2"}`}>{b.images.map((m) => <li key={m.src} className="min-w-0"><a href={safe(m.href) || m.src} target="_blank" rel="noopener nofollow" className="block"><img src={m.src} alt={m.alt || ""} loading="lazy" referrerPolicy="no-referrer" className="w-full rounded-xl border border-[var(--line)]" /><span className="mt-1.5 block break-words text-sm font-semibold">{m.t}</span></a>{m.s && <span className="text-muted block text-sm">{m.s}</span>}</li>)}</ul></div>;
  if (b.links) return <div>{title}<ul className="mt-2 grid gap-1.5 text-sm">{b.links.map(([t, href]) => <li key={href}><a href={safe(href)} target="_blank" rel="noopener nofollow" className="qt-link break-words">{t}</a></li>)}</ul></div>;
  if (b.page) return <div>{title}<iframe title={b.title || "Preview"} srcDoc={b.page} sandbox="" className="mt-2 h-[30rem] w-full rounded-xl border border-[var(--line)] bg-white" /></div>;
  if (b.google) return <GooglePreview {...b.google} />;
  if (b.share) return <SharePreview {...b.share} />;
  return <p className="text-muted text-sm leading-relaxed">{b.note}</p>;
}
export const Blocks = ({ blocks }) => <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6">{blocks.filter(Boolean).map((b, i) => <Block key={i} b={b} />)}</div>;

function Input({ f, value, set, base }) {
  const id = `${base}-${f.k}`, hint = f.hint ? `${id}-h` : undefined;
  if (f.t === "check") return <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={Boolean(value)} onChange={(e) => set(e.target.checked)} className="h-5 w-5 accent-[var(--tool)]" /> {f.l}</label>;
  const common = { id, value: value ?? "", onChange: (e) => set(e.target.value), className: `${fieldClass} w-full`, "aria-describedby": hint };
  return (
    <div>
      <label htmlFor={id} className={labelClass}>{f.l}{f.opt && <span className="text-muted font-normal"> (optional)</span>}</label>
      {f.t === "pick" ? <select {...common}>{f.o.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return <option key={v} value={v}>{l}</option>; })}</select>
        : f.t === "long" ? <textarea {...common} rows={f.rows || 6} placeholder={f.ph} spellCheck={!f.code} className={`${fieldClass} w-full resize-y leading-relaxed ${f.code ? "font-mono text-sm" : ""}`} />
          : <input {...common} type={f.t === "num" ? "number" : f.t === "date" ? "date" : "text"} inputMode={f.t === "num" ? "decimal" : undefined} step={f.t === "num" ? "any" : undefined} placeholder={f.ph} autoCapitalize="none" autoComplete="off" spellCheck={false} />}
      {f.hint && <p id={hint} className="text-muted mt-1 text-xs">{f.hint}</p>}
    </div>
  );
}

const start = (spec) => Object.fromEntries(spec.fields.map((f) => [f.k, f.d ?? (f.t === "check" ? false : f.t === "pick" ? (Array.isArray(f.o[0]) ? f.o[0][0] : f.o[0]) : "")]));

export default function CreatorTool({ spec }) {
  const base = useId(), run = useRef(0);
  const [v, setV] = useState(() => start(spec));
  const [got, setGot] = useState({ blocks: null, error: "", busy: false, step: "" });
  const work = async (values) => {
    const mine = ++run.current, now = () => run.current === mine;
    setGot((g) => ({ ...g, busy: !spec.live, error: "", step: "" }));
    try {
      const blocks = await spec.run(values, (step) => now() && setGot((g) => ({ ...g, step })));
      if (now()) setGot({ blocks, error: "", busy: false, step: "" });
    } catch (e) { if (now()) setGot({ blocks: null, error: e?.message || "That did not work. Please try again.", busy: false, step: "" }); }
  };
  useEffect(() => { if (spec.live) work(v); }, [v]); // eslint-disable-line react-hooks/exhaustive-deps
  const eg = spec.fields.some((f) => f.eg !== undefined);
  const example = () => { const next = { ...v, ...Object.fromEntries(spec.fields.filter((f) => f.eg !== undefined).map((f) => [f.k, f.eg])) }; setV(next); if (!spec.live) work(next); };
  const wide = spec.wide && got.blocks;
  return (
    <div className={`grid grid-cols-[minmax(0,1fr)] items-start gap-6 ${wide ? "" : "lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"}`}>
      <form className="card grid gap-4 p-5" onSubmit={(e) => { e.preventDefault(); work(v); }}>
        {spec.fields.filter((f) => !f.when || f.when(v)).map((f) => <Input key={f.k} f={f} value={v[f.k]} base={base} set={(x) => setV((o) => ({ ...o, [f.k]: x }))} />)}
        <div className="flex flex-wrap gap-2">
          {!spec.live && <button type="submit" className="btn btn-primary" disabled={got.busy}>{got.busy ? "Working…" : spec.go || "Check"}</button>}
          {eg && <button type="button" className="btn btn-ghost" disabled={got.busy} onClick={example}>Load example</button>}
        </div>
      </form>
      <div className="min-w-0" aria-live="polite" aria-busy={got.busy}>
        {got.busy ? <p className="text-muted py-8 text-center">{got.step || "Working…"}</p> : got.error ? <ErrorNote>{got.error}</ErrorNote> : got.blocks ? <Blocks blocks={got.blocks} /> : <p className="text-muted py-8 text-center">{spec.empty || "Your answer will show here."}</p>}
      </div>
    </div>
  );
}
