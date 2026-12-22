import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { BandGauge } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const PI_BANDS = [
  { key: 'Below Typical Range', min: 0, max: 11, color: '#3b82f6' },
  { key: 'Typical Range', min: 11, max: 15, color: '#10b981' },
  { key: 'Above Typical Range', min: 15, max: 22, color: '#f59e0b' },
];

const SAMPLE = { weight: '70', height: '175' };

function interpret(pi) {
  if (pi < 11) return 'Below Typical Range';
  if (pi <= 15) return 'Typical Range';
  return 'Above Typical Range';
}

function computePonderal({ weight, height }) {
  const w = Number(weight), h = Number(height);
  if (!weight || !height || w <= 0 || h <= 0) return { error: 'Enter weight and height.' };
  const hM = h / 100;
  const pi = w / (hM * hM * hM);
  return { pi, interpretation: interpret(pi) };
}

export default function PonderalIndexCalculator({ onResult, initialInputs, resultActions }) {
  const [weight, setWeight] = useState(initialInputs?.weight ?? '');
  const [height, setHeight] = useState(initialInputs?.height ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ weight, height });
  const handleCalculate = () => calculate(() => computePonderal(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setWeight(SAMPLE.weight); setHeight(SAMPLE.height);
    calculate(() => computePonderal(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computePonderal({ weight: initialInputs.weight ?? '', height: initialInputs.height ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Ponderal Index': `${result.pi.toFixed(1)} kg/m3` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Weight (kg)</label>
              <input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="70" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Height (cm)</label>
              <input type="number" value={height} onChange={e => setHeight(e.target.value)} placeholder="175" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Ponderal index</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.pi.toFixed(1)} <span className="text-base font-normal text-muted">kg/m3</span></p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Interpretation</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.interpretation}</p>
            </div>
            <BandGauge value={result.pi} max={22} bands={PI_BANDS} activeKey={result.interpretation} unit="" />
            <p className="text-xs text-muted px-1">Ponderal Index = weight / height^3. An alternative to BMI that scales more accurately for very tall or short individuals; typical adult range is roughly 11-15 kg/m3.</p>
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
