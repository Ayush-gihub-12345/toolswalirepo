import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const CATEGORIES = [
  { key: 'cat1', label: 'Category I — e.g. Spanish, French (~600-750 hrs)' },
  { key: 'cat2', label: 'Category II — e.g. German, Indonesian (~900 hrs)' },
  { key: 'cat3', label: 'Category III — e.g. Russian, Hindi (~1100 hrs)' },
  { key: 'cat4', label: 'Category IV — e.g. Arabic, Mandarin, Japanese (~2200 hrs)' },
];
const CATEGORY_HOURS = { cat1: 675, cat2: 900, cat3: 1100, cat4: 2200 };
const SAMPLE = { category: 'cat1', hoursPerWeek: '10' };

function computeFluency({ category, hoursPerWeek }) {
  const hpw = Number(hoursPerWeek);
  if (!isFinite(hpw) || hpw <= 0) return { error: 'Enter how many hours per week you can study.' };
  const totalHours = CATEGORY_HOURS[category] || CATEGORY_HOURS.cat1;
  const weeksNeeded = totalHours / hpw;
  return { totalHours, weeksNeeded, monthsNeeded: weeksNeeded / 4.345, yearsNeeded: weeksNeeded / 52.14 };
}

export default function LanguageFluencyHoursEstimator({ onResult, initialInputs, resultActions }) {
  const [category, setCategory] = useState(initialInputs?.category || 'cat1');
  const [hoursPerWeek, setHoursPerWeek] = useState(initialInputs?.hoursPerWeek ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ category, hoursPerWeek });
  const handleCalculate = () => calculate(() => computeFluency(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setCategory(SAMPLE.category); setHoursPerWeek(SAMPLE.hoursPerWeek);
    calculate(() => computeFluency(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeFluency({ category: initialInputs.category || 'cat1', hoursPerWeek: initialInputs.hoursPerWeek ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Weeks Needed': result.weeksNeeded.toFixed(1), 'Years': result.yearsNeeded.toFixed(1) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 space-y-4">
          <OptionDropdown label="Language category (FSI)" options={CATEGORIES} value={category} onChange={setCategory} />
          <div>
            <label className={labelClass}>Hours per week you can study</label>
            <input type="number" value={hoursPerWeek} onChange={e => setHoursPerWeek(e.target.value)} placeholder="10" className={inputClass} />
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
              <p className="text-sm text-muted mb-1">Weeks needed</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.weeksNeeded.toFixed(1)}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Approx. Months</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.monthsNeeded.toFixed(1)}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Approx. Years</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.yearsNeeded.toFixed(1)}</p>
              </div>
            </div>
            <p className="text-xs text-muted px-1">Total FSI benchmark: {result.totalHours} hours.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Choose a category and hours per week, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
