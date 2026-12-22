import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { BandGauge } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const WHTR_BANDS = [
  { key: 'Underweight Risk', min: 0, max: 0.4, color: '#3b82f6' },
  { key: 'Healthy', min: 0.4, max: 0.5, color: '#10b981' },
  { key: 'Increased Risk', min: 0.5, max: 0.6, color: '#f59e0b' },
  { key: 'High Risk', min: 0.6, max: 0.8, color: '#ef4444' },
];

const SAMPLE = { waist: '80', height: '170' };

function categorize(ratio) {
  if (ratio < 0.4) return 'Underweight Risk';
  if (ratio <= 0.5) return 'Healthy';
  if (ratio <= 0.6) return 'Increased Risk';
  return 'High Risk';
}

function computeRatio({ waist, height }) {
  const w = Number(waist), h = Number(height);
  if (!waist || !height || w <= 0 || h <= 0) return { error: 'Enter waist and height.' };
  const ratio = w / h;
  return { ratio, category: categorize(ratio) };
}

export default function WaistToHeightRatioCalculator({ onResult, initialInputs, resultActions }) {
  const [waist, setWaist] = useState(initialInputs?.waist ?? '');
  const [height, setHeight] = useState(initialInputs?.height ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ waist, height });
  const handleCalculate = () => calculate(() => computeRatio(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setWaist(SAMPLE.waist); setHeight(SAMPLE.height);
    calculate(() => computeRatio(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeRatio({ waist: initialInputs.waist ?? '', height: initialInputs.height ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Waist-to-Height Ratio': result.ratio.toFixed(2), Category: result.category });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Waist (cm)</label>
              <input type="number" value={waist} onChange={e => setWaist(e.target.value)} placeholder="80" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Waist-to-height ratio</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.ratio.toFixed(2)}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Category</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.category}</p>
            </div>
            <BandGauge value={result.ratio} max={0.8} bands={WHTR_BANDS} activeKey={result.category} unit="" />
            <p className="text-xs text-muted px-1">Public health guideline: keep your waist to less than half your height. Estimate only — not a substitute for professional fitness or medical assessment.</p>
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
