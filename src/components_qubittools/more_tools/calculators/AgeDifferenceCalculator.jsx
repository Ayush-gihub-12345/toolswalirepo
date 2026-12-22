import React, { useEffect, useState } from 'react';
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass } from '../ui/field-styles.js';

const SAMPLE = { name1: 'Person A', birth1: '1988-03-10', name2: 'Person B', birth2: '1992-11-25' };

function computeAgeDiff({ name1, birth1, name2, birth2 }) {
  if (!birth1 || !birth2) return { error: 'Choose both birth dates.' };
  const d1 = new Date(birth1 + 'T00:00:00');
  const d2 = new Date(birth2 + 'T00:00:00');
  if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return { error: 'Enter valid dates.' };

  const [older, younger] = d1 <= d2 ? [d1, d2] : [d2, d1];
  const olderName = d1 <= d2 ? (name1 || 'Person A') : (name2 || 'Person B');
  const youngerName = d1 <= d2 ? (name2 || 'Person B') : (name1 || 'Person A');

  let years = younger.getFullYear() - older.getFullYear();
  let months = younger.getMonth() - older.getMonth();
  let days = younger.getDate() - older.getDate();
  if (days < 0) {
    months--;
    const prevMonth = new Date(younger.getFullYear(), younger.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }
  const totalDays = Math.round((younger - older) / 86400000);

  return { olderName, youngerName, years, months, days, totalDays };
}

export default function AgeDifferenceCalculator({ onResult, initialInputs, resultActions }) {
  const [name1, setName1] = useState(initialInputs?.name1 ?? '');
  const [birth1, setBirth1] = useState(initialInputs?.birth1 ?? '');
  const [name2, setName2] = useState(initialInputs?.name2 ?? '');
  const [birth2, setBirth2] = useState(initialInputs?.birth2 ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeAgeDiff({ name1, birth1, name2, birth2 }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setName1(SAMPLE.name1); setBirth1(SAMPLE.birth1); setName2(SAMPLE.name2); setBirth2(SAMPLE.birth2);
    calculate(() => computeAgeDiff(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeAgeDiff({ name1: initialInputs.name1 ?? '', birth1: initialInputs.birth1 ?? '', name2: initialInputs.name2 ?? '', birth2: initialInputs.birth2 ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ name1, birth1, name2, birth2 }, {
      'Age Difference': `${result.years} years, ${result.months} months, ${result.days} days`,
      Older: result.olderName,
      'Total Days Apart': result.totalDays.toLocaleString(),
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <input type="text" value={name1} onChange={e => setName1(e.target.value)} placeholder="Person A" className={inputClass} />
            <input type="date" value={birth1} onChange={e => setBirth1(e.target.value)} className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input type="text" value={name2} onChange={e => setName2(e.target.value)} placeholder="Person B" className={inputClass} />
            <input type="date" value={birth2} onChange={e => setBirth2(e.target.value)} className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Age difference</p>
              <p className="text-2xl font-bold text-[var(--fg)]">{result.years}y {result.months}m {result.days}d</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Older</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.olderName}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Total days apart</p>
              <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.totalDays.toLocaleString()}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter both birth dates, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
