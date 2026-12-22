import React, { useEffect, useState } from 'react';
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { words: '250', minutes: '5', errors: '3' };

function computeWpm({ words, minutes, errors }) {
  const w = Number(words), m = Number(minutes);
  if (!words || !minutes || isNaN(w) || isNaN(m) || w <= 0 || m <= 0) return { error: 'Enter word count and time in minutes.' };
  const err = Math.max(Number(errors) || 0, 0);
  const grossWpm = w / m;
  const netWpm = Math.max(grossWpm - err / m, 0);
  const accuracy = w > 0 ? Math.max(((w - err) / w) * 100, 0) : 100;

  let level = 'Beginner';
  if (netWpm >= 80) level = 'Professional';
  else if (netWpm >= 60) level = 'Advanced';
  else if (netWpm >= 40) level = 'Above Average';
  else if (netWpm >= 25) level = 'Average';

  return { grossWpm, netWpm, accuracy, level };
}

export default function WpmCalculator({ onResult, initialInputs, resultActions }) {
  const [words, setWords] = useState(initialInputs?.words ?? '');
  const [minutes, setMinutes] = useState(initialInputs?.minutes ?? '');
  const [errors, setErrors] = useState(initialInputs?.errors ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeWpm({ words, minutes, errors }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setWords(SAMPLE.words); setMinutes(SAMPLE.minutes); setErrors(SAMPLE.errors);
    calculate(() => computeWpm(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeWpm({ words: initialInputs.words ?? '', minutes: initialInputs.minutes ?? '', errors: initialInputs.errors ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ words, minutes, errors }, { 'Net WPM': result.netWpm.toFixed(0), 'Gross WPM': result.grossWpm.toFixed(0), Accuracy: `${result.accuracy.toFixed(1)}%`, Level: result.level });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Words typed</label>
            <input type="number" value={words} onChange={e => setWords(e.target.value)} placeholder="250" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Time (minutes)</label>
            <input type="number" value={minutes} onChange={e => setMinutes(e.target.value)} placeholder="5" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Errors</label>
            <input type="number" min="0" value={errors} onChange={e => setErrors(e.target.value)} placeholder="0" className={inputClass} />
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
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm text-muted">Net speed</p>
                </div>
                <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[color-mix(in_srgb,var(--tool)_15%,transparent)] text-[var(--tool)]">{result.level}</span>
              </div>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.netWpm.toFixed(0)} <span className="text-base font-medium text-muted">WPM</span></p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Gross WPM</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.grossWpm.toFixed(0)}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Accuracy</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.accuracy.toFixed(1)}%</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter word count and time, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
