"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CopyButton, ErrorNote } from "../../../kit.jsx";
import { saveBlob } from "../../../utils.js";
import Result, { Waiting } from "../../../Result.jsx";
import DataTable from "../DataTable";
import OlderWorking from "../../calc/OlderWorking.jsx";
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

const Head = ({ title, children }) => (title || children) && <div className="qt-block-head">{title ? <h3>{title}</h3> : <span />}{children && <span className="flex flex-wrap gap-2">{children}</span>}</div>;
const Save = ({ name, text }) => name && <button type="button" className="btn btn-soft btn-sm" onClick={() => saveText(text(), name)}>Download{name.endsWith(".csv") ? " CSV" : ""}</button>;
const More = ({ n, onClick }) => <button type="button" className="btn btn-ghost btn-sm mt-3" onClick={onClick}>Show all {n}</button>;
const isNumber = (v) => typeof v === "number" || /^[-+]?[$€£₹]?\d[\d,.:]*\s?[%KMB]?$/.test(String(v?.t ?? v));

/** Long text opens to its full length on the page, instead of scrolling inside a small box. */
function Text({ b }) {
  const long = b.text.length > 1200 || b.text.split("\n").length > 18, [open, setOpen] = useState(false);
  if (b.plain && b.text.length < 120 && !b.text.includes("\n")) return <p className="break-words text-xl font-bold leading-snug">{b.text}</p>;
  return (
    <>
      <pre className={`qt-text ${b.plain ? "font-sans" : "qt-code"} ${long && !open ? "qt-folded" : ""}`}>{b.text}</pre>
      {long && <button type="button" aria-expanded={open} className="btn btn-ghost btn-sm mt-3" onClick={() => setOpen(!open)}>{open ? "Show less" : "Show all of it"}</button>}
    </>
  );
}

