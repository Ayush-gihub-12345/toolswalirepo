import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { rank: '12', classSize: '240' };

function computeRankPercentile({ rank, classSize }) {
  const r = Number(rank), size = Number(classSize);
  if (!isFinite(r) || !isFinite(size) || r <= 0 || size <= 0 || r > size) return { error: 'Enter a valid rank and class size (rank must be within class size).' };
  const percentile = (1 - (r - 1) / size) * 100;
  return { percentile, r, size };
}

export default function ClassRankPercentileCalculator({ onResult, initialInputs, resultActions }) {
  const [rank, setRank] = useState(initialInputs?.rank ?? '');
  const [classSize, setClassSize] = useState(initialInputs?.classSize ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ rank, classSize });
  const handleCalculate = () => calculate(() => computeRankPercentile(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setRank(SAMPLE.rank); setClassSize(SAMPLE.classSize);
    calculate(() => computeRankPercentile(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeRankPercentile({ rank: initialInputs.rank ?? '', classSize: initialInputs.classSize ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Percentile': `Top ${(100 - result.percentile).toFixed(1)}%` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Your rank</label>
            <input type="number" value={rank} onChange={e => setRank(e.target.value)} placeholder="12" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Class size</label>
            <input type="number" value={classSize} onChange={e => setClassSize(e.target.value)} placeholder="240" className={inputClass} />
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
              <p className="text-sm text-muted mb-1">Percentile</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.percentile.toFixed(1)}th</p>
            </div>
            <p className="text-sm text-[var(--fg)] px-1">You are in the top {(100 - result.percentile).toFixed(1)}% of your class (rank {result.r} of {result.size}).</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your rank and class size, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
