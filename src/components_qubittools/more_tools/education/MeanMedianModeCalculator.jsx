import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[140px] resize-y font-mono';
const SAMPLE = { numbers: '4, 8, 6, 5, 3, 8, 9, 8, 2' };

function computeStats({ numbers }) {
  const nums = String(numbers || '').split(/[,\n]/).map(s => s.trim()).filter(Boolean).map(Number).filter(isFinite);
  if (nums.length === 0) return { error: 'Enter a list of numbers, comma or newline separated.' };
  const n = nums.length;
  const mean = nums.reduce((s, x) => s + x, 0) / n;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(n / 2);
  const median = n % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  const freq = {};
  nums.forEach(x => { freq[x] = (freq[x] || 0) + 1; });
  const maxFreq = Math.max(...Object.values(freq));
  const modes = Object.keys(freq).filter(k => freq[k] === maxFreq).map(Number);
  const noMode = modes.length === Object.keys(freq).length;
  const range = sorted[sorted.length - 1] - sorted[0];
  return { mean, median, modes, noMode, range, n };
}

export default function MeanMedianModeCalculator({ onResult, initialInputs, resultActions }) {
  const [numbers, setNumbers] = useState(initialInputs?.numbers ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ numbers });
  const handleCalculate = () => calculate(() => computeStats(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setNumbers(SAMPLE.numbers);
    calculate(() => computeStats(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeStats({ numbers: initialInputs.numbers ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Mean': result.mean.toFixed(2), 'Median': String(result.median) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Numbers (comma or newline separated)</label>
          <textarea value={numbers} onChange={e => setNumbers(e.target.value)} placeholder="4, 8, 6, 5, 3, 8, 9" className={textareaClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Mean</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.mean.toFixed(3)}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Median</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.median}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Mode</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.noMode ? 'No mode' : result.modes.join(', ')}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Range</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.range}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a list of numbers, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
