import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { birthdate: '1995-03-20' };
const DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function computeDaysUntil({ birthdate }) {
  if (!birthdate) return { error: 'Choose your birthdate.' };
  const bd = new Date(birthdate + 'T00:00:00');
  if (isNaN(bd.getTime())) return { error: 'Enter a valid date.' };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let next = new Date(today.getFullYear(), bd.getMonth(), bd.getDate());
  if (next < today) next = new Date(today.getFullYear() + 1, bd.getMonth(), bd.getDate());
  const daysUntil = Math.round((next - today) / 86400000);
  const turningAge = next.getFullYear() - bd.getFullYear();
  return { daysUntil, dow: DOW[next.getDay()], turningAge, nextDate: next };
}

export default function DaysUntilBirthdayCalculator({ onResult, initialInputs, resultActions }) {
  const [birthdate, setBirthdate] = useState(initialInputs?.birthdate ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ birthdate });
  const handleCalculate = () => calculate(() => computeDaysUntil(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setBirthdate(SAMPLE.birthdate);
    calculate(() => computeDaysUntil(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeDaysUntil({ birthdate: initialInputs.birthdate ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Days Until': String(result.daysUntil), 'Falls On': result.dow, 'Turning Age': String(result.turningAge) });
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
              <p className="mb-1 text-sm text-muted">Days until next birthday</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.daysUntil}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Falls on</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.dow}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Turning</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.turningAge}</p>
              </div>
            </div>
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
