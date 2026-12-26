"use client";

// The screen shared by the bench simulators: aim, bench, controls, meters, observation table and graph.
import { useEffect, useRef, useState } from "react";
import "./bench-sim.css";
import { LABS } from "./bench-specs.jsx";

export function useBench(running) {
  const [t, setT] = useState(0), kept = useRef(0);
  useEffect(() => {
    if (!running || (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches)) return undefined;
    let frame, from = performance.now() - kept.current * 1000;
    const tick = (now) => { kept.current = (now - from) / 1000; setT(kept.current); frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);
  return [t, () => { kept.current = 0; setT(0); }];
}

const startOf = (lab) => Object.fromEntries(lab.c.map((c) => [c.k, c.d]));

export function Graph({ x, y, points }) {
  const all = (i) => points.map((p) => p[i]), span = (i) => { let lo = Math.min(0, ...all(i)), hi = Math.max(0, ...all(i)); if (hi === lo) hi = lo + 1; return [lo, hi]; };
  const [x0, x1] = span(0), [y0, y1] = span(1), px = (v) => 55 + ((v - x0) / (x1 - x0)) * 320, py = (v) => 210 - ((v - y0) / (y1 - y0)) * 190;
  const short = (v) => Number(v.toPrecision(3));
  const line = [...points].sort((a, b) => a[0] - b[0]).map((p) => `${px(p[0])},${py(p[1])}`).join(" ");
  return (
    <svg viewBox="0 0 400 260" className="w-full" role="img" aria-label={`Graph of ${y} against ${x}`}>
      {[0, 0.25, 0.5, 0.75, 1].map((k) => (
        <g key={k} fontSize="10" fill="currentColor" opacity=".7">
          <line x1="55" x2="375" y1={20 + 190 * k} y2={20 + 190 * k} stroke="currentColor" strokeOpacity=".15" />
          <text x="49" y={23 + 190 * k} textAnchor="end">{short(y1 - (y1 - y0) * k)}</text>
          <text x={55 + 320 * k} y="225" textAnchor="middle">{short(x0 + (x1 - x0) * k)}</text>
        </g>
      ))}
      {points.length > 1 && <polyline points={line} fill="none" stroke="var(--tool)" strokeWidth="2.5" strokeLinejoin="round" />}
      {points.map((p, i) => <circle key={i} className="vl-dot" cx={px(p[0])} cy={py(p[1])} r="4.5" fill="var(--tool)" />)}
      <text x="215" y="250" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">{x}</text>
      <text transform="translate(12 115) rotate(-90)" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">{y}</text>
    </svg>
  );
}

export default function BenchSimulator({ id }) {
  const lab = LABS[id];
  const [v, setV] = useState(() => startOf(lab)), [log, setLog] = useState([]), [running, setRunning] = useState(true);
  const [t, restart] = useBench(running);
  const set = (k, x) => { setV((old) => ({ ...old, [k]: x })); };
  const record = () => setLog((old) => [...old.slice(-29), { cells: lab.row(v), point: lab.plot?.[2](v) }]);
  const reset = () => { setV(startOf(lab)); setLog([]); restart(); };
  const points = log.map((r) => r.point).filter((p) => p && p.every(Number.isFinite));
  return (
    <div className="vl">
      <p className="vl-aim"><b>Aim</b> {lab.aim}</p>
      <div className="vl-room">
        <div className="vl-bench">
          <svg viewBox="0 0 600 360" role="img" aria-label="Lab bench">{lab.scene(v, t)}</svg>
          <div className="vl-bar">
            <button type="button" onClick={() => setRunning((r) => !r)}>{running ? "❚❚ Pause" : "▶ Run"}</button>
            <button type="button" onClick={reset}>↺ Reset</button>
          </div>
        </div>
        <div className="vl-console">
          <h2>Controls</h2>
          {lab.c.map((c) => (
            <label key={c.k}>
              <span>{c.label}{!c.options && <b>{v[c.k]}{c.unit}</b>}</span>
              {c.options
                ? <select className="input" value={v[c.k]} onChange={(e) => set(c.k, e.target.value)}>{c.options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select>
                : <input type="range" min={c.min} max={c.max} step={c.step} value={v[c.k]} onChange={(e) => set(c.k, Number(e.target.value))} />}
            </label>
          ))}
        </div>
      </div>
      <div className="vl-meters" aria-live="polite">
        {lab.read(v).map(([label, value, unit]) => <div key={label}><span>{label}</span><b>{value} <i>{unit}</i></b></div>)}
      </div>
      <div className="vl-notes">
        <section>
          <header>
            <h2>Observations</h2>
            <button type="button" className="btn btn-primary btn-sm" onClick={record}>Record reading</button>
          </header>
          {log.length === 0 ? <p className="text-muted text-sm">Set the controls, then press Record reading. Change one thing and record again.</p> : (
            <div className="overflow-x-auto">
              <table className="qt-table w-full text-left text-sm">
                <thead><tr><th className="py-1.5 pr-3">#</th>{log[0].cells.map(([h]) => <th key={h} className="py-1.5 pr-3">{h}</th>)}</tr></thead>
                <tbody>{log.map((r, i) => <tr key={i}><td className="py-1.5 pr-3">{i + 1}</td>{r.cells.map(([h, c]) => <td key={h} className="py-1.5 pr-3 tabular-nums">{c}</td>)}</tr>)}</tbody>
              </table>
            </div>
          )}
        </section>
        {lab.plot && <section><header><h2>Graph</h2></header><Graph x={lab.plot[0]} y={lab.plot[1]} points={points} /></section>}
        <section><header><h2>Theory</h2></header><p className="text-sm leading-relaxed">{lab.theory}</p><p className="text-muted mt-2 text-xs">An ideal model for learning. Real apparatus has friction, heat loss and reading errors.</p></section>
      </div>
    </div>
  );
}
