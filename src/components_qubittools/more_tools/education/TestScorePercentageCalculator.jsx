import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { correct: '42', total: '50' };

const GRADE_TABLE = [
  { min: 97, letter: 'A+' }, { min: 93, letter: 'A' }, { min: 90, letter: 'A-' },
  { min: 87, letter: 'B+' }, { min: 83, letter: 'B' }, { min: 80, letter: 'B-' },
  { min: 77, letter: 'C+' }, { min: 73, letter: 'C' }, { min: 70, letter: 'C-' },
  { min: 67, letter: 'D+' }, { min: 63, letter: 'D' }, { min: 60, letter: 'D-' },
  { min: -Infinity, letter: 'F' },
];
function letterFor(pct) { return GRADE_TABLE.find(g => pct >= g.min).letter; }

function computeTestScore({ correct, total }) {
  const c = Number(correct), t = Number(total);
  if (!isFinite(c) || !isFinite(t) || t <= 0 || c < 0 || c > t) return { error: 'Enter valid correct and total question counts.' };
  const pct = (c / t) * 100;
  return { pct, letter: letterFor(pct), c, t };
}

export default function TestScorePercentageCalculator({ onResult, initialInputs, resultActions }) {
  const [correct, setCorrect] = useState(initialInputs?.correct ?? '');
  const [total, setTotal] = useState(initialInputs?.total ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ correct, total });
  const handleCalculate = () => calculate(() => computeTestScore(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setCorrect(SAMPLE.correct); setTotal(SAMPLE.total);
    calculate(() => computeTestScore(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeTestScore({ correct: initialInputs.correct ?? '', total: initialInputs.total ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Score': `${result.pct.toFixed(2)}%`, 'Letter Grade': result.letter });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Correct answers</label>
            <input type="number" value={correct} onChange={e => setCorrect(e.target.value)} placeholder="42" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Total questions</label>
            <input type="number" value={total} onChange={e => setTotal(e.target.value)} placeholder="50" className={inputClass} />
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
              <p className="text-sm text-muted mb-1">Score</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.pct.toFixed(2)}%</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Letter grade</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.letter}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter correct and total questions, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
