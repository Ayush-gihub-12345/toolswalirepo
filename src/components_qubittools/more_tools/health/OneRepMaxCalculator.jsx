import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { SplitBar } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { weight: '100', reps: '5' };

function computeOneRepMax({ weight, reps }) {
  const w = Number(weight) || 0;
  const r = Math.round(Number(reps) || 0);
  if (w <= 0 || r <= 0) return { error: 'Enter weight and reps.' };
  if (r > 15) return { error: '1RM estimates are unreliable above 15 reps.' };
  const max = r === 1 ? w : w * (1 + r / 30);
  return { max: max.toFixed(1), p95: (max * 0.95).toFixed(1), p85: (max * 0.85).toFixed(1), p75: (max * 0.75).toFixed(1), p65: (max * 0.65).toFixed(1) };
}

export default function OneRepMaxCalculator({ onResult, initialInputs, resultActions }) {
  const [weight, setWeight] = useState(initialInputs?.weight ?? '');
  const [reps, setReps] = useState(initialInputs?.reps ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ weight, reps });
  const handleCalculate = () => calculate(() => computeOneRepMax(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setWeight(SAMPLE.weight); setReps(SAMPLE.reps);
    calculate(() => computeOneRepMax(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeOneRepMax({ weight: initialInputs.weight ?? '', reps: initialInputs.reps ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Estimated 1RM': `${result.max} kg`,
      '95% (2-3 reps)': `${result.p95} kg`,
      '85% (5-6 reps)': `${result.p85} kg`,
      '75% (8-10 reps)': `${result.p75} kg`,
      '65% (12-15 reps)': `${result.p65} kg`,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Weight lifted (kg)</label>
              <input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="100" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Reps completed</label>
              <input type="number" value={reps} onChange={e => setReps(e.target.value)} placeholder="5" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Estimated 1-rep max</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.max} <span className="text-base font-normal text-muted">kg</span></p>
            </div>
            <div className="space-y-2">
              {[
                ['95% (2-3 reps)', result.p95],
                ['85% (5-6 reps)', result.p85],
                ['75% (8-10 reps)', result.p75],
                ['65% (12-15 reps)', result.p65],
              ].map(([label, val]) => (
                <div key={label} className="rounded-xl bg-[var(--surface-2)] p-4 flex items-center justify-between">
                  <p className="text-xs text-muted">{label}</p>
                  <p className="text-sm font-bold text-[var(--fg)]">{val} kg</p>
                </div>
              ))}
            </div>
            <SplitBar
              title="Load by rep range"
              unit=" kg"
              segments={[
                { label: '1RM', value: Number(result.max), color: '#ef4444' },
                { label: '95%', value: Number(result.p95), color: '#f59e0b' },
                { label: '85%', value: Number(result.p85), color: '#84cc16' },
                { label: '75%', value: Number(result.p75), color: '#10b981' },
                { label: '65%', value: Number(result.p65), color: '#3b82f6' },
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
