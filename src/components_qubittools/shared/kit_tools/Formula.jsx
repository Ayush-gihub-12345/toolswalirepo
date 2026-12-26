"use client";

import { useState } from "react";
import { FORMULAS, GUIDES } from "@/lib/qubit-kits/formulas.js";
import { Field, Panel, textareaCls } from "../../kit.jsx";
import { Facts } from "./facts.jsx";

/** The small calculators of the jewellery, gem, map, hair and fitting kits: inputs on the left, answers on the right. */
export function Formula({ p }) {
  const f = FORMULAS[p.tool];
  const [values, setValues] = useState(() => Object.fromEntries(f.in.map((i) => [i.k, i.d])));
  const set = (k, v) => setValues((old) => ({ ...old, [k]: v }));
  let rows = [];
  let error = "";
  try { rows = f.out(values); } catch { error = "Check the values above: something could not be worked out."; }
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:items-start">
      <Panel title="Your figures">
        <div className="grid gap-3">
          {f.in.map((i) => (
            <Field key={i.k} label={i.u ? `${i.l} (${i.u})` : i.l}>
              {i.t === "pick" ? (
                <select className="input" value={values[i.k]} onChange={(e) => set(i.k, e.target.value)}>{i.o.map((o) => <option key={o}>{o}</option>)}</select>
              ) : i.t === "long" ? (
                <textarea className={textareaCls} value={values[i.k]} onChange={(e) => set(i.k, e.target.value)} spellCheck={false} />
              ) : (
                <input className="input" type="number" inputMode="decimal" step="any" value={values[i.k]} onChange={(e) => set(i.k, e.target.value)} />
              )}
            </Field>
          ))}
        </div>
      </Panel>
      <div className="grid gap-4">
        <Panel title="Answer" out>
          {error ? <p className="text-sm">{error}</p> : <Facts rows={rows.map(([l, v]) => [l, String(v).includes("\n") ? <span key={l} className="whitespace-pre-wrap">{v}</span> : v])} />}
        </Panel>
        {f.note && <p className="text-muted text-sm leading-relaxed">{f.note}</p>}
      </div>
    </div>
  );
}

/** A page that only has something to tell you, with nothing to work out. */
export function Guide({ p }) {
  const g = GUIDES[p.tool];
  return (
    <div className="grid gap-4">
      <Panel title="At a glance" out><Facts rows={g.rows} /></Panel>
      {g.note && <p className="text-muted text-sm leading-relaxed">{g.note}</p>}
    </div>
  );
}

/** Some pages in a group work something out and others only tell you; this picks whichever the page needs. */
export function FormulaOrGuide({ p }) {
  return GUIDES[p.tool] ? <Guide p={p} /> : <Formula p={p} />;
}
