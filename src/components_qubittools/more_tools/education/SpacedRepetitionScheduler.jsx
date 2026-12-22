import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const INTERVALS = [1, 3, 7, 14, 30, 90];
const todayIso = () => new Date().toISOString().split('T')[0];
const SAMPLE = { startDate: todayIso() };

function computeSchedule({ startDate }) {
  if (!startDate) return { error: 'Pick a start date.' };
  const start = new Date(startDate + 'T00:00:00');
  if (isNaN(start.getTime())) return { error: 'Enter a valid start date.' };
  const reviews = INTERVALS.map((days, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() + days);
    return { label: `Review ${i + 1}`, days, date: d.toISOString().split('T')[0] };
  });
  return { reviews };
}

export default function SpacedRepetitionScheduler({ onResult, initialInputs, resultActions }) {
  const [startDate, setStartDate] = useState(initialInputs?.startDate ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ startDate });
  const handleCalculate = () => calculate(() => computeSchedule(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setStartDate(SAMPLE.startDate);
    calculate(() => computeSchedule(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeSchedule({ startDate: initialInputs.startDate ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Final Review': result.reviews[result.reviews.length - 1].date });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <label className={labelClass}>Start date</label>
          <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className={inputClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-2">
            {result.reviews.map((r, i) => (
              <div key={i} className="rounded-xl bg-[var(--surface-2)] p-3 flex items-center justify-between">
                <p className="text-sm font-semibold text-[var(--fg)]">{r.label} <span className="text-xs text-muted font-normal">(+{r.days}d)</span></p>
                <p className="text-sm font-bold text-[var(--fg)] tabular-nums">{r.date}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Pick a start date, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
