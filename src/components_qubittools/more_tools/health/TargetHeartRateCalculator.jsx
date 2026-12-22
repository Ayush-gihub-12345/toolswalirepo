import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { BandGauge } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { age: '35' };

function computeTargetHeartRate(inputs) {
  const age = Number(inputs.age) || 0;
  if (age <= 0) return { error: 'Enter your age.' };
  const max = 220 - age;
  return { max, modLo: Math.round(max * 0.5), modHi: Math.round(max * 0.7), vigLo: Math.round(max * 0.7), vigHi: Math.round(max * 0.85) };
}

export default function TargetHeartRateCalculator({ onResult, initialInputs, resultActions }) {
  const [age, setAge] = useState(initialInputs?.age ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ age });
  const handleCalculate = () => calculate(() => computeTargetHeartRate(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setAge(SAMPLE.age);
    calculate(() => computeTargetHeartRate(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeTargetHeartRate({ age: initialInputs.age ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Estimated Max Heart Rate': `${result.max} bpm`,
      'Moderate Exercise Zone (50-70%)': `${result.modLo}–${result.modHi} bpm`,
      'Vigorous Exercise Zone (70-85%)': `${result.vigLo}–${result.vigHi} bpm`,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Age</label>
            <input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="35" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Estimated max heart rate</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.max} <span className="text-base font-normal text-muted">bpm</span></p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Moderate exercise zone (50-70%)</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.modLo}–{result.modHi} bpm</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Vigorous exercise zone (70-85%)</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.vigLo}–{result.vigHi} bpm</p>
            </div>
            <BandGauge
              title="Heart rate zones"
              value={result.modHi}
              max={result.max}
              unit=" bpm"
              bands={[
                { key: 'Light', min: 0, max: result.modLo, color: '#3b82f6' },
                { key: 'Moderate', min: result.modLo, max: result.modHi, color: '#10b981' },
                { key: 'Vigorous', min: result.vigLo, max: result.vigHi, color: '#f59e0b' },
                { key: 'Max Effort', min: result.vigHi, max: result.max, color: '#ef4444' },
              ]}
            />
            <p className="text-xs text-muted px-1">Max heart rate estimated as 220 minus age.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your age, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
