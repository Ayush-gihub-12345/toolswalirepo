import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const futureIso = () => { const d = new Date(); d.setDate(d.getDate() + 70); return d.toISOString().split('T')[0]; };
const SAMPLE = { endDate: futureIso() };

function computeRemaining({ endDate }) {
  if (!endDate) return { error: 'Pick the semester end date.' };
  const end = new Date(endDate + 'T00:00:00');
  if (isNaN(end.getTime())) return { error: 'Enter a valid date.' };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const diffDays = Math.round((end - today) / 86400000);
  if (diffDays < 0) return { error: `This date has already passed (${Math.abs(diffDays)} days ago).` };
  return { days: diffDays, weeks: diffDays / 7 };
}

export default function SemesterWeeksRemainingCalculator({ onResult, initialInputs, resultActions }) {
  const [endDate, setEndDate] = useState(initialInputs?.endDate ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ endDate });
  const handleCalculate = () => calculate(() => computeRemaining(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setEndDate(SAMPLE.endDate);
    calculate(() => computeRemaining(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeRemaining({ endDate: initialInputs.endDate ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Days Remaining': String(result.days), 'Weeks Remaining': result.weeks.toFixed(1) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <label className={labelClass}>Semester end date</label>
          <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className={inputClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="text-sm text-muted mb-1">Weeks remaining</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.weeks.toFixed(1)}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Days remaining</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.days}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Pick the semester end date, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
