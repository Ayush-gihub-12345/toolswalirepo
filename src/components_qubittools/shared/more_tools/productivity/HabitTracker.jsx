import React, { useState } from 'react';
import { Plus, X } from "../icons.jsx";
import { dayKey, habitStreaks, lastDays, uid } from '../lib/productivity.js';
import { usePersistentState } from '../hooks/usePersistentState.js';
import { fieldClass } from '../ui/field-styles.js';
import { Card, Note, SAVED_NOTE, btnDanger, btnPrimary } from './ui.jsx';

export default function HabitTracker() {
  const [habits, setHabits] = usePersistentState('qt_prod_habits', []);
  const [name, setName] = useState('');
  const days = lastDays(14);

  const add = (e) => {
    e.preventDefault();
    const title = name.trim();
    if (!title) return;
    setHabits([...habits, { id: uid(), title, done: [] }]);
    setName('');
  };
  const toggle = (id, key) => setHabits((all) => all.map((h) => (h.id === id ? { ...h, done: h.done.includes(key) ? h.done.filter((d) => d !== key) : [...h.done, key] } : h)));

  return (
    <Card>
      <form onSubmit={add} className="flex gap-3">
        <label htmlFor="habit-new" className="sr-only">New habit</label>
        <input id="habit-new" value={name} onChange={(e) => setName(e.target.value)} placeholder="A habit to track, like Read 20 minutes" maxLength={80} className={fieldClass} />
        <button type="submit" className={btnPrimary}><Plus className="h-4 w-4" aria-hidden="true" /> Add</button>
      </form>
      {habits.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-[var(--line)] px-4 py-8 text-center text-sm text-muted">Add a habit, then tick each day you do it. The grid shows the last 14 days.</p>
      ) : (
        <div className="mt-6 space-y-4">
          {habits.map((h) => {
            const { current, best } = habitStreaks(h.done);
            return (
              <div key={h.id} className="rounded-xl border border-[var(--line)] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-words font-semibold text-[var(--fg)]">{h.title}</p>
                    <p className="text-xs text-muted">Current streak {current} {current === 1 ? 'day' : 'days'} · best {best} · {h.done.length} {h.done.length === 1 ? 'day' : 'days'} in total</p>
                  </div>
                  <button type="button" className={btnDanger} onClick={() => setHabits(habits.filter((x) => x.id !== h.id))} aria-label={`Delete habit ${h.title}`}><X className="h-4 w-4" aria-hidden="true" /></button>
                </div>
                <div className="mt-3 grid grid-cols-7 gap-2">
                  {days.map((d) => {
                    const on = h.done.includes(d.key);
                    return (
                      <button
                        key={d.key}
                        type="button"
                        aria-pressed={on}
                        aria-label={`${h.title}, ${d.key}${d.key === dayKey() ? ' (today)' : ''}: ${on ? 'done' : 'not done'}`}
                        onClick={() => toggle(h.id, d.key)}
                        className={`flex h-12 flex-col items-center justify-center rounded-lg border text-[11px] font-semibold ${on ? 'border-[var(--line-strong)] bg-[var(--tool)] text-white' : 'border-[var(--line)] text-muted'} ${d.key === dayKey() ? 'ring-2 ring-[color-mix(in_srgb,var(--tool)_40%,transparent)]' : ''}`}
                      >
                        <span>{d.label}</span>
                        <span className="text-xs">{d.day}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <Note>{SAVED_NOTE}</Note>
    </Card>
  );
}
