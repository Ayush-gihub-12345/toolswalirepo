import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { SplitBar } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { shoulder: '110', waist: '85', hip: '98' };

function computeBodyType({ shoulder, waist, hip }) {
  const s = Number(shoulder) || 0;
  const w = Number(waist) || 0;
  const h = Number(hip) || 0;
  if (s <= 0 || w <= 0 || h <= 0) return { error: 'Enter shoulder, waist, and hip measurements.' };
  const shoulderWaistRatio = s / w;
  const waistHipRatio = w / h;
  let type = 'Mesomorph (athletic build)';
  if (waistHipRatio > 0.9) type = 'Endomorph (tends toward higher body fat storage)';
  else if (shoulderWaistRatio < 1.05 && waistHipRatio < 0.8) type = 'Ectomorph (lean, narrow frame)';
  return { swr: shoulderWaistRatio.toFixed(2), whr: waistHipRatio.toFixed(2), type };
}

export default function BodyTypeCalculator({ onResult, initialInputs, resultActions }) {
  const [shoulder, setShoulder] = useState(initialInputs?.shoulder ?? '');
  const [waist, setWaist] = useState(initialInputs?.waist ?? '');
  const [hip, setHip] = useState(initialInputs?.hip ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ shoulder, waist, hip });
  const handleCalculate = () => calculate(() => computeBodyType(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setShoulder(SAMPLE.shoulder); setWaist(SAMPLE.waist); setHip(SAMPLE.hip);
    calculate(() => computeBodyType(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeBodyType({ shoulder: initialInputs.shoulder ?? '', waist: initialInputs.waist ?? '', hip: initialInputs.hip ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Shoulder-to-Waist Ratio': result.swr, 'Waist-to-Hip Ratio': result.whr, 'Likely Body Type': result.type });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>Shoulder (cm)</label>
              <input type="number" value={shoulder} onChange={e => setShoulder(e.target.value)} placeholder="110" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Waist (cm)</label>
              <input type="number" value={waist} onChange={e => setWaist(e.target.value)} placeholder="85" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Hip (cm)</label>
              <input type="number" value={hip} onChange={e => setHip(e.target.value)} placeholder="98" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Likely body type</p>
              <p className="text-2xl font-bold text-[var(--fg)]">{result.type}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Shoulder-to-waist ratio</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.swr}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Waist-to-hip ratio</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.whr}</p>
            </div>
            <SplitBar
              title="Body ratios"
              segments={[
                { label: 'Shoulder:Waist', value: Number(result.swr), color: '#3b82f6' },
                { label: 'Waist:Hip', value: Number(result.whr), color: '#f59e0b' },
              ]}
            />
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your measurements, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
