import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { SplitBar } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SEX = [{ key: 'Male', label: 'Male' }, { key: 'Female', label: 'Female' }];
const SAMPLE = { sex: 'Male', age: '35', weight: '80', height: '175' };

// Rough population-average BMR at age 20 (calibration point), declining ~7 cal/decade after 20.
function averageBmrAtAge(age, sex) {
  const baseAge = 20;
  const baseBmr = sex === 'Female' ? 1450 : 1750;
  const declinePerDecade = 7;
  return baseBmr - ((age - baseAge) / 10) * declinePerDecade;
}

function computeMetabolicAge({ sex, age, weight, height }) {
  const w = Number(weight), h = Number(height), a = Number(age);
  if (!weight || !height || !age || w <= 0 || h <= 0 || a <= 0) return { error: 'Enter age, weight, and height.' };

  const bmr = 10 * w + 6.25 * h - 5 * a + (sex === 'Female' ? -161 : 5);

  // Search ages 15-80 for the age whose average BMR is closest to the user's BMR.
  let bestAge = 15, bestDiff = Infinity;
  for (let candidate = 15; candidate <= 80; candidate++) {
    const diff = Math.abs(averageBmrAtAge(candidate, sex) - bmr);
    if (diff < bestDiff) { bestDiff = diff; bestAge = candidate; }
  }

  return { bmr, actualAge: a, metabolicAge: bestAge, younger: bestAge < a };
}

export default function MetabolicAgeCalculator({ onResult, initialInputs, resultActions }) {
  const [sex, setSex] = useState(initialInputs?.sex || 'Male');
  const [age, setAge] = useState(initialInputs?.age ?? '');
  const [weight, setWeight] = useState(initialInputs?.weight ?? '');
  const [height, setHeight] = useState(initialInputs?.height ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ sex, age, weight, height });
  const handleCalculate = () => calculate(() => computeMetabolicAge(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setSex(SAMPLE.sex); setAge(SAMPLE.age); setWeight(SAMPLE.weight); setHeight(SAMPLE.height);
    calculate(() => computeMetabolicAge(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeMetabolicAge({ sex: initialInputs.sex || 'Male', age: initialInputs.age ?? '', weight: initialInputs.weight ?? '', height: initialInputs.height ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Metabolic Age': `${result.metabolicAge} years`, 'BMR': `${Math.round(result.bmr)} cal/day` });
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
              <input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="35" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Weight (kg)</label>
              <input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="80" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Estimated metabolic age</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.metabolicAge} <span className="text-base font-normal text-muted">years</span></p>
              <p className="text-sm text-muted mt-2">Your actual age is {result.actualAge}. Your metabolism looks {result.younger ? 'younger' : 'older'} than your actual age.</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Basal metabolic rate</p>
              <p className="text-lg font-bold text-[var(--fg)]">{Math.round(result.bmr)} cal/day</p>
            </div>
            <SplitBar
              title="Metabolic age vs actual age"
              unit=" yrs"
              segments={[
                { label: 'Metabolic Age', value: result.metabolicAge, color: result.younger ? '#10b981' : '#f59e0b' },
                { label: 'Actual Age', value: result.actualAge, color: '#3b82f6' },
              ]}
            />
            <p className="text-xs text-muted px-1">This is a fun estimate, not a clinical measurement. It compares your BMR against a rough population-average trend and should not be used for medical decisions.</p>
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
