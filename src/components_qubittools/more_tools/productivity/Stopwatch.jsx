import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from "../icons.jsx";
import { formatClock, lapTable } from '../lib/productivity.js';
import { Big, Card, btnGhost, btnPrimary } from './ui.jsx';

export default function Stopwatch() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState([]);
  const startedAt = useRef(0);
  const before = useRef(0);

  useEffect(() => {
    if (!running) return undefined;
    startedAt.current = performance.now();
    const id = setInterval(() => setElapsed(before.current + performance.now() - startedAt.current), 31);
    return () => {
      clearInterval(id);
      before.current += performance.now() - startedAt.current;
    };
  }, [running]);

  const reset = () => {
    setRunning(false);
    before.current = 0;
    setElapsed(0);
    setLaps([]);
  };
  const { rows, fastest, slowest } = lapTable(laps);

  return (
    <Card>
      <Big>{formatClock(elapsed, { centis: true })}</Big>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" className={btnPrimary} onClick={() => setRunning((r) => !r)}>
          {running ? <><Pause className="h-4 w-4" aria-hidden="true" /> Pause</> : <><Play className="h-4 w-4" aria-hidden="true" /> {elapsed > 0 ? 'Resume' : 'Start'}</>}
        </button>
        <button type="button" className={btnGhost} onClick={() => setLaps((l) => [...l, elapsed])} disabled={!running}>
          Lap
        </button>
        <button type="button" className={btnGhost} onClick={reset} disabled={elapsed === 0 && !running}>
          Reset
        </button>
      </div>
      {rows.length > 0 && (
        <div className="mt-6 max-h-72 overflow-y-auto rounded-xl border border-[var(--line)]">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-[var(--surface-2)] text-left text-sm text-muted">
              <tr><th className="px-4 py-2">Lap</th><th className="px-4 py-2">Lap time</th><th className="px-4 py-2">Total</th></tr>
            </thead>
            <tbody>
              {[...rows].reverse().map((r) => (
                <tr key={r.n} className="border-t border-[var(--line)] tabular-nums">
                  <td className="px-4 py-2">{r.n}</td>
                  <td className={`px-4 py-2 font-semibold ${r.split === fastest ? 'text-green-600' : r.split === slowest ? 'text-red-600' : ''}`}>{formatClock(r.split, { centis: true })}</td>
                  <td className="px-4 py-2 text-muted">{formatClock(r.total, { centis: true })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
