import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { BandGauge } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const BP_BANDS = [
  { key: 'Normal', min: 0, max: 120, color: '#10b981' },
  { key: 'Elevated', min: 120, max: 130, color: '#84cc16' },
  { key: 'Hypertension Stage 1', min: 130, max: 140, color: '#f59e0b' },
  { key: 'Hypertension Stage 2', min: 140, max: 180, color: '#f97316' },
  { key: 'Hypertensive Crisis', min: 180, max: 220, color: '#ef4444' },
];

const SAMPLE = { systolic: '118', diastolic: '76' };

function computeCategory({ systolic, diastolic }) {
  const s = Number(systolic), d = Number(diastolic);
  if (!systolic || !diastolic || s <= 0 || d <= 0) return { error: 'Enter both systolic and diastolic values.' };

  let category, description, crisis = false;
  if (s > 180 || d > 120) {
    category = 'Hypertensive Crisis';
    description = 'This reading needs immediate medical attention.';
    crisis = true;
  } else if (s >= 140 || d >= 90) {
    category = 'Hypertension Stage 2';
    description = 'Consistently high blood pressure. A doctor may recommend medication and lifestyle changes.';
  } else if (s >= 130 || d >= 80) {
    category = 'Hypertension Stage 1';
    description = 'Elevated risk. Lifestyle changes are usually recommended, medication depending on other risk factors.';
  } else if (s >= 120 && d < 80) {
    category = 'Elevated';
    description = 'Blood pressure is higher than normal. Lifestyle changes may help prevent it from rising further.';
  } else {
    category = 'Normal';
    description = 'Blood pressure is within a healthy range.';
  }

  return { systolic: s, diastolic: d, category, description, crisis };
}

export default function BloodPressureCategoryCalculator({ onResult, initialInputs, resultActions }) {
  const [systolic, setSystolic] = useState(initialInputs?.systolic ?? '');
  const [diastolic, setDiastolic] = useState(initialInputs?.diastolic ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ systolic, diastolic });
  const handleCalculate = () => calculate(() => computeCategory(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setSystolic(SAMPLE.systolic); setDiastolic(SAMPLE.diastolic);
    calculate(() => computeCategory(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeCategory({ systolic: initialInputs.systolic ?? '', diastolic: initialInputs.diastolic ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Reading': `${result.systolic}/${result.diastolic} mmHg`, 'Category': result.category });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Systolic (mmHg)</label>
              <input type="number" value={systolic} onChange={e => setSystolic(e.target.value)} placeholder="118" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Diastolic (mmHg)</label>
              <input type="number" value={diastolic} onChange={e => setDiastolic(e.target.value)} placeholder="76" className={inputClass} />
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
            <div className={`rounded-xl p-5 ${result.crisis ? 'bg-red-500/10' : 'bg-[var(--surface-2)]'}`}>
              <p className="mb-1 text-sm text-muted">Category</p>
              <p className={`text-3xl font-bold tabular-nums ${result.crisis ? 'text-red-500' : 'text-[var(--fg)]'}`}>{result.category}</p>
              <p className="text-sm text-muted mt-2">{result.systolic}/{result.diastolic} mmHg</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-sm text-[var(--fg)]">{result.description}</p>
            </div>
            <BandGauge title="Systolic scale (mmHg)" value={result.systolic} max={220} bands={BP_BANDS} activeKey={result.category} unit="" />
            <p className="text-xs text-muted px-1">This is not a diagnosis. If you have a hypertensive crisis reading, seek immediate medical care. Consult a doctor for blood pressure management.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your blood pressure reading, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
