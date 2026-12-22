import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, SkipForward } from "../icons.jsx";
import { beep, formatClock } from '../lib/productivity.js';
import { usePersistentState } from '../hooks/usePersistentState.js';
import { fieldClass, labelClass } from '../ui/field-styles.js';
import { Big, Card, Note, Stat, btnGhost, btnPrimary } from './ui.jsx';

const DEFAULTS = { work: 25, short: 5, long: 15, rounds: 4 };
const clampMinutes = (v, fallback) => Math.min(180, Math.max(1, Math.round(Number(v)) || fallback));

export default function PomodoroTimer() {
  const [cfg, setCfg] = usePersistentState('qt_prod_pomodoro', DEFAULTS);
  const [mode, setMode] = useState('work'); // work | short | long
  const [round, setRound] = useState(1);
  const [done, setDone] = useState(0);
  const [running, setRunning] = useState(false);
  const [left, setLeft] = useState(cfg.work * 60000);
  const endsAt = useRef(0);

  const lengthOf = (m) => (m === 'work' ? cfg.work : m === 'short' ? cfg.short : cfg.long) * 60000;

  const next = (finished) => {
    if (finished && mode === 'work') setDone((d) => d + 1);
    let target = 'work';
    if (mode === 'work') target = round % cfg.rounds === 0 ? 'long' : 'short';
    else if (mode === 'short') setRound((r) => r + 1);
    else setRound(1);
    setMode(target);
    setLeft(lengthOf(target));
  };

  useEffect(() => {
    if (!running) return undefined;
    endsAt.current = Date.now() + left;
    const id = setInterval(() => {
      const remaining = endsAt.current - Date.now();
      if (remaining <= 0) {
        beep(3);
        setRunning(false);
        next(true);
      } else {
        setLeft(remaining);
      }
    }, 200);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, mode]);

  useEffect(() => {
    document.title = running ? `${formatClock(left)} ${mode === 'work' ? 'Focus' : 'Break'} | QubitTools` : document.title.replace(/^\d[\d:]* (Focus|Break) \| /, '');
  }, [running, left, mode]);

  const update = (key, value) => {
    const merged = { ...cfg, [key]: key === 'rounds' ? Math.min(12, Math.max(2, Math.round(Number(value)) || 4)) : clampMinutes(value, DEFAULTS[key]) };
    setCfg(merged);
    if (!running) setLeft((mode === 'work' ? merged.work : mode === 'short' ? merged.short : merged.long) * 60000);
  };
  const reset = () => {
    setRunning(false);
    setMode('work');
    setRound(1);
    setLeft(cfg.work * 60000);
  };
  const labels = { work: 'Focus', short: 'Short break', long: 'Long break' };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <Card>
        <p className={`mb-2 text-center text-sm font-semibold ${mode === 'work' ? 'text-[var(--tool)]' : 'text-green-600'}`}>
          {labels[mode]} · round {round} of {cfg.rounds}
        </p>
        <Big>{formatClock(left)}</Big>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" className={btnPrimary} onClick={() => setRunning((r) => !r)}>
            {running ? <><Pause className="h-4 w-4" aria-hidden="true" /> Pause</> : <><Play className="h-4 w-4" aria-hidden="true" /> Start</>}
          </button>
          <button type="button" className={btnGhost} onClick={() => { setRunning(false); next(false); }}><SkipForward className="h-4 w-4" aria-hidden="true" /> Skip</button>
          <button type="button" className={btnGhost} onClick={reset}>Reset</button>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Stat label="Focus sessions done today" value={done} />
          <Stat label="Focus time done" value={`${done * cfg.work} min`} />
        </div>
      </Card>
      <Card title="Your cycle">
        <div className="grid grid-cols-2 gap-4">
          {[['work', 'Focus (minutes)'], ['short', 'Short break (minutes)'], ['long', 'Long break (minutes)'], ['rounds', 'Focus rounds before a long break']].map(([key, label]) => (
            <div key={key}>
              <label htmlFor={`pm-${key}`} className={labelClass}>{label}</label>
              <input id={`pm-${key}`} type="number" min="1" value={cfg[key]} onChange={(e) => update(key, e.target.value)} className={fieldClass} />
            </div>
          ))}
        </div>
        <Note>The timer beeps when a stretch ends and moves on to the next one. Keep this tab open: browsers can slow timers in background tabs, but the time shown is always checked against the clock.</Note>
      </Card>
    </div>
  );
}
