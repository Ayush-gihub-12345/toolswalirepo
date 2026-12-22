import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { BandGauge } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const BMI_PRIME_BANDS = [
  { key: 'Not Overweight', min: 0, max: 1, color: '#10b981' },
  { key: 'Overweight', min: 1, max: 1.2, color: '#f59e0b' },
  { key: 'Well Above Normal Range', min: 1.2, max: 1.8, color: '#ef4444' },
];

const SAMPLE = { weight: '70', height: '175' };

function interpret(bmiPrime) {
  if (bmiPrime < 1) return 'Not Overweight';
  if (bmiPrime <= 1.2) return 'Overweight';
  return 'Well Above Normal Range';
}

function computeBmiPrime({ weight, height }) {
  const w = Number(weight), h = Number(height);
  if (!weight || !height || w <= 0 || h <= 0) return { error: 'Enter weight and height.' };
  const hM = h / 100;
  const bmi = w / (hM * hM);
  const bmiPrime = bmi / 25;
  return { bmi, bmiPrime, interpretation: interpret(bmiPrime) };
}

export default function BmiPrimeCalculator({ onResult, initialInputs, resultActions }) {
  const [weight, setWeight] = useState(initialInputs?.weight ?? '');
  const [height, setHeight] = useState(initialInputs?.height ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ weight, height });
  const handleCalculate = () => calculate(() => computeBmiPrime(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setWeight(SAMPLE.weight); setHeight(SAMPLE.height);
    calculate(() => computeBmiPrime(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeBmiPrime({ weight: initialInputs.weight ?? '', height: initialInputs.height ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { BMI: result.bmi.toFixed(1), 'BMI Prime': result.bmiPrime.toFixed(2) });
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
              <p className="mb-1 text-sm text-muted">BMI prime</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.bmiPrime.toFixed(2)}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">BMI: {result.bmi.toFixed(1)}</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.interpretation}</p>
            </div>
            <BandGauge value={result.bmiPrime} max={1.8} bands={BMI_PRIME_BANDS} activeKey={result.interpretation} unit="" />
            <p className="text-xs text-muted px-1">BMI Prime = BMI / 25. A value under 1 means BMI is below the upper limit of the normal range.</p>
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
