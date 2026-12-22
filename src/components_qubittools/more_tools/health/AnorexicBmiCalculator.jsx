import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { BandGauge } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const ANOREXIC_BANDS = [
  { key: 'Reference Threshold', min: 0, max: 17.5, color: '#ef4444' },
  { key: 'Underweight', min: 17.5, max: 18.5, color: '#3b82f6' },
  { key: 'Normal', min: 18.5, max: 25, color: '#10b981' },
  { key: 'Above Normal', min: 25, max: 35, color: '#f59e0b' },
];

const SAMPLE = { weight: '50', height: '165' };

function computeAnorexicBmi({ weight, height }) {
  const w = Number(weight) || 0;
  const h = Number(height) || 0;
  if (w <= 0 || h <= 0) return { error: 'Enter weight and height.' };
  const hM = h / 100;
  const bmi = w / (hM * hM);
  let note = 'This BMI is within a typical range.';
  if (bmi < 17.5) note = 'A BMI below 17.5 is one reference point sometimes used alongside psychological and behavioral evaluation — it is not a diagnosis on its own.';
  return { bmi: bmi.toFixed(1), note };
}

export default function AnorexicBmiCalculator({ onResult, initialInputs, resultActions }) {
  const [weight, setWeight] = useState(initialInputs?.weight ?? '');
  const [height, setHeight] = useState(initialInputs?.height ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ weight, height });
  const handleCalculate = () => calculate(() => computeAnorexicBmi(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setWeight(SAMPLE.weight); setHeight(SAMPLE.height);
    calculate(() => computeAnorexicBmi(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeAnorexicBmi({ weight: initialInputs.weight ?? '', height: initialInputs.height ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { BMI: result.bmi, Note: result.note });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Weight (kg)</label>
              <input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="50" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Height (cm)</label>
              <input type="number" value={height} onChange={e => setHeight(e.target.value)} placeholder="165" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">BMI</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.bmi}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Note</p>
              <p className="text-sm font-medium text-[var(--fg)]">{result.note}</p>
            </div>
            <BandGauge value={Number(result.bmi)} max={35} bands={ANOREXIC_BANDS} unit="" />
            <p className="text-xs text-muted px-1">This is not a diagnostic tool. If you or someone you know is struggling, the National Eating Disorders Association (NEDA) helpline and similar organizations offer free, confidential support — please reach out to a healthcare provider.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter weight and height, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
