import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Plus, X } from "../icons.jsx";
import { uid } from '../lib/productivity.js';
import { usePersistentState } from '../hooks/usePersistentState.js';
import { fieldClass } from '../ui/field-styles.js';
import { Card, Note, SAVED_NOTE, btnDanger, btnGhost, btnPrimary } from './ui.jsx';

const COLUMNS = [['todo', 'To do'], ['doing', 'In progress'], ['done', 'Done']];

export default function KanbanBoard() {
  const [cards, setCards] = usePersistentState('qt_prod_kanban', []);
  const [title, setTitle] = useState('');

  const add = (e) => {
    e.preventDefault();
    const t = title.trim();
    if (!t) return;
    setCards([...cards, { id: uid(), title: t, column: 'todo' }]);
    setTitle('');
  };
  const move = (id, step) => setCards(cards.map((c) => {
    if (c.id !== id) return c;
    const at = COLUMNS.findIndex(([key]) => key === c.column) + step;
    return { ...c, column: COLUMNS[Math.min(COLUMNS.length - 1, Math.max(0, at))][0] };
  }));

  return (
    <div className="space-y-6">
      <Card>
        <form onSubmit={add} className="flex gap-3">
          <label htmlFor="kb-title" className="sr-only">New card</label>
          <input id="kb-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="Add a card to To do" className={fieldClass} />
          <button type="submit" className={btnPrimary}><Plus className="h-4 w-4" aria-hidden="true" /> Add</button>
        </form>
      </Card>
      <div className="grid gap-4 md:grid-cols-3">
        {COLUMNS.map(([key, label], col) => {
          const list = cards.filter((c) => c.column === key);
          return (
            <section key={key} className="rounded-2xl border border-[var(--line)] bg-[var(--surface-2)] p-4" aria-label={label}>
              <h2 className="mb-3 text-base font-bold text-[var(--fg)]">{label} <span className="text-sm font-medium text-muted">({list.length})</span></h2>
              <ul className="space-y-2">
                {list.length === 0 && <li className="rounded-xl border border-dashed border-[var(--line)] px-3 py-6 text-center text-xs text-muted">Empty</li>}
                {list.map((c) => (
                  <li key={c.id} className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3">
                    <p className="break-words text-sm text-[var(--fg)]">{c.title}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex gap-1">
                        <button type="button" className={`${btnGhost} !h-8 !px-2`} onClick={() => move(c.id, -1)} disabled={col === 0} aria-label={`Move ${c.title} back`}><ArrowLeft className="h-4 w-4" aria-hidden="true" /></button>
                        <button type="button" className={`${btnGhost} !h-8 !px-2`} onClick={() => move(c.id, 1)} disabled={col === COLUMNS.length - 1} aria-label={`Move ${c.title} forward`}><ArrowRight className="h-4 w-4" aria-hidden="true" /></button>
                      </div>
                      <button type="button" className={btnDanger} onClick={() => setCards(cards.filter((x) => x.id !== c.id))} aria-label={`Delete ${c.title}`}><X className="h-4 w-4" aria-hidden="true" /></button>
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
