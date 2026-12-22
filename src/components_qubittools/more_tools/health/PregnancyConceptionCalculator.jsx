import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { Timeline } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { dueDate: '2027-01-15' };

function computeConception(inputs) {
  const due = new Date(String(inputs.dueDate || '').trim());
  if (isNaN(due.getTime())) return { error: 'Enter a valid due date.' };
  const conception = new Date(due.getTime() - 266 * 86400000);
  const lmpEst = new Date(due.getTime() - 280 * 86400000);
  const fmt = (d) => d.toISOString().split('T')[0];
  return { conception: fmt(conception), lmp: fmt(lmpEst), dueFmt: fmt(due) };
}

export default function PregnancyConceptionCalculator({ onResult, initialInputs, resultActions }) {
  const [dueDate, setDueDate] = useState(initialInputs?.dueDate ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ dueDate });
  const handleCalculate = () => calculate(() => computeConception(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setDueDate(SAMPLE.dueDate);
    calculate(() => computeConception(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeConception({ dueDate: initialInputs.dueDate ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Estimated Conception Date': result.conception,
      'Estimated Last Period Date': result.lmp,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Due date</label>
            <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Estimated conception date</p>
              <p className="text-3xl font-extrabold text-[var(--tool)] tabular-nums">{result.conception}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Estimated last period date</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.lmp}</p>
            </div>
            <Timeline
              title="Timeline"
              events={[
                { label: 'Last Period', date: result.lmp },
                { label: 'Conception', date: result.conception, highlight: true },
                { label: 'Due Date', date: result.dueFmt },
              ]}
            />
            <p className="text-xs text-muted px-1">Estimated using a 280-day (40-week) gestation calculated backward from the due date.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your due date, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
