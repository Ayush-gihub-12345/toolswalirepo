import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { ProgressRing } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const ACTIVITIES = [
  'Walking (5 km/h)', 'Running (8 km/h)', 'Running (11 km/h)', 'Cycling (moderate)',
  'Swimming (moderate)', 'Strength training', 'Yoga', 'HIIT workout',
].map(a => ({ key: a, label: a }));
const SAMPLE = { activity: 'Running (8 km/h)', weight: '70', minutes: '45' };

function computeCalories({ activity, weight, minutes }) {
  const mets = { 'Walking (5 km/h)': 3.5, 'Running (8 km/h)': 8.3, 'Running (11 km/h)': 11.0, 'Cycling (moderate)': 7.5, 'Swimming (moderate)': 6.0, 'Strength training': 5.0, 'Yoga': 3.0, 'HIIT workout': 8.0 };
  const met = mets[activity] || 3.5;
  const w = Number(weight) || 0;
  const min = Number(minutes) || 0;
  if (w <= 0 || min <= 0) return { error: 'Enter weight and duration.' };
  const cal = met * 3.5 * w / 200 * min;
  return { cal: Math.round(cal), perHour: Math.round(cal / min * 60), met };
}

export default function CaloriesBurnedCalculator({ onResult, initialInputs, resultActions }) {
  const [activity, setActivity] = useState(initialInputs?.activity || 'Walking (5 km/h)');
  const [weight, setWeight] = useState(initialInputs?.weight ?? '');
  const [minutes, setMinutes] = useState(initialInputs?.minutes ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ activity, weight, minutes });
  const handleCalculate = () => calculate(() => computeCalories(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setActivity(SAMPLE.activity); setWeight(SAMPLE.weight); setMinutes(SAMPLE.minutes);
    calculate(() => computeCalories(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeCalories({ activity: initialInputs.activity || 'Walking (5 km/h)', weight: initialInputs.weight ?? '', minutes: initialInputs.minutes ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Calories Burned': `${result.cal} cal`,
      'Per Hour': `${result.perHour} cal`,
      'MET Value': `${result.met}`,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Activity" options={ACTIVITIES} value={activity} onChange={setActivity} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Weight (kg)</label>
              <input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="70" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Duration (minutes)</label>
              <input type="number" value={minutes} onChange={e => setMinutes(e.target.value)} placeholder="45" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Calories burned</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.cal} <span className="text-base font-normal text-muted">cal</span></p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Per hour</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.perHour} cal</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">MET value</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.met}</p>
              </div>
            </div>
            <ProgressRing value={result.met} max={12} color="#f97316" label="Exercise intensity (MET / 12)" sublabel={`${result.perHour} cal/hour at this intensity`} />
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
