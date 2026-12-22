import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { totalStudyHours: '4' };

function computeBreaks({ totalStudyHours }) {
  const h = Number(totalStudyHours);
  if (!isFinite(h) || h <= 0) return { error: 'Enter total planned study hours.' };
  const totalMinutes = h * 60;
  const numberOfBreaks = Math.floor(totalMinutes / 30);
  const totalBreakMinutes = numberOfBreaks * 5;
  const totalSessionMinutes = totalMinutes + totalBreakMinutes;
  return { numberOfBreaks, totalBreakMinutes, totalSessionMinutes };
}

export default function StudyBreakCalculator({ onResult, initialInputs, resultActions }) {
  const [totalStudyHours, setTotalStudyHours] = useState(initialInputs?.totalStudyHours ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ totalStudyHours });
  const handleCalculate = () => calculate(() => computeBreaks(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setTotalStudyHours(SAMPLE.totalStudyHours);
    calculate(() => computeBreaks(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeBreaks({ totalStudyHours: initialInputs.totalStudyHours ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Breaks': String(result.numberOfBreaks), 'Total Session': `${(result.totalSessionMinutes / 60).toFixed(2)}h` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <label className={labelClass}>Total planned study hours</label>
          <input type="number" value={totalStudyHours} onChange={e => setTotalStudyHours(e.target.value)} placeholder="4" className={inputClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="text-sm text-muted mb-1">Number of breaks</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.numberOfBreaks}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Total break time</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.totalBreakMinutes}m</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Total session length</p>
                <p className="text-lg font-bold text-[var(--fg)]">{(result.totalSessionMinutes / 60).toFixed(2)}h</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter total study hours, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
