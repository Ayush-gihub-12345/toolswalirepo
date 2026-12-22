import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { SplitBar } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SEX = [{ key: 'Male', label: 'Male' }, { key: 'Female', label: 'Female' }];
const SAMPLE = { sex: 'Male', weight: '75', height: '178' };

function computeLeanBodyMass(inputs) {
  const w = Number(inputs.weight) || 0;
  const h = Number(inputs.height) || 0;
  if (w <= 0 || h <= 0) return { error: 'Enter weight and height.' };
  const lbm = inputs.sex === 'Female' ? (0.252 * w) + (0.473 * h) - 48.3 : (0.407 * w) + (0.267 * h) - 19.2;
  const bodyFatMass = Math.max(w - lbm, 0);
  return { lbm: lbm.toFixed(1), fatMass: bodyFatMass.toFixed(1) };
}

export default function LeanBodyMassCalculator({ onResult, initialInputs, resultActions }) {
  const [sex, setSex] = useState(initialInputs?.sex || 'Male');
  const [weight, setWeight] = useState(initialInputs?.weight ?? '');
  const [height, setHeight] = useState(initialInputs?.height ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ sex, weight, height });
  const handleCalculate = () => calculate(() => computeLeanBodyMass(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setSex(SAMPLE.sex); setWeight(SAMPLE.weight); setHeight(SAMPLE.height);
    calculate(() => computeLeanBodyMass(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeLeanBodyMass({ sex: initialInputs.sex || 'Male', weight: initialInputs.weight ?? '', height: initialInputs.height ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Lean Body Mass': `${result.lbm} kg`,
      'Fat Mass': `${result.fatMass} kg`,
      'Formula': 'Boer Formula',
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Sex" options={SEX} value={sex} onChange={setSex} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Weight (kg)</label>
              <input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="75" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Height (cm)</label>
              <input type="number" value={height} onChange={e => setHeight(e.target.value)} placeholder="178" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Lean body mass</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.lbm} <span className="text-base font-normal text-muted">kg</span></p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Fat mass</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.fatMass} kg</p>
            </div>
            <SplitBar
              title="Body composition"
              unit=" kg"
              segments={[
                { label: 'Lean Mass', value: Number(result.lbm), color: '#10b981' },
                { label: 'Fat Mass', value: Number(result.fatMass), color: '#f59e0b' },
              ]}
            />
            <p className="text-xs text-muted px-1">Calculated using the Boer Formula.</p>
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
