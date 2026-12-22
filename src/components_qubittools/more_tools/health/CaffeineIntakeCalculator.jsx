import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { BandGauge } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const CAFFEINE_BANDS = [
  { key: 'Pregnancy-safe', min: 0, max: 200, color: '#10b981' },
  { key: 'Within FDA Guideline', min: 200, max: 400, color: '#f59e0b' },
  { key: 'Above Guideline', min: 400, max: 600, color: '#ef4444' },
];

const SAMPLE = { mgPerServing: '95', servings: '2' };

function computeCaffeine({ mgPerServing, servings }) {
  const mg = Number(mgPerServing);
  const s = Number(servings);
  if (!mgPerServing || !servings || mg <= 0 || s <= 0) return { error: 'Enter caffeine per serving and number of servings.' };
  const totalMg = mg * s;
  let status;
  if (totalMg <= 200) status = 'Within pregnancy-safe guideline';
  else if (totalMg <= 400) status = 'Within general FDA guideline (under 400 mg)';
  else status = 'Above the general FDA guideline of 400 mg/day';
  return { totalMg, status };
}

export default function CaffeineIntakeCalculator({ onResult, initialInputs, resultActions }) {
  const [mgPerServing, setMgPerServing] = useState(initialInputs?.mgPerServing ?? '');
  const [servings, setServings] = useState(initialInputs?.servings ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ mgPerServing, servings });
  const handleCalculate = () => calculate(() => computeCaffeine(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setMgPerServing(SAMPLE.mgPerServing); setServings(SAMPLE.servings);
    calculate(() => computeCaffeine(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeCaffeine({ mgPerServing: initialInputs.mgPerServing ?? '', servings: initialInputs.servings ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Total Caffeine': `${Math.round(result.totalMg)} mg`, 'Status': result.status });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Caffeine per serving (mg)</label>
              <input type="number" value={mgPerServing} onChange={e => setMgPerServing(e.target.value)} placeholder="95" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Servings per day</label>
              <input type="number" value={servings} onChange={e => setServings(e.target.value)} placeholder="2" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Total caffeine</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{Math.round(result.totalMg)} <span className="text-base font-normal text-muted">mg/day</span></p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Status</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.status}</p>
            </div>
            <BandGauge value={result.totalMg} max={600} bands={CAFFEINE_BANDS} unit=" mg" />
            <p className="text-xs text-muted px-1">FDA general guidance: up to 400 mg/day is not associated with dangerous effects for most healthy adults; those who are pregnant are advised to limit intake to under 200 mg/day. General dietary guidance, not personalized medical advice.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter caffeine per serving and servings, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
