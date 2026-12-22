import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { DonutChart } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { calories: '2200', percent: '45' };

function computeCarbs(inputs) {
  const cal = Number(inputs.calories) || 0;
  const pct = (Number(inputs.percent) || 45) / 100;
  if (cal <= 0) return { error: 'Enter your daily calories.' };
  const carbGrams = cal * pct / 4;
  return { grams: Math.round(carbGrams), pct: (pct * 100).toFixed(0) };
}

export default function CarbohydrateCalculator({ onResult, initialInputs, resultActions }) {
  const [calories, setCalories] = useState(initialInputs?.calories ?? '');
  const [percent, setPercent] = useState(initialInputs?.percent ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ calories, percent });
  const handleCalculate = () => calculate(() => computeCarbs(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setCalories(SAMPLE.calories); setPercent(SAMPLE.percent);
    calculate(() => computeCarbs(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeCarbs({ calories: initialInputs.calories ?? '', percent: initialInputs.percent ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Daily Carbohydrate Target': `${result.grams} g`,
      'Percent of Calories': `${result.pct}%`,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Daily calories</label>
              <input type="number" value={calories} onChange={e => setCalories(e.target.value)} placeholder="2200" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Carb % of calories</label>
              <input type="number" value={percent} onChange={e => setPercent(e.target.value)} placeholder="45" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Daily carbohydrate target</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.grams} <span className="text-base font-normal text-muted">g</span></p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Percent of calories</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.pct}%</p>
            </div>
            <DonutChart
              title="Calorie source split"
              centerValue={`${result.pct}%`}
              centerLabel="from carbs"
              segments={[
                { label: 'Carbohydrates', value: Number(result.pct), color: '#f59e0b' },
                { label: 'Other', value: Math.max(100 - Number(result.pct), 0), color: '#e5e7eb' },
              ]}
            />
            <p className="text-xs text-muted px-1">Based on 4 calories per gram of carbohydrate.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your calories, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
