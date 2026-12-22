import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { BandGauge } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { height: '170' };

function computeHealthyWeight(inputs) {
  const h = Number(inputs.height) || 0;
  if (h < 130) return { error: 'Enter height in centimeters (at least 130).' };
  const hM = h / 100;
  const lo = 18.5 * hM * hM;
  const hi = 24.9 * hM * hM;
  return { lo: lo.toFixed(1), hi: hi.toFixed(1), mid: ((lo + hi) / 2).toFixed(1) };
}

export default function HealthyWeightCalculator({ onResult, initialInputs, resultActions }) {
  const [height, setHeight] = useState(initialInputs?.height ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ height });
  const handleCalculate = () => calculate(() => computeHealthyWeight(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setHeight(SAMPLE.height);
    calculate(() => computeHealthyWeight(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeHealthyWeight({ height: initialInputs.height ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Healthy Weight Range': `${result.lo}–${result.hi} kg`,
      'Midpoint': `${result.mid} kg`,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Height (cm)</label>
            <input type="number" value={height} onChange={e => setHeight(e.target.value)} placeholder="170" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Healthy weight range</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.lo}–{result.hi} <span className="text-base font-normal text-muted">kg</span></p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Midpoint</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.mid} kg</p>
            </div>
            <BandGauge
              title="Healthy weight range"
              value={Number(result.mid)}
              max={Math.ceil(Number(result.hi) * 1.4)}
              unit=" kg"
              bands={[
                { key: 'Below Range', min: 0, max: Number(result.lo), color: '#3b82f6' },
                { key: 'Healthy Range', min: Number(result.lo), max: Number(result.hi), color: '#10b981' },
                { key: 'Above Range', min: Number(result.hi), max: Math.ceil(Number(result.hi) * 1.4), color: '#f59e0b' },
              ]}
              activeKey="Healthy Range"
            />
            <p className="text-xs text-muted px-1">Based on a healthy BMI range of 18.5–24.9.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your height, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
