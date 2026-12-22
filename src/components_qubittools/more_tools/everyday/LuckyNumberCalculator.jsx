import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { birthdate: '1990-06-15' };

function digitSum(str) {
  let sum = 0;
  for (const ch of str) if (/\d/.test(ch)) sum += Number(ch);
  return sum;
}
function digitRoot(n) {
  let x = n;
  while (x > 9) x = digitSum(String(x));
  return x;
}

function computeLucky({ birthdate }) {
  if (!birthdate) return { error: 'Choose your birthdate.' };
  const digits = birthdate.replace(/-/g, '');
  const coreSum = digitSum(digits);
  const core = digitRoot(coreSum);
  const todayStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const todaySum = digitSum(digits) + digitSum(todayStr);
  const today = digitRoot(todaySum);
  return { core, today };
}

export default function LuckyNumberCalculator({ onResult, initialInputs, resultActions }) {
  const [birthdate, setBirthdate] = useState(initialInputs?.birthdate ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ birthdate });
  const handleCalculate = () => calculate(() => computeLucky(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setBirthdate(SAMPLE.birthdate);
    calculate(() => computeLucky(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeLucky({ birthdate: initialInputs.birthdate ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Core Lucky Number': String(result.core), "Today's Lucky Number": String(result.today) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Birthdate</label>
            <input type="date" value={birthdate} onChange={e => setBirthdate(e.target.value)} className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Core lucky number</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.core}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Today's lucky number</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.today}</p>
            </div>
            <p className="text-xs text-muted px-1">For entertainment purposes only — not a scientific claim.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Choose your birthdate, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
