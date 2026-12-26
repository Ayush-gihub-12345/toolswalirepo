"use client";

import { CopyButton, Panel } from "../../kit.jsx";

/** A table of names and values. */
export const Facts = ({ rows }) => (
  <dl className="grid gap-x-6 sm:grid-cols-2">
    {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-3 border-b border-[var(--line)] py-1.5 text-sm"><dt className="text-muted">{k}</dt><dd className="text-right font-semibold tabular-nums">{v}</dd></div>)}
  </dl>
);
export const Code = ({ title, text }) => (
  <Panel title={title}>
    <pre className="overflow-x-auto rounded-xl bg-[var(--surface-2)] p-3 font-mono text-sm whitespace-pre-wrap break-all">{text}</pre>
    <div className="mt-2"><CopyButton text={text} /></div>
  </Panel>
);
export const Num = ({ label, value, onChange, step = "any", min }) => (
  <label className="grid gap-1.5 text-sm"><span className="font-semibold">{label}</span><input className="input" type="number" inputMode="decimal" step={step} min={min} value={value} onChange={(e) => onChange(e.target.value)} /></label>
);
