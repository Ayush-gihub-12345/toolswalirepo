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

function computeOvulation(inputs) {
  const lmp = new Date(String(inputs.lmp || '').trim());
  if (isNaN(lmp.getTime())) return { error: 'Enter a valid date.' };
  const cycle = Number(inputs.cycle) || 28;
  const ovulationDay = new Date(lmp.getTime() + (cycle - 14) * 86400000);
  const fertileStart = new Date(ovulationDay.getTime() - 5 * 86400000);
  const fertileEnd = new Date(ovulationDay.getTime() + 1 * 86400000);
  const fmt = (d) => d.toISOString().split('T')[0];
  return { ov: fmt(ovulationDay), fs: fmt(fertileStart), fe: fmt(fertileEnd) };
}

export default function OvulationCalculator({ onResult, initialInputs, resultActions }) {
  const [lmp, setLmp] = useState(initialInputs?.lmp ?? '');
  const [cycle, setCycle] = useState(initialInputs?.cycle ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ lmp, cycle });
  const handleCalculate = () => calculate(() => computeOvulation(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setLmp(SAMPLE.lmp); setCycle(SAMPLE.cycle);
    calculate(() => computeOvulation(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeOvulation({ lmp: initialInputs.lmp ?? '', cycle: initialInputs.cycle ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Estimated Ovulation Day': result.ov,
      'Fertile Window Start': result.fs,
      'Fertile Window End': result.fe,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Last menstrual period (LMP)</label>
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
              <p className="mb-1 text-sm text-muted">Estimated ovulation day</p>
              <p className="text-3xl font-extrabold text-[var(--tool)] tabular-nums">{result.ov}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Fertile window start</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.fs}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Fertile window end</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.fe}</p>
            </div>
            <Timeline
              title="Fertile window"
              events={[
                { label: 'Fertile Start', date: result.fs },
                { label: 'Ovulation', date: result.ov, highlight: true },
                { label: 'Fertile End', date: result.fe },
              ]}
            />
            <p className="text-xs text-muted px-1">Estimated using your cycle length and last menstrual period date.</p>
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
