"use client";

// A practical from start to report: choose the apparatus, do each step and read the instrument, work out the result,
// answer the viva. Progress is marked, and the finished report can be printed.
import { memo, useEffect, useState } from "react";
import "./vlab.css";
import { VLAB_TOOLS } from "@/lib/qubit-tools-vlab.js";
import { LABS } from "../simulator_tools/bench-specs.jsx";
import { Graph, useBench } from "../simulator_tools/bench-sim.jsx";
import { EXPERIMENTS, accepts, resultRight, shown } from "./experiments.js";
import Instrument from "./instruments.jsx";

const STAGES = ["Apparatus", "Experiment", "Result", "Viva", "Report"];
// The same order every time, but not "the right ones first".
const mixed = (list, seed) => list.map((x, i) => [Math.sin((i + 1) * 91.7 + seed), x]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
const fresh = { stage: 0, misses: 0, checked: false, picked: [], step: 0, rows: [], v: null, typed: "", note: "", tries: 0, slips: 0, done: false, result: "", resultOk: false, viva: {} };

// The moving picture keeps its own clock, so only it is drawn again on every frame and the buttons stay quick.
const Bench = memo(function Bench({ scene, v, built = 1 }) {
  const [t] = useBench(true);
  return <div className="vx-bench"><svg viewBox="0 0 600 360" role="img" aria-label="Lab bench" style={{ opacity: 0.12 + 0.88 * built }}>{scene(v, t)}</svg>{built < 1 && <p>Pick your apparatus to build the bench</p>}</div>;
});

function ObservationTable({ rows }) {
  if (!rows.length) return <p className="text-muted text-sm">Your readings will appear here.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="qt-table w-full text-left text-sm">
        <thead><tr>{rows[0].cells.map(([h]) => <th key={h} className="py-1.5 pr-3">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.cells.map(([h, c]) => <td key={h} className="py-1.5 pr-3 tabular-nums">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export default function VirtualLab({ id }) {
  const base = id.replace("-virtual-lab", ""), exp = EXPERIMENTS[base], bench = LABS[`${base}-simulator`], tool = VLAB_TOOLS.find((t) => t.id === id);
  const [s, setS] = useState(fresh);
  const put = (x) => setS((old) => ({ ...old, ...x }));
  useEffect(() => { setS(fresh); }, [id]);

  const step = exp.steps[s.step], v = s.v || step.v, read = shown(exp, s.step, v), ready = !step.adjust || s.done;
  // Only once every reading is in: several results use the last row.
  const truth = s.rows.length === exp.steps.length ? exp.result.value(s.rows) : NaN;
  const points = exp.plot ? s.rows.map((r) => exp.plot[2](r.v, r.r)) : [];
  const vivaRight = exp.viva.filter((x, i) => s.viva[i] === x.right).length;
  // Ten marks: apparatus and readings 5 (less a half for each slip), the result 2, the viva 3.
  const marks = Math.max(0, 5 - s.slips * 0.5) + (s.resultOk ? 2 : 0) + vivaRight;

  const have = exp.need.filter((x) => s.picked.includes(x)).length;
  // Works from the latest list, so quick taps are all counted.
  const toggle = (item) => setS((old) => ({ ...old, checked: false, note: "", picked: old.picked.includes(item) ? old.picked.filter((x) => x !== item) : [...old.picked, item] }));
  const checkApparatus = () => {
    const missing = exp.need.filter((x) => !s.picked.includes(x)), extra = s.picked.filter((x) => !exp.need.includes(x));
    if (!missing.length && !extra.length) put({ stage: 1, note: "", misses: 0 });
    else put({ slips: s.slips + 1, misses: s.misses + 1, checked: true, note: [extra.length && `Not needed here: ${extra.join(", ")}.`, missing.length && `Still missing ${missing.length} item${missing.length > 1 ? "s" : ""}.`].filter(Boolean).join(" ") });
  };
  const turn = (x) => {
    const next = { ...v, [step.adjust.k]: x };
    put({ v: next, done: false, note: "" });
  };
  const confirm = () => (step.adjust.ok(v) ? put({ done: true, note: "", misses: 0 }) : put({ note: step.adjust.hint(v), misses: s.misses + 1, slips: s.slips + 0.5 }));
  const enter = (typed) => {
    if (!accepts(read, typed)) return put({ typed, misses: s.misses + 1, note: read.kind === "choice" ? "Not quite. Look again and compare with what you know." : "That does not match the instrument. Check the small marks and read again.", slips: s.slips + 1 });
    const value = read.kind === "choice" ? read.answer : read.value;
    const rows = [...s.rows, { v, r: value, cells: exp.cols(v, value, s.step) }], last = s.step + 1 >= exp.steps.length;
    return put({ rows, step: last ? s.step : s.step + 1, stage: last ? 2 : 1, v: null, typed: "", note: "", misses: 0, done: false });
  };
  // Nobody should be stuck: after a few tries the position can be found for them, or the reading told.
  const findSpot = () => {
    const { k, min, max, step: by, ok } = step.adjust;
    for (let x = min; x <= max + by / 2; x += by) { const next = { ...v, [k]: Number(x.toFixed(2)) }; if (ok(next)) return put({ v: next, done: true, note: "", misses: 0, slips: s.slips + 1 }); }
    return undefined;
  };
  const checkResult = () => (resultRight(exp.result, truth, s.result) ? put({ resultOk: true, stage: 3, note: "" }) : put({ tries: s.tries + 1, note: "Not yet. Work through the rows once more." }));

  return (
    <div className="vx">
      <p className="vx-aim"><b>Aim</b> {tool.about}</p>
      <ol className="vx-steps">{STAGES.map((name, i) => <li key={name} data-on={i === s.stage || undefined} data-done={i < s.stage || undefined}><span>{i < s.stage ? "✓" : i + 1}</span>{name}</li>)}</ol>

      {s.stage === 0 && (
        <div className="vx-room">
        <Bench scene={bench.scene} v={exp.steps[0].v} built={have / exp.need.length} />
        <section className="vx-card">
          <h2>Set up your table</h2>
          <p className="text-muted text-sm">Tap everything you need for this practical, and nothing you do not.</p>
          <div className="vx-shelf">
            {mixed([...exp.need, ...exp.not], base.length).map((item) => (
              <button key={item} type="button" aria-pressed={s.picked.includes(item)} data-wrong={(s.checked && s.picked.includes(item) && !exp.need.includes(item)) || undefined} onClick={() => toggle(item)}>{item}</button>
            ))}
          </div>
          {s.note && <p role="alert" className="vx-note">{s.note}</p>}
          <button type="button" className="btn btn-primary btn-lg" onClick={checkApparatus}>Check apparatus and start</button>
          {s.misses >= 2 && <button type="button" className="btn btn-soft" onClick={() => put({ picked: exp.need, stage: 1, note: "", misses: 0 })}>Set it up for me</button>}
        </section>
        </div>
      )}

      {s.stage === 1 && (
        <div className="vx-room">
          <Bench scene={bench.scene} v={v} />
          <section className="vx-card">
            <p className="text-muted text-xs font-bold uppercase">Step {s.step + 1} of {exp.steps.length}</p>
            <p className="font-semibold">{step.say}</p>
            {step.adjust && !s.done && (
              <>
                <label className="grid gap-1.5 text-sm font-semibold"><span>{step.adjust.label}: <b className="tabular-nums">{v[step.adjust.k]}</b></span>
                  <input type="range" className="w-full accent-[var(--tool)]" min={step.adjust.min} max={step.adjust.max} step={step.adjust.step} value={v[step.adjust.k]} onChange={(e) => turn(Number(e.target.value))} />
                </label>
                <div className="flex gap-2">
                  <button type="button" className="btn btn-soft" aria-label="A little less" onClick={() => turn(Math.max(step.adjust.min, Number((v[step.adjust.k] - step.adjust.step).toFixed(2))))}>−</button>
                  <button type="button" className="btn btn-soft" aria-label="A little more" onClick={() => turn(Math.min(step.adjust.max, Number((v[step.adjust.k] + step.adjust.step).toFixed(2))))}>+</button>
                  <button type="button" className="btn btn-primary flex-1" onClick={confirm}>Stop here</button>
                </div>
                {step.adjust.meter && <div className="vx-level" aria-hidden><i style={{ width: `${Math.max(0, step.adjust.meter(v)) * 100}%` }} /></div>}
              </>
            )}
            {ready && (
              <>
                {read.kind !== "choice" && <Instrument read={read} />}
                {read.kind === "choice" ? (
                  <div className="grid gap-2"><p className="text-sm font-semibold">{read.label}</p><div className="flex flex-wrap gap-2">{read.options.map((o) => <button key={o} type="button" className="pill" onClick={() => enter(o)}>{o}</button>)}</div></div>
                ) : (
                  <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); enter(s.typed); }}>
                    <input className="input min-w-0 flex-1" inputMode="decimal" aria-label={`Your reading in ${read.unit}`} placeholder={`Your reading (${read.unit})`} value={s.typed} onChange={(e) => put({ typed: e.target.value })} />
                    <button type="submit" className="btn btn-primary">Write it down</button>
                  </form>
                )}
              </>
            )}
            {s.note && <p role="alert" className="vx-note">{s.note}</p>}
            {s.misses >= 3 && !ready && <button type="button" className="btn btn-soft" onClick={findSpot}>Find the position for me</button>}
            {s.misses >= 3 && ready && <button type="button" className="btn btn-soft" onClick={() => put({ note: `The answer is ${read.kind === "choice" ? read.answer : `${read.value} ${read.unit}`}.` })}>Show me the reading</button>}
          </section>
        </div>
      )}

      {s.stage >= 1 && s.stage < 4 && (
        <div className="vx-notes">
          <section className="vx-card"><h2>Observation table</h2><ObservationTable rows={s.rows} /></section>
          {points.length > 0 && <section className="vx-card"><h2>Graph</h2><Graph x={exp.plot[0]} y={exp.plot[1]} points={points} /></section>}
        </div>
      )}

      {s.stage === 2 && (
        <section className="vx-card">
          <h2>Work out the result</h2>
          <p className="font-semibold">{exp.result.ask}{exp.result.unit && ` (${exp.result.unit})`}?</p>
          <form className="flex max-w-md gap-2" onSubmit={(e) => { e.preventDefault(); checkResult(); }}>
            <input className="input min-w-0 flex-1" inputMode="decimal" aria-label="Your result" placeholder="Your answer" value={s.result} onChange={(e) => put({ result: e.target.value, note: "" })} />
            <button type="submit" className="btn btn-primary">Check</button>
          </form>
          {s.note && <p role="alert" className="vx-note">{s.note}</p>}
          {s.tries >= 1 && <p className="text-sm"><b>Method:</b> {exp.result.how}</p>}
          {s.tries >= 3 && <button type="button" className="btn btn-ghost btn-sm justify-self-start" onClick={() => put({ stage: 3, result: String(Number(truth.toFixed(3))), note: "" })}>Show the answer and go on (no marks for this part)</button>}
        </section>
      )}

      {s.stage === 3 && (
        <section className="vx-card">
          <h2>Viva questions</h2>
          {exp.viva.map((x, i) => (
            <fieldset key={x.ask} className="grid gap-2">
              <legend className="font-semibold">{i + 1}. {x.ask}</legend>
              <div className="flex flex-wrap gap-2">
                {mixed([x.right, ...x.wrong], i + base.length).map((o) => <button key={o} type="button" className="vx-option" disabled={s.viva[i] != null} data-mark={s.viva[i] != null && o === x.right ? "right" : s.viva[i] === o ? "wrong" : undefined} onClick={() => put({ viva: { ...s.viva, [i]: o } })}>{o}</button>)}
              </div>
            </fieldset>
          ))}
          <button type="button" className="btn btn-primary btn-lg justify-self-start" disabled={Object.keys(s.viva).length < exp.viva.length} onClick={() => put({ stage: 4 })}>See my report</button>
        </section>
      )}

      {s.stage === 4 && (
        <section className="vx-card vx-report">
          <header><h2>{tool.name} report</h2><p className="vx-mark"><b>{marks}</b> / 10</p></header>
          <p><b>Aim:</b> {tool.about}</p>
          <p><b>Apparatus:</b> {exp.need.join(", ")}.</p>
          <h3>Observations</h3>
          <ObservationTable rows={s.rows} />
          {points.length > 0 && <div className="max-w-md"><Graph x={exp.plot[0]} y={exp.plot[1]} points={points} /></div>}
          <p><b>Result:</b> {exp.result.ask}: {s.result} {exp.result.unit}{!s.resultOk && " (answer shown, not worked out)"}</p>
          <p><b>Method:</b> {exp.result.how}</p>
          <p><b>Viva:</b> {vivaRight} of {exp.viva.length} right. <b>Mistakes while working:</b> {Math.ceil(s.slips)}.</p>
          <p className="text-muted text-xs">A virtual practical with ideal models. It does not replace one done with real apparatus.</p>
          <div className="vx-hide-print flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" onClick={() => window.print()}>Print or save as PDF</button>
            <button type="button" className="btn btn-soft" onClick={() => setS(fresh)}>Do it again</button>
          </div>
        </section>
      )}
    </div>
  );
}
