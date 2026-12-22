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

function whrBands(sex) {
  return sex === 'Female'
    ? [
        { key: 'Low Risk', min: 0, max: 0.80, color: '#10b981' },
        { key: 'Substantial Risk', min: 0.80, max: 0.85, color: '#f59e0b' },
        { key: 'High Risk', min: 0.85, max: 1.2, color: '#ef4444' },
      ]
    : [
        { key: 'Low Risk', min: 0, max: 0.85, color: '#10b981' },
        { key: 'Substantial Risk', min: 0.85, max: 0.90, color: '#f59e0b' },
        { key: 'High Risk', min: 0.90, max: 1.2, color: '#ef4444' },
      ];
}

const SEX = [{ key: 'Male', label: 'Male' }, { key: 'Female', label: 'Female' }];
const SAMPLE = { sex: 'Male', waist: '85', hip: '100' };

function categorize(ratio, sex) {
  if (sex === 'Female') {
    if (ratio > 0.85) return 'High Risk';
    if (ratio >= 0.80) return 'Substantial Risk';
    return 'Low Risk';
  }
  if (ratio > 0.90) return 'High Risk';
  if (ratio >= 0.85) return 'Substantial Risk';
  return 'Low Risk';
}

function computeRatio({ sex, waist, hip }) {
  const w = Number(waist), h = Number(hip);
  if (!waist || !hip || w <= 0 || h <= 0) return { error: 'Enter waist and hip measurements.' };
  const ratio = w / h;
  return { ratio, category: categorize(ratio, sex) };
}

export default function WaistToHipRatioCalculator({ onResult, initialInputs, resultActions }) {
  const [sex, setSex] = useState(initialInputs?.sex || 'Male');
  const [waist, setWaist] = useState(initialInputs?.waist ?? '');
  const [hip, setHip] = useState(initialInputs?.hip ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ sex, waist, hip });
  const handleCalculate = () => calculate(() => computeRatio(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setSex(SAMPLE.sex); setWaist(SAMPLE.waist); setHip(SAMPLE.hip);
    calculate(() => computeRatio(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeRatio({ sex: initialInputs.sex || 'Male', waist: initialInputs.waist ?? '', hip: initialInputs.hip ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Waist-to-Hip Ratio': result.ratio.toFixed(2), Category: result.category });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Sex" options={SEX} value={sex} onChange={setSex} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Waist (cm)</label>
              <input type="number" value={waist} onChange={e => setWaist(e.target.value)} placeholder="85" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Hip (cm)</label>
              <input type="number" value={hip} onChange={e => setHip(e.target.value)} placeholder="100" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Waist-to-hip ratio</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.ratio.toFixed(2)}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Risk category (WHO)</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.category}</p>
            </div>
            <BandGauge value={result.ratio} max={1.2} bands={whrBands(sex)} activeKey={result.category} unit="" />
            <p className="text-xs text-muted px-1">Based on WHO waist-to-hip ratio thresholds. Estimate only — not a substitute for professional fitness or medical assessment.</p>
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
