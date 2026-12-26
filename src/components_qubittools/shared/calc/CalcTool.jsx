"use client";

import { useEffect, useId, useMemo, useState } from "react";
import Icon from "@/components/Icon";
import { FILES } from "./files.js";
import { convert, unitsLike } from "./units.js";
import { OWN_MONEY, isBlank, readInput, run, show, showMoney, solveFor, startValues } from "./engine.js";
import { useCurrency } from "../more_tools/lib/currency-context.jsx";
import Loading from "../more_tools/Loading";
import DataTable from "../more_tools/DataTable";
import ResultActions from "../more_tools/ResultActions";
import Result from "../../Result.jsx";
import Working from "./Working.jsx";
import { working } from "./working.js";

const bare = (l) => l.replace(/\s*\([^)]*\)\s*$/, "");
const lower = (l) => bare(l).replace(/^[A-Z](?=[a-z])/, (x) => x.toLowerCase());
// Starting values that are facts of the page itself, such as a fridge's watts: these stay filled in. Every other box starts
// empty, with its starting value as a hint (CalcGate).
const FACTS = { "appliance-costs": /^Power$/, "garden-spacing": /^Between (plants|rows)$/, "tax-places": /^Local tax$/, biology: /^Days$/ };
const lastCalc = (def, args) => { try { return def.calc(args)[0]; } catch { return NaN; } };

/** One of the calculators in calculators/*.calc: a field for each value, units you can switch, and "Solve for" to run the
 *  formula backwards. The answer follows as you type. */
