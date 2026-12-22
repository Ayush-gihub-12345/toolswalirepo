import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { labelClass } from '../ui/field-styles.js';

const inputClass = 'input text-center';
const SIZES = [{ key: '2', label: '2 x 2' }, { key: '3', label: '3 x 3' }];
const SAMPLE2 = { size: '2', a: ['4', '3', '6', '8'] };
const SAMPLE3 = { size: '3', a: ['6', '1', '1', '4', '-2', '5', '2', '8', '7'] };

function computeDeterminant({ size, a }) {
  const n = Number(size);
  const nums = a.map(Number);
  if (nums.some(v => !isFinite(v))) return { error: 'Enter all matrix entries.' };
  let det;
  if (n === 2) {
    const [a1, a2, a3, a4] = nums;
    det = a1 * a4 - a2 * a3;
  } else {
    const [a1, a2, a3, a4, a5, a6, a7, a8, a9] = nums;
    det = a1 * (a5 * a9 - a6 * a8) - a2 * (a4 * a9 - a6 * a7) + a3 * (a4 * a8 - a5 * a7);
  }
  return { det, invertible: det !== 0 };
}

export default function MatrixDeterminantCalculator({ onResult, initialInputs, resultActions }) {
  const [size, setSize] = useState(initialInputs?.size || '2');
  const [entries, setEntries] = useState(initialInputs?.a || Array(9).fill(''));
  const { output: result, calculating, calculate } = useManualCalculate();

  const count = Number(size) * Number(size);
  const setEntry = (i, v) => setEntries(prev => { const next = [...prev]; next[i] = v; return next; });

  const buildArgs = () => ({ size, a: entries.slice(0, count) });
  const handleCalculate = () => calculate(() => computeDeterminant(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    const sample = size === '3' ? SAMPLE3 : SAMPLE2;
    setSize(sample.size); setEntries(sample.a);
    calculate(() => computeDeterminant(sample));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeDeterminant({ size: initialInputs.size || '2', a: initialInputs.a || Array(Number(initialInputs.size || '2') ** 2).fill('') }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Determinant': String(result.det), 'Invertible': result.invertible ? 'Yes' : 'No' });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 space-y-4">
          <OptionDropdown label="Matrix size" options={SIZES} value={size} onChange={v => { setSize(v); setEntries(Array(Number(v) ** 2).fill('')); }} />
          <div>
            <label className={labelClass}>Matrix entries</label>
            <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}>
              {Array.from({ length: count }).map((_, i) => (
                <input key={i} type="number" value={entries[i] ?? ''} onChange={e => setEntry(i, e.target.value)} placeholder={String(i + 1)} className={inputClass} />
              ))}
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
              <p className="text-sm text-muted mb-1">Determinant</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.det}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Invertible</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.invertible ? 'Yes' : 'No (determinant is 0)'}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter matrix entries, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
