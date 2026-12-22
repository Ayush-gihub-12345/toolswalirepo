import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { assignments: '6', avgMinutesEach: '35', daysAvailable: '3' };

function computeHomeworkTime({ assignments, avgMinutesEach, daysAvailable }) {
  const a = Number(assignments), m = Number(avgMinutesEach), d = Number(daysAvailable);
  if (!isFinite(a) || !isFinite(m) || a <= 0 || m <= 0) return { error: 'Enter the number of assignments and average minutes each.' };
  const totalMinutes = a * m;
  const hours = Math.floor(totalMinutes / 60);
  const mins = Math.round(totalMinutes % 60);
  const hasDays = daysAvailable !== '' && isFinite(d) && d > 0;
  return { totalMinutes, hours, mins, minutesPerDay: hasDays ? totalMinutes / d : null };
}

export default function HomeworkTimeEstimator({ onResult, initialInputs, resultActions }) {
  const [assignments, setAssignments] = useState(initialInputs?.assignments ?? '');
  const [avgMinutesEach, setAvgMinutesEach] = useState(initialInputs?.avgMinutesEach ?? '');
  const [daysAvailable, setDaysAvailable] = useState(initialInputs?.daysAvailable ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ assignments, avgMinutesEach, daysAvailable });
  const handleCalculate = () => calculate(() => computeHomeworkTime(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setAssignments(SAMPLE.assignments); setAvgMinutesEach(SAMPLE.avgMinutesEach); setDaysAvailable(SAMPLE.daysAvailable);
    calculate(() => computeHomeworkTime(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeHomeworkTime({ assignments: initialInputs.assignments ?? '', avgMinutesEach: initialInputs.avgMinutesEach ?? '', daysAvailable: initialInputs.daysAvailable ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Total Time': `${result.hours}h ${result.mins}m` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Number of assignments</label>
              <input type="number" value={assignments} onChange={e => setAssignments(e.target.value)} placeholder="6" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Avg minutes each</label>
              <input type="number" value={avgMinutesEach} onChange={e => setAvgMinutesEach(e.target.value)} placeholder="35" className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Days available (optional)</label>
            <input type="number" value={daysAvailable} onChange={e => setDaysAvailable(e.target.value)} placeholder="3" className={inputClass} />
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
              <p className="text-sm text-muted mb-1">Total homework time</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.hours}h {result.mins}m</p>
            </div>
            {result.minutesPerDay != null && (
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Minutes per day</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.minutesPerDay.toFixed(0)}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your assignments, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
