import React, { useEffect, useState } from 'react';
import { AlertCircle } from "../icons.jsx";
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { BandGauge } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const PACK_YEAR_BANDS = [
  { key: 'Lower Exposure', min: 0, max: 10, color: '#10b981' },
  { key: 'Moderate Exposure', min: 10, max: 20, color: '#f59e0b' },
  { key: 'Higher Exposure', min: 20, max: 30, color: '#f97316' },
  { key: 'Significant Exposure', min: 30, max: 60, color: '#ef4444' },
];

const SAMPLE = { cigarettesPerDay: '20', yearsSmoked: '10' };

function computePackYears({ cigarettesPerDay, yearsSmoked }) {
  const c = Number(cigarettesPerDay), y = Number(yearsSmoked);
  if (!cigarettesPerDay || !yearsSmoked || c <= 0 || y <= 0) return { error: 'Enter cigarettes per day and years smoked.' };

  const packYears = (c / 20) * y;

  let riskNote;
  if (packYears < 10) riskNote = 'Lower cumulative exposure range.';
  else if (packYears < 20) riskNote = 'Moderate cumulative exposure range.';
  else if (packYears < 30) riskNote = 'Higher cumulative exposure range, often used as a threshold in screening guidelines.';
  else riskNote = 'Significant cumulative exposure range.';

  return { packYears, riskNote };
}

export default function SmokingPackYearsCalculator({ onResult, initialInputs, resultActions }) {
  const [cigarettesPerDay, setCigarettesPerDay] = useState(initialInputs?.cigarettesPerDay ?? '');
  const [yearsSmoked, setYearsSmoked] = useState(initialInputs?.yearsSmoked ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ cigarettesPerDay, yearsSmoked });
  const handleCalculate = () => calculate(() => computePackYears(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setCigarettesPerDay(SAMPLE.cigarettesPerDay); setYearsSmoked(SAMPLE.yearsSmoked);
    calculate(() => computePackYears(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computePackYears({ cigarettesPerDay: initialInputs.cigarettesPerDay ?? '', yearsSmoked: initialInputs.yearsSmoked ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Pack-Years': result.packYears.toFixed(1) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Cigarettes per day</label>
              <input type="number" value={cigarettesPerDay} onChange={e => setCigarettesPerDay(e.target.value)} placeholder="20" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Years smoked</label>
              <input type="number" value={yearsSmoked} onChange={e => setYearsSmoked(e.target.value)} placeholder="10" className={inputClass} />
            </div>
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
              <div className="flex items-center gap-2 mb-1">
                <AlertCircle className="w-4 h-4 text-[var(--tool)]" />
                <p className="text-sm text-muted">Pack-years</p>
              </div>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.packYears.toFixed(1)}</p>
              <p className="text-sm text-muted mt-2">{result.riskNote}</p>
            </div>
            <BandGauge value={result.packYears} max={60} bands={PACK_YEAR_BANDS} unit="" />
            <p className="text-xs text-muted px-1">Pack-years is a standard clinical exposure metric ((cigarettes/day ÷ 20) x years smoked) used to estimate lung disease risk. This is not a diagnosis — consult a doctor for health guidance.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter cigarettes per day and years smoked, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
