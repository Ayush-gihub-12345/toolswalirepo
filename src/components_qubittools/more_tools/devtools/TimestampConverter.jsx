import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const MODES = [
  { key: 'toDate', label: 'Timestamp → Date', hint: 'Unix timestamp to human-readable date' },
  { key: 'toTimestamp', label: 'Date → Timestamp', hint: 'Human-readable date to Unix timestamp' },
];

const SAMPLE = { mode: 'toDate', timestamp: '1700000000', datetime: '' };

function computeTimestamp({ mode, timestamp, datetime }) {
  if (mode === 'toDate') {
    if (!timestamp.trim()) return { error: 'Enter a Unix timestamp.' };
    const n = Number(timestamp);
    if (isNaN(n)) return { error: 'Enter a valid numeric timestamp.' };
    const ms = String(timestamp).trim().length > 10 ? n : n * 1000;
    const date = new Date(ms);
    if (isNaN(date.getTime())) return { error: 'That timestamp could not be converted to a valid date.' };
    return {
      iso: date.toISOString(),
      utc: date.toUTCString(),
      local: date.toLocaleString(),
      unixSeconds: Math.floor(date.getTime() / 1000),
    };
  }
  if (!datetime) return { error: 'Choose a date and time.' };
  const date = new Date(datetime);
  if (isNaN(date.getTime())) return { error: 'Enter a valid date and time.' };
  return {
    iso: date.toISOString(),
    utc: date.toUTCString(),
    local: date.toLocaleString(),
    unixSeconds: Math.floor(date.getTime() / 1000),
  };
}

export default function TimestampConverter({ onResult, initialInputs, resultActions }) {
  const [mode, setMode] = useState(initialInputs?.mode || 'toDate');
  const [timestamp, setTimestamp] = useState(initialInputs?.timestamp ?? '');
  const [datetime, setDatetime] = useState(initialInputs?.datetime ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ mode, timestamp, datetime });
  const handleCalculate = () => calculate(() => computeTimestamp(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setMode(SAMPLE.mode); setTimestamp(SAMPLE.timestamp); setDatetime(SAMPLE.datetime);
    calculate(() => computeTimestamp(SAMPLE));
  };
  const handleUseNow = () => {
    const nowTs = String(Math.floor(Date.now() / 1000));
    setTimestamp(nowTs);
    calculate(() => computeTimestamp({ mode: 'toDate', timestamp: nowTs, datetime }));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeTimestamp({ mode: initialInputs.mode || 'toDate', timestamp: initialInputs.timestamp ?? '', datetime: initialInputs.datetime ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { ISO: result.iso, UTC: result.utc, Local: result.local, 'Unix Seconds': String(result.unixSeconds) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Mode" options={MODES} value={mode} onChange={setMode} />
          {mode === 'toDate' ? (
            <div>
              <label className={labelClass}>Unix timestamp (seconds or milliseconds)</label>
              <input type="text" value={timestamp} onChange={e => setTimestamp(e.target.value)} placeholder="1700000000" className={`${inputClass} font-mono`} />
              <button type="button" onClick={handleUseNow} className="qt-link text-sm mt-2">Use current time</button>
            </div>
          ) : (
            <div>
              <label className={labelClass}>Date and time</label>
              <input type="datetime-local" value={datetime} onChange={e => setDatetime(e.target.value)} className={inputClass} />
            </div>
          )}
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-3">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="mb-1 text-sm text-muted">Unix timestamp</p>
              <p className="text-2xl font-bold text-[var(--fg)] tabular-nums">{result.unixSeconds}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">ISO 8601</p>
              <p className="text-sm font-mono text-[var(--fg)] break-all">{result.iso}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">UTC</p>
              <p className="text-sm font-mono text-[var(--fg)] break-all">{result.utc}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Your local time</p>
              <p className="text-sm font-mono text-[var(--fg)] break-all">{result.local}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a value, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
