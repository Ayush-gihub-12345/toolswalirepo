import React, { useEffect, useState } from 'react';
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { count: '15' };

function computeFibonacci({ count }) {
  const n = Math.round(Number(count));
  if (!count || isNaN(n) || n <= 0) return { error: 'Enter how many terms to generate.' };
  if (n > 100) return { error: 'Try 100 terms or fewer.' };

  const seq = [];
  let a = 0n, b = 1n;
  for (let i = 0; i < n; i++) {
    seq.push(a.toString());
    [a, b] = [b, a + b];
  }
  const goldenRatio = n >= 3 ? (Number(seq[n - 1]) / Number(seq[n - 2])).toFixed(6) : null;

  return { seq, goldenRatio, last: seq[seq.length - 1] };
}

export default function FibonacciCalculator({ onResult, initialInputs, resultActions }) {
  const [count, setCount] = useState(initialInputs?.count ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeFibonacci({ count }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setCount(SAMPLE.count);
    calculate(() => computeFibonacci(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeFibonacci({ count: initialInputs.count ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ count }, { Sequence: result.seq.join(', '), 'Last Term': result.last, ...(result.goldenRatio ? { 'Approx. Golden Ratio': result.goldenRatio } : {}) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Number of terms</label>
            <input type="number" min="1" max="100" value={count} onChange={e => setCount(e.target.value)} placeholder="10" className={inputClass} />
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
                <p className="text-sm text-muted">Sequence</p>
              </div>
              <p className="text-sm font-mono text-[var(--fg)] break-words leading-relaxed">{result.seq.join(', ')}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Last term</p>
                <p className="text-lg font-bold text-[var(--fg)] break-all">{result.last}</p>
              </div>
              {result.goldenRatio && (
                <div className="rounded-xl bg-[var(--surface-2)] p-4">
                  <p className="text-xs text-muted mb-1">Approx. Golden Ratio</p>
                  <p className="text-lg font-bold text-[var(--fg)]">{result.goldenRatio}</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a term count, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
