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

const GFR_BANDS = [
  { key: 'Stage 5', min: 0, max: 15, color: '#ef4444' },
  { key: 'Stage 4', min: 15, max: 30, color: '#f97316' },
  { key: 'Stage 3b', min: 30, max: 45, color: '#f59e0b' },
  { key: 'Stage 3a', min: 45, max: 60, color: '#eab308' },
  { key: 'Stage 2', min: 60, max: 90, color: '#84cc16' },
  { key: 'Normal', min: 90, max: 120, color: '#10b981' },
];

const SEX = [{ key: 'Male', label: 'Male' }, { key: 'Female', label: 'Female' }];
const SAMPLE = { creatinine: '1.0', age: '45', sex: 'Male' };

function computeGfr({ creatinine, age, sex }) {
  const scr = Number(creatinine) || 0;
  const a = Number(age) || 0;
  if (scr <= 0 || a <= 0) return { error: 'Enter serum creatinine and age.' };
  let gfr = 175 * Math.pow(scr, -1.154) * Math.pow(a, -0.203);
  if (sex === 'Female') gfr *= 0.742;
  let stage = 'Normal (Stage 1, if other markers of kidney damage present)';
  if (gfr < 15) stage = 'Stage 5 (Kidney Failure)';
  else if (gfr < 30) stage = 'Stage 4 (Severe)';
  else if (gfr < 45) stage = 'Stage 3b (Moderate-Severe)';
  else if (gfr < 60) stage = 'Stage 3a (Moderate)';
  else if (gfr < 90) stage = 'Stage 2 (Mild)';
  return { gfr: gfr.toFixed(1), stage };
}

export default function GfrCalculator({ onResult, initialInputs, resultActions }) {
  const [creatinine, setCreatinine] = useState(initialInputs?.creatinine ?? '');
  const [age, setAge] = useState(initialInputs?.age ?? '');
  const [sex, setSex] = useState(initialInputs?.sex || 'Male');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ creatinine, age, sex });
  const handleCalculate = () => calculate(() => computeGfr(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setCreatinine(SAMPLE.creatinine); setAge(SAMPLE.age); setSex(SAMPLE.sex);
    calculate(() => computeGfr(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeGfr({ creatinine: initialInputs.creatinine ?? '', age: initialInputs.age ?? '', sex: initialInputs.sex || 'Male' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Estimated GFR': `${result.gfr} mL/min/1.73m²`, 'CKD Stage (if sustained)': result.stage });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Sex" options={SEX} value={sex} onChange={setSex} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Serum creatinine (mg/dL)</label>
              <input type="number" value={creatinine} onChange={e => setCreatinine(e.target.value)} placeholder="1.0" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Age</label>
              <input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="45" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Estimated GFR</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.gfr} <span className="text-base font-normal text-muted">mL/min/1.73m²</span></p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">CKD stage (if sustained)</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.stage}</p>
            </div>
            <BandGauge title="CKD stage reference" value={Number(result.gfr)} max={120} bands={GFR_BANDS} unit="" />
            <p className="text-xs text-muted px-1">Educational estimate only — not a diagnosis. Consult a physician.</p>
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
