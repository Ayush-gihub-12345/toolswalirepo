import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { SplitBar } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { targetHours: '8', actualHours: '6.5', days: '7' };

function computeSleepDebt({ targetHours, actualHours, days }) {
  const t = Number(targetHours), a = Number(actualHours), d = Number(days);
  if (!targetHours || !actualHours || !days || t <= 0 || a < 0 || d <= 0) return { error: 'Enter target hours, actual hours, and number of days.' };

  const debt = (t - a) * d;

  return { debt: Math.abs(debt), surplus: debt < 0, targetHours: t, actualHours: a, days: d };
}

export default function SleepDebtCalculator({ onResult, initialInputs, resultActions }) {
  const [targetHours, setTargetHours] = useState(initialInputs?.targetHours ?? '');
  const [actualHours, setActualHours] = useState(initialInputs?.actualHours ?? '');
  const [days, setDays] = useState(initialInputs?.days ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ targetHours, actualHours, days });
  const handleCalculate = () => calculate(() => computeSleepDebt(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setTargetHours(SAMPLE.targetHours); setActualHours(SAMPLE.actualHours); setDays(SAMPLE.days);
    calculate(() => computeSleepDebt(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeSleepDebt({ targetHours: initialInputs.targetHours ?? '', actualHours: initialInputs.actualHours ?? '', days: initialInputs.days ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { [result.surplus ? 'Sleep Surplus' : 'Sleep Debt']: `${result.debt.toFixed(1)} hours` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>Target hours/night</label>
              <input type="number" step="0.5" value={targetHours} onChange={e => setTargetHours(e.target.value)} placeholder="8" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Actual hours/night</label>
              <input type="number" step="0.5" value={actualHours} onChange={e => setActualHours(e.target.value)} placeholder="6.5" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Days tracked</label>
              <input type="number" value={days} onChange={e => setDays(e.target.value)} placeholder="7" className={inputClass} />
            </div>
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
              <p className="mb-1 text-sm text-muted">{result.surplus ? 'Sleep Surplus' : 'Sleep Debt'}</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.debt.toFixed(1)} <span className="text-base font-normal text-muted">hours</span></p>
              <p className="text-sm text-muted mt-2">Over {result.days} days at {result.actualHours}h/night vs a {result.targetHours}h target</p>
            </div>
            <SplitBar
              title="Actual vs target sleep (per night)"
              unit=" hrs"
              segments={[
                { label: 'Actual', value: result.actualHours, color: result.surplus ? '#10b981' : '#f59e0b' },
                { label: 'Target', value: result.targetHours, color: '#3b82f6' },
              ]}
            />
            <p className="text-xs text-muted px-1">Simple estimate: (target hours - actual hours) x days. Individual sleep needs vary — this is not medical advice.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your target and actual sleep hours, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
