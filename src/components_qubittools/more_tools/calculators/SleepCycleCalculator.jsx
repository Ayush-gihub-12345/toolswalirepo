import React, { useEffect, useState } from 'react';
import OptionDropdown from './OptionDropdown.jsx';
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const MODES = [
  { key: 'wake', label: 'I want to wake up at', hint: 'Find best bedtimes' },
  { key: 'sleep', label: 'I want to go to bed now', hint: 'Find best wake times' },
];

const SAMPLE = { mode: 'wake', time: '07:00' };
const FALL_ASLEEP_MIN = 15;
const CYCLE_MIN = 90;

function addMinutes(hhmm, minutes) {
  const [h, m] = hhmm.split(':').map(Number);
  const total = (h * 60 + m + minutes + 1440 * 10) % 1440;
  const hh = Math.floor(total / 60);
  const mm = total % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function computeSleep({ mode, time }) {
  if (!/^\d{1,2}:\d{2}$/.test(time || '')) return { error: 'Enter a time as HH:MM.' };
  const cycles = [6, 5, 4, 3];
  const options = cycles.map(c => {
    const totalMin = mode === 'wake' ? -(c * CYCLE_MIN + FALL_ASLEEP_MIN) : c * CYCLE_MIN + FALL_ASLEEP_MIN;
    return { cycles: c, hours: (c * CYCLE_MIN / 60).toFixed(1), time: addMinutes(time, totalMin) };
  });
  return { mode, options };
}

export default function SleepCycleCalculator({ onResult, initialInputs, resultActions }) {
  const [mode, setMode] = useState(initialInputs?.mode || 'wake');
  const [time, setTime] = useState(initialInputs?.time ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeSleep({ mode, time }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setMode(SAMPLE.mode); setTime(SAMPLE.time);
    calculate(() => computeSleep(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeSleep({ mode: initialInputs.mode || 'wake', time: initialInputs.time ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ mode, time }, Object.fromEntries(result.options.map(o => [`${o.cycles} Cycles (${o.hours}h)`, o.time])));
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Mode" options={MODES} value={mode} onChange={setMode} />
          <div>
            <label className={labelClass}>{mode === 'wake' ? 'Wake-Up Time' : 'Bedtime (Now)'}</label>
            <input type="time" value={time} onChange={e => setTime(e.target.value)} className={inputClass} />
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
              <div className="flex items-center gap-2 mb-3">
                <p className="text-sm text-muted">{result.mode === 'wake' ? 'Best Bedtimes' : 'Best Wake Times'}</p>
              </div>
              <div className="space-y-2">
                {result.options.map(o => (
                  <div key={o.cycles} className="flex items-center justify-between text-sm rounded-lg bg-[var(--surface-2)] px-3 py-2.5">
                    <span className="text-muted">{o.cycles} cycles ({o.hours}h sleep)</span>
                    <span className="font-bold text-[var(--fg)] tabular-nums">{o.time}</span>
                  </div>
                ))}
              </div>
            </div>
            <p className="text-xs text-muted px-1">Assumes ~15 minutes to fall asleep and 90-minute sleep cycles.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a time, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
