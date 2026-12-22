import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from "../icons.jsx";
import { beep, durationMs, formatClock } from '../lib/productivity.js';
import { fieldClass, labelClass } from '../ui/field-styles.js';
import { Big, Card, btnGhost, btnPrimary } from './ui.jsx';

const PRESETS = [['1 min', 0, 1, 0], ['5 min', 0, 5, 0], ['10 min', 0, 10, 0], ['25 min', 0, 25, 0], ['1 hour', 1, 0, 0]];

export default function CountdownTimer() {
  const [fields, setFields] = useState({ h: '0', m: '5', s: '0' });
  const [total, setTotal] = useState(0);
  const [left, setLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const endsAt = useRef(0);

  useEffect(() => {
    if (!running) return undefined;
    endsAt.current = Date.now() + left;
    const id = setInterval(() => {
      const remaining = endsAt.current - Date.now();
      if (remaining <= 0) {
        setLeft(0);
        setRunning(false);
        setDone(true);
        beep(4);
      } else {
        setLeft(remaining);
      }
    }, 100);
    return () => clearInterval(id);
    // `left` is only read when starting; ticking must not restart the interval.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  useEffect(() => {
    document.title = running ? `${formatClock(left)} - Countdown Timer | QubitTools` : document.title.replace(/^\d[\d:]* - /, '');
  }, [running, left]);

  const start = () => {
    if (left > 0) {
      setRunning(true);
      return;
    }
    const ms = durationMs(fields.h, fields.m, fields.s);
    if (ms <= 0) return;
    setTotal(ms);
    setLeft(ms);
    setDone(false);
    setRunning(true);
  };
  const reset = () => {
    setRunning(false);
    setLeft(0);
    setTotal(0);
    setDone(false);
  };
  const preset = ([, h, m, s]) => {
    setFields({ h: String(h), m: String(m), s: String(s) });
    reset();
  };
  const active = total > 0;
  const percent = active ? Math.max(0, Math.min(100, (left / total) * 100)) : 0;

  return (
    <Card>
      {!active ? (
        <div className="mx-auto max-w-md">
          <div className="grid grid-cols-3 gap-3">
            {[['h', 'Hours'], ['m', 'Minutes'], ['s', 'Seconds']].map(([key, label]) => (
              <div key={key}>
                <label htmlFor={`cd-${key}`} className={labelClass}>{label}</label>
                <input id={`cd-${key}`} type="number" min="0" inputMode="numeric" value={fields[key]} onChange={(e) => setFields({ ...fields, [key]: e.target.value })} className={fieldClass} />
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {PRESETS.map((p) => <button key={p[0]} type="button" className={btnGhost} onClick={() => preset(p)}>{p[0]}</button>)}
          </div>
        </div>
      ) : (
        <>
          <Big tone={done ? 'text-green-600' : ''}>{done ? 'Time is up' : formatClock(left, { forceHours: total >= 3600000 })}</Big>
          <div className="mx-auto mt-5 h-3 max-w-md overflow-hidden rounded-full bg-[var(--surface-2)]" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(100 - percent)} aria-label="Time elapsed">
            <div className="h-full rounded-full bg-[var(--tool)] transition-[width] duration-100" style={{ width: `${100 - percent}%` }} />
          </div>
        </>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {running ? (
          <button type="button" className={btnPrimary} onClick={() => setRunning(false)}><Pause className="h-4 w-4" aria-hidden="true" /> Pause</button>
        ) : (
          <button type="button" className={btnPrimary} onClick={done ? reset : start}>
            {done ? <>Set a new time</> : <><Play className="h-4 w-4" aria-hidden="true" /> {left > 0 ? 'Resume' : 'Start'}</>}
          </button>
        )}
        {active && !done && <button type="button" className={btnGhost} onClick={reset}>Reset</button>}
      </div>
    </Card>
  );
}
