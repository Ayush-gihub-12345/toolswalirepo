import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { totalWordCount: '1000' };

function computePlan({ totalWordCount }) {
  const w = Number(totalWordCount);
  if (!isFinite(w) || w <= 0) return { error: 'Enter your target essay word count.' };
  return {
    intro: Math.round(w * 0.10),
    body: Math.round(w * 0.80),
    conclusion: Math.round(w * 0.10),
  };
}

export default function EssayWordCountPlanner({ onResult, initialInputs, resultActions }) {
  const [totalWordCount, setTotalWordCount] = useState(initialInputs?.totalWordCount ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ totalWordCount });
  const handleCalculate = () => calculate(() => computePlan(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setTotalWordCount(SAMPLE.totalWordCount);
    calculate(() => computePlan(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computePlan({ totalWordCount: initialInputs.totalWordCount ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Intro': `${result.intro}w`, 'Body': `${result.body}w`, 'Conclusion': `${result.conclusion}w` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <label className={labelClass}>Total essay word count</label>
          <input type="number" value={totalWordCount} onChange={e => setTotalWordCount(e.target.value)} placeholder="1000" className={inputClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-3">
            <div className="rounded-xl bg-[var(--surface-2)] p-4 flex items-center justify-between">
              <p className="text-sm font-semibold text-[var(--fg)]">Introduction (10%)</p>
              <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.intro} words</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4 flex items-center justify-between">
              <p className="text-sm font-semibold text-[var(--fg)]">Body (80%)</p>
              <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.body} words</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4 flex items-center justify-between">
              <p className="text-sm font-semibold text-[var(--fg)]">Conclusion (10%)</p>
              <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.conclusion} words</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your target word count, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
