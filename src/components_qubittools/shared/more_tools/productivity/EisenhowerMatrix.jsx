import React, { useState } from 'react';
import { Plus, X } from "../icons.jsx";
import { uid } from '../lib/productivity.js';
import { usePersistentState } from '../hooks/usePersistentState.js';
import { fieldClass, labelClass } from '../ui/field-styles.js';
import { Card, Note, SAVED_NOTE, btnDanger, btnPrimary } from './ui.jsx';

// quadrant id -> [heading, advice, tint]
const QUADRANTS = {
  do: ['Do first', 'Urgent and important', 'border-red-500/40 bg-red-500/5'],
  plan: ['Schedule', 'Important, not urgent', 'border-blue-500/40 bg-blue-500/5'],
  delegate: ['Delegate', 'Urgent, not important', 'border-amber-500/40 bg-amber-500/5'],
  drop: ['Drop', 'Neither urgent nor important', 'border-[var(--line)] bg-[var(--surface-2)]'],
};
const quadrantOf = (urgent, important) => (urgent ? (important ? 'do' : 'delegate') : (important ? 'plan' : 'drop'));

export default function EisenhowerMatrix() {
  const [tasks, setTasks] = usePersistentState('qt_prod_eisenhower', []);
  const [title, setTitle] = useState('');
  const [urgent, setUrgent] = useState(true);
  const [important, setImportant] = useState(true);

  const add = (e) => {
    e.preventDefault();
    const t = title.trim();
    if (!t) return;
    setTasks([...tasks, { id: uid(), title: t, urgent, important }]);
    setTitle('');
  };
  const flip = (id, key) => setTasks(tasks.map((t) => (t.id === id ? { ...t, [key]: !t[key] } : t)));

  return (
    <div className="space-y-6">
      <Card title="Add a task">
        <form onSubmit={add} className="grid gap-4 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end">
          <div>
            <label htmlFor="em-title" className={labelClass}>Task</label>
            <input id="em-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="Reply to the client" className={fieldClass} />
          </div>
          <label className="flex h-12 items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} className="h-4 w-4" /> Urgent</label>
          <label className="flex h-12 items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={important} onChange={(e) => setImportant(e.target.checked)} className="h-4 w-4" /> Important</label>
          <button type="submit" className={btnPrimary}><Plus className="h-4 w-4" aria-hidden="true" /> Add</button>
        </form>
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        {Object.entries(QUADRANTS).map(([id, [heading, advice, tint]]) => {
          const list = tasks.filter((t) => quadrantOf(t.urgent, t.important) === id);
          return (
            <section key={id} className={`rounded-2xl border p-5 ${tint}`} aria-label={heading}>
              <h2 className="text-lg font-bold text-[var(--fg)]">{heading} <span className="text-sm font-medium text-muted">({list.length})</span></h2>
              <p className="mb-3 text-xs text-muted">{advice}</p>
              <ul className="space-y-2">
                {list.length === 0 && <li className="text-sm text-muted">Nothing here.</li>}
                {list.map((t) => (
                  <li key={t.id} className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3">
                    <div className="flex items-start justify-between gap-2">
                      <span className="min-w-0 break-words text-sm text-[var(--fg)]">{t.title}</span>
                      <button type="button" className={btnDanger} onClick={() => setTasks(tasks.filter((x) => x.id !== t.id))} aria-label={`Delete ${t.title}`}><X className="h-4 w-4" aria-hidden="true" /></button>
                    </div>
                    <div className="mt-2 flex gap-4 text-xs">
                      <label className="flex items-center gap-1"><input type="checkbox" checked={t.urgent} onChange={() => flip(t.id, 'urgent')} /> Urgent</label>
                      <label className="flex items-center gap-1"><input type="checkbox" checked={t.important} onChange={() => flip(t.id, 'important')} /> Important</label>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <Note>{SAVED_NOTE}</Note>
    </div>
  );
}
