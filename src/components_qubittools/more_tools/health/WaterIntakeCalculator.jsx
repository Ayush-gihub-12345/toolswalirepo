import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { ProgressRing } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { weight: '70', exercise: '30' };

function computeWater({ weight, exercise }) {
  const w = Number(weight) || 0;
  const ex = Number(exercise) || 0;
  if (w <= 0) return { error: 'Enter your body weight.' };
  const liters = w * 0.033 + (ex / 30) * 0.35;
  return { liters: liters.toFixed(1), cups: Math.round(liters * 4), bottles: Math.round(liters * 2) };
}

export default function WaterIntakeCalculator({ onResult, initialInputs, resultActions }) {
  const [weight, setWeight] = useState(initialInputs?.weight ?? '');
  const [exercise, setExercise] = useState(initialInputs?.exercise ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ weight, exercise });
  const handleCalculate = () => calculate(() => computeWater(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setWeight(SAMPLE.weight); setExercise(SAMPLE.exercise);
    calculate(() => computeWater(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeWater({ weight: initialInputs.weight ?? '', exercise: initialInputs.exercise ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Daily Water Target': `${result.liters} L`,
      'In Cups (250 mL)': `${result.cups} cups`,
      'In Bottles (500 mL)': `${result.bottles} bottles`,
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
          <div>
            <label className={labelClass}>Exercise (minutes/day)</label>
            <input type="number" value={exercise} onChange={e => setExercise(e.target.value)} placeholder="30" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Daily water target</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.liters} <span className="text-base font-normal text-muted">L</span></p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">In cups (250 mL)</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.cups}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">In bottles (500 mL)</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.bottles}</p>
              </div>
            </div>
            <ProgressRing value={Number(result.liters)} max={4} color="#0ea5e9" label="of ~4 L daily reference max" sublabel={`${result.cups} cups / ${result.bottles} bottles`} />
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
