import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { count: '5' };

function generateUuid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function computeUuid({ count }) {
  const n = Math.round(Number(count));
  if (!count || isNaN(n) || n <= 0) return { error: 'Enter how many UUIDs to generate.' };
  if (n > 100) return { error: 'Try 100 or fewer at a time.' };
  const uuids = Array.from({ length: n }, generateUuid);
  return { uuids };
}

export default function UuidGenerator({ onResult, initialInputs, resultActions }) {
  const [count, setCount] = useState(initialInputs?.count ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeUuid({ count }));
  const handleEnter = e => { if (e.key === 'Enter') handleCalculate(); };
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setCount(SAMPLE.count);
    calculate(() => computeUuid(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeUuid({ count: initialInputs.count ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ count }, { UUIDs: result.uuids.join('\n') });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <label className={labelClass}>How many UUIDs (v4)</label>
          <input type="number" min="1" max="100" value={count} onChange={e => setCount(e.target.value)} onKeyDown={handleEnter} placeholder="5" className={inputClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-4 max-h-96 overflow-y-auto">
            <div className="flex items-center gap-2 mb-3">
              <p className="text-sm text-muted">Generated UUIDs ({result.uuids.length})</p>
            </div>
            <div className="space-y-1.5">
              {result.uuids.map((id, i) => (
                <p key={i} className="text-sm text-[var(--fg)] font-mono break-all rounded-lg bg-[var(--surface-2)] px-3 py-2">{id}</p>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Set a count, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
