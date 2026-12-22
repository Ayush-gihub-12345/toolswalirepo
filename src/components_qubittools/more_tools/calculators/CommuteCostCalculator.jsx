import React, { useEffect, useState } from 'react';
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import CurrencyInput from './CurrencyInput.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { oneWayDistance: '18', costPerDistance: '0.12', daysPerWeek: '5' };

function computeCommute({ oneWayDistance, costPerDistance, daysPerWeek }) {
  const d = Number(oneWayDistance), c = Number(costPerDistance);
  if (!oneWayDistance || !costPerDistance || isNaN(d) || isNaN(c) || d <= 0 || c <= 0) return { error: 'Enter distance and cost per distance unit.' };
  const days = Math.max(Number(daysPerWeek) || 5, 0);

  const dailyCost = d * 2 * c;
  const weeklyCost = dailyCost * days;
  const monthlyCost = weeklyCost * 4.33;
  const yearlyCost = weeklyCost * 52;

  return { dailyCost, weeklyCost, monthlyCost, yearlyCost };
}

export default function CommuteCostCalculator({ onResult, initialInputs, resultActions, curSymbol = '$' }) {
  const [oneWayDistance, setOneWayDistance] = useState(initialInputs?.oneWayDistance ?? '');
  const [costPerDistance, setCostPerDistance] = useState(initialInputs?.costPerDistance ?? '');
  const [daysPerWeek, setDaysPerWeek] = useState(initialInputs?.daysPerWeek ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeCommute({ oneWayDistance, costPerDistance, daysPerWeek }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setOneWayDistance(SAMPLE.oneWayDistance); setCostPerDistance(SAMPLE.costPerDistance); setDaysPerWeek(SAMPLE.daysPerWeek);
    calculate(() => computeCommute(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeCommute({ oneWayDistance: initialInputs.oneWayDistance ?? '', costPerDistance: initialInputs.costPerDistance ?? '', daysPerWeek: initialInputs.daysPerWeek ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ oneWayDistance, costPerDistance, daysPerWeek }, {
      'Monthly Cost': `${curSymbol}${result.monthlyCost.toFixed(2)}`,
      'Weekly Cost': `${curSymbol}${result.weeklyCost.toFixed(2)}`,
      'Yearly Cost': `${curSymbol}${result.yearlyCost.toFixed(2)}`,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>One-way distance</label>
            <input type="number" value={oneWayDistance} onChange={e => setOneWayDistance(e.target.value)} placeholder="18" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Cost per distance unit</label>
            <CurrencyInput curSymbol={curSymbol} value={costPerDistance} onChange={e => setCostPerDistance(e.target.value)} placeholder="0.12" />
          </div>
          <div>
            <label className={labelClass}>Commute days / week</label>
            <input type="number" min="0" max="7" value={daysPerWeek} onChange={e => setDaysPerWeek(e.target.value)} placeholder="5" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Monthly cost</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{curSymbol}{result.monthlyCost.toFixed(2)}</p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Daily</p>
                <p className="text-sm font-bold text-[var(--fg)]">{curSymbol}{result.dailyCost.toFixed(2)}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Weekly</p>
                <p className="text-sm font-bold text-[var(--fg)]">{curSymbol}{result.weeklyCost.toFixed(2)}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Yearly</p>
                <p className="text-sm font-bold text-[var(--fg)]">{curSymbol}{result.yearlyCost.toFixed(0)}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter commute details, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
