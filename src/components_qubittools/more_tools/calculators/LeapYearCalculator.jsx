import React, { useEffect, useState } from 'react';
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { year: String(new Date().getFullYear()) };

function isLeap(y) {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

function nextLeapYear(y) {
  let n = y + 1;
  while (!isLeap(n)) n++;
  return n;
}

function computeLeapYear({ year }) {
  const y = Math.round(Number(year));
  if (year === '' || isNaN(y)) return { error: 'Enter a year.' };
  const leap = isLeap(y);
  const reason = y % 400 === 0 ? 'Divisible by 400' : y % 100 === 0 ? 'Divisible by 100 but not 400' : y % 4 === 0 ? 'Divisible by 4, not by 100' : 'Not divisible by 4';
  return { year: y, leap, reason, days: leap ? 366 : 365, nextLeap: nextLeapYear(y) };
}

export default function LeapYearCalculator({ onResult, initialInputs, resultActions }) {
  const [year, setYear] = useState(initialInputs?.year ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeLeapYear({ year }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setYear(SAMPLE.year);
    calculate(() => computeLeapYear(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeLeapYear({ year: initialInputs.year ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ year }, {
      Year: String(result.year),
      'Leap Year?': result.leap ? 'Yes' : 'No',
      'Days in Year': String(result.days),
      'Next Leap Year': String(result.nextLeap),
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Year</label>
            <input type="number" value={year} onChange={e => setYear(e.target.value)} placeholder={String(new Date().getFullYear())} className={inputClass} />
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
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm text-muted">{result.year}</p>
                </div>
                <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${result.leap ? 'bg-emerald-500/15 text-emerald-500' : 'bg-[var(--surface-2)] text-muted'}`}>
                  {result.leap ? 'Leap Year' : 'Not a Leap Year'}
                </span>
              </div>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.days} <span className="text-base font-medium text-muted">days</span></p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Rule applied</p>
              <p className="text-sm font-semibold text-[var(--fg)]">{result.reason}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Next leap year</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.nextLeap}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a year, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
