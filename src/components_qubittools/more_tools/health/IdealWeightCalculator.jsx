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
const SAMPLE = { sex: 'Male', height: '175' };

function computeIdealWeight({ sex, height }) {
  const h = Number(height) || 0;
  if (h < 130) return { error: 'Enter height in centimeters (at least 130).' };
  const inchesOver5ft = Math.max((h / 2.54) - 60, 0);
  const male = sex !== 'Female';
  const devine = (male ? 50 : 45.5) + 2.3 * inchesOver5ft;
  const robinson = (male ? 52 : 49) + (male ? 1.9 : 1.7) * inchesOver5ft;
  const hamwi = (male ? 48 : 45.5) + (male ? 2.7 : 2.2) * inchesOver5ft;
  const hM = h / 100;
  return { devine: devine.toFixed(1), robinson: robinson.toFixed(1), hamwi: hamwi.toFixed(1), bmiLow: (18.5 * hM * hM).toFixed(1), bmiHigh: (24.9 * hM * hM).toFixed(1) };
}

export default function IdealWeightCalculator({ onResult, initialInputs, resultActions }) {
  const [sex, setSex] = useState(initialInputs?.sex || 'Male');
  const [height, setHeight] = useState(initialInputs?.height ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ sex, height });
  const handleCalculate = () => calculate(() => computeIdealWeight(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setSex(SAMPLE.sex); setHeight(SAMPLE.height);
    calculate(() => computeIdealWeight(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeIdealWeight({ sex: initialInputs.sex || 'Male', height: initialInputs.height ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Devine Formula': `${result.devine} kg`,
      'Robinson Formula': `${result.robinson} kg`,
      'Hamwi Formula': `${result.hamwi} kg`,
      'Healthy BMI Range': `${result.bmiLow} - ${result.bmiHigh} kg`,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Sex" options={SEX} value={sex} onChange={setSex} />
          <div>
            <label className={labelClass}>Height (cm)</label>
            <input type="number" value={height} onChange={e => setHeight(e.target.value)} placeholder="175" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Ideal body weight</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.devine} <span className="text-base font-normal text-muted">kg</span></p>
              <p className="text-xs text-muted mt-1">Devine formula</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Robinson formula</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.robinson} kg</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Hamwi formula</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.hamwi} kg</p>
              </div>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Healthy BMI range</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.bmiLow} - {result.bmiHigh} kg</p>
            </div>
            <SplitBar
              title="Formula comparison"
              unit=" kg"
              segments={[
                { label: 'Devine', value: Number(result.devine), color: '#3b82f6' },
                { label: 'Robinson', value: Number(result.robinson), color: '#10b981' },
                { label: 'Hamwi', value: Number(result.hamwi), color: '#f59e0b' },
              ]}
            />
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
