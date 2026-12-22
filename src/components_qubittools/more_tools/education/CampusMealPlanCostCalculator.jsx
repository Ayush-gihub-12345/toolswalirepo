import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { mealsPerWeek: '14', costPerMeal: '9.50', weeksPerSemester: '16' };

function computeMealCost({ mealsPerWeek, costPerMeal, weeksPerSemester }) {
  const m = Number(mealsPerWeek), c = Number(costPerMeal), w = Number(weeksPerSemester);
  if (!isFinite(m) || !isFinite(c) || !isFinite(w) || m <= 0 || c <= 0 || w <= 0) return { error: 'Enter meals per week, cost per meal, and weeks per semester.' };
  const totalCost = m * c * w;
  const costPerDay = (m * c) / 7;
  return { totalCost, costPerDay };
}

export default function CampusMealPlanCostCalculator({ onResult, initialInputs, resultActions, curSymbol = '$' }) {
  const [mealsPerWeek, setMealsPerWeek] = useState(initialInputs?.mealsPerWeek ?? '');
  const [costPerMeal, setCostPerMeal] = useState(initialInputs?.costPerMeal ?? '');
  const [weeksPerSemester, setWeeksPerSemester] = useState(initialInputs?.weeksPerSemester ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ mealsPerWeek, costPerMeal, weeksPerSemester });
  const handleCalculate = () => calculate(() => computeMealCost(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setMealsPerWeek(SAMPLE.mealsPerWeek); setCostPerMeal(SAMPLE.costPerMeal); setWeeksPerSemester(SAMPLE.weeksPerSemester);
    calculate(() => computeMealCost(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeMealCost({ mealsPerWeek: initialInputs.mealsPerWeek ?? '', costPerMeal: initialInputs.costPerMeal ?? '', weeksPerSemester: initialInputs.weeksPerSemester ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Total Cost': `${curSymbol}${result.totalCost.toFixed(2)}`, 'Cost/Day': `${curSymbol}${result.costPerDay.toFixed(2)}` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 grid grid-cols-1 gap-3">
          <div>
            <label className={labelClass}>Meals per week</label>
            <input type="number" value={mealsPerWeek} onChange={e => setMealsPerWeek(e.target.value)} placeholder="14" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Cost per meal ({curSymbol})</label>
            <input type="number" value={costPerMeal} onChange={e => setCostPerMeal(e.target.value)} placeholder="9.50" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Weeks per semester</label>
            <input type="number" value={weeksPerSemester} onChange={e => setWeeksPerSemester(e.target.value)} placeholder="16" className={inputClass} />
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
              <p className="text-sm text-muted mb-1">Total semester cost</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{curSymbol}{result.totalCost.toFixed(2)}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Cost per day</p>
              <p className="text-lg font-bold text-[var(--fg)]">{curSymbol}{result.costPerDay.toFixed(2)}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your meal plan details, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
