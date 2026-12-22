import React, { useEffect, useState } from 'react';
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

function futureISO(daysAhead) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

const SAMPLE = { eventName: 'New Year', eventDate: `${new Date().getFullYear() + 1}-01-01` };

function computeCountdown({ eventName, eventDate }) {
  if (!eventDate) return { error: 'Choose an event date.' };
  const now = new Date();
  const target = new Date(eventDate + 'T00:00:00');
  if (isNaN(target.getTime())) return { error: 'Enter a valid date.' };

  const diffMs = target - now;
  const past = diffMs < 0;
  const absMs = Math.abs(diffMs);
  const totalDays = Math.floor(absMs / 86400000);
  const hours = Math.floor((absMs % 86400000) / 3600000);
  const minutes = Math.floor((absMs % 3600000) / 60000);
  const weeks = Math.floor(totalDays / 7);

  return { eventName: eventName || 'Your Event', totalDays, hours, minutes, weeks, past };
}

export default function EventCountdownCalculator({ onResult, initialInputs, resultActions }) {
  const [eventName, setEventName] = useState(initialInputs?.eventName ?? '');
  const [eventDate, setEventDate] = useState(initialInputs?.eventDate ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeCountdown({ eventName, eventDate }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setEventName(SAMPLE.eventName); setEventDate(SAMPLE.eventDate);
    calculate(() => computeCountdown(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeCountdown({ eventName: initialInputs.eventName ?? '', eventDate: initialInputs.eventDate ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ eventName, eventDate }, {
      Event: result.eventName,
      [result.past ? 'Time Since' : 'Time Until']: `${result.totalDays} days, ${result.hours} h, ${result.minutes} min`,
      Weeks: result.weeks.toString(),
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Event name</label>
            <input type="text" value={eventName} onChange={e => setEventName(e.target.value)} placeholder="New Year" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Event date</label>
            <input type="date" value={eventDate} onChange={e => setEventDate(e.target.value)} className={inputClass} />
          </div>
          <div className="flex flex-wrap gap-2">
            {[30, 90, 365].map(d => (
              <button key={d} type="button" onClick={() => setEventDate(futureISO(d))} className="btn btn-soft btn-sm">
                +{d} days
              </button>
            ))}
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
              <p className="mb-1 text-sm text-muted">{result.eventName}</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.totalDays} <span className="text-base font-medium text-muted">days {result.past ? 'ago' : 'to go'}</span></p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Weeks</p>
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.weeks}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Hours</p>
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.hours}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Minutes</p>
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.minutes}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Choose an event date, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
