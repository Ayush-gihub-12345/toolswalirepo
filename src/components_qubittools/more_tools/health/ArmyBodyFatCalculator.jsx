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

const SEX = [{ key: 'Male', label: 'Male' }, { key: 'Female', label: 'Female' }];
const SAMPLE = { sex: 'Male', age: '25', height: '178', neck: '39', waist: '85', hip: '95' };

function computeArmyBodyFat(inputs) {
  const h = Number(inputs.height) || 0;
  const neck = Number(inputs.neck) || 0;
  const waist = Number(inputs.waist) || 0;
  const hip = Number(inputs.hip) || 0;
  const age = Number(inputs.age) || 0;
  if (h <= 0 || neck <= 0 || waist <= 0 || age <= 0) return { error: 'Enter age, height, neck, and waist measurements.' };
  let bf;
  if (inputs.sex === 'Female') {
    if (hip <= 0) return { error: 'Hip measurement is required for women.' };
    bf = 495 / (1.29579 - 0.35004 * Math.log10(waist + hip - neck) + 0.22100 * Math.log10(h)) - 450;
  } else {
    bf = 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(h)) - 450;
  }
  if (!isFinite(bf) || bf <= 0) return { error: 'Measurements look inconsistent — please re-check them.' };
  const maleStandards = [[17, 20, 20], [21, 27, 22], [28, 39, 24], [40, 200, 26]];
  const femaleStandards = [[17, 20, 30], [21, 27, 32], [28, 39, 34], [40, 200, 36]];
  const standards = inputs.sex === 'Female' ? femaleStandards : maleStandards;
  const bracket = standards.find(([lo, hi]) => age >= lo && age <= hi) || standards[standards.length - 1];
  const maxAllowed = bracket[2];
  return { bf: bf.toFixed(1), maxAllowed, status: bf <= maxAllowed ? 'Within Army standard' : 'Exceeds Army standard' };
}

export default function ArmyBodyFatCalculator({ onResult, initialInputs, resultActions }) {
  const [sex, setSex] = useState(initialInputs?.sex || 'Male');
  const [age, setAge] = useState(initialInputs?.age ?? '');
  const [height, setHeight] = useState(initialInputs?.height ?? '');
  const [neck, setNeck] = useState(initialInputs?.neck ?? '');
  const [waist, setWaist] = useState(initialInputs?.waist ?? '');
  const [hip, setHip] = useState(initialInputs?.hip ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ sex, age, height, neck, waist, hip });
  const handleCalculate = () => calculate(() => computeArmyBodyFat(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setSex(SAMPLE.sex); setAge(SAMPLE.age); setHeight(SAMPLE.height); setNeck(SAMPLE.neck); setWaist(SAMPLE.waist); setHip(SAMPLE.hip);
    calculate(() => computeArmyBodyFat(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeArmyBodyFat({ sex: initialInputs.sex || 'Male', age: initialInputs.age ?? '', height: initialInputs.height ?? '', neck: initialInputs.neck ?? '', waist: initialInputs.waist ?? '', hip: initialInputs.hip ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Body Fat': `${result.bf}%`,
      'Army Standard Max': `${result.maxAllowed}%`,
      'Status': result.status,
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
              <label className={labelClass}>Age</label>
              <input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="25" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Height (cm)</label>
              <input type="number" value={height} onChange={e => setHeight(e.target.value)} placeholder="178" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Neck (cm)</label>
              <input type="number" value={neck} onChange={e => setNeck(e.target.value)} placeholder="39" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Waist (cm)</label>
              <input type="number" value={waist} onChange={e => setWaist(e.target.value)} placeholder="85" className={inputClass} />
            </div>
            {sex === 'Female' && (
              <div>
                <label className={labelClass}>Hip (cm)</label>
                <input type="number" value={hip} onChange={e => setHip(e.target.value)} placeholder="95" className={inputClass} />
              </div>
            )}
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
              <p className="mb-1 text-sm text-muted">Estimated body fat</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.bf}%</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Army standard max</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.maxAllowed}%</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Status</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.status}</p>
            </div>
            <BandGauge
              title="Body fat vs Army standard"
              value={Number(result.bf)}
              max={Math.max(Number(result.maxAllowed) + 10, 30)}
              unit="%"
              bands={[
                { key: 'Within Standard', min: 0, max: Number(result.maxAllowed), color: '#10b981' },
                { key: 'Exceeds Standard', min: Number(result.maxAllowed), max: Math.max(Number(result.maxAllowed) + 10, 30), color: '#ef4444' },
              ]}
            />
            <p className="text-xs text-muted px-1">Uses the U.S. Army circumference-based body fat formula.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your measurements, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
