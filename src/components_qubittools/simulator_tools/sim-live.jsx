"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Panel, Slider, Toggle } from "../kit.jsx";
import { fmt } from "@/lib/qubit/probability.js";
import { lifeStep, lifePattern, lifeRandom, lifeCount, LIFE_PRESETS, pendulumStep, pendulumEnergy, pendulumPeriod } from "@/lib/qubit/sim.js";
import { sortMoves, applyMove, SORT_ALGOS } from "@/lib/qubit/sim-systems.js";
import { LinePlot } from "./sim-plots.jsx";

// The simulators that move while you watch: Game of Life, a pendulum and sorting. Everything runs in this browser.

const Stat = ({ label, value }) => (
  <div className="rounded-xl bg-[var(--line)]/35 px-3 py-2">
    <div className="text-muted text-xs font-semibold">{label}</div>
    <div className="break-words text-lg font-extrabold tabular-nums">{value}</div>
  </div>
);
const Controls = ({ children }) => <div className="flex flex-wrap items-center gap-2">{children}</div>;
const Labelled = ({ label, children }) => <label className="grid gap-1.5 text-sm"><span className="font-semibold">{label}</span>{children}</label>;

// ─── Game of Life ─────────────────────────────────────────────────────────────
const LW = 40, LH = 26, CELL = 16;
export function GameOfLife() {
  const canvas = useRef(null);
  const grid = useRef(lifePattern(LIFE_PRESETS[0].rows, LW, LH));
  const [gen, setGen] = useState(0), [alive, setAlive] = useState(5);
  const [playing, setPlaying] = useState(false), [speed, setSpeed] = useState(8), [wrap, setWrap] = useState(true);
  const [preset, setPreset] = useState("glider");
  const paint = useRef(null);

  const draw = useCallback(() => {
    const c = canvas.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    const tool = getComputedStyle(c).getPropertyValue("--tool").trim() || "#7c3aed";
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.strokeStyle = "rgba(128,128,128,0.22)"; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= LW; x++) { ctx.moveTo(x * CELL + 0.5, 0); ctx.lineTo(x * CELL + 0.5, LH * CELL); }
    for (let y = 0; y <= LH; y++) { ctx.moveTo(0, y * CELL + 0.5); ctx.lineTo(LW * CELL, y * CELL + 0.5); }
    ctx.stroke();
    ctx.fillStyle = tool;
    const g = grid.current;
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) if (g[y * LW + x]) ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 1, CELL - 1);
  }, []);
  const sync = useCallback((newGen) => { setAlive(lifeCount(grid.current)); if (newGen !== undefined) setGen(newGen); draw(); }, [draw]);
  useEffect(() => { draw(); }, [draw]);

  const step = useCallback(() => { grid.current = lifeStep(grid.current, LW, LH, wrap); setGen((g) => g + 1); setAlive(lifeCount(grid.current)); draw(); }, [wrap, draw]);
  useEffect(() => {
    if (!playing) return undefined;
    const id = setInterval(step, Math.max(30, 1000 / speed));
    return () => clearInterval(id);
  }, [playing, speed, step]);

  const load = (id) => { const p = LIFE_PRESETS.find((x) => x.id === id); grid.current = lifePattern(p.rows, LW, LH); setPreset(id); setPlaying(false); sync(0); };
  const cellAt = (e) => {
    const r = canvas.current.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * LW), y = Math.floor(((e.clientY - r.top) / r.height) * LH);
    return x >= 0 && y >= 0 && x < LW && y < LH ? y * LW + x : -1;
  };
  const down = (e) => { const i = cellAt(e); if (i < 0) return; canvas.current.setPointerCapture?.(e.pointerId); paint.current = grid.current[i] ? 0 : 1; grid.current[i] = paint.current; sync(); };
  const move = (e) => { if (paint.current === null) return; const i = cellAt(e); if (i >= 0 && grid.current[i] !== paint.current) { grid.current[i] = paint.current; sync(); } };
  const up = () => { paint.current = null; };

  return (
    <div className="grid gap-5">
      <Panel title="Game of Life">
        <div className="grid gap-4">
          <p className="text-muted text-sm leading-relaxed">A live cell with 2 or 3 live neighbours stays alive. A dead cell with exactly 3 live neighbours comes alive. Everything else dies. Click or drag on the grid to draw cells.</p>
          <canvas ref={canvas} width={LW * CELL} height={LH * CELL} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
            className="h-auto w-full cursor-crosshair rounded-xl border border-[var(--line)]" style={{ touchAction: "none", aspectRatio: `${LW} / ${LH}` }} aria-label="Game of Life grid. Click or drag to draw cells." />
          <Controls>
            <button type="button" className="btn btn-primary" onClick={() => setPlaying((p) => !p)}>{playing ? "Pause" : "Play"}</button>
            <button type="button" className="btn btn-soft" onClick={step} disabled={playing}>Step</button>
            <button type="button" className="btn btn-soft" onClick={() => { grid.current = lifeRandom(LW, LH, 0.28); setPlaying(false); sync(0); }}>Random</button>
            <button type="button" className="btn btn-ghost" onClick={() => { grid.current = new Uint8Array(LW * LH); setPlaying(false); sync(0); }}>Clear</button>
          </Controls>
          <div className="grid gap-4 sm:grid-cols-2">
            <Labelled label="Start from a pattern">
              <select className="input" value={preset} onChange={(e) => load(e.target.value)}>{LIFE_PRESETS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</select>
            </Labelled>
            <Labelled label="Speed (generations per second)"><Slider value={speed} onChange={setSpeed} min={1} max={30} /></Labelled>
          </div>
          <Toggle checked={wrap} onChange={setWrap}>Edges wrap around (a glider that leaves on one side comes back on the other)</Toggle>
          <div className="grid grid-cols-2 gap-3"><Stat label="Generation" value={gen} /><Stat label="Live cells" value={alive} /></div>
        </div>
      </Panel>
    </div>
  );
}

