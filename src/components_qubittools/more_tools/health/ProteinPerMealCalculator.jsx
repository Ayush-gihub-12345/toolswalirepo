import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { DonutChart } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { dailyProteinTarget: '140', mealsPerDay: '4' };

function computeProteinPerMeal({ dailyProteinTarget, mealsPerDay }) {
  const target = Number(dailyProteinTarget);
  const meals = Number(mealsPerDay) || 4;
  if (!dailyProteinTarget || target <= 0 || meals <= 0) return { error: 'Enter your daily protein target and number of meals.' };
  const perMeal = target / meals;
  return { perMeal, meals, target };
}

export default function ProteinPerMealCalculator({ onResult, initialInputs, resultActions }) {
  const [dailyProteinTarget, setDailyProteinTarget] = useState(initialInputs?.dailyProteinTarget ?? '');
  const [mealsPerDay, setMealsPerDay] = useState(initialInputs?.mealsPerDay ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ dailyProteinTarget, mealsPerDay });
  const handleCalculate = () => calculate(() => computeProteinPerMeal(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setDailyProteinTarget(SAMPLE.dailyProteinTarget); setMealsPerDay(SAMPLE.mealsPerDay);
    calculate(() => computeProteinPerMeal(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeProteinPerMeal({ dailyProteinTarget: initialInputs.dailyProteinTarget ?? '', mealsPerDay: initialInputs.mealsPerDay ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Protein per Meal': `${result.perMeal.toFixed(1)} g`, 'Meals per Day': `${result.meals}` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Daily protein target (g)</label>
            <input type="number" value={dailyProteinTarget} onChange={e => setDailyProteinTarget(e.target.value)} placeholder="140" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Meals per day</label>
            <input type="number" value={mealsPerDay} onChange={e => setMealsPerDay(e.target.value)} placeholder="4" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Protein per meal</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.perMeal.toFixed(1)} <span className="text-base font-normal text-muted">g</span></p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Total daily target</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.target} g across {result.meals} meals</p>
            </div>
            <DonutChart
              title="Meals breakdown"
              centerValue={result.meals}
              centerLabel="meals/day"
              segments={Array.from({ length: result.meals }, (_, i) => ({
                label: `Meal ${i + 1}`,
                value: result.perMeal,
                color: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'][i % 6],
              }))}
            />
            <p className="text-xs text-muted px-1">Simple even split of your daily protein goal — general dietary guidance, not personalized medical advice.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your protein target and meals per day, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
