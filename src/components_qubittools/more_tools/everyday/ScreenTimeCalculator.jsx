import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { hoursPerDay: '3', minutesPerDay: '30' };

function computeScreenTime({ hoursPerDay, minutesPerDay }) {
  const h = Number(hoursPerDay || 0), m = Number(minutesPerDay || 0);
  if (!hoursPerDay && !minutesPerDay) return { error: 'Enter your daily screen time.' };
  const dailyMinutes = h * 60 + m;
  if (dailyMinutes <= 0) return { error: 'Enter a screen time greater than 0.' };
  const weeklyHours = (dailyMinutes * 7) / 60;
  const monthlyHours = (dailyMinutes * 30) / 60;
  const yearlyHours = (dailyMinutes * 365) / 60;
  const yearlyDays = yearlyHours / 24;
  return { dailyMinutes, weeklyHours, monthlyHours, yearlyHours, yearlyDays };
}

export default function ScreenTimeCalculator({ onResult, initialInputs, resultActions }) {
  const [hoursPerDay, setHoursPerDay] = useState(initialInputs?.hoursPerDay ?? '');
  const [minutesPerDay, setMinutesPerDay] = useState(initialInputs?.minutesPerDay ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ hoursPerDay, minutesPerDay });
  const handleCalculate = () => calculate(() => computeScreenTime(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setHoursPerDay(SAMPLE.hoursPerDay); setMinutesPerDay(SAMPLE.minutesPerDay);
    calculate(() => computeScreenTime(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeScreenTime({ hoursPerDay: initialInputs.hoursPerDay ?? '', minutesPerDay: initialInputs.minutesPerDay ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Weekly Hours': result.weeklyHours.toFixed(1), 'Monthly Hours': result.monthlyHours.toFixed(1), 'Yearly Days': result.yearlyDays.toFixed(1) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Hours per day</label>
              <input type="number" value={hoursPerDay} onChange={e => setHoursPerDay(e.target.value)} placeholder="3" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Minutes per day</label>
              <input type="number" value={minutesPerDay} onChange={e => setMinutesPerDay(e.target.value)} placeholder="30" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Weekly screen time</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.weeklyHours.toFixed(1)} <span className="text-base font-normal text-muted">hrs</span></p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Monthly</p>
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.monthlyHours.toFixed(1)} hrs</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Yearly</p>
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.yearlyHours.toFixed(0)} hrs</p>
              </div>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Yearly equivalent</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.yearlyDays.toFixed(1)} full days</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your daily screen time, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
