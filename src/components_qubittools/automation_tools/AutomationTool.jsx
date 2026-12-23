"use client";

import { useEffect, useMemo, useState } from "react";
import CreatorTool from "../more_tools/creator/CreatorTool";
import { CopyButton, ErrorNote, Panel } from "../kit.jsx";
import { saveBlob } from "../utils.js";
import { RECIPES, STEPS, newStep, runSteps } from "@/lib/qubit/text-steps.js";
import { AUTOMATION } from "./automation-specs.js";
import "./automation.css";

export default function AutomationTool({ id }) { return <CreatorTool key={id} spec={AUTOMATION[id]} />; }

const KEY = "qubit-text-workflow", START = RECIPES["Clean a list"].map(([id, set]) => newStep(id, set)), SAMPLE = "banana\n Apple\n\ncherry\nbanana\nMango \n\napple";
const count = (t) => (t ? t.split("\n").length : 0);
/** A chain of steps that text runs through, kept in this browser. */
export function TextWorkflow() {
  const [text, setText] = useState(SAMPLE), [steps, setSteps] = useState(START), [ready, setReady] = useState(false), [open, setOpen] = useState(-1);
  useEffect(() => { try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (Array.isArray(s) && s.length && s.every((x) => STEPS[x?.id] && x.set)) setSteps(s); } catch { /* nothing kept */ } setReady(true); }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(steps)); } catch { /* not kept */ } }, [steps, ready]);
  const r = useMemo(() => runSteps(text, steps), [text, steps]);
  const change = (i, k, v) => setSteps(steps.map((s, j) => (j === i ? { ...s, set: { ...s.set, [k]: v } } : s))), move = (i, d) => { const l = [...steps], j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; setSteps(l); setOpen(-1); };
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap gap-2" aria-label="Ready-made workflows">{Object.entries(RECIPES).map(([n, l]) => <button key={n} type="button" className="pill" onClick={() => { setSteps(l.map(([id, set]) => newStep(id, set))); setOpen(-1); }}>{n}</button>)}</div>
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_1.1fr_1fr]">
        <Panel title={`Text in (${count(text)} lines)`}><textarea className="input min-h-72 w-full resize-y font-mono text-sm" value={text} onChange={(e) => setText(e.target.value)} aria-label="Text in" /><label className="btn btn-soft btn-sm mt-3 cursor-pointer">Open a text file<input type="file" accept=".txt,.csv,.md,.log,text/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setText(await f.text()); }} /></label></Panel>
        <ol className="wf">{steps.map((s, i) => { const [name, fields] = STEPS[s.id], o = r.out[i]; return (
          <li key={`${i}${s.id}`} className="wf-step card" data-bad={o?.error ? 1 : 0} style={{ "--i": i }}>
            <div className="flex items-center gap-2"><span className="wf-n">{i + 1}</span><b className="min-w-0 flex-1 text-sm">{name}</b><button type="button" className="btn btn-ghost btn-sm" onClick={() => move(i, -1)} disabled={!i} aria-label={`Move step ${i + 1} up`}>↑</button><button type="button" className="btn btn-ghost btn-sm" onClick={() => move(i, 1)} disabled={i === steps.length - 1} aria-label={`Move step ${i + 1} down`}>↓</button><button type="button" className="btn btn-ghost btn-sm" onClick={() => setSteps(steps.filter((_, j) => j !== i))} aria-label={`Remove step ${i + 1}`}>✕</button></div>
            {fields.length > 0 && <div className="mt-2 grid gap-2 sm:grid-cols-2">{fields.map(([k, d]) => <label key={k} className="grid gap-1 text-xs font-semibold">{k}{Array.isArray(d) ? <select className="input" value={s.set[k]} onChange={(e) => change(i, k, e.target.value)}>{d.map((x) => <option key={x}>{x}</option>)}</select> : <input className="input font-mono" value={s.set[k]} onChange={(e) => change(i, k, e.target.value)} />}</label>)}</div>}
            {o?.error ? <ErrorNote>{o.error}</ErrorNote> : o && <button type="button" className="text-muted mt-2 text-xs underline-offset-2 hover:underline" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>{count(o.text)} lines after this step</button>}
            {open === i && o?.text != null && <pre className="mt-2 max-h-36 overflow-auto rounded-lg bg-[var(--surface-2)] p-2 text-xs">{o.text.slice(0, 2000)}</pre>}
          </li>); })}
          <li className="wf-add"><select className="input" value="" onChange={(e) => { if (e.target.value) setSteps([...steps, newStep(e.target.value)]); }} aria-label="Add a step"><option value="">+ Add a step</option>{Object.entries(STEPS).map(([k, [n]]) => <option key={k} value={k}>{n}</option>)}</select></li>
        </ol>
        <Panel title={`Text out (${count(r.text)} lines)`}><pre className="min-h-72 max-h-[32rem] overflow-auto whitespace-pre-wrap break-words rounded-xl bg-[var(--surface-2)] p-3 text-sm" tabIndex={0} aria-label="Text out" aria-live="polite">{r.text}</pre><div className="mt-3 flex flex-wrap gap-2"><CopyButton text={r.text} /><button type="button" className="btn btn-soft btn-sm" onClick={() => saveBlob(new Blob([r.text], { type: "text/plain;charset=utf-8" }), "result.txt")}>Save</button><button type="button" className="btn btn-ghost btn-sm" onClick={() => setText(r.text)}>Use as input</button></div></Panel>
      </div>
      <p className="text-muted text-sm">Your steps are remembered in this browser, so next time you only paste the text. The text itself is not kept.</p>
    </div>
  );
}
