import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[160px] resize-y font-mono';
const SAMPLE = { scores: '92, 88, 76, 65, 59, 81, 94, 70, 55, 89, 73, 61, 98, 84, 77' };

const BANDS = [
  { min: 90, letter: 'A' }, { min: 80, letter: 'B' }, { min: 70, letter: 'C' },
  { min: 60, letter: 'D' }, { min: -Infinity, letter: 'F' },
];
function letterFor(pct) { return BANDS.find(g => pct >= g.min).letter; }

function computeDistribution({ scores }) {
  const nums = String(scores || '').split(/[,\n]/).map(s => s.trim()).filter(Boolean).map(Number).filter(isFinite);
  if (nums.length === 0) return { error: 'Enter a list of scores (0-100), comma or newline separated.' };
  const n = nums.length;
  const mean = nums.reduce((s, x) => s + x, 0) / n;
  const variance = nums.reduce((s, x) => s + (x - mean) ** 2, 0) / n;
  const stdDev = Math.sqrt(variance);
  const min = Math.min(...nums), max = Math.max(...nums);
  const counts = { A: 0, B: 0, C: 0, D: 0, F: 0 };
  nums.forEach(x => { counts[letterFor(x)]++; });
  return { n, mean, stdDev, min, max, counts };
}

export default function GradeDistributionAnalyzer({ onResult, initialInputs, resultActions }) {
  const [scores, setScores] = useState(initialInputs?.scores ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ scores });
  const handleCalculate = () => calculate(() => computeDistribution(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setScores(SAMPLE.scores);
    calculate(() => computeDistribution(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeDistribution({ scores: initialInputs.scores ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Mean': result.mean.toFixed(2), 'Std Dev': result.stdDev.toFixed(2) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Scores (comma or newline separated)</label>
          <textarea value={scores} onChange={e => setScores(e.target.value)} placeholder="92, 88, 76, 65, 59, 81..." className={textareaClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Mean</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.mean.toFixed(2)}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Std deviation</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.stdDev.toFixed(2)}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Min</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.min}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Max</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.max}</p>
              </div>
            </div>
            <div className="space-y-1.5">
              {Object.entries(result.counts).map(([letter, count]) => (
                <div key={letter} className="rounded-xl bg-[var(--surface-2)] p-3 flex items-center justify-between">
                  <p className="text-sm font-semibold text-[var(--fg)]">{letter}</p>
                  <p className="text-sm text-muted">{count} student{count === 1 ? '' : 's'}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a list of scores, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
