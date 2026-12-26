"use client";

import "../../astro/panchang_tools/panchang.css";
import { useState } from "react";
import { CopyButton, Field, Panel } from "../../kit.jsx";
import { friendship, nameMatch } from "@/lib/qubit/name-match.js";

// Two games with two names: friendship and name compatibility. Nothing leaves this browser.

const ART = { "friendship-calculator": ["linear-gradient(135deg, #155e75, #0e7490 55%, #0f766e)", "Friendship"], "name-compatibility-calculator": ["linear-gradient(135deg, #9f1239, #be185d 55%, #7e22ce)", "Name match"] };

export function NamePair({ id }) {
  const friend = id === "friendship-calculator", [a, setA] = useState("Asha"), [b, setB] = useState("Rohan"), r = friend ? friendship(a, b) : nameMatch(a, b), [bg, word] = ART[id];
  return (
    <div className="grid gap-5">
      <Panel title="Two names"><div className="grid gap-4 sm:grid-cols-2"><Field label="First name"><input className="input w-full" value={a} maxLength={40} autoComplete="off" onChange={(e) => setA(e.target.value)} /></Field><Field label="Second name"><input className="input w-full" value={b} maxLength={40} autoComplete="off" onChange={(e) => setB(e.target.value)} /></Field></div></Panel>
      {!r ? <p className="text-muted card p-5 text-sm">Type two names with letters from A to Z.</p> : <>
        <section className="pn-hero" style={{ background: bg }} aria-live="polite"><p className="text-sm font-semibold opacity-90">{word}: {a.trim()} and {b.trim()}</p><p className="mt-1 text-5xl font-extrabold tabular-nums">{r.score}%</p><div className="pn-bar mt-3" key={r.score}><i style={{ width: `${r.score}%` }} /></div><p className="mt-3 text-lg font-bold">{r.title}</p>{r.idea && <p className="text-sm">{r.idea}</p>}</section>
        {friend ? <Panel title="How it is counted"><ul className="flex flex-wrap gap-2">{r.counts.map(([c, n], i) => <li key={i} className="pn-row grid justify-items-center rounded-xl border border-[var(--line)] px-3 py-2" style={{ "--i": i }}><b className="text-xl" style={{ color: n ? "var(--tool)" : undefined }}>{c}</b><span className="text-sm tabular-nums">{n}</span></li>)}</ul><p className="mt-3 text-sm">The letters of FRIENDS are counted in both names. The outer pairs are added until two digits are left, and that sets the score between 40 and 100.</p></Panel>
          : <Panel title="Three small checks"><ul className="grid gap-4 text-sm">{r.rows.map(([l, n, t], i) => <li key={l} className="pn-row" style={{ "--i": i }}><div className="flex justify-between gap-3 font-semibold"><span>{l}</span><span className="tabular-nums">{n}%</span></div><div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--surface-2)]"><div className="h-full rounded-full" style={{ width: `${n}%`, background: "var(--tool)" }} /></div><p className="text-muted mt-1">{t}</p></li>)}</ul></Panel>}
        <div><CopyButton text={`${word}: ${a.trim()} and ${b.trim()}, ${r.score}%. ${r.title}.`} label="Copy the result" /></div></>}
      <p className="text-muted text-xs">Only a game. It says nothing about real people, so be kind with the result.</p>
    </div>
  );
}
