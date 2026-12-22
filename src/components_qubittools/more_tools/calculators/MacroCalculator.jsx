import React, { useEffect, useState } from 'react';
import PieChartCard from '../PieChartCard.jsx';
import OptionDropdown from './OptionDropdown.jsx';
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { calories: '2200', plan: 'balanced' };

const PLANS = [
  { key: 'balanced', label: 'Balanced', hint: '30P / 40C / 30F', split: [0.3, 0.4, 0.3] },
  { key: 'low-carb', label: 'Low Carb', hint: '40P / 20C / 40F', split: [0.4, 0.2, 0.4] },
  { key: 'high-protein', label: 'High Protein', hint: '40P / 40C / 20F', split: [0.4, 0.4, 0.2] },
];

function computeMacro({ calories, plan }) {
  const cal = Number(calories) || 0;
  if (cal <= 0) return { error: 'Enter your daily calories.' };
  const active = PLANS.find(p => p.key === plan) || PLANS[0];
  const [p, c, f] = active.split;
  const proteinG = Math.round((cal * p) / 4);
  const carbsG = Math.round((cal * c) / 4);
  const fatG = Math.round((cal * f) / 9);
  return { proteinG, carbsG, fatG, active };
}

export default function MacroCalculator({ onResult, initialInputs, resultActions }) {
  const [calories, setCalories] = useState(initialInputs?.calories ?? '');
  const [plan, setPlan] = useState(initialInputs?.plan || 'balanced');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeMacro({ calories, plan }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setCalories(SAMPLE.calories); setPlan(SAMPLE.plan);
    calculate(() => computeMacro(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeMacro({ calories: initialInputs.calories ?? '', plan: initialInputs.plan || 'balanced' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ calories, plan }, {
      'Protein': `${result.proteinG} g`,
      'Carbohydrates': `${result.carbsG} g`,
      'Fat': `${result.fatG} g`,
      'Plan': result.active.label,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      {/* Inputs */}
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Daily calories</label>
            <input type="number" value={calories} onChange={e => setCalories(e.target.value)} placeholder="2200" className={inputClass} />
          </div>

          <OptionDropdown label="Macro plan" options={PLANS} value={plan} onChange={setPlan} />
        </div>

        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      {/* Results */}
      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <PieChartCard
              data={[
                { name: 'Protein', value: result.proteinG },
                { name: 'Carbohydrates', value: result.carbsG },
                { name: 'Fat', value: result.fatG },
              ]}
            />
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Protein</p>
                <p className="text-xl font-bold text-[var(--fg)]">{result.proteinG}g</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Carbs</p>
                <p className="text-xl font-bold text-[var(--fg)]">{result.carbsG}g</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Fat</p>
                <p className="text-xl font-bold text-[var(--fg)]">{result.fatG}g</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your daily calories, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
