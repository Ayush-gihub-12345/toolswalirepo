import React, { useEffect, useState } from 'react';
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { episodes: '62', minutesPerEp: '42', hoursPerDay: '2' };

function computeBinge({ episodes, minutesPerEp, hoursPerDay }) {
  const eps = Number(episodes), mins = Number(minutesPerEp);
  if (!episodes || !minutesPerEp || isNaN(eps) || isNaN(mins) || eps <= 0 || mins <= 0) return { error: 'Enter episode count and length per episode.' };
  const totalMinutes = eps * mins;
  const totalHours = totalMinutes / 60;
  const perDay = Math.max(Number(hoursPerDay) || 0, 0);
  const days = perDay > 0 ? totalHours / perDay : null;

  return { totalMinutes, totalHours, days };
}

export default function BingeWatchCalculator({ onResult, initialInputs, resultActions }) {
  const [episodes, setEpisodes] = useState(initialInputs?.episodes ?? '');
  const [minutesPerEp, setMinutesPerEp] = useState(initialInputs?.minutesPerEp ?? '');
  const [hoursPerDay, setHoursPerDay] = useState(initialInputs?.hoursPerDay ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeBinge({ episodes, minutesPerEp, hoursPerDay }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setEpisodes(SAMPLE.episodes); setMinutesPerEp(SAMPLE.minutesPerEp); setHoursPerDay(SAMPLE.hoursPerDay);
    calculate(() => computeBinge(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeBinge({ episodes: initialInputs.episodes ?? '', minutesPerEp: initialInputs.minutesPerEp ?? '', hoursPerDay: initialInputs.hoursPerDay ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ episodes, minutesPerEp, hoursPerDay }, {
      'Total Watch Time': `${Math.floor(result.totalHours)}h ${Math.round(result.totalMinutes % 60)}m`,
      ...(result.days !== null ? { 'Days to Finish': result.days.toFixed(1) } : {}),
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Number of episodes</label>
            <input type="number" value={episodes} onChange={e => setEpisodes(e.target.value)} placeholder="62" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Minutes per episode</label>
            <input type="number" value={minutesPerEp} onChange={e => setMinutesPerEp(e.target.value)} placeholder="42" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Watching hours / day (optional)</label>
            <input type="number" min="0" value={hoursPerDay} onChange={e => setHoursPerDay(e.target.value)} placeholder="2" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Total watch time</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{Math.floor(result.totalHours)}h {Math.round(result.totalMinutes % 60)}m</p>
            </div>
            {result.days !== null && (
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Days to finish</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.days.toFixed(1)} days</p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter episode details, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
