import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { count: '6', min: '1', max: '49' };

function computeLottery({ count, min, max }) {
  const c = Number(count), lo = Number(min), hi = Number(max);
  if (!count || c <= 0) return { error: 'Enter how many numbers to pick.' };
  if (!min || !max || hi <= lo) return { error: 'Enter a valid min and max range.' };
  const rangeSize = hi - lo + 1;
  if (c > rangeSize) return { error: `You can't pick ${c} unique numbers from a range of only ${rangeSize}.` };
  const pool = [];
  for (let i = lo; i <= hi; i++) pool.push(i);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const picked = pool.slice(0, c).sort((a, b) => a - b);
  return { picked };
}

export default function LotteryNumberGenerator({ onResult, initialInputs, resultActions }) {
  const [count, setCount] = useState(initialInputs?.count ?? '');
  const [min, setMin] = useState(initialInputs?.min ?? '');
  const [max, setMax] = useState(initialInputs?.max ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ count, min, max });
  const handleCalculate = () => calculate(() => computeLottery(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setCount(SAMPLE.count); setMin(SAMPLE.min); setMax(SAMPLE.max);
    calculate(() => computeLottery(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeLottery({ count: initialInputs.count ?? '', min: initialInputs.min ?? '', max: initialInputs.max ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { Numbers: result.picked.join(', ') });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>How many numbers</label>
            <input type="number" value={count} onChange={e => setCount(e.target.value)} placeholder="6" className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Min</label>
              <input type="number" value={min} onChange={e => setMin(e.target.value)} placeholder="1" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Max</label>
              <input type="number" value={max} onChange={e => setMax(e.target.value)} placeholder="49" className={inputClass} />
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
            <p className="mb-1 text-sm text-muted">Your numbers</p>
            <div className="flex flex-wrap gap-3">
              {result.picked.map((n, i) => (
                <span key={i} className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[color-mix(in_srgb,var(--tool)_10%,transparent)] border border-[color-mix(in_srgb,var(--tool)_20%,transparent)] text-base font-bold text-[var(--tool)]">{n}</span>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a count and range, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
