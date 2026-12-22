import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from "../icons.jsx";
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import CurrencyInput from './CurrencyInput.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { labelClass } from '../ui/field-styles.js';

const inputClass = 'input';

let uid = 0;
const newPerson = (name = '', amount = '') => ({ id: `p${++uid}`, name, amount });

const SAMPLE = { people: [{ id: 's1', name: 'Alex', amount: '32.50' }, { id: 's2', name: 'Sam', amount: '18.00' }, { id: 's3', name: 'Jordan', amount: '24.75' }], taxTip: '15' };

function computeSplit({ people, taxTip }) {
  const valid = people.filter(p => p.amount !== '' && Number(p.amount) >= 0);
  if (valid.length === 0) return { error: 'Add at least one person with an item amount.' };

  const pct = Number(taxTip) || 0;
  const subtotal = valid.reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const extra = (subtotal * pct) / 100;
  const total = subtotal + extra;

  const shares = valid.map(p => {
    const amount = Number(p.amount) || 0;
    const share = subtotal > 0 ? amount / subtotal : 0;
    return { name: p.name || 'Guest', amount, owes: amount + extra * share };
  });

  return { subtotal, extra, total, shares };
}

export default function BillSplitterCalculator({ onResult, initialInputs, resultActions, curSymbol = '$' }) {
  const [people, setPeople] = useState(() => {
    if (initialInputs?.people) {
      try {
        const parsed = typeof initialInputs.people === 'string' ? JSON.parse(initialInputs.people) : initialInputs.people;
        if (Array.isArray(parsed) && parsed.length) return parsed.map(p => ({ ...p, id: p.id || `p${++uid}` }));
      } catch { /* fall through */ }
    }
    return [newPerson(), newPerson()];
  });
  const [taxTip, setTaxTip] = useState(initialInputs?.taxTip ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const updatePerson = (id, field, value) => setPeople(prev => prev.map(p => (p.id === id ? { ...p, [field]: value } : p)));
  const addPerson = () => setPeople(prev => [...prev, newPerson()]);
  const removePerson = id => setPeople(prev => (prev.length > 1 ? prev.filter(p => p.id !== id) : prev));

  const handleCalculate = () => calculate(() => computeSplit({ people, taxTip }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setPeople(SAMPLE.people); setTaxTip(SAMPLE.taxTip);
    calculate(() => computeSplit(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeSplit({ people, taxTip: initialInputs.taxTip ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    const shareEntries = Object.fromEntries(result.shares.map(s => [s.name, `${curSymbol}${s.owes.toFixed(2)}`]));
    onResult?.({ people: JSON.stringify(people), taxTip }, {
      'Grand Total': `${curSymbol}${result.total.toFixed(2)}`,
      'Tax/Tip Added': `${curSymbol}${result.extra.toFixed(2)}`,
      ...shareEntries,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-3 mt-4">
          {people.map((p, i) => (
            <div key={p.id} className="flex items-center gap-2">
              <input type="text" value={p.name} onChange={e => updatePerson(p.id, 'name', e.target.value)} placeholder={`Person ${i + 1}`} className={`${inputClass} flex-1`} />
              <CurrencyInput curSymbol={curSymbol} compact value={p.amount} onChange={e => updatePerson(p.id, 'amount', e.target.value)} placeholder="0.00" className="w-28 shrink-0" />
              <button type="button" onClick={() => removePerson(p.id)} className="btn-icon !h-9 !min-h-0 !w-9" title="Remove person">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <button type="button" onClick={addPerson} className="btn btn-ghost w-full">
            <Plus className="w-3.5 h-3.5" /> Add Person
          </button>
          <div>
            <label className={labelClass}>Tax + Tip (% of subtotal)</label>
            <input type="number" value={taxTip} onChange={e => setTaxTip(e.target.value)} placeholder="15" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="mb-1 text-sm text-muted">Grand total</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{curSymbol}{result.total.toFixed(2)}</p>
              <p className="text-xs text-muted mt-1">Subtotal {curSymbol}{result.subtotal.toFixed(2)} + {curSymbol}{result.extra.toFixed(2)} tax/tip</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4 space-y-2">
              <p className="text-sm text-muted mb-1">Each person owes</p>
              {result.shares.map((s, i) => (
                <div key={i} className="flex items-center justify-between text-sm rounded-lg bg-[var(--surface-2)] px-3 py-2">
                  <span className="text-muted">{s.name}</span>
                  <span className="font-semibold text-[var(--fg)] tabular-nums">{curSymbol}{s.owes.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Add item amounts per person, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
