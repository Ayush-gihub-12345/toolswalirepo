import React, { useEffect, useState } from 'react';
import { Info } from "../icons.jsx";
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { sex: 'male', height: '175', neck: '38', waist: '85', hip: '95', weight: '70' };

const MALE_BANDS = [
  { key: 'Essential Fat', min: 0, max: 6, color: '#3b82f6' },
  { key: 'Athletic', min: 6, max: 14, color: '#10b981' },
  { key: 'Fitness', min: 14, max: 18, color: '#84cc16' },
  { key: 'Average', min: 18, max: 25, color: '#f59e0b' },
  { key: 'Obese', min: 25, max: 45, color: '#ef4444' },
];
const FEMALE_BANDS = [
  { key: 'Essential Fat', min: 0, max: 14, color: '#3b82f6' },
  { key: 'Athletic', min: 14, max: 21, color: '#10b981' },
  { key: 'Fitness', min: 21, max: 25, color: '#84cc16' },
  { key: 'Average', min: 25, max: 32, color: '#f59e0b' },
  { key: 'Obese', min: 32, max: 50, color: '#ef4444' },
];
const GAUGE_MAX = 50;

function Field({ label, children }) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      {children}
    </div>
  );
}

function computeBodyFat({ sex, height, neck, waist, hip, weight }) {
  const bands = sex === 'female' ? FEMALE_BANDS : MALE_BANDS;
  const h = Number(height) || 0;
  const n = Number(neck) || 0;
  const w = Number(waist) || 0;
  const hp = Number(hip) || 0;
  const bw = Number(weight) || 0;
  if (h <= 0 || n <= 0 || w <= 0) return { error: 'Enter height, neck, and waist measurements.' };
  if (sex === 'female' && hp <= 0) return { error: 'Hip measurement is required for women.' };

  let bf;
  if (sex === 'female') {
    bf = 495 / (1.29579 - 0.35004 * Math.log10(w + hp - n) + 0.221 * Math.log10(h)) - 450;
  } else {
    bf = 495 / (1.0324 - 0.19077 * Math.log10(w - n) + 0.15456 * Math.log10(h)) - 450;
  }
  if (!isFinite(bf) || bf <= 0) return { error: 'Measurements look inconsistent — please re-check them.' };

  const band = bands.find(b => bf >= b.min && bf < b.max) || bands[bands.length - 1];
  const pointerPct = Math.min(Math.max((bf / GAUGE_MAX) * 100, 1), 99);
  const fatMass = bw > 0 ? (bw * bf) / 100 : null;
  const leanMass = bw > 0 ? bw - fatMass : null;

  return { bf, band, bands, sex, pointerPct, fatMass, leanMass };
}

