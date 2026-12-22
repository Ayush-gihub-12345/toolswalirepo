import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { BandGauge } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { age: '35', resting: '60' };
const ZONE_COLORS = ['#3b82f6', '#10b981', '#84cc16', '#f59e0b', '#ef4444'];

function computeHrZones({ age, resting }) {
  const a = Number(age) || 0;
  const rhr = Number(resting) || 0;
  if (a <= 0 || rhr <= 0) return { error: 'Enter your age and resting heart rate.' };
  const max = 220 - a;
  const hrr = max - rhr;
  const bounds = [0.5, 0.6, 0.7, 0.8, 0.9, 1.0].map(f => Math.round(rhr + hrr * f));
  const zone = (lo, hi) => Math.round(rhr + hrr * lo) + ' - ' + Math.round(rhr + hrr * hi) + ' bpm';
  const zoneBands = ['Zone 1', 'Zone 2', 'Zone 3', 'Zone 4', 'Zone 5'].map((key, i) => ({ key, min: bounds[i], max: bounds[i + 1], color: ZONE_COLORS[i] }));
  return { max, rhr, z1: zone(0.5, 0.6), z2: zone(0.6, 0.7), z3: zone(0.7, 0.8), z4: zone(0.8, 0.9), z5: zone(0.9, 1.0), zoneBands };
}

export default function HeartRateZoneCalculator({ onResult, initialInputs, resultActions }) {
  const [age, setAge] = useState(initialInputs?.age ?? '');
  const [resting, setResting] = useState(initialInputs?.resting ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ age, resting });
  const handleCalculate = () => calculate(() => computeHrZones(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setAge(SAMPLE.age); setResting(SAMPLE.resting);
    calculate(() => computeHrZones(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeHrZones({ age: initialInputs.age ?? '', resting: initialInputs.resting ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Estimated Max HR': `${result.max} bpm`,
      'Zone 1 (Recovery)': result.z1,
      'Zone 2 (Endurance)': result.z2,
      'Zone 3 (Tempo)': result.z3,
      'Zone 4 (Threshold)': result.z4,
      'Zone 5 (Peak)': result.z5,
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
          <div>
            <label className={labelClass}>Resting heart rate (bpm)</label>
            <input type="number" value={resting} onChange={e => setResting(e.target.value)} placeholder="60" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Estimated max HR</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.max} <span className="text-base font-normal text-muted">bpm</span></p>
            </div>
            <BandGauge title="Heart rate zones" value={result.rhr} max={result.max} bands={result.zoneBands} unit="" />
            <div className="space-y-2">
              {[
                ['Zone 1 (Recovery)', result.z1],
                ['Zone 2 (Endurance)', result.z2],
                ['Zone 3 (Tempo)', result.z3],
                ['Zone 4 (Threshold)', result.z4],
                ['Zone 5 (Peak)', result.z5],
              ].map(([label, val]) => (
                <div key={label} className="rounded-xl bg-[var(--surface-2)] p-4 flex items-center justify-between">
                  <p className="text-xs text-muted">{label}</p>
                  <p className="text-sm font-bold text-[var(--fg)]">{val}</p>
                </div>
              ))}
            </div>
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