// ─── Pendulum ─────────────────────────────────────────────────────────────────
const GRAV = [["9.81", "Earth"], ["1.62", "Moon"], ["3.71", "Mars"], ["24.79", "Jupiter"]];
export function PendulumSimulator() {
  const [length, setLength] = useState(1.5), [angle, setAngle] = useState(50), [gravity, setGravity] = useState("9.81"), [damping, setDamping] = useState(0);
  const [playing, setPlaying] = useState(true);
  const g = Number(gravity);
  const st = useRef({ th: (50 * Math.PI) / 180, om: 0, t: 0, hist: [] });
  const [, setTick] = useState(0);
  const params = useRef({ length, gravity: g, damping });
  params.current = { length, gravity: g, damping };

  const reset = useCallback(() => { st.current = { th: (angle * Math.PI) / 180, om: 0, t: 0, hist: [] }; setTick((n) => n + 1); }, [angle]);
  useEffect(() => { reset(); }, [reset, length, g]);

  useEffect(() => {
    if (!playing) return undefined;
    let raf, last = performance.now();
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const s = st.current, h = 1 / 600;
      for (let left = dt; left > 1e-9;) { const d = Math.min(h, left); [s.th, s.om] = pendulumStep(s.th, s.om, d, params.current); s.t += d; left -= d; }
      s.hist.push([s.t, (s.th * 180) / Math.PI]);
      while (s.hist.length && s.t - s.hist[0][0] > 10) s.hist.shift();
      setTick((n) => n + 1);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const s = st.current;
  const T = pendulumPeriod(length, g, angle);
  const e0 = pendulumEnergy((angle * Math.PI) / 180, 0, { length, gravity: g }), e = pendulumEnergy(s.th, s.om, { length, gravity: g });
  const px = Math.min(Math.max(length * 48, 60), 210), bx = 200 + px * Math.sin(s.th), by = 28 + px * Math.cos(s.th);
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
      <Panel title="Set the pendulum">
        <div className="grid gap-4">
          <Labelled label="Length of the string (m)"><Slider value={length} onChange={setLength} min={0.2} max={5} step={0.1} format={(v) => `${fmt(v, 3)} m`} /></Labelled>
          <Labelled label="Start angle (degrees)"><Slider value={angle} onChange={setAngle} min={1} max={170} format={(v) => `${v}°`} /></Labelled>
          <Labelled label="Where?"><select className="input" value={gravity} onChange={(e) => setGravity(e.target.value)}>{GRAV.map(([v, l]) => <option key={v} value={v}>{l} ({v} m/s²)</option>)}</select></Labelled>
          <Labelled label="Air resistance"><Slider value={damping} onChange={setDamping} min={0} max={1} step={0.05} format={(v) => (v === 0 ? "none" : fmt(v, 2))} /></Labelled>
          <Controls>
            <button type="button" className="btn btn-primary" onClick={() => setPlaying((p) => !p)}>{playing ? "Pause" : "Play"}</button>
            <button type="button" className="btn btn-soft" onClick={reset}>Release again</button>
          </Controls>
          <p className="text-muted text-sm leading-relaxed">For small swings the period depends only on the length and gravity, not on the weight. Bigger swings take a little longer.</p>
        </div>
      </Panel>
      <Panel title="The swing">
        <div className="grid gap-4">
          <svg viewBox="0 0 400 270" className="h-auto w-full rounded-xl border border-[var(--line)]" role="img" aria-label="A pendulum swinging">
            <line x1="150" x2="250" y1="28" y2="28" stroke="currentColor" strokeOpacity="0.6" strokeWidth="4" strokeLinecap="round" />
            <line x1="200" y1="28" x2={bx} y2={by} stroke="currentColor" strokeOpacity="0.7" strokeWidth="2" />
            <circle cx={bx} cy={by} r="15" fill="var(--tool,#7c3aed)" />
            <circle cx="200" cy="28" r="3.5" fill="currentColor" />
          </svg>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Angle" value={`${fmt((s.th * 180) / Math.PI, 3)}°`} />
            <Stat label="Time" value={`${fmt(s.t, 3)} s`} />
            <Stat label="Period (one full swing)" value={`${fmt(T, 4)} s`} />
            <Stat label="Swings so far" value={Math.floor(s.t / T)} />
          </div>
          {damping > 0 && <p className="text-muted text-sm">Energy left: <b>{fmt(Math.min(1, e / e0) * 100, 3)}%</b>. Air resistance takes it a little each swing.</p>}
          {s.hist.length > 5 && <LinePlot label="Angle over the last 10 seconds" xLabel="Time (s)" yLabel="Angle (°)" series={[{ pts: s.hist, width: 1.8 }]} legend={false} height={190} />}
        </div>
      </Panel>
    </div>
  );
}

// ─── Sorting ──────────────────────────────────────────────────────────────────
const BIG_O = { bubble: "Slow on long lists: about n² comparisons.", selection: "About n² comparisons always, but only n swaps.", insertion: "Fast on lists that are nearly sorted; about n² on a shuffled one.", merge: "Splits, sorts and merges: about n log n steps, the same every time.", quick: "Picks a pivot and splits around it: about n log n on average.", heap: "Builds a heap, then pulls out the largest each time: n log n." };
const shuffled = (n) => { const a = Array.from({ length: n }, (_, i) => i + 1); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function SortingVisualizer() {
  const [algo, setAlgo] = useState("quick"), [size, setSize] = useState(32), [speed, setSpeed] = useState(40);
  const [list, setList] = useState(() => shuffled(32));
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0); // how many moves have been shown
  const run = useMemo(() => sortMoves(list, algo), [list, algo]);
  const arr = useMemo(() => { const a = [...list]; for (let i = 0; i < at; i++) applyMove(a, run.ops[i]); return a; }, [list, run, at]);
  const done = at >= run.ops.length;
  const counts = useMemo(() => { let c = 0, s = 0, w = 0; for (let i = 0; i < at; i++) { const k = run.ops[i][0]; if (k === "c") c++; else if (k === "s") s++; else w++; } return { c, s, w }; }, [run, at]);
  const last = at > 0 ? run.ops[at - 1] : null;

  useEffect(() => {
    if (!playing) return undefined;
    const id = setInterval(() => setAt((a) => Math.min(run.ops.length, a + Math.max(1, Math.round(speed * 0.04)))), 40);
    return () => clearInterval(id);
  }, [playing, speed, run]);
  useEffect(() => { if (done && playing) setPlaying(false); }, [done, playing]);

  const fresh = (n = size) => { setList(shuffled(n)); setAt(0); setPlaying(false); };
  const hot = (i) => !done && last && (last[0] === "w" ? last[1] === i : last[1] === i || last[2] === i);
  const color = (i) => (done ? "#16a34a" : hot(i) ? (last[0] === "c" ? "#f59e0b" : "#dc2626") : "var(--tool,#7c3aed)");
  return (
    <div className="grid gap-5">
      <Panel title="Sorting, step by step">
        <div className="grid gap-4">
          <div className="flex h-56 items-end gap-px rounded-xl border border-[var(--line)] p-2" role="img" aria-label="Bars being sorted by height">
            {arr.map((v, i) => <div key={i} className="min-w-[2px] flex-1 rounded-t-sm" style={{ height: `${(v / size) * 100}%`, background: color(i), opacity: done || hot(i) ? 1 : 0.8 }} />)}
          </div>
          <Controls>
            <button type="button" className="btn btn-primary" onClick={() => { if (done) setAt(0); setPlaying((p) => !p); }}>{playing ? "Pause" : done ? "Sort again" : "Sort"}</button>
            <button type="button" className="btn btn-soft" disabled={playing || done} onClick={() => setAt((a) => Math.min(run.ops.length, a + 1))}>One step</button>
            <button type="button" className="btn btn-soft" onClick={() => fresh()}>New shuffle</button>
            <button type="button" className="btn btn-ghost" onClick={() => { setAt(0); setPlaying(false); }}>Reset</button>
          </Controls>
          <div className="grid gap-4 sm:grid-cols-3">
            <Labelled label="Method"><select className="input" value={algo} onChange={(e) => { setAlgo(e.target.value); setAt(0); setPlaying(false); }}>{SORT_ALGOS.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}</select></Labelled>
            <Labelled label="How many bars"><Slider value={size} onChange={(n) => { setSize(n); fresh(n); }} min={5} max={100} /></Labelled>
            <Labelled label="Speed"><Slider value={speed} onChange={setSpeed} min={1} max={400} format={(v) => `${v}/s`} /></Labelled>
          </div>
          <div className="grid grid-cols-3 gap-3"><Stat label="Comparisons" value={counts.c} /><Stat label="Swaps" value={counts.s} /><Stat label="Writes" value={counts.w} /></div>
          <p className="text-muted text-sm leading-relaxed"><b>{SORT_ALGOS.find((a) => a.value === algo).label}.</b> {BIG_O[algo]} Amber bars are being compared, red ones moved, green means finished.
            {done && ` This run took ${run.comparisons} comparisons, ${run.swaps} swaps and ${run.writes} writes.`}</p>
        </div>
      </Panel>
    </div>
  );
}
