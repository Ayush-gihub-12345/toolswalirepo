import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const WOOD_TYPES = [
  { key: 'hardwood', label: 'Hardwood (oak, maple)', rate: 5 },
  { key: 'softwood', label: 'Softwood (pine, fir)', rate: 3.5 },
];
const SAMPLE = { hoursPerDay: '4', daysPerWeek: '5', weeksPerSeason: '16', woodType: 'hardwood' };

function computeFirewood({ hoursPerDay, daysPerWeek, weeksPerSeason, woodType }) {
  const h = Number(hoursPerDay), dpw = Number(daysPerWeek), w = Number(weeksPerSeason);
  if (!hoursPerDay || h <= 0) return { error: 'Enter usage hours per day.' };
  if (!daysPerWeek || dpw <= 0) return { error: 'Enter usage days per week.' };
  if (!weeksPerSeason || w <= 0) return { error: 'Enter the heating season length in weeks.' };
  const wood = WOOD_TYPES.find(t => t.key === woodType) || WOOD_TYPES[0];
  const totalHours = h * dpw * w;
  const totalLbs = totalHours * wood.rate;
  const cords = totalLbs / 2500;
  return { totalHours, totalLbs, cords };
}

export default function FirewoodCalculator({ onResult, initialInputs, resultActions }) {
  const [hoursPerDay, setHoursPerDay] = useState(initialInputs?.hoursPerDay ?? '');
  const [daysPerWeek, setDaysPerWeek] = useState(initialInputs?.daysPerWeek ?? '');
  const [weeksPerSeason, setWeeksPerSeason] = useState(initialInputs?.weeksPerSeason ?? '');
  const [woodType, setWoodType] = useState(initialInputs?.woodType || 'hardwood');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ hoursPerDay, daysPerWeek, weeksPerSeason, woodType });
  const handleCalculate = () => calculate(() => computeFirewood(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setHoursPerDay(SAMPLE.hoursPerDay); setDaysPerWeek(SAMPLE.daysPerWeek); setWeeksPerSeason(SAMPLE.weeksPerSeason); setWoodType(SAMPLE.woodType);
    calculate(() => computeFirewood(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeFirewood({ hoursPerDay: initialInputs.hoursPerDay ?? '', daysPerWeek: initialInputs.daysPerWeek ?? '', weeksPerSeason: initialInputs.weeksPerSeason ?? '', woodType: initialInputs.woodType || 'hardwood' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Total Hours': result.totalHours.toFixed(0), 'Total Lbs': result.totalLbs.toFixed(0), Cords: result.cords.toFixed(1) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>Hours/day</label>
              <input type="number" value={hoursPerDay} onChange={e => setHoursPerDay(e.target.value)} placeholder="4" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Days/week</label>
              <input type="number" value={daysPerWeek} onChange={e => setDaysPerWeek(e.target.value)} placeholder="5" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Weeks/season</label>
              <input type="number" value={weeksPerSeason} onChange={e => setWeeksPerSeason(e.target.value)} placeholder="16" className={inputClass} />
            </div>
          </div>
          <OptionDropdown label="Wood type" options={WOOD_TYPES} value={woodType} onChange={setWoodType} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="mb-1 text-sm text-muted">Cords needed</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.cords.toFixed(1)}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Total hours</p>
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.totalHours.toFixed(0)}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Total lbs</p>
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.totalLbs.toFixed(0)}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter usage details, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
