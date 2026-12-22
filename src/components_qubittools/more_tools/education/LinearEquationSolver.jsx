import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { a: '3', b: '5', c: '20' };

function computeSolve({ a, b, c }) {
  const A = Number(a), B = Number(b), C = Number(c);
  if (![A, B, C].every(isFinite)) return { error: 'Enter values for a, b, and c in ax + b = c.' };
  if (A === 0) {
    if (B === C) return { special: 'Infinite solutions (identity) — every x satisfies the equation.' };
    return { special: 'No solution (contradiction) — no value of x satisfies the equation.' };
  }
  const x = (C - B) / A;
  return { x };
}

export default function LinearEquationSolver({ onResult, initialInputs, resultActions }) {
  const [a, setA] = useState(initialInputs?.a ?? '');
  const [b, setB] = useState(initialInputs?.b ?? '');
  const [c, setC] = useState(initialInputs?.c ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ a, b, c });
  const handleCalculate = () => calculate(() => computeSolve(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setA(SAMPLE.a); setB(SAMPLE.b); setC(SAMPLE.c);
    calculate(() => computeSolve(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeSolve({ a: initialInputs.a ?? '', b: initialInputs.b ?? '', c: initialInputs.c ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), result.special ? { Result: result.special } : { 'x =': result.x.toFixed(4) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <p className="text-sm text-muted mt-2 mb-2">Solve <span className="tabular-nums">ax + b = c</span></p>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className={labelClass}>a</label>
            <input type="number" value={a} onChange={e => setA(e.target.value)} placeholder="3" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>b</label>
            <input type="number" value={b} onChange={e => setB(e.target.value)} placeholder="5" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>c</label>
            <input type="number" value={c} onChange={e => setC(e.target.value)} placeholder="20" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            {result.special ? (
              <div className="rounded-xl bg-[var(--surface-2)] p-5">
                <p className="text-sm font-semibold text-[var(--fg)]">{result.special}</p>
              </div>
            ) : (
              <div className="rounded-xl bg-[var(--surface-2)] p-5">
                <p className="text-sm text-muted mb-1">x =</p>
                <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.x.toFixed(4).replace(/\.?0+$/, '') || '0'}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a, b, and c, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
