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

const SEX = [{ key: 'Male', label: 'Male' }, { key: 'Female', label: 'Female' }];
const SAMPLE = { sex: 'Male', age: '35' };

function computeFiberTarget({ sex, age }) {
  const a = Number(age);
  if (!age || a <= 0) return { error: 'Enter your age.' };
  if (a < 19) return { note: true, target: null, message: 'Under 19 — consult pediatric dietary guidelines for age-appropriate fiber targets.' };
  let target;
  if (sex === 'Female') {
    target = a >= 51 ? 21 : 25;
  } else {
    target = a >= 51 ? 30 : 38;
  }
  return { target, sex, age: a };
}

export default function FiberIntakeCalculator({ onResult, initialInputs, resultActions }) {
  const [sex, setSex] = useState(initialInputs?.sex || 'Male');
  const [age, setAge] = useState(initialInputs?.age ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ sex, age });
  const handleCalculate = () => calculate(() => computeFiberTarget(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setSex(SAMPLE.sex); setAge(SAMPLE.age);
    calculate(() => computeFiberTarget(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeFiberTarget({ sex: initialInputs.sex || 'Male', age: initialInputs.age ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error || result.note) return;
    onResult?.(buildArgs(), { 'Recommended Fiber': `${result.target} g/day` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Sex" options={SEX} value={sex} onChange={setSex} />
          <div>
            <label className={labelClass}>Age</label>
            <input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="35" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error && !result.note ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="mb-1 text-sm text-muted">Recommended daily fiber</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.target} <span className="text-base font-normal text-muted">g/day</span></p>
            </div>
            <ProgressRing value={result.target} max={38} color="#22c55e" label="of 38g upper reference target" />
            <p className="text-xs text-muted px-1">Based on general Institute of Medicine / Academy of Nutrition and Dietetics population guidelines — a general target, not personalized medical advice.</p>
          </div>
        ) : result && result.note ? (
          <div className="text-muted text-sm">
            {result.message}
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your sex and age, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
