import React, { useEffect, useState } from 'react';
import { Play, X } from "../icons.jsx";
import { formatClock, formatMinutes, uid } from '../lib/productivity.js';
import { usePersistentState } from '../hooks/usePersistentState.js';
import { fieldClass, labelClass } from '../ui/field-styles.js';
import { Big, Card, Note, SAVED_NOTE, Stat, btnDanger, btnPrimary } from './ui.jsx';

const startOfToday = () => new Date(new Date().setHours(0, 0, 0, 0)).getTime();

export default function TimeTracker() {
  const [entries, setEntries] = usePersistentState('qt_prod_timelog', []);
  const [active, setActive] = usePersistentState('qt_prod_timelog_active', null); // { label, start }
  const [label, setLabel] = useState('');
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!active) return undefined;
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [active]);

  const start = () => {
    setNow(Date.now());
    setActive({ label: label.trim() || 'Untitled task', start: Date.now() });
    setLabel('');
  };
  const stop = () => {
    if (!active) return;
    setEntries([{ id: uid(), label: active.label, start: active.start, end: Date.now() }, ...entries]);
    setActive(null);
  };

  const today = entries.filter((e) => e.end >= startOfToday());
  const todayMs = today.reduce((t, e) => t + (e.end - e.start), 0) + (active && active.start >= startOfToday() ? now - active.start : 0);
  const byLabel = Object.entries(today.reduce((acc, e) => ({ ...acc, [e.label]: (acc[e.label] || 0) + (e.end - e.start) }), {})).sort((a, b) => b[1] - a[1]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <Card>
        {active ? (
          <>
            <p className="mb-2 text-center text-sm font-semibold text-[var(--tool)]">Tracking: {active.label}</p>
            <Big>{formatClock(now - active.start, { forceHours: true })}</Big>
            <div className="mt-6 flex justify-center"><button type="button" className={btnPrimary} onClick={stop}>Stop and save</button></div>
          </>
        ) : (
          <>
            <label htmlFor="tt-label" className={labelClass}>What are you working on?</label>
            <input id="tt-label" value={label} onChange={(e) => setLabel(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && start()} maxLength={80} placeholder="Client report" className={fieldClass} />
            <div className="mt-5 flex justify-center"><button type="button" className={btnPrimary} onClick={start}><Play className="h-4 w-4" aria-hidden="true" /> Start timer</button></div>
          </>
        )}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Stat label="Tracked today" value={formatMinutes(todayMs / 60000)} />
          <Stat label="Entries today" value={today.length} />
        </div>
        {byLabel.length > 0 && (
          <ul className="mt-5 space-y-1 text-sm">
            {byLabel.map(([name, ms]) => <li key={name} className="flex justify-between gap-3"><span className="break-words">{name}</span><span className="tabular-nums text-muted">{formatMinutes(ms / 60000)}</span></li>)}
          </ul>
        )}
      </Card>
      <Card title="Recent entries">
        {entries.length === 0 ? <p className="text-sm text-muted">Nothing tracked yet. Start the timer and stop it to save an entry.</p> : (
          <ul className="max-h-96 divide-y divide-[var(--line)] overflow-y-auto rounded-xl border border-[var(--line)]">
            {entries.slice(0, 50).map((e) => (
              <li key={e.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <div className="min-w-0">
                  <p className="break-words font-semibold text-[var(--fg)]">{e.label}</p>
                  <p className="text-xs text-muted">{new Date(e.start).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</p>
                </div>
                <span className="shrink-0 tabular-nums">{formatClock(e.end - e.start, { forceHours: true })}</span>
                <button type="button" className={btnDanger} onClick={() => setEntries(entries.filter((x) => x.id !== e.id))} aria-label={`Delete entry ${e.label}`}><X className="h-4 w-4" aria-hidden="true" /></button>
              </li>
            ))}
          </ul>
        )}
        <Note>{SAVED_NOTE} A running timer survives a refresh because its start time is saved.</Note>
      </Card>
    </div>
  );
}