export default function CalcTool({ id, file }) {
  const uid = useId();
  const { currency, curSymbol } = useCurrency();
  const [def, setDef] = useState(null);
  const [failed, setFailed] = useState(false);
  const [values, setValues] = useState({});
  const [units, setUnits] = useState({});
  const [find, setFind] = useState(""); // the input being solved for; "" works out the answer as usual
  const [goal, setGoal] = useState("");
  useEffect(() => {
    let on = true;
    FILES[file]().then((m) => { if (on) { const d = m.default[id]; setDef(d); setValues(startValues(d)); setUnits(d.units || {}); } }).catch(() => on && setFailed(true));
    return () => { on = false; };
  }, [id, file]);

  const answer = useMemo(() => {
    if (!def) return null;
    const empty = def.in.filter((i) => i.k !== find && !i.opt && (i.t === "num" ? !Number.isFinite(parseFloat(values[i.k])) : i.t !== "pick" && isBlank(values[i.k])));
    if (find && !Number.isFinite(parseFloat(goal))) empty.push(def.out[0]);
    if (empty.length) return { ask: empty.map((i) => lower(i.l)) };
    try {
      const args = Object.fromEntries(def.in.map((i) => [i.k, readInput(i, values[i.k], units[i.k])]));
      if (find) {
        const o = def.out[0], x = solveFor(def, args, find, convert(parseFloat(goal), units[o.k] || o.u, o.u));
        if (!Number.isFinite(x)) return { error: "No value fits. Check the numbers you entered." };
        const i = def.in.find((n) => n.k === find);
        return { args: { ...args, [find]: x }, list: [{ k: i.k, l: i.l, u: i.u, v: x }, ...run(def, { ...args, [find]: x }).slice(1)] };
      }
      const got = run(def, args);
      if (!got.length || got.every((o) => typeof o.v === "number" && Number.isNaN(o.v))) return { error: "These values have no answer. Check the numbers you entered." };
      return { args, list: got };
    } catch (e) { return { error: e.message || "These values could not be worked out." }; }
  }, [def, values, units, find, goal]);

  const steps = useMemo(() => {
    if (!def || !answer?.args) return null;
    const key = find ? def.out[0].k : answer.list[0].k; let seen = null;
    try { def.calc(answer.args, (all) => { seen = all; }); return seen && working(def, answer.args, seen, key); } catch { return null; }
  }, [def, answer, find]);

  if (failed) return <p className="text-sm text-[#dc2626]">The calculator could not be loaded. Check your connection and reload the page.</p>;
  if (!def) return <Loading />;

  const set = (k, v) => setValues((o) => ({ ...o, [k]: v }));
  const unitText = (u) => (OWN_MONEY[u] ? u : (u || "").replace("$", curSymbol));
  const text = (o) => {
    if (typeof o.v !== "number") return String(o.v).replace(/\$(?=\d)/g, curSymbol);
    if (Number.isNaN(o.v)) return "No answer";
    if (o.u === "$" || OWN_MONEY[o.u]) return showMoney(o.v, OWN_MONEY[o.u] || curSymbol);
    const u = units[o.k] || o.u;
    return `${show(convert(o.v, o.u, u))}${u ? `${/^[%°]/.test(u) ? "" : " "}${unitText(u)}` : ""}`;
  };
  const pickUnit = (o, isInput) => {
    const all = unitsLike(o.u);
    if (all.length < 2) return null;
    const now = units[o.k] || o.u;
    const change = (u) => {
      // Switching the unit of a field keeps the amount the same: 1 m becomes 100 cm.
      if (isInput && Number.isFinite(parseFloat(values[o.k]))) set(o.k, String(Number(convert(parseFloat(values[o.k]), now, u).toPrecision(8))));
      if (!isInput && find && o.k === def.out[0].k && Number.isFinite(parseFloat(goal))) setGoal(String(Number(convert(parseFloat(goal), now, u).toPrecision(8))));
      setUnits((x) => ({ ...x, [o.k]: u }));
    };
    return <select aria-label={`Unit for ${lower(o.l)}`} value={now} onChange={(e) => change(e.target.value)} className="input !w-auto max-w-28 shrink-0 !px-2.5 text-sm">{all.map((u) => <option key={u}>{u}</option>)}</select>;
  };
  const solveList = def.solve || [];
  const chooseFind = (k) => {
    const args = Object.fromEntries(def.in.map((i) => [i.k, readInput(i, values[i.k], units[i.k])])), v = lastCalc(def, args), o = def.out[0];
    if (k && !find) setGoal(Number.isFinite(v) ? String(Number(convert(v, o.u, units[o.k] || o.u).toPrecision(8))) : "");
    if (!k && find && answer?.list) { const i = def.in.find((n) => n.k === find); set(find, String(Number(convert(answer.list[0].v, i.u, units[find] || i.u).toPrecision(8)))); }
    setFind(k);
  };
  const reset = () => { setFind(""); setUnits(def.units || {}); setValues(startValues(def)); };
  const clear = () => { setGoal(""); setValues((o) => Object.fromEntries(def.in.map((i) => [i.k, i.t === "pick" ? o[i.k] : ""]))); };

  const field = (i, value, onChange) => {
    const fid = `${uid}-${i.k}`, unit = i.t === "num" || i === def.out[0] ? pickUnit(i, i !== def.out[0]) : null;
    return (
      <div key={i.k} data-keep={FACTS[file]?.test(i.l) ? "" : undefined}>
        <label htmlFor={fid} className="mb-1.5 block text-sm font-semibold">{i.l}{i.opt && <span className="ms-1.5 font-normal text-muted">(optional)</span>}</label>
        {i.t === "pick" ? (
          <span className="relative block">
            <select id={fid} value={value} onChange={(e) => onChange(e.target.value)} className="input appearance-none pe-10">{i.o.map(([o]) => <option key={o}>{o}</option>)}</select>
            <Icon name="chevronDown" size={16} className="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-muted" />
          </span>
        ) : i.t === "long" || i.t === "list" ? (
          <textarea id={fid} rows={i.t === "list" ? 3 : 5} value={value} onChange={(e) => onChange(e.target.value)} inputMode={i.t === "list" ? "text" : undefined} className="input min-h-20 resize-y" spellCheck={false} />
        ) : i.t === "date" || i.t === "time" || i.t === "text" ? (
          <input id={fid} type={i.t === "text" ? "text" : i.t} value={value} onChange={(e) => onChange(e.target.value)} className="input" />
        ) : (
          <div className="flex gap-2">
            <span className="relative block min-w-0 flex-1">
              <input id={fid} type="number" step="any" inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} className={`input ${!unit && i.u ? "pe-16" : ""}`} />
              {!unit && i.u && <span className="pointer-events-none absolute end-4 top-1/2 max-w-24 -translate-y-1/2 truncate text-sm text-muted">{unitText(i.u)}</span>}
            </span>
            {unit}
          </div>
        )}
      </div>
    );
  };

  // What went in, as it was typed, and in the formula's own unit when that is another one.
  const given = (i) => {
    const v = answer.args[i.k];
    if (i.t !== "num") return [i.l, i.t === "pick" ? values[i.k] || i.o[0][0] : String(values[i.k])];
    const u = units[i.k] || i.u, here = text({ ...i, v });
    return [bare(i.l), u !== i.u && i.u !== "$" && !OWN_MONEY[i.u] ? `${here} = ${show(v)}${/^[%°]/.test(i.u) ? "" : " "}${unitText(i.u)}` : here];
  };
  const stepText = (s) => { const o = def.out.find((x) => x.k === s.k); return text(o ? { ...o, v: s.value } : { v: s.value }); };
  const [top, ...rest] = answer?.list || [];
  const long = (o) => typeof o.v === "string" && (o.v.includes("\n") || o.v.length > 60);
  const money = [...def.in, ...def.out].some((i) => i.u === "$");
  return (
    <div>
      {money && <p className="mb-4 text-sm text-muted">Amounts are in <b className="text-[var(--fg)]">{currency}</b>. To change it, pick your country in Preferences.</p>}
      <div className="qt-flow">
        {def.in.length > 0 && (
          <section aria-label="Your values" className="card qt-ask">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <h2 className="me-auto text-lg font-bold">Your details</h2>
              <button type="button" className="btn btn-soft btn-sm" onClick={reset}>Load example</button>
              <button type="button" className="btn btn-soft btn-sm" onClick={clear}>Clear</button>
            </div>
            <div className="qt-fields">
              {solveList.length > 0 && (
                <div>
                  <label htmlFor={`${uid}-find`} className="mb-1.5 block text-sm font-semibold">Solve for</label>
                  <span className="relative block">
                    <select id={`${uid}-find`} value={find} onChange={(e) => chooseFind(e.target.value)} className="input appearance-none pe-10">
                      <option value="">{def.out[0].l}</option>
                      {solveList.map((k) => <option key={k} value={k}>{def.in.find((i) => i.k === k).l}</option>)}
                    </select>
                    <Icon name="chevronDown" size={16} className="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-muted" />
                  </span>
                </div>
              )}
              {find && field(def.out[0], goal, setGoal)}
              {def.in.filter((i) => i.k !== find).map((i) => field(i, values[i.k] ?? "", (v) => set(i.k, v)))}
            </div>
          </section>
        )}
        <Result actions={top && <ResultActions result={Object.fromEntries([top, ...rest].filter((o) => o.k !== "table").map((o) => [o.l, text(o)]))} name={id} />}>
          {answer?.ask ? <p className="text-sm text-muted">Fill in {answer.ask.join(", ")} to see the answer.</p>
            : answer?.error ? <p className="text-sm font-semibold text-[#dc2626]">{answer.error}</p>
              : top && (
                <div className="qt-sheet">
                  {top.k === "table" ? null : (
                    <div className="qt-lead">
                      <div className="flex items-center justify-between gap-3"><p>{top.l}</p>{typeof top.v === "number" && pickUnit(top, !!find)}</div>
                      <p className={`whitespace-pre-wrap text-[var(--tool)] ${long(top) ? "text-lg" : "text-4xl"}`}>{text(top)}</p>
                    </div>
                  )}
                  {rest.some((o) => o.k !== "table") && (
                    <dl className="qt-facts">
                      {rest.filter((o) => o.k !== "table").map((o) => (long(o) ? (
                        <div key={o.k} className="qt-fact qt-long"><dt>{o.l}</dt><dd>{text(o)}</dd></div>
                      ) : (
                        <div key={o.k} className="qt-fact"><dt>{o.l}</dt><dd>{text(o)}</dd></div>
                      )))}
                    </dl>
                  )}
                  {[top, ...rest].filter((o) => o.k === "table").map((o) => <DataTable key="table" title={o.l} columns={o.v.columns} rows={o.v.rows} />)}
                </div>
              )}
          {def.note && <p className="mt-4 border-t border-[var(--line)] pt-4 text-sm leading-relaxed text-muted">{def.note}</p>}
        </Result>
        {steps && <Working intro={find ? `The formula was run backwards to find ${lower(def.in.find((i) => i.k === find).l)}. Putting it back in gives your answer:` : ""} given={def.in.filter((i) => steps.used.includes(i.k)).map((i) => { const [l, v] = given(i); return [steps.letters ? `${l} (${i.k})` : l, v]; })} steps={steps.steps.map((s) => ({ ...s, text: stepText(s) }))} />}
      </div>
    </div>
  );
}