function Block({ b, lead }) {
  const [all, setAll] = useState(false);
  if (b.facts) {
    const facts = b.facts.filter(([, v]) => v !== "" && v != null), top = lead && !b.title && facts.length && isNumber(facts[0][1]) ? facts[0] : null;
    return (
      <div className="qt-sheet"><Head title={b.title} />
        {top && <div className="qt-lead"><p>{top[0]}</p><p className="text-4xl text-[var(--tool)]">{show(top[1])}</p></div>}
        <dl className="qt-facts">{facts.slice(top ? 1 : 0).map(([k, v]) => <div key={k} className={`qt-fact ${String(v?.t ?? v).length > 48 ? "qt-long" : ""}`}><dt>{k}</dt><dd>{show(v)}</dd></div>)}</dl>
      </div>
    );
  }
  if (b.table) {
    const { head, rows } = b.table, part = all ? rows : rows.slice(0, 50);
    return (
      <div><Head title={b.title}>{b.file && rows.length > 0 && <Save name={b.file} text={() => csvOf(head, b.full || rows)} />}</Head>
        {rows.length ? <DataTable columns={head.map((label, i) => ({ key: `c${i}`, label }))} rows={part.map((r) => Object.fromEntries(r.map((v, i) => [`c${i}`, show(v)])))} /> : <p className="text-muted">{b.empty || "Nothing to show."}</p>}
        {rows.length > part.length && <More n={rows.length} onClick={() => setAll(true)} />}
      </div>
    );
  }
  if (b.text != null) return <div><Head title={b.title}><CopyButton text={b.text} /><Save name={b.file} text={() => b.text} /></Head><Text key={b.text} b={b} /></div>;
  if (b.list) return (
    <div><Head title={b.title}>{b.list.length > 0 && <><CopyButton text={b.list.join(b.join || "\n")} label="Copy all" /><Save name={b.file} text={() => b.list.join("\r\n")} /></>}</Head>
      {b.list.length ? <ul className={b.lines ? "qt-lines" : "flex flex-wrap gap-2"}>{(all ? b.list : b.list.slice(0, 200)).map((x) => <li key={x} className={b.lines ? "" : "qt-word"}>{x}</li>)}</ul> : <p className="text-muted">{b.empty || "Nothing found."}</p>}
      {!all && b.list.length > 200 && <More n={b.list.length} onClick={() => setAll(true)} />}
    </div>
  );
  if (b.checks) {
    // What needs fixing comes first.
    const kinds = ["bad", "warn", "good", "info"], n = (s) => b.checks.filter((c) => c[0] === s).length;
    return (
      <div><Head title={b.title} />
        <dl className="qt-facts mb-4">{[["bad", "To fix"], ["warn", "To look at"], ["good", "Good"]].map(([s, l]) => <div key={s} className="qt-fact"><dt>{l}</dt><dd className={`!text-2xl ${n(s) ? MARK[s][2] : "text-muted"}`}>{n(s)}</dd></div>)}</dl>
        <ul className="grid">{kinds.flatMap((k) => b.checks.filter((c) => c[0] === k)).map(([s, what, why], i) => <li key={`${what}${i}`} className="flex gap-3 border-b border-[var(--line)] py-3 last:border-0 last:pb-0"><span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-current text-xs font-extrabold ${MARK[s][2]}`}><span aria-hidden>{MARK[s][0]}</span><span className="sr-only">{MARK[s][1]}: </span></span><span className="min-w-0"><b className="block">{what}</b>{why && <span className="text-muted block max-w-[75ch] break-words text-sm">{why}</span>}</span></li>)}</ul>
      </div>
    );
  }
  if (b.images) return <div><Head title={b.title} /><ul className={`grid gap-5 ${b.wide ? "" : "sm:grid-cols-2 lg:grid-cols-3"}`}>{b.images.map((m) => <li key={m.src} className="min-w-0"><a href={safe(m.href) || m.src} target="_blank" rel="noopener nofollow" className="block"><img src={m.src} alt={m.alt || ""} loading="lazy" referrerPolicy="no-referrer" className="w-full rounded-xl border border-[var(--line)]" /><span className="mt-1.5 block break-words text-sm font-semibold">{m.t}</span></a>{m.s && <span className="text-muted block text-sm">{m.s}</span>}</li>)}</ul></div>;
  if (b.links) return <div><Head title={b.title} /><ul className="grid gap-2 sm:grid-cols-2">{b.links.map(([t, href]) => <li key={href}><a href={safe(href)} target="_blank" rel="noopener nofollow" className="qt-link break-words">{t}</a></li>)}</ul></div>;
  if (b.page) return <div><Head title={b.title} /><iframe title={b.title || "Preview"} srcDoc={b.page} sandbox="" className="h-[30rem] w-full rounded-xl border border-[var(--line)] bg-white" /></div>;
  if (b.google) return <GooglePreview {...b.google} />;
  if (b.share) return <SharePreview {...b.share} />;
  return <div><p className="text-muted max-w-[75ch] leading-relaxed">{b.note}</p></div>;
}
/** Every part of an answer on one sheet, each under a thin line. */
export const Blocks = ({ blocks, title }) => <Result title={title}><div className="qt-blocks">{blocks.filter(Boolean).map((b, i) => <Block key={i} b={b} lead={i === 0} />)}</div></Result>;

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

// Fields for the working: numbers as numbers, choices with the words shown for them.
const typed = (v) => Object.fromEntries(Object.entries(v).map(([k, x]) => [k, String(x).trim() !== "" && Number.isFinite(Number(x)) ? Number(x) : x === "" ? 0 : x]));
const named = (f) => ({ k: f.k, l: f.l, u: /%/.test(f.l) ? "%" : "", names: f.t === "pick" && Array.isArray(f.o[0]) ? Object.fromEntries(f.o) : undefined });

export default function CreatorTool({ spec, id }) {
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
  const eg = spec.fields.some((f) => f.eg !== undefined || (f.t !== "check" && f.t !== "pick" && f.d));
  // The example is the starting values with each field’s own example on top.
  const example = () => { const next = { ...start(spec), ...Object.fromEntries(spec.fields.filter((f) => f.eg !== undefined).map((f) => [f.k, f.eg])) }; setV(next); press(next); };
  // A long form pushes the answer off the screen, so a button press brings it into view.
  const out = useRef(null), pressed = useRef(false);
  useEffect(() => {
    if (!pressed.current || got.busy || !got.blocks) return;
    pressed.current = false;
    if (out.current.getBoundingClientRect().top > window.innerHeight * 0.6) out.current.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [got]);
  const press = (values) => { pressed.current = true; work(values); };
  const fields = spec.fields.filter((f) => !f.when || f.when(v)), bar = fields.length === 1 && !["long", "check"].includes(fields[0].t);
  return (
    <div className="qt-flow">
      <form className={`card qt-ask ${bar ? "qt-bar" : "grid gap-5"}`} onSubmit={(e) => { e.preventDefault(); press(v); }}>
        <div className={bar ? "" : "qt-fields"}>{fields.map((f) => <Input key={f.k} f={f} value={v[f.k]} base={base} set={(x) => setV((o) => ({ ...o, [f.k]: x }))} />)}</div>
        {(!spec.live || eg) && <div className={`qt-go ${bar ? "mt-4" : ""}`}>
          {!spec.live && <button type="submit" className="btn btn-primary" disabled={got.busy}>{got.busy ? "Working…" : spec.go || "Check"}</button>}
          {eg && <button type="button" className="btn btn-ghost" disabled={got.busy} onClick={example}>Load example</button>}
        </div>}
      </form>
      <div ref={out} className="qt-under min-w-0" aria-live="polite" aria-busy={got.busy}>
        {got.busy ? <Waiting>{got.step || "Working…"}</Waiting> : got.error ? <ErrorNote>{got.error}</ErrorNote> : got.blocks ? <Blocks blocks={got.blocks} /> : <Waiting>{spec.empty || "Your answer will show here."}</Waiting>}
      </div>
      {id && got.blocks && !got.busy && !got.error && <OlderWorking id={id} inputs={spec.fields.map(named)} values={typed(v)} results={JSON.stringify(got.blocks)} />}
    </div>
  );
}
