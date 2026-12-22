import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { BandGauge } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const BMR_BANDS = [
  { key: 'Low', min: 0, max: 1300, color: '#3b82f6' },
  { key: 'Average', min: 1300, max: 1800, color: '#10b981' },
  { key: 'Above Average', min: 1800, max: 2200, color: '#84cc16' },
  { key: 'High', min: 2200, max: 3000, color: '#f59e0b' },
];

const SEX = [{ key: 'Male', label: 'Male' }, { key: 'Female', label: 'Female' }];
const SAMPLE = { sex: 'Male', age: '30', weight: '70', height: '175' };

function computeBmr({ sex, age, weight, height }) {
  const w = Number(weight), h = Number(height), a = Number(age);
  if (!weight || !height || !age || w <= 0 || h <= 0 || a <= 0) return { error: 'Enter age, weight, and height.' };
  const bmr = 10 * w + 6.25 * h - 5 * a + (sex === 'Female' ? -161 : 5);
  return { bmr, perHour: bmr / 24 };
}

export default function BmrCalculator({ onResult, initialInputs, resultActions }) {
  const [sex, setSex] = useState(initialInputs?.sex || 'Male');
  const [age, setAge] = useState(initialInputs?.age ?? '');
  const [weight, setWeight] = useState(initialInputs?.weight ?? '');
  const [height, setHeight] = useState(initialInputs?.height ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ sex, age, weight, height });
  const handleCalculate = () => calculate(() => computeBmr(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setSex(SAMPLE.sex); setAge(SAMPLE.age); setWeight(SAMPLE.weight); setHeight(SAMPLE.height);
    calculate(() => computeBmr(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeBmr({ sex: initialInputs.sex || 'Male', age: initialInputs.age ?? '', weight: initialInputs.weight ?? '', height: initialInputs.height ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { BMR: `${Math.round(result.bmr)} cal/day`, 'Per Hour': `${result.perHour.toFixed(0)} cal` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Sex" options={SEX} value={sex} onChange={setSex} />
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>Age</label>
              <input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="30" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Weight (kg)</label>
              <input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="70" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Height (cm)</label>
              <input type="number" value={height} onChange={e => setHeight(e.target.value)} placeholder="175" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Basal metabolic rate</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{Math.round(result.bmr)} <span className="text-base font-normal text-muted">cal/day</span></p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Per hour</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.perHour.toFixed(0)} cal</p>
            </div>
            <BandGauge title="Where your BMR falls" value={result.bmr} max={3000} bands={BMR_BANDS} unit="" />
            <p className="text-xs text-muted px-1">Mifflin-St Jeor equation — multiply by an activity factor to estimate total daily needs.</p>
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
