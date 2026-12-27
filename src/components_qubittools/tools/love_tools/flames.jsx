"use client";

import "./love.css";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { Field, Panel } from "../../kit.jsx";
import { FLAMES, flames, lettersOf } from "@/lib/qubit/love.js";

// FLAMES with the shared letters crossed out, one step at a time.
export function FlamesGame() {
  const [a, setA] = useState("Asha"), [b, setB] = useState("Rohan"), [step, setStep] = useState(99), timer = useRef(0), la = [...lettersOf(a)], lb = [...lettersOf(b)], ok = la.length > 0 && lb.length > 0;
  const outA = la.map(() => false), outB = lb.map(() => false);
  la.forEach((c, i) => { const j = lb.findIndex((x, k) => x === c && !outB[k]); if (j >= 0) { outA[i] = true; outB[j] = true; } });
  const r = ok ? flames(a, b) : null, order = [];
  if (r && r.count) { const pool = [...FLAMES]; let at = 0; while (pool.length > 1) { at = (at + r.count - 1) % pool.length; order.push(pool.splice(at, 1)[0]); if (at >= pool.length) at = 0; } } else if (r) FLAMES.forEach((x) => { if (x !== r.result) order.push(x); });
  useEffect(() => { clearInterval(timer.current); if (step < order.length) timer.current = setInterval(() => setStep((s) => s + 1), 600); return () => clearInterval(timer.current); }, [step, order.length]);
  const done = step >= order.length;
  return (
    <div className="grid gap-5">
      <Panel title="Two names"><div className="grid gap-4 sm:grid-cols-2">{[["First name", a, setA], ["Second name", b, setB]].map(([l, x, set]) => <Field key={l} label={l}><input className="input w-full" value={x} maxLength={40} onChange={(e) => { set(e.target.value); setStep(99); }} /></Field>)}</div><button type="button" className="btn btn-primary mt-4" disabled={!ok} onClick={() => setStep(0)}><Icon name="play" size={16} aria-hidden /> Play it step by step</button></Panel>
      {!ok ? <p className="text-muted card p-5 text-sm">Type two names with letters from A to Z.</p> : <><Panel title={`1. Cross out the letters they share: ${r.count} left`}><div className="grid gap-2">{[[la, outA], [lb, outB]].map(([l, o], k) => <p key={k} className="flex flex-wrap gap-1 uppercase">{l.map((c, i) => <span key={i} className="fl-c" data-out={o[i]}>{c}</span>)}</p>)}</div></Panel>
        <Panel title={r.count ? `2. Count ${r.count} round FLAMES until one is left` : "2. Nothing is left to count"}><ul className="flex flex-wrap gap-2">{FLAMES.map((f, i) => { const k = order.indexOf(f), out = k >= 0 && step > k; return <li key={f.letter} className="grid justify-items-center gap-1 text-xs font-semibold"><span className="fl-l" style={{ "--i": i }} data-out={out} data-win={done && f === r.result}>{f.letter}</span>{f.name || f.label}</li>; })}</ul><p className="mt-4 min-h-14 text-sm" aria-live="polite">{done ? <><b className="text-2xl" style={{ color: "var(--tool)" }}>{r.result.name || r.result.label}</b><br />{r.result.text}</> : "Counting..."}</p></Panel></>}
      <p className="text-muted text-xs">A school game from paper and pencil days. It is only for fun and says nothing about real people.</p>
    </div>
  );
}
