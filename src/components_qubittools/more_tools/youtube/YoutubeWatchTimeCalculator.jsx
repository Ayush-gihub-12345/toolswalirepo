import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SPEEDS = [
  { key: '1', label: '1x (normal)' },
  { key: '1.25', label: '1.25x' },
  { key: '1.5', label: '1.5x' },
  { key: '1.75', label: '1.75x' },
  { key: '2', label: '2x' },
];

const SAMPLE = { hours: '4', minutes: '30', seconds: '0', speed: '1.5' };

function formatDuration(totalSeconds) {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const parts = [];
  if (h) parts.push(`${h}h`);
  if (m) parts.push(`${m}m`);
  if (sec || parts.length === 0) parts.push(`${sec}s`);
  return parts.join(' ');
}

function computeWatchTime({ hours, minutes, seconds, speed }) {
  const h = Number(hours) || 0;
  const m = Number(minutes) || 0;
  const s = Number(seconds) || 0;
  const total = h * 3600 + m * 60 + s;
  if (total <= 0) return { error: 'Enter a total duration greater than zero.' };

  const rate = Number(speed) || 1;
  const adjusted = total / rate;
  const saved = total - adjusted;
  const finish = new Date(Date.now() + adjusted * 1000);

  return {
    original: total,
    adjusted,
    saved,
    rate,
    finishTime: finish.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    savedPct: total > 0 ? (saved / total) * 100 : 0,
  };
}

export default function YoutubeWatchTimeCalculator({ onResult, initialInputs, resultActions }) {
  const [hours, setHours] = useState(initialInputs?.hours ?? '');
  const [minutes, setMinutes] = useState(initialInputs?.minutes ?? '');
  const [seconds, setSeconds] = useState(initialInputs?.seconds ?? '');
  const [speed, setSpeed] = useState(initialInputs?.speed || '1');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ hours, minutes, seconds, speed });
  const handleCalculate = () => calculate(() => computeWatchTime(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setHours(SAMPLE.hours); setMinutes(SAMPLE.minutes); setSeconds(SAMPLE.seconds); setSpeed(SAMPLE.speed);
    calculate(() => computeWatchTime(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeWatchTime({
      hours: initialInputs.hours ?? '', minutes: initialInputs.minutes ?? '',
      seconds: initialInputs.seconds ?? '', speed: initialInputs.speed || '1',
    }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Original Runtime': formatDuration(result.original),
      'At Your Speed': formatDuration(result.adjusted),
      'Time Saved': formatDuration(result.saved),
      'Finish By': result.finishTime,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Total duration</label>
            <div className="grid grid-cols-3 gap-3">
              <input type="number" min="0" value={hours} onChange={e => setHours(e.target.value)} placeholder="4" className={inputClass} />
              <input type="number" min="0" value={minutes} onChange={e => setMinutes(e.target.value)} placeholder="30" className={inputClass} />
              <input type="number" min="0" value={seconds} onChange={e => setSeconds(e.target.value)} placeholder="0" className={inputClass} />
            </div>
            <div className="grid grid-cols-3 gap-3 mt-1">
              <p className="text-sm text-muted">Hours</p>
              <p className="text-sm text-muted">Minutes</p>
              <p className="text-sm text-muted">Seconds</p>
            </div>
          </div>
          <OptionDropdown label="Playback speed" options={SPEEDS} value={speed} onChange={setSpeed} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="mb-1 text-sm text-muted">Watch Time at {result.rate}x</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{formatDuration(result.adjusted)}</p>
            </div>

            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <div className="flex justify-between text-xs text-muted mb-2">
                <span>Original {formatDuration(result.original)}</span>
                <span>{result.savedPct.toFixed(0)}% saved</span>
              </div>
              <div className="flex h-3 rounded-full overflow-hidden bg-[var(--surface-2)]">
                <div className="rounded-l-full" style={{ width: `${100 - result.savedPct}%`, background: '#FF0000' }} />
                <div className="bg-emerald-500" style={{ width: `${result.savedPct}%` }} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-lg font-bold text-[var(--fg)]">{formatDuration(result.saved)}</p>
                <p className="text-sm text-muted">Time saved</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-lg font-bold text-[var(--fg)]">{result.finishTime}</p>
                <p className="text-sm text-muted">Finish by</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a duration and speed, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
