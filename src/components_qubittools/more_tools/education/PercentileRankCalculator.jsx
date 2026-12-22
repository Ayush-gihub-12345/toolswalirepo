import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const textareaClass = 'input min-h-[140px] resize-y font-mono';
const SAMPLE = { yourScore: '85', allScores: '62, 70, 74, 78, 80, 81, 85, 88, 90, 95' };

function parseScores(raw) {
  return String(raw || '').split(/[,\n]/).map(s => s.trim()).filter(Boolean).map(Number).filter(isFinite);
}

function computePercentileRank({ yourScore, allScores }) {
  const y = Number(yourScore);
  if (!isFinite(y)) return { error: 'Enter your score.' };
  const scores = parseScores(allScores);
  if (scores.length === 0) return { error: 'Enter the list of all scores to compare against.' };
  const below = scores.filter(s => s < y).length;
  const percentile = (below / scores.length) * 100;
  return { percentile, count: scores.length, below };
}

export default function PercentileRankCalculator({ onResult, initialInputs, resultActions }) {
  const [yourScore, setYourScore] = useState(initialInputs?.yourScore ?? '');
  const [allScores, setAllScores] = useState(initialInputs?.allScores ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ yourScore, allScores });
  const handleCalculate = () => calculate(() => computePercentileRank(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setYourScore(SAMPLE.yourScore); setAllScores(SAMPLE.allScores);
    calculate(() => computePercentileRank(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computePercentileRank({ yourScore: initialInputs.yourScore ?? '', allScores: initialInputs.allScores ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Percentile': `${result.percentile.toFixed(1)}th` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 space-y-4">
          <div>
            <label className={labelClass}>Your score</label>
            <input type="number" value={yourScore} onChange={e => setYourScore(e.target.value)} placeholder="85" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>All scores (comma or newline separated)</label>
            <textarea value={allScores} onChange={e => setAllScores(e.target.value)} placeholder="62, 70, 74, 78, 80, 81, 85, 88, 90, 95" className={textareaClass} />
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
              <p className="text-sm text-muted mb-1">Percentile rank</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.percentile.toFixed(1)}th</p>
            </div>
            <p className="text-sm text-[var(--fg)] px-1">Your score is higher than {result.below} of {result.count} scores.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your score and the comparison list, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
