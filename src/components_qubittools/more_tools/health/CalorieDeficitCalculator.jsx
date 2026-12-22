import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { SplitBar } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { tdee: '2400', targetWeightLossPerWeek: '0.5', currentWeight: '85', goalWeight: '75' };
const KCAL_PER_KG_FAT = 7700;

function computeDeficit({ tdee, targetWeightLossPerWeek, currentWeight, goalWeight }) {
  const t = Number(tdee), rate = Number(targetWeightLossPerWeek);
  if (!tdee || !targetWeightLossPerWeek || t <= 0 || rate <= 0) return { error: 'Enter your maintenance calories and target weekly weight loss.' };

  const dailyDeficit = (rate * KCAL_PER_KG_FAT) / 7;
  const targetCalories = t - dailyDeficit;
  const aggressive = dailyDeficit > 1000;

  let weeksToGoal = null;
  const cw = Number(currentWeight), gw = Number(goalWeight);
  if (currentWeight && goalWeight && cw > gw) {
    weeksToGoal = (cw - gw) / rate;
  }

  return { tdee: t, dailyDeficit, targetCalories, aggressive, weeksToGoal };
}

export default function CalorieDeficitCalculator({ onResult, initialInputs, resultActions }) {
  const [tdee, setTdee] = useState(initialInputs?.tdee ?? '');
  const [targetWeightLossPerWeek, setRate] = useState(initialInputs?.targetWeightLossPerWeek ?? '');
  const [currentWeight, setCurrentWeight] = useState(initialInputs?.currentWeight ?? '');
  const [goalWeight, setGoalWeight] = useState(initialInputs?.goalWeight ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ tdee, targetWeightLossPerWeek, currentWeight, goalWeight });
  const handleCalculate = () => calculate(() => computeDeficit(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setTdee(SAMPLE.tdee); setRate(SAMPLE.targetWeightLossPerWeek); setCurrentWeight(SAMPLE.currentWeight); setGoalWeight(SAMPLE.goalWeight);
    calculate(() => computeDeficit(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeDeficit({ tdee: initialInputs.tdee ?? '', targetWeightLossPerWeek: initialInputs.targetWeightLossPerWeek ?? '', currentWeight: initialInputs.currentWeight ?? '', goalWeight: initialInputs.goalWeight ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Target Calories': `${Math.round(result.targetCalories)} cal/day`, 'Daily Deficit': `${Math.round(result.dailyDeficit)} cal` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Maintenance calories (TDEE)</label>
              <input type="number" value={tdee} onChange={e => setTdee(e.target.value)} placeholder="2400" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Target loss (kg/week)</label>
              <input type="number" step="0.1" value={targetWeightLossPerWeek} onChange={e => setRate(e.target.value)} placeholder="0.5" className={inputClass} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Current Weight (kg, optional)</label>
              <input type="number" value={currentWeight} onChange={e => setCurrentWeight(e.target.value)} placeholder="85" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Goal Weight (kg, optional)</label>
              <input type="number" value={goalWeight} onChange={e => setGoalWeight(e.target.value)} placeholder="75" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Target daily calories</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{Math.round(result.targetCalories)} <span className="text-base font-normal text-muted">cal/day</span></p>
              <p className="text-sm text-muted mt-2">Daily deficit: {Math.round(result.dailyDeficit)} cal</p>
            </div>
            {result.weeksToGoal != null && (
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Estimated time to goal</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.weeksToGoal.toFixed(1)} weeks</p>
              </div>
            )}
            {result.aggressive && (
              <div className="rounded-xl bg-amber-500/10 p-4">
                <p className="text-sm text-amber-600 dark:text-amber-400">A deficit above 1000 kcal/day is not recommended without medical supervision.</p>
              </div>
            )}
            <SplitBar
              title="Target vs maintenance calories"
              unit=" cal"
              segments={[
                { label: 'Target Calories', value: Math.round(result.targetCalories), color: '#10b981' },
                { label: 'Daily Deficit', value: Math.round(result.dailyDeficit), color: '#f59e0b' },
              ]}
            />
            <p className="text-xs text-muted px-1">Based on the estimate that 1 kg of fat is approximately 7,700 kcal. This is a general estimate, not medical advice.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your maintenance calories and target weekly loss, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
