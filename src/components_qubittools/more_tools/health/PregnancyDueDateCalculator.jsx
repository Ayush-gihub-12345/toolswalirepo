import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { Timeline, ProgressRing } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { lmp: '2026-05-01', cycle: '28' };

function computeDueDate({ lmp, cycle }) {
  const lmpDate = new Date(String(lmp || '').trim());
  if (isNaN(lmpDate.getTime())) return { error: 'Enter a valid date.' };
  const cyc = Number(cycle) || 28;
  const adj = cyc - 28;
  const due = new Date(lmpDate.getTime() + (280 + adj) * 86400000);
  const today = new Date();
  const daysPregnant = Math.floor((today - lmpDate) / 86400000);
  const weeks = Math.floor(daysPregnant / 7);
  const fmt = (d) => d.toISOString().split('T')[0];
  const t2 = new Date(lmpDate.getTime() + (98 + adj) * 86400000);
  const t3 = new Date(lmpDate.getTime() + (196 + adj) * 86400000);
  const out = { due: fmt(due), t2: fmt(t2), t3: fmt(t3), lmpFmt: fmt(lmpDate), daysPregnant };
  if (daysPregnant >= 0 && daysPregnant <= 310) out.progress = weeks + ' weeks ' + (daysPregnant % 7) + ' days';
  return out;
}

export default function PregnancyDueDateCalculator({ onResult, initialInputs, resultActions }) {
  const [lmp, setLmp] = useState(initialInputs?.lmp ?? '');
  const [cycle, setCycle] = useState(initialInputs?.cycle ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ lmp, cycle });
  const handleCalculate = () => calculate(() => computeDueDate(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setLmp(SAMPLE.lmp); setCycle(SAMPLE.cycle);
    calculate(() => computeDueDate(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeDueDate({ lmp: initialInputs.lmp ?? '', cycle: initialInputs.cycle ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    const data = {
      'Estimated Due Date': result.due,
      'Second Trimester Starts': result.t2,
      'Third Trimester Starts': result.t3,
    };
    if (result.progress) data['Current Progress'] = result.progress;
    onResult?.(buildArgs(), data);
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>First day of last menstrual period</label>
            <input type="date" value={lmp} onChange={e => setLmp(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Average cycle length (days)</label>
            <input type="number" value={cycle} onChange={e => setCycle(e.target.value)} placeholder="28" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Estimated due date</p>
              <p className="text-3xl font-extrabold text-[var(--tool)] tabular-nums">{result.due}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Second trimester starts</p>
                <p className="text-sm font-bold text-[var(--fg)]">{result.t2}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Third trimester starts</p>
                <p className="text-sm font-bold text-[var(--fg)]">{result.t3}</p>
              </div>
            </div>
            {result.progress && (
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Current progress</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.progress}</p>
              </div>
            )}
            {result.progress && (
              <ProgressRing value={Math.min(result.daysPregnant, 280)} max={280} color="#ec4899" label="Through pregnancy (of 40 weeks)" />
            )}
            <Timeline
              title="Key milestones"
              events={[
                { label: 'LMP', date: result.lmpFmt },
                { label: '2nd Trimester', date: result.t2 },
                { label: '3rd Trimester', date: result.t3 },
                { label: 'Due Date', date: result.due, highlight: true },
              ]}
            />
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
