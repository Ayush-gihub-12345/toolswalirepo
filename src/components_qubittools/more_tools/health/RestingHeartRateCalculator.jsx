import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { BandGauge } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const RHR_BANDS = [
  { key: 'Athlete', min: 40, max: 60, color: '#3b82f6' },
  { key: 'Excellent', min: 60, max: 65, color: '#10b981' },
  { key: 'Good', min: 65, max: 69, color: '#84cc16' },
  { key: 'Above Average', min: 69, max: 73, color: '#a3e635' },
  { key: 'Average', min: 73, max: 78, color: '#eab308' },
  { key: 'Below Average', min: 78, max: 84, color: '#f59e0b' },
  { key: 'Poor', min: 84, max: 100, color: '#ef4444' },
];

const SAMPLE = { restingHR: '62', age: '30' };

function computeCategory({ restingHR, age }) {
  const hr = Number(restingHR);
  if (!restingHR || hr <= 0) return { error: 'Enter your resting heart rate.' };

  let category, description;
  if (hr >= 40 && hr <= 60) {
    category = 'Athlete';
    description = 'Typical of well-trained athletes with strong cardiovascular fitness.';
  } else if (hr <= 65) {
    category = 'Excellent';
    description = 'Excellent cardiovascular fitness for most adults.';
  } else if (hr <= 69) {
    category = 'Good';
    description = 'Good heart health, above-average fitness.';
  } else if (hr <= 73) {
    category = 'Above Average';
    description = 'Slightly better than the typical adult average.';
  } else if (hr <= 78) {
    category = 'Average';
    description = 'A typical resting heart rate for adults.';
  } else if (hr <= 84) {
    category = 'Below Average';
    description = 'Somewhat elevated. Regular cardio exercise may help improve this over time.';
  } else {
    category = 'Poor';
    description = 'Elevated resting heart rate. Consider discussing with a doctor, especially if persistent.';
  }

  return { restingHR: hr, age: age ? Number(age) : null, category, description };
}

export default function RestingHeartRateCalculator({ onResult, initialInputs, resultActions }) {
  const [restingHR, setRestingHR] = useState(initialInputs?.restingHR ?? '');
  const [age, setAge] = useState(initialInputs?.age ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ restingHR, age });
  const handleCalculate = () => calculate(() => computeCategory(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setRestingHR(SAMPLE.restingHR); setAge(SAMPLE.age);
    calculate(() => computeCategory(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeCategory({ restingHR: initialInputs.restingHR ?? '', age: initialInputs.age ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Resting HR': `${result.restingHR} bpm`, 'Category': result.category });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Resting heart rate (bpm)</label>
              <input type="number" value={restingHR} onChange={e => setRestingHR(e.target.value)} placeholder="62" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Age (optional)</label>
              <input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="30" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Category</p>
              <p className="text-3xl font-extrabold text-[var(--tool)] tabular-nums">{result.category}</p>
              <p className="text-sm text-muted mt-2">{result.restingHR} bpm{result.age ? ` · age ${result.age}` : ''}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-sm text-[var(--fg)]">{result.description}</p>
            </div>
            <BandGauge value={result.restingHR} max={100} bands={RHR_BANDS} activeKey={result.category} unit="" />
            <p className="text-xs text-muted px-1">Reference bands loosely based on American Heart Association general guidance for adults. This is educational information, not medical advice.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your resting heart rate, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
