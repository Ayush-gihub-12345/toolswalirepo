"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { CopyButton, ErrorNote, Panel, ResultCard, Segmented, Slider } from "../kit.jsx";
import { BERTRAND_CHORD_METHODS, bertrandChordSample, bertrandChordStats, bertrandChordToCsv, bertrandChordToJson, fmtNum, fmtPct } from "@/lib/qubit/stats.js";

// Bertrand's paradox: "pick a random chord of a circle: how likely is it longer than the side of the inscribed triangle?"
// Three natural ways of picking give 1/3, 1/2 and 1/4. Everything runs in this browser: nothing is uploaded.

const Note = ({ children }) => <p className="text-muted text-xs">{children}</p>;
const TRIALS = [10000, 100000, 1000000];
const SIZE = 360;

function drawChords(canvas, chords) {
  const g = canvas.getContext("2d");
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = SIZE * dpr;
  canvas.height = SIZE * dpr;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const css = getComputedStyle(canvas);
  const line = css.getPropertyValue("--line").trim() || "#8884";
  const R = SIZE / 2 - 12;
  const c = SIZE / 2;
  g.clearRect(0, 0, SIZE, SIZE);
  // The circle, the inscribed equilateral triangle and the inner circle of radius R/2 that decides "long".
  g.lineWidth = 1.5;
  g.strokeStyle = line;
  g.beginPath(); g.arc(c, c, R, 0, Math.PI * 2); g.stroke();
  g.setLineDash([4, 4]);
  g.beginPath(); g.arc(c, c, R / 2, 0, Math.PI * 2); g.stroke();
  g.setLineDash([]);
  g.beginPath();
  for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3; const x = c + R * Math.cos(a); const y = c + R * Math.sin(a); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
  g.closePath(); g.stroke();
  g.lineWidth = 1;
  for (const k of chords) {
    g.strokeStyle = k.isLong ? "rgba(22,163,74,.55)" : "rgba(229,72,77,.35)";
    g.beginPath(); g.moveTo(c + k.x1 * R, c + k.y1 * R); g.lineTo(c + k.x2 * R, c + k.y2 * R); g.stroke();
  }
}

function ChordCanvas({ chords, label }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) drawChords(ref.current, chords); }, [chords]);
  return <canvas ref={ref} role="img" aria-label={label} className="mx-auto block rounded-xl border border-[var(--line)]" style={{ width: "100%", maxWidth: SIZE, aspectRatio: "1" }} />;
}

