import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { BandGauge } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

function frameBands(sex) {
  return sex === 'Female'
    ? [
        { key: 'Large Frame', min: 0, max: 10.1, color: '#3b82f6' },
        { key: 'Medium Frame', min: 10.1, max: 11.0, color: '#10b981' },
        { key: 'Small Frame', min: 11.0, max: 13, color: '#f59e0b' },
      ]
    : [
        { key: 'Large Frame', min: 0, max: 9.6, color: '#3b82f6' },
        { key: 'Medium Frame', min: 9.6, max: 10.4, color: '#10b981' },
        { key: 'Small Frame', min: 10.4, max: 13, color: '#f59e0b' },
      ];
}

const SEX = [{ key: 'Male', label: 'Male' }, { key: 'Female', label: 'Female' }];
const SAMPLE = { sex: 'Male', height: '175', wrist: '17' };

function categorize(ratio, sex) {
  if (sex === 'Female') {
    if (ratio > 11.0) return 'Small Frame';
    if (ratio >= 10.1) return 'Medium Frame';
    return 'Large Frame';
  }
  if (ratio > 10.4) return 'Small Frame';
  if (ratio >= 9.6) return 'Medium Frame';
  return 'Large Frame';
}

function computeFrame({ sex, height, wrist }) {
  const h = Number(height), w = Number(wrist);
  if (!height || !wrist || h <= 0 || w <= 0) return { error: 'Enter height and wrist circumference.' };
  const ratio = h / w;
  return { ratio, category: categorize(ratio, sex) };
}

export default function BodyFrameSizeCalculator({ onResult, initialInputs, resultActions }) {
  const [sex, setSex] = useState(initialInputs?.sex || 'Male');
  const [height, setHeight] = useState(initialInputs?.height ?? '');
  const [wrist, setWrist] = useState(initialInputs?.wrist ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ sex, height, wrist });
  const handleCalculate = () => calculate(() => computeFrame(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setSex(SAMPLE.sex); setHeight(SAMPLE.height); setWrist(SAMPLE.wrist);
    calculate(() => computeFrame(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeFrame({ sex: initialInputs.sex || 'Male', height: initialInputs.height ?? '', wrist: initialInputs.wrist ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Height/Wrist Ratio': result.ratio.toFixed(2), 'Frame Size': result.category });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Sex" options={SEX} value={sex} onChange={setSex} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Height (cm)</label>
              <input type="number" value={height} onChange={e => setHeight(e.target.value)} placeholder="175" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Wrist circumference (cm)</label>
              <input type="number" value={wrist} onChange={e => setWrist(e.target.value)} placeholder="17" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Height / wrist ratio</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.ratio.toFixed(2)}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Body frame size</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.category}</p>
            </div>
            <BandGauge value={result.ratio} max={13} bands={frameBands(sex)} activeKey={result.category} unit="" />
            <p className="text-xs text-muted px-1">Estimated from the height-to-wrist-circumference ratio. Estimate only — not a substitute for professional fitness or medical assessment.</p>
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
