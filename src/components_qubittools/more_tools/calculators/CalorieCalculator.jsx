import React, { useEffect, useState } from 'react';
import { Blank, Minus } from "../icons.jsx";
import OptionDropdown from './OptionDropdown.jsx';
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { sex: 'male', age: '30', weight: '70', height: '175', activity: 'moderate' };

const ACTIVITY_LEVELS = [
  { key: 'sedentary', label: 'Sedentary', hint: 'Little to no exercise', factor: 1.2 },
  { key: 'light', label: 'Light', hint: '1-3 days/week', factor: 1.375 },
  { key: 'moderate', label: 'Moderate', hint: '3-5 days/week', factor: 1.55 },
  { key: 'active', label: 'Active', hint: '6-7 days/week', factor: 1.725 },
  { key: 'very-active', label: 'Very Active', hint: 'Physical job + training', factor: 1.9 },
];

function Field({ label, children }) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      {children}
    </div>
  );
}

function computeCalorie({ sex, age, weight, height, activity }) {
  const w = Number(weight) || 0;
  const h = Number(height) || 0;
  const a = Number(age) || 0;
  if (w <= 0 || h <= 0 || a <= 0) return { error: 'Enter your age, weight, and height.' };

  const bmr = 10 * w + 6.25 * h - 5 * a + (sex === 'female' ? -161 : 5);
  const level = ACTIVITY_LEVELS.find(l => l.key === activity) || ACTIVITY_LEVELS[2];
  const tdee = bmr * level.factor;

  const targets = [
    { key: 'lose-fast', label: 'Lose 0.5 kg/wk', cal: tdee - 550, icon: Blank, color: '#ef4444' },
    { key: 'lose-mild', label: 'Lose 0.25 kg/wk', cal: tdee - 275, icon: Blank, color: '#f59e0b' },
    { key: 'maintain', label: 'Maintain Weight', cal: tdee, icon: Minus, color: '#10b981' },
    { key: 'gain-mild', label: 'Gain 0.25 kg/wk', cal: tdee + 275, icon: Blank, color: '#3b82f6' },
  ];
  const maxCal = Math.max(...targets.map(t => t.cal), tdee);

  return { bmr, tdee, level, targets, maxCal };
}

export default function CalorieCalculator({ onResult, initialInputs, resultActions }) {
  const [sex, setSex] = useState(initialInputs?.sex || 'male');
  const [age, setAge] = useState(initialInputs?.age ?? '');
  const [weight, setWeight] = useState(initialInputs?.weight ?? '');
  const [height, setHeight] = useState(initialInputs?.height ?? '');
  const [activity, setActivity] = useState(initialInputs?.activity || 'moderate');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeCalorie({ sex, age, weight, height, activity }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setSex(SAMPLE.sex); setAge(SAMPLE.age); setWeight(SAMPLE.weight); setHeight(SAMPLE.height); setActivity(SAMPLE.activity);
    calculate(() => computeCalorie(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeCalorie({ sex: initialInputs.sex || 'male', age: initialInputs.age ?? '', weight: initialInputs.weight ?? '', height: initialInputs.height ?? '', activity: initialInputs.activity || 'moderate' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ sex, age, weight, height, activity }, {
      'BMR': `${Math.round(result.bmr)} cal/day`,
      'Maintenance Calories (TDEE)': `${Math.round(result.tdee)} cal/day`,
      'Activity Level': result.level.label,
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

          <div className="grid grid-cols-3 gap-3">
            <Field label="Age"><input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="30" className={inputClass} /></Field>
            <Field label="Weight (kg)"><input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="70" className={inputClass} /></Field>
            <Field label="Height (cm)"><input type="number" value={height} onChange={e => setHeight(e.target.value)} placeholder="175" className={inputClass} /></Field>
          </div>

          <OptionDropdown label="Activity level" options={ACTIVITY_LEVELS} value={activity} onChange={setActivity} />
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
              <p className="mb-1 text-sm text-muted">Maintenance calories (TDEE)</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums mb-1">{Math.round(result.tdee).toLocaleString()} <span className="text-base font-medium text-muted">cal/day</span></p>
              <p className="text-xs text-muted">BMR {Math.round(result.bmr).toLocaleString()} cal &times; {result.level.factor} activity factor</p>
            </div>

            <div className="rounded-xl bg-[var(--surface-2)] p-4 space-y-3">
              <p className="text-sm text-muted mb-1">Calorie targets</p>
              {result.targets.map(t => (
                <div key={t.key}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="flex items-center gap-1.5 font-medium text-[var(--fg)]">
                      <t.icon className="w-3.5 h-3.5" style={{ color: t.color }} />
                      {t.label}
                    </span>
                    <span className="tabular-nums font-semibold text-[var(--fg)]">{Math.round(t.cal).toLocaleString()} cal</span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--surface-2)] overflow-hidden">
                    <div className="h-full rounded-full duration-300" style={{ width: `${(t.cal / result.maxCal) * 100}%`, backgroundColor: t.color }} />
                  </div>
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
