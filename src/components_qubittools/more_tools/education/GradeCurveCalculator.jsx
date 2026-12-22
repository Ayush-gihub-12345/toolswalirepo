import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const METHODS = [
  { key: 'flat', label: 'Add Flat Points' },
  { key: 'sqrt', label: 'Square Root Curve' },
  { key: 'rescale', label: 'Rescale to New Highest' },
];
const SAMPLE = { originalScore: '64', method: 'sqrt', points: '5', highestScore: '92' };

function computeCurve({ originalScore, method, points, highestScore }) {
  const orig = Number(originalScore);
  if (originalScore === '' || !isFinite(orig)) return { error: 'Enter the original score.' };
  let curved;
  if (method === 'flat') {
    const p = Number(points) || 0;
    curved = Math.min(100, orig + p);
  } else if (method === 'sqrt') {
    curved = Math.sqrt(Math.max(0, orig) / 100) * 100;
  } else {
    const highest = Number(highestScore);
    if (!highest || highest <= 0) return { error: 'Enter the highest score in the class for rescaling.' };
    curved = Math.min(100, orig * (100 / highest));
  }
  return { orig, curved, method };
}

export default function GradeCurveCalculator({ onResult, initialInputs, resultActions }) {
  const [originalScore, setOriginalScore] = useState(initialInputs?.originalScore ?? '');
  const [method, setMethod] = useState(initialInputs?.method || 'flat');
  const [points, setPoints] = useState(initialInputs?.points ?? '');
  const [highestScore, setHighestScore] = useState(initialInputs?.highestScore ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ originalScore, method, points, highestScore });
  const handleCalculate = () => calculate(() => computeCurve(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setOriginalScore(SAMPLE.originalScore); setMethod(SAMPLE.method); setPoints(SAMPLE.points); setHighestScore(SAMPLE.highestScore);
    calculate(() => computeCurve(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeCurve({ originalScore: initialInputs.originalScore ?? '', method: initialInputs.method || 'flat', points: initialInputs.points ?? '', highestScore: initialInputs.highestScore ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Curved Score': result.curved.toFixed(2) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 space-y-4">
          <div>
            <label className={labelClass}>Original score</label>
            <input type="number" value={originalScore} onChange={e => setOriginalScore(e.target.value)} placeholder="64" className={inputClass} />
          </div>
          <OptionDropdown label="Curve method" options={METHODS} value={method} onChange={setMethod} />
          {method === 'flat' && (
            <div>
              <label className={labelClass}>Flat points to add</label>
              <input type="number" value={points} onChange={e => setPoints(e.target.value)} placeholder="5" className={inputClass} />
            </div>
          )}
          {method === 'rescale' && (
            <div>
              <label className={labelClass}>Highest score in class</label>
              <input type="number" value={highestScore} onChange={e => setHighestScore(e.target.value)} placeholder="92" className={inputClass} />
            </div>
          )}
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="text-sm text-muted mb-1">Curved score</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.curved.toFixed(2)}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Original score</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.orig}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a score and curve method, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
