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

function computePregnancy({ lmp, cycle }) {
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
  const out = { due: fmt(due), lmpFmt: fmt(lmpDate), t2: fmt(t2), t3: fmt(t3), daysPregnant };
  if (daysPregnant >= 0 && daysPregnant <= 310) {
    out.week = 'Week ' + weeks;
    out.days = daysPregnant + ' days';
  }
  return out;
}

export default function PregnancyCalculator({ onResult, initialInputs, resultActions }) {
  const [lmp, setLmp] = useState(initialInputs?.lmp ?? '');
  const [cycle, setCycle] = useState(initialInputs?.cycle ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ lmp, cycle });
  const handleCalculate = () => calculate(() => computePregnancy(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setLmp(SAMPLE.lmp); setCycle(SAMPLE.cycle);
    calculate(() => computePregnancy(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computePregnancy({ lmp: initialInputs.lmp ?? '', cycle: initialInputs.cycle ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    const data = { 'Estimated Due Date': result.due };
    if (result.week) data['Current Week'] = result.week;
    if (result.days) data['Days Along'] = result.days;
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
            {(result.week || result.days) && (
              <div className="grid grid-cols-2 gap-3">
                {result.week && (
                  <div className="rounded-xl bg-[var(--surface-2)] p-4">
                    <p className="text-xs text-muted mb-1">Current week</p>
                    <p className="text-lg font-bold text-[var(--fg)]">{result.week}</p>
                  </div>
                )}
                {result.days && (
                  <div className="rounded-xl bg-[var(--surface-2)] p-4">
                    <p className="text-xs text-muted mb-1">Days along</p>
                    <p className="text-lg font-bold text-[var(--fg)]">{result.days}</p>
                  </div>
                )}
              </div>
            )}
            {result.week && (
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
