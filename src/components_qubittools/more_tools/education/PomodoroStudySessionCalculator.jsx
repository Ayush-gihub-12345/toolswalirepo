import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { totalMinutes: '180', workMinutes: '25', breakMinutes: '5' };

function computePomodoro({ totalMinutes, workMinutes, breakMinutes }) {
  const total = Number(totalMinutes), work = Number(workMinutes), brk = Number(breakMinutes);
  if (!isFinite(total) || !isFinite(work) || !isFinite(brk) || total <= 0 || work <= 0 || brk < 0) return { error: 'Enter total study time, work minutes, and break minutes.' };
  const cycleLength = work + brk;
  const fullCycles = Math.floor(total / cycleLength);
  const totalBreakMinutes = fullCycles * brk;
  const totalWorkMinutes = fullCycles * work;
  const leftover = total - fullCycles * cycleLength;
  return { fullCycles, totalWorkMinutes, totalBreakMinutes, leftover };
}

export default function PomodoroStudySessionCalculator({ onResult, initialInputs, resultActions }) {
  const [totalMinutes, setTotalMinutes] = useState(initialInputs?.totalMinutes ?? '');
  const [workMinutes, setWorkMinutes] = useState(initialInputs?.workMinutes ?? '');
  const [breakMinutes, setBreakMinutes] = useState(initialInputs?.breakMinutes ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ totalMinutes, workMinutes, breakMinutes });
  const handleCalculate = () => calculate(() => computePomodoro(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setTotalMinutes(SAMPLE.totalMinutes); setWorkMinutes(SAMPLE.workMinutes); setBreakMinutes(SAMPLE.breakMinutes);
    calculate(() => computePomodoro(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computePomodoro({ totalMinutes: initialInputs.totalMinutes ?? '', workMinutes: initialInputs.workMinutes ?? '', breakMinutes: initialInputs.breakMinutes ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Pomodoros': String(result.fullCycles), 'Total Work': `${result.totalWorkMinutes}m` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 space-y-4">
          <div>
            <label className={labelClass}>Total study time available (minutes)</label>
            <input type="number" value={totalMinutes} onChange={e => setTotalMinutes(e.target.value)} placeholder="180" className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Work minutes</label>
              <input type="number" value={workMinutes} onChange={e => setWorkMinutes(e.target.value)} placeholder="25" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Break minutes</label>
              <input type="number" value={breakMinutes} onChange={e => setBreakMinutes(e.target.value)} placeholder="5" className={inputClass} />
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
              <p className="text-sm text-muted mb-1">Full pomodoros</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.fullCycles}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Total work time</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.totalWorkMinutes}m</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Total break time</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.totalBreakMinutes}m</p>
              </div>
            </div>
            {result.leftover > 0 && <p className="text-xs text-muted px-1">{result.leftover} leftover minute(s) don't fit a full cycle.</p>}
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your study time and cycle lengths, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
