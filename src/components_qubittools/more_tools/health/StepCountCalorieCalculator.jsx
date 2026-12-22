import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { ProgressRing } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { steps: '8000', weight: '70', stepLength: '70' };

function computeStepCalories({ steps, weight, stepLength }) {
  const s = Number(steps), w = Number(weight);
  const len = Number(stepLength) || 70;
  if (!steps || !weight || s <= 0 || w <= 0) return { error: 'Enter your step count and weight.' };
  const distanceKm = (s * len) / 100000;
  const calories = s * (w / 70) * 0.04;
  return { steps: s, distanceKm, calories };
}

export default function StepCountCalorieCalculator({ onResult, initialInputs, resultActions }) {
  const [steps, setSteps] = useState(initialInputs?.steps ?? '');
  const [weight, setWeight] = useState(initialInputs?.weight ?? '');
  const [stepLength, setStepLength] = useState(initialInputs?.stepLength ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ steps, weight, stepLength });
  const handleCalculate = () => calculate(() => computeStepCalories(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setSteps(SAMPLE.steps); setWeight(SAMPLE.weight); setStepLength(SAMPLE.stepLength);
    calculate(() => computeStepCalories(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeStepCalories({ steps: initialInputs.steps ?? '', weight: initialInputs.weight ?? '', stepLength: initialInputs.stepLength ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Distance': `${result.distanceKm.toFixed(2)} km`, 'Calories Burned': `${Math.round(result.calories)} cal` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Steps</label>
              <input type="number" value={steps} onChange={e => setSteps(e.target.value)} placeholder="8000" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Weight (kg)</label>
              <input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="70" className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Step Length (cm, optional)</label>
            <input type="number" value={stepLength} onChange={e => setStepLength(e.target.value)} placeholder="70" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Calories burned</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{Math.round(result.calories)} <span className="text-base font-normal text-muted">cal</span></p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Distance walked</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.distanceKm.toFixed(2)} km</p>
            </div>
            <ProgressRing value={result.steps} max={10000} color="#22c55e" label="of 10,000-step daily goal" sublabel={`${result.distanceKm.toFixed(2)} km walked`} />
            <p className="text-xs text-muted px-1">Rough estimate based on average step length and body weight — actual calorie burn varies by pace, terrain, and fitness level. Not personalized medical advice.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your steps and weight, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
