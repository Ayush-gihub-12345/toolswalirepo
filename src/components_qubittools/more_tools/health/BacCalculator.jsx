import React, { useEffect, useState } from 'react';
import { AlertCircle } from "../icons.jsx";
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { BandGauge } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const BAC_BANDS = [
  { key: 'Minimal', min: 0, max: 0.03, color: '#10b981' },
  { key: 'Mild Impairment', min: 0.03, max: 0.05, color: '#84cc16' },
  { key: 'Elevated Risk', min: 0.05, max: 0.08, color: '#f59e0b' },
  { key: 'Legal Limit+', min: 0.08, max: 0.15, color: '#ef4444' },
];

const SEX = [{ key: 'Male', label: 'Male' }, { key: 'Female', label: 'Female' }];
const SAMPLE = { sex: 'Male', weight: '75', drinks: '3', hours: '2' };

function computeBac({ sex, weight, drinks, hours }) {
  const w = Number(weight) || 0;
  const d = Number(drinks) || 0;
  const h = Number(hours) || 0;
  if (w <= 0) return { error: 'Enter your body weight.' };
  const genderConstant = sex === 'Female' ? 0.55 : 0.68;
  const alcoholGrams = d * 14;
  const weightGrams = w * 1000;
  let bac = (alcoholGrams / (weightGrams * genderConstant)) * 100 - (0.015 * h);
  bac = Math.max(bac, 0);
  let status = 'Likely below common legal limits, but any amount can impair judgment';
  if (bac >= 0.08) status = 'At or above the common 0.08% legal driving limit in most US states';
  else if (bac >= 0.05) status = 'Impairment risk elevated';
  return { bac: bac.toFixed(3), status };
}

export default function BacCalculator({ onResult, initialInputs, resultActions }) {
  const [sex, setSex] = useState(initialInputs?.sex || 'Male');
  const [weight, setWeight] = useState(initialInputs?.weight ?? '');
  const [drinks, setDrinks] = useState(initialInputs?.drinks ?? '');
  const [hours, setHours] = useState(initialInputs?.hours ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ sex, weight, drinks, hours });
  const handleCalculate = () => calculate(() => computeBac(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setSex(SAMPLE.sex); setWeight(SAMPLE.weight); setDrinks(SAMPLE.drinks); setHours(SAMPLE.hours);
    calculate(() => computeBac(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeBac({ sex: initialInputs.sex || 'Male', weight: initialInputs.weight ?? '', drinks: initialInputs.drinks ?? '', hours: initialInputs.hours ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Estimated BAC': `${result.bac}%`, Status: result.status });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Sex" options={SEX} value={sex} onChange={setSex} />
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>Weight (kg)</label>
              <input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="75" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Drinks</label>
              <input type="number" value={drinks} onChange={e => setDrinks(e.target.value)} placeholder="3" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Hours elapsed</label>
              <input type="number" value={hours} onChange={e => setHours(e.target.value)} placeholder="2" className={inputClass} />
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
              <div className="flex items-center gap-2 mb-1">
                <AlertCircle className="w-4 h-4 text-[var(--tool)]" />
                <p className="text-sm text-muted">Estimated BAC</p>
              </div>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.bac}%</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Status</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.status}</p>
            </div>
            <BandGauge title="BAC risk scale" value={Number(result.bac)} max={0.15} bands={BAC_BANDS} unit="" />
            <p className="text-xs text-muted px-1">This is a rough population-average estimate. Never use this calculator to decide whether it's safe to drive — use a rideshare or designated driver instead.</p>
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