export default function BodyFatCalculator({ onResult, initialInputs, resultActions }) {
  const [sex, setSex] = useState(initialInputs?.sex || 'male');
  const [height, setHeight] = useState(initialInputs?.height ?? '');
  const [neck, setNeck] = useState(initialInputs?.neck ?? '');
  const [waist, setWaist] = useState(initialInputs?.waist ?? '');
  const [hip, setHip] = useState(initialInputs?.hip ?? '');
  const [weight, setWeight] = useState(initialInputs?.weight ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeBodyFat({ sex, height, neck, waist, hip, weight }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setSex(SAMPLE.sex); setHeight(SAMPLE.height); setNeck(SAMPLE.neck); setWaist(SAMPLE.waist); setHip(SAMPLE.hip); setWeight(SAMPLE.weight);
    calculate(() => computeBodyFat(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeBodyFat({ sex: initialInputs.sex || 'male', height: initialInputs.height ?? '', neck: initialInputs.neck ?? '', waist: initialInputs.waist ?? '', hip: initialInputs.hip ?? '', weight: initialInputs.weight ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ sex, height, neck, waist, hip, weight }, {
      'Body Fat': `${result.bf.toFixed(1)}%`,
      'Category': result.band.key,
      ...(result.fatMass !== null ? { 'Fat Mass': `${result.fatMass.toFixed(1)} kg`, 'Lean Mass': `${result.leanMass.toFixed(1)} kg` } : {}),
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      {/* Inputs */}
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="flex flex-wrap gap-2">
            {['male', 'female'].map(s => (
              <button
                key={s}
                type="button"
                onClick={() => setSex(s)}
                className="pill capitalize" data-active={!!(sex === s)}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Height (cm)"><input type="number" value={height} onChange={e => setHeight(e.target.value)} placeholder="175" className={inputClass} /></Field>
            <Field label="Weight (kg, optional)"><input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="70" className={inputClass} /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Neck (cm)">
              <div className="relative">
                <input type="number" value={neck} onChange={e => setNeck(e.target.value)} placeholder="38" className={`${inputClass} pl-10`} />
              </div>
            </Field>
            <Field label="Waist (cm)">
              <div className="relative">
                <input type="number" value={waist} onChange={e => setWaist(e.target.value)} placeholder="85" className={`${inputClass} pl-10`} />
              </div>
            </Field>
          </div>
          {sex === 'female' && (
            <Field label="Hip (cm)">
              <div className="relative">
                <input type="number" value={hip} onChange={e => setHip(e.target.value)} placeholder="95" className={`${inputClass} pl-10`} />
              </div>
            </Field>
          )}

          <div className="flex items-start gap-2 rounded-xl bg-[var(--surface-2)] p-3 text-xs text-muted">
            <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <p>Measure neck below the larynx and waist at the navel (men) or narrowest point (women), using the US Navy circumference method. Keep the tape level and snug, not compressed.</p>
          </div>
        </div>

        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      {/* Results */}
      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <div className="flex items-end justify-between mb-1">
                <div>
                  <p className="text-sm text-muted mb-1">Body fat percentage</p>
                  <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.bf.toFixed(1)}%</p>
                </div>
                <span
                  className="text-xs font-semibold px-3 py-1.5 rounded-full"
                  style={{ backgroundColor: `${result.band.color}20`, color: result.band.color }}
                >
                  {result.band.key}
                </span>
              </div>

              <div className="relative mt-5 mb-1">
                <div className="flex h-3 rounded-full overflow-hidden">
                  {result.bands.map(b => (
                    <div key={b.key} style={{ width: `${((Math.min(b.max, GAUGE_MAX) - b.min) / GAUGE_MAX) * 100}%`, backgroundColor: b.color }} />
                  ))}
                </div>
                <div
                  className="absolute -top-1.5 w-1 h-6 rounded-full bg-[var(--fg)] shadow-md duration-300"
                  style={{ left: `${result.pointerPct}%`, transform: 'translateX(-50%)' }}
                />
              </div>
              <div className="flex text-xs text-muted mt-1.5" style={{ justifyContent: 'space-between' }}>
                {result.bands.map(b => <span key={b.key}>{b.min}%</span>)}
                <span>{GAUGE_MAX}%+</span>
              </div>
            </div>

            {result.fatMass !== null && (
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-sm text-muted mb-3">Mass breakdown</p>
                <div className="flex h-3 rounded-full overflow-hidden mb-3">
                  <div className="bg-amber-500" style={{ width: `${result.bf}%` }} />
                  <div className="bg-emerald-500" style={{ width: `${100 - result.bf}%` }} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500" /> Fat Mass</p>
                    <p className="text-lg font-bold text-[var(--fg)]">{result.fatMass.toFixed(1)} kg</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Lean Mass</p>
                    <p className="text-lg font-bold text-[var(--fg)]">{result.leanMass.toFixed(1)} kg</p>
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-sm text-muted mb-3">Categories ({result.sex === 'female' ? 'Women' : 'Men'})</p>
              <div className="space-y-2">
                {result.bands.map(b => (
                  <div key={b.key} className={`flex items-center justify-between text-sm rounded-lg px-3 py-2 ${b.key === result.band.key ? 'bg-[var(--surface-2)] font-semibold text-[var(--fg)]' : 'text-muted'}`}>
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: b.color }} />
                      {b.key}
                    </span>
                    <span>{b.min} - {b.max === GAUGE_MAX ? `${b.max}+` : b.max}%</span>
                  </div>
                ))}
              </div>
            </div>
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
