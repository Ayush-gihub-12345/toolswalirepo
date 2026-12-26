import React, { useState } from 'react';
import { Check, Plus, X } from "../icons.jsx";
import { uid } from '../lib/productivity.js';
import { usePersistentState } from '../hooks/usePersistentState.js';
import { fieldClass } from '../ui/field-styles.js';
import { Card, Note, SAVED_NOTE, btnDanger, btnGhost, btnPrimary } from './ui.jsx';

const FILTERS = [['all', 'All'], ['open', 'To do'], ['done', 'Done']];

export default function TodoList() {
  const [items, setItems] = usePersistentState('qt_prod_todos', []);
  const [text, setText] = useState('');
  const [filter, setFilter] = useState('all');

  const add = (e) => {
    e.preventDefault();
    const title = text.trim();
    if (!title) return;
    setItems([{ id: uid(), title, done: false }, ...items]);
    setText('');
  };
  const toggle = (id) => setItems((all) => all.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));
  const remove = (id) => setItems((all) => all.filter((i) => i.id !== id));
  const shown = items.filter((i) => filter === 'all' || (filter === 'done') === i.done);
  const doneCount = items.filter((i) => i.done).length;

  return (
    <Card>
      <form onSubmit={add} className="flex gap-3">
        <label htmlFor="todo-new" className="sr-only">New task</label>
        <input id="todo-new" value={text} onChange={(e) => setText(e.target.value)} placeholder="What needs doing?" maxLength={200} className={fieldClass} />
        <button type="submit" className={btnPrimary}><Plus className="h-4 w-4" aria-hidden="true" /> Add</button>
      </form>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2" role="group" aria-label="Show tasks">
          {FILTERS.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)} className={`${btnGhost} h-9 ${filter === id ? '!border-[var(--line-strong)] !bg-[var(--tool)] !text-white' : ''}`}>{label}</button>
          ))}
        </div>
        <p className="text-sm text-muted">{items.length ? `${doneCount} of ${items.length} done` : 'No tasks yet'}</p>
      </div>
      <ul className="mt-4 divide-y divide-[var(--line)] rounded-xl border border-[var(--line)]">
        {shown.length === 0 && <li className="px-4 py-8 text-center text-sm text-muted">{items.length ? 'Nothing in this view.' : 'Add your first task above.'}</li>}
        {shown.map((i) => (
          <li key={i.id} className="flex items-center gap-3 px-4 py-3">
            <button type="button" role="checkbox" aria-checked={i.done} aria-label={`Mark "${i.title}" as ${i.done ? 'not done' : 'done'}`} onClick={() => toggle(i.id)} className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-xl border ${i.done ? 'border-[var(--line-strong)] bg-[var(--tool)] text-white' : 'border-[var(--line)]'}`}>
              {i.done && <Check className="h-4 w-4" aria-hidden="true" />}
            </button>
            <span className={`min-w-0 flex-1 break-words text-sm ${i.done ? 'text-muted line-through' : 'text-[var(--fg)]'}`}>{i.title}</span>
            <button type="button" className={btnDanger} onClick={() => remove(i.id)} aria-label={`Delete "${i.title}"`}><X className="h-4 w-4" aria-hidden="true" /></button>
          </li>
        ))}
      </ul>
      {doneCount > 0 && <button type="button" className={`${btnGhost} mt-4`} onClick={() => setItems(items.filter((i) => !i.done))}>Clear {doneCount} done</button>}
      <Note>{SAVED_NOTE}</Note>
    </Card>
  );
}
