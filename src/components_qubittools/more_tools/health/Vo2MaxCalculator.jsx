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

const VO2_BANDS = [
  { key: 'Below Average', min: 0, max: 30, color: '#ef4444' },
  { key: 'Average', min: 30, max: 40, color: '#f59e0b' },
  { key: 'Good', min: 40, max: 50, color: '#84cc16' },
  { key: 'Excellent', min: 50, max: 70, color: '#10b981' },
];

const SEX = [{ key: 'Male', label: 'Male' }, { key: 'Female', label: 'Female' }];
const SAMPLE = { sex: 'Male', age: '30', restingHR: '65' };

function categorize(vo2max, sex) {
  const adj = sex === 'Female' ? 5 : 0;
  const v = vo2max + adj;
  if (v > 50) return 'Excellent';
  if (v > 40) return 'Good';
  if (v > 30) return 'Average';
  return 'Below Average';
}

function computeVo2Max({ sex, age, restingHR }) {
  const a = Number(age), rhr = Number(restingHR);
  if (!age || !restingHR || a <= 0 || rhr <= 0) return { error: 'Enter your age and resting heart rate.' };
  const maxHR = 220 - a;
  const vo2max = 15.3 * (maxHR / rhr);
  return { vo2max, maxHR, category: categorize(vo2max, sex) };
}

export default function Vo2MaxCalculator({ onResult, initialInputs, resultActions }) {
  const [sex, setSex] = useState(initialInputs?.sex || 'Male');
  const [age, setAge] = useState(initialInputs?.age ?? '');
  const [restingHR, setRestingHR] = useState(initialInputs?.restingHR ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ sex, age, restingHR });
  const handleCalculate = () => calculate(() => computeVo2Max(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setSex(SAMPLE.sex); setAge(SAMPLE.age); setRestingHR(SAMPLE.restingHR);
    calculate(() => computeVo2Max(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeVo2Max({ sex: initialInputs.sex || 'Male', age: initialInputs.age ?? '', restingHR: initialInputs.restingHR ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'VO2 Max': `${result.vo2max.toFixed(1)} mL/kg/min`, Category: result.category });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Sex" options={SEX} value={sex} onChange={setSex} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Age</label>
              <input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="30" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Resting heart rate (bpm)</label>
              <input type="number" value={restingHR} onChange={e => setRestingHR(e.target.value)} placeholder="65" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Estimated VO2 max</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.vo2max.toFixed(1)} <span className="text-base font-normal text-muted">mL/kg/min</span></p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Fitness category</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.category}</p>
            </div>
            <BandGauge title="Fitness scale" value={result.vo2max} max={70} bands={VO2_BANDS} activeKey={result.category} unit="" />
            <p className="text-xs text-muted px-1">Uth-Sorensen-Overgaard-Pedersen non-exercise estimate: 15.3 x (est. max HR / resting HR). Estimate only — not a substitute for professional fitness or medical assessment.</p>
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
