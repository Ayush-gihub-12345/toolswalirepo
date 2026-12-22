import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { BandGauge } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const BMI_BANDS = [
  { key: 'Underweight', min: 0, max: 18.5, color: '#3b82f6' },
  { key: 'Normal', min: 18.5, max: 25, color: '#10b981' },
  { key: 'Overweight', min: 25, max: 30, color: '#f59e0b' },
  { key: 'Obese', min: 30, max: 45, color: '#ef4444' },
];

const SAMPLE = { prePregWeight: '65', height: '165' };

function computePregnancyWeightGain(inputs) {
  const prePregWeight = Number(inputs.prePregWeight) || 0;
  const height = Number(inputs.height) || 0;
  if (prePregWeight <= 0 || height <= 0) return { error: 'Enter pre-pregnancy weight and height.' };
  const hM = height / 100;
  const bmi = prePregWeight / (hM * hM);
  let range;
  if (bmi < 18.5) range = [12.5, 18];
  else if (bmi < 25) range = [11.5, 16];
  else if (bmi < 30) range = [7, 11.5];
  else range = [5, 9];
  const category = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese';
  return { bmi: bmi.toFixed(1), category, rangeLo: range[0], rangeHi: range[1], weeklyLo: (range[0] / 40).toFixed(2), weeklyHi: (range[1] / 40).toFixed(2) };
}

export default function PregnancyWeightGainCalculator({ onResult, initialInputs, resultActions }) {
  const [prePregWeight, setPrePregWeight] = useState(initialInputs?.prePregWeight ?? '');
  const [height, setHeight] = useState(initialInputs?.height ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ prePregWeight, height });
  const handleCalculate = () => calculate(() => computePregnancyWeightGain(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setPrePregWeight(SAMPLE.prePregWeight); setHeight(SAMPLE.height);
    calculate(() => computePregnancyWeightGain(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computePregnancyWeightGain({ prePregWeight: initialInputs.prePregWeight ?? '', height: initialInputs.height ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Pre-Pregnancy BMI': result.bmi,
      'Recommended Total Gain': `${result.rangeLo}–${result.rangeHi} kg`,
      'Recommended Weekly Gain': `${result.weeklyLo}–${result.weeklyHi} kg`,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Pre-pregnancy weight (kg)</label>
              <input type="number" value={prePregWeight} onChange={e => setPrePregWeight(e.target.value)} placeholder="65" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Pre-pregnancy BMI</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.bmi} <span className="text-base font-normal text-muted">({result.category})</span></p>
            </div>
            <BandGauge value={Number(result.bmi)} max={45} bands={BMI_BANDS} activeKey={result.category} />
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Recommended total gain</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.rangeLo}–{result.rangeHi} kg</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Recommended weekly gain</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.weeklyLo}–{result.weeklyHi} kg</p>
            </div>
            <p className="text-xs text-muted px-1">Based on IOM pregnancy weight gain guidelines using pre-pregnancy BMI.</p>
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