export function BertrandParadox() {
  const [method, setMethod] = useState("endpoints");
  const [count, setCount] = useState(60);
  const [seed, setSeed] = useState(0);
  const [trials, setTrials] = useState(100000);
  const [sims, setSims] = useState({});
  const [busy, setBusy] = useState(false);
  const [exported, setExported] = useState(null);
  const [err, setErr] = useState("");

  const m = BERTRAND_CHORD_METHODS.find((x) => x.id === method);
  const chords = useMemo(() => bertrandChordSample(method, count, 1), [method, count, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const longNow = chords.filter((c) => c.isLong).length;

  const runOne = useCallback((id, n) => ({ id, ...bertrandChordStats(id, n, 1) }), []);
  const run = async (ids) => {
    setBusy(true); setErr(""); setExported(null);
    try {
      await new Promise((r) => setTimeout(r, 30)); // let the button show "Running"
      const next = { ...sims };
      for (const id of ids) { next[id] = runOne(id, trials); await new Promise((r) => setTimeout(r)); }
      setSims(next);
    } catch (e) { setErr(String(e.message || e)); }
    setBusy(false);
  };

  const done = BERTRAND_CHORD_METHODS.filter((x) => sims[x.id]);
  const payload = () => ({
    visualSampleSize: count,
    simulations: done.map((x) => ({ method: x.id, label: x.label, fraction: x.fraction, theoretical: x.theoretical, empirical: sims[x.id].ratio, longCount: sims[x.id].long, trials: sims[x.id].trials })),
  });
  const download = (kind) => {
    if (!done.length) return;
    const body = kind === "csv" ? bertrandChordToCsv(payload()) : bertrandChordToJson(payload());
    setExported({ blob: new Blob([body], { type: kind === "csv" ? "text/csv" : "application/json" }), name: `bertrand-chords.${kind}`, extra: `${done.length} method${done.length === 1 ? "" : "s"}` });
  };
  const summary = done.map((x) => `${x.label}: ${fmtPct(sims[x.id].ratio)} (theory ${x.fraction})`).join(" · ");

  return (
    <div className="grid gap-4">
      <Panel title="Pick a random chord, three ways">
        <div className="grid gap-4">
          <p className="text-sm">A chord is <strong>long</strong> when it is longer than the side of the equilateral triangle drawn inside the circle. How likely is a random chord to be long? The answer depends on what "random" means.</p>
          <Segmented label="Way of picking" value={method} onChange={(v) => { setMethod(v); setSeed((s) => s + 1); }} options={BERTRAND_CHORD_METHODS.map((x) => ({ value: x.id, label: `${x.label} (${x.fraction})` }))} />
          <p className="text-sm">{m.description}</p>
        </div>
      </Panel>

      <Panel title="See it">
        <div className="grid items-start gap-4 md:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
          <ChordCanvas chords={chords} label={`${count} random chords picked by ${m.label}. Long chords are green, short chords are red.`} />
          <div className="grid gap-3">
            <div className="flex items-center justify-between gap-3 text-sm"><span className="font-semibold">Chords drawn</span><Slider value={count} onChange={(v) => setCount(v)} min={10} max={400} step={10} /></div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn btn-soft btn-sm" onClick={() => setSeed((s) => s + 1)}><Icon name="refresh" size={14} /> Draw again</button>
            </div>
            <dl className="grid gap-2 sm:grid-cols-3">
              <div className="card p-3"><dt className="text-muted text-xs">Long (green)</dt><dd className="text-lg font-bold tabular-nums">{longNow}</dd></div>
              <div className="card p-3"><dt className="text-muted text-xs">Short (red)</dt><dd className="text-lg font-bold tabular-nums">{chords.length - longNow}</dd></div>
              <div className="card p-3"><dt className="text-muted text-xs">Share long</dt><dd className="text-lg font-bold tabular-nums">{chords.length ? fmtPct(longNow / chords.length) : "–"}</dd></div>
            </dl>
            <Note>The dashed circle has half the radius. A chord is long exactly when its midpoint falls inside it. The three ways of picking put midpoints in very different places.</Note>
          </div>
        </div>
      </Panel>

      <Panel title="Run a simulation">
        <div className="grid gap-4">
          <Segmented label="Trials" value={trials} onChange={setTrials} options={TRIALS.map((n) => ({ value: n, label: n.toLocaleString() }))} />
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" disabled={busy} onClick={() => run([method])}><Icon name="play" size={15} /> {busy ? "Running…" : `Run ${m.label.toLowerCase()}`}</button>
            <button type="button" className="btn btn-soft" disabled={busy} onClick={() => run(BERTRAND_CHORD_METHODS.map((x) => x.id))}>Run all three</button>
            {done.length > 0 && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setSims({}); setExported(null); }}>Clear</button>}
          </div>
          <ErrorNote>{err}</ErrorNote>
          {done.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm tabular-nums">
                <thead><tr className="text-left"><th className="py-2 pr-3 font-semibold">Way of picking</th><th className="pr-3 text-right font-semibold">Theory</th><th className="pr-3 text-right font-semibold">Simulated</th><th className="pr-3 text-right font-semibold">Long chords</th><th className="text-right font-semibold">Trials</th></tr></thead>
                <tbody>{done.map((x) => (
                  <tr key={x.id} className="border-t border-[var(--line)]"><td className="py-1.5 pr-3">{x.label}</td><td className="pr-3 text-right">{x.fraction} = {fmtPct(x.theoretical)}</td><td className="pr-3 text-right font-semibold">{fmtPct(sims[x.id].ratio)}</td><td className="pr-3 text-right">{sims[x.id].long.toLocaleString()}</td><td className="text-right">{sims[x.id].trials.toLocaleString()}</td></tr>
                ))}</tbody>
              </table>
            </div>
          )}
          {done.length === 3 && <p className="text-sm font-semibold" role="status">Three valid answers to one question: {done.map((x) => fmtNum(sims[x.id].ratio, 3)).join(", ")}. That is the paradox.</p>}
        </div>
      </Panel>

      {done.length > 0 && (
        <Panel title="Download the report">
          <div className="grid gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className="btn btn-soft btn-sm" onClick={() => download("csv")}><Icon name="download" size={15} /> CSV report</button>
              <button type="button" className="btn btn-soft btn-sm" onClick={() => download("json")}><Icon name="download" size={15} /> JSON report</button>
              <CopyButton text={summary} label="Copy summary" />
            </div>
            {exported && <ResultCard title="Your report is ready" files={[exported]} onReset={() => setExported(null)} />}
          </div>
        </Panel>
      )}

      <Note>Why three answers? "Random chord" does not say how the randomness is spread. Random endpoints, random midpoints along a radius and random midpoints in the disc are different, equally natural rules, so they give 1/3, 1/2 and 1/4.</Note>
    </div>
  );
}
