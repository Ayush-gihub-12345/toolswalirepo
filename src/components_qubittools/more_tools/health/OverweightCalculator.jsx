import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { BandGauge } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const OW_BANDS = [
  { key: 'Not overweight by BMI standards', min: 0, max: 25, color: '#10b981' },
  { key: 'Overweight', min: 25, max: 30, color: '#f59e0b' },
  { key: 'Obese', min: 30, max: 45, color: '#ef4444' },
];

const SAMPLE = { weight: '85', height: '170' };

function computeOverweight({ weight, height }) {
  const w = Number(weight) || 0;
  const h = Number(height) || 0;
  if (w <= 0 || h <= 0) return { error: 'Enter weight and height.' };
  const hM = h / 100;
  const bmi = w / (hM * hM);
  const healthyMax = 24.9 * hM * hM;
  const excess = Math.max(w - healthyMax, 0);
  let status = 'Not overweight by BMI standards';
  if (bmi >= 25 && bmi < 30) status = 'Overweight';
  else if (bmi >= 30) status = 'Obese';
  return { bmi: bmi.toFixed(1), status, excess: excess > 0 ? excess.toFixed(1) : '0' };
}

export default function OverweightCalculator({ onResult, initialInputs, resultActions }) {
  const [weight, setWeight] = useState(initialInputs?.weight ?? '');
  const [height, setHeight] = useState(initialInputs?.height ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ weight, height });
  const handleCalculate = () => calculate(() => computeOverweight(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setWeight(SAMPLE.weight); setHeight(SAMPLE.height);
    calculate(() => computeOverweight(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeOverweight({ weight: initialInputs.weight ?? '', height: initialInputs.height ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { BMI: result.bmi, Status: result.status, 'Weight Above Healthy Range': `${result.excess} kg` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Weight (kg)</label>
              <input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="85" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Height (cm)</label>
              <input type="number" value={height} onChange={e => setHeight(e.target.value)} placeholder="170" className={inputClass} />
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
              <p className="text-xs text-muted mb-1">Status</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.status}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Weight above healthy range</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.excess} kg</p>
            </div>
            <BandGauge value={Number(result.bmi)} max={45} bands={OW_BANDS} activeKey={result.status} unit="" />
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
