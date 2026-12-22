import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { wordCount: '1500', typingWpm: '40' };

function computeTypingTime({ wordCount, typingWpm }) {
  const w = Number(wordCount), wpm = Number(typingWpm);
  if (!isFinite(w) || !isFinite(wpm) || w <= 0 || wpm <= 0) return { error: 'Enter word count and your typing speed (WPM).' };
  const minutes = w / wpm;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return { minutes, hoursDecimal: minutes / 60, h, m };
}

export default function EssayTypingTimeEstimator({ onResult, initialInputs, resultActions }) {
  const [wordCount, setWordCount] = useState(initialInputs?.wordCount ?? '');
  const [typingWpm, setTypingWpm] = useState(initialInputs?.typingWpm ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ wordCount, typingWpm });
  const handleCalculate = () => calculate(() => computeTypingTime(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setWordCount(SAMPLE.wordCount); setTypingWpm(SAMPLE.typingWpm);
    calculate(() => computeTypingTime(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeTypingTime({ wordCount: initialInputs.wordCount ?? '', typingWpm: initialInputs.typingWpm ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Time': `${result.h}h ${result.m}m` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Word count</label>
            <input type="number" value={wordCount} onChange={e => setWordCount(e.target.value)} placeholder="1500" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Typing speed (WPM)</label>
            <input type="number" value={typingWpm} onChange={e => setTypingWpm(e.target.value)} placeholder="40" className={inputClass} />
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
              <p className="text-sm text-muted mb-1">Estimated typing time</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.h}h {result.m}m</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Decimal hours</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.hoursDecimal.toFixed(2)}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter word count and typing speed, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
