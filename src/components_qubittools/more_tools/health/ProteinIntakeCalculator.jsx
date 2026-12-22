import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { DonutChart } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const GOALS = [
  { key: 'General health', label: 'General health' },
  { key: 'Regular exercise', label: 'Regular exercise' },
  { key: 'Build muscle', label: 'Build muscle' },
  { key: 'Lose fat, keep muscle', label: 'Lose fat, keep muscle' },
];
const SAMPLE = { weight: '70', goal: 'Regular exercise' };

function computeProtein({ weight, goal }) {
  const w = Number(weight) || 0;
  if (w <= 0) return { error: 'Enter your body weight.' };
  const ranges = { 'General health': [0.8, 1.0], 'Regular exercise': [1.2, 1.6], 'Build muscle': [1.6, 2.2], 'Lose fat, keep muscle': [1.8, 2.4] };
  const [lo, hi] = ranges[goal] || ranges['General health'];
  return { lo: Math.round(w * lo), hi: Math.round(w * hi), perMeal: Math.round(w * (lo + hi) / 2 / 4), guideline: lo + ' - ' + hi };
}

export default function ProteinIntakeCalculator({ onResult, initialInputs, resultActions }) {
  const [weight, setWeight] = useState(initialInputs?.weight ?? '');
  const [goal, setGoal] = useState(initialInputs?.goal || 'General health');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ weight, goal });
  const handleCalculate = () => calculate(() => computeProtein(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setWeight(SAMPLE.weight); setGoal(SAMPLE.goal);
    calculate(() => computeProtein(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeProtein({ weight: initialInputs.weight ?? '', goal: initialInputs.goal || 'General health' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Daily Protein Target': `${result.lo} - ${result.hi} g`,
      'Per Meal (4 meals)': `${result.perMeal} g`,
      'Guideline': `${result.guideline} g/kg`,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Weight (kg)</label>
            <input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="70" className={inputClass} />
          </div>
          <OptionDropdown label="Goal" options={GOALS} value={goal} onChange={setGoal} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="mb-1 text-sm text-muted">Daily protein target</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.lo} - {result.hi} <span className="text-base font-normal text-muted">g</span></p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Per meal (4 meals)</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.perMeal} g</p>
            </div>
            <DonutChart
              title="Daily target split (4 meals)"
              centerValue={`${result.hi}g`}
              centerLabel="max target"
              segments={[
                { label: 'Per Meal', value: result.perMeal, color: '#10b981' },
                { label: 'Remaining', value: Math.max(result.hi - result.perMeal, 0), color: '#e5e7eb' },
              ]}
            />
            <p className="text-xs text-muted px-1">Guideline: {result.guideline} g per kg of body weight.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your details, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
