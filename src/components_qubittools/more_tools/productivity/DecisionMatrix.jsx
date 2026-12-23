import React, { useMemo } from 'react';
import { Plus, X } from "../icons.jsx";
import { rankOptions } from '../lib/productivity.js';
import { usePersistentState } from '../hooks/usePersistentState.js';
import { Card, Note, SAVED_NOTE, btnDanger, btnGhost } from './ui.jsx';

const START = {
  criteria: [{ name: 'Cost', weight: 5 }, { name: 'Quality', weight: 4 }, { name: 'Time', weight: 3 }],
  options: [{ name: 'Option A', scores: [7, 6, 8] }, { name: 'Option B', scores: [5, 9, 6] }],
};
const cell = 'input min-w-[4rem]';

export default function DecisionMatrix() {
  const [state, setState] = usePersistentState('qt_prod_decision', START);
  const { criteria, options } = state;
  const ranked = useMemo(() => rankOptions(options, criteria), [options, criteria]);
  const clamp = (v) => (v === '' ? '' : Math.min(10, Math.max(0, Number(v) || 0)));

  const setCriterion = (i, patch) => setState({ ...state, criteria: criteria.map((c, k) => (k === i ? { ...c, ...patch } : c)) });
  const setOption = (i, patch) => setState({ ...state, options: options.map((o, k) => (k === i ? { ...o, ...patch } : o)) });
  const setScore = (oi, ci, v) => setOption(oi, { scores: criteria.map((_, k) => (k === ci ? clamp(v) : options[oi].scores?.[k] ?? 0)) });
  const addCriterion = () => setState({ criteria: [...criteria, { name: `Criterion ${criteria.length + 1}`, weight: 3 }], options: options.map((o) => ({ ...o, scores: [...(o.scores || []), 0] })) });
  const removeCriterion = (i) => setState({ criteria: criteria.filter((_, k) => k !== i), options: options.map((o) => ({ ...o, scores: (o.scores || []).filter((_, k) => k !== i) })) });
  const addOption = () => setState({ ...state, options: [...options, { name: `Option ${String.fromCharCode(65 + options.length)}`, scores: criteria.map(() => 0) }] });
  const best = ranked[0];

  return (
    <div className="space-y-6">
      <Card title="Score each option from 0 to 10">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-sm">
            <thead>
              <tr className="text-left align-bottom">
                <th className="pb-2 pr-3 text-sm text-muted">Option</th>
                {criteria.map((c, i) => (
                  <th key={i} className="px-1 pb-2">
                    <input aria-label={`Criterion ${i + 1} name`} value={c.name} onChange={(e) => setCriterion(i, { name: e.target.value })} className={`${cell} font-semibold`} />
                    <div className="mt-1 flex items-center gap-1 text-xs font-normal text-muted">
                      weight <input aria-label={`${c.name} weight`} type="number" min="0" max="10" value={c.weight} onChange={(e) => setCriterion(i, { weight: clamp(e.target.value) })} className={`${cell} !w-16`} />
                      {criteria.length > 1 && <button type="button" className={btnDanger} onClick={() => removeCriterion(i)} aria-label={`Remove ${c.name}`}><X className="h-3 w-3" aria-hidden="true" /></button>}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {options.map((o, oi) => (
                <tr key={oi} className="border-t border-[var(--line)]">
                  <td className="py-2 pr-3">
                    <div className="flex items-center gap-1">
                      <input aria-label={`Option ${oi + 1} name`} value={o.name} onChange={(e) => setOption(oi, { name: e.target.value })} className={`${cell} font-semibold`} />
                      {options.length > 2 && <button type="button" className={btnDanger} onClick={() => setState({ ...state, options: options.filter((_, k) => k !== oi) })} aria-label={`Remove ${o.name}`}><X className="h-3 w-3" aria-hidden="true" /></button>}
                    </div>
                  </td>
                  {criteria.map((c, ci) => (
                    <td key={ci} className="px-1 py-2"><input aria-label={`${o.name}, ${c.name}`} type="number" min="0" max="10" value={o.scores?.[ci] ?? 0} onChange={(e) => setScore(oi, ci, e.target.value)} className={cell} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className={btnGhost} onClick={addOption} disabled={options.length >= 8}><Plus className="h-4 w-4" aria-hidden="true" /> Add option</button>
          <button type="button" className={btnGhost} onClick={addCriterion} disabled={criteria.length >= 8}><Plus className="h-4 w-4" aria-hidden="true" /> Add criterion</button>
        </div>
        <p className="mt-3 text-xs text-muted">Weight shows how much a criterion matters (0 to 10). Give cost-like criteria a score where higher means better, for example a cheap option scores high on Cost.</p>
      </Card>
      <Card title="Ranking" out>
        <p className="mb-4 text-sm text-muted">{best && best.total > 0 ? `Best fit: ${best.name}.` : 'Enter scores to see a ranking.'}</p>
        <ol className="space-y-2">
          {ranked.map((r, i) => (
            <li key={r.name + i} className="rounded-xl border border-[var(--line)] p-3">
              <div className="flex items-center justify-between gap-3 text-sm"><span className="font-semibold text-[var(--fg)]">{i + 1}. {r.name}</span><span className="tabular-nums text-muted">{r.percent.toFixed(0)}% of the best possible ({r.total} points)</span></div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface-2)]"><div className="h-full rounded-full bg-[var(--tool)]" style={{ width: `${Math.min(100, r.percent)}%` }} /></div>
            </li>
          ))}
        </ol>
        <Note>{SAVED_NOTE}</Note>
      </Card>
    </div>
  );
}
