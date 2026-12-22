import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { Timeline } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { lmp: '2026-07-01', cycle: '28' };

function computePeriod({ lmp, cycle }) {
  const lmpDate = new Date(String(lmp || '').trim());
  if (isNaN(lmpDate.getTime())) return { error: 'Enter a valid date.' };
  const cyc = Number(cycle) || 28;
  const fmt = (d) => d.toISOString().split('T')[0];
  const next1 = new Date(lmpDate.getTime() + cyc * 86400000);
  const next2 = new Date(lmpDate.getTime() + cyc * 2 * 86400000);
  const next3 = new Date(lmpDate.getTime() + cyc * 3 * 86400000);
  return { n1: fmt(next1), n2: fmt(next2), n3: fmt(next3) };
}

export default function PeriodCalculator({ onResult, initialInputs, resultActions }) {
  const [lmp, setLmp] = useState(initialInputs?.lmp ?? '');
  const [cycle, setCycle] = useState(initialInputs?.cycle ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ lmp, cycle });
  const handleCalculate = () => calculate(() => computePeriod(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setLmp(SAMPLE.lmp); setCycle(SAMPLE.cycle);
    calculate(() => computePeriod(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computePeriod({ lmp: initialInputs.lmp ?? '', cycle: initialInputs.cycle ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Next Period (est.)': result.n1, 'Following Period': result.n2, 'Third Period': result.n3 });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Last menstrual period</label>
            <input type="date" value={lmp} onChange={e => setLmp(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Cycle length (days)</label>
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
              <p className="mb-1 text-sm text-muted">Next Period (est.)</p>
              <p className="text-3xl font-extrabold text-[var(--tool)] tabular-nums">{result.n1}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Following period</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.n2}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Third period</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.n3}</p>
            </div>
            <Timeline
              title="Upcoming periods"
              events={[
                { label: 'Next', date: result.n1, highlight: true },
                { label: 'Following', date: result.n2 },
                { label: 'Third', date: result.n3 },
              ]}
            />
            <p className="text-xs text-muted px-1">Estimates assume a regular cycle length; actual dates can vary.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your last period date, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
