import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { text: 'Hello!', count: '5', separator: ' ' };

function computeRepeat({ text, count, separator }) {
  if (!text) return { error: 'Enter text to repeat.' };
  const n = Math.round(Number(count));
  if (!count || isNaN(n) || n <= 0) return { error: 'Enter how many times to repeat.' };
  if (n > 1000) return { error: 'Try 1000 repeats or fewer.' };
  const sep = separator ?? ' ';
  const result = Array.from({ length: n }, () => text).join(sep);
  return { result, length: result.length };
}

export default function TextRepeater({ onResult, initialInputs, resultActions }) {
  const [text, setText] = useState(initialInputs?.text ?? '');
  const [count, setCount] = useState(initialInputs?.count ?? '');
  const [separator, setSeparator] = useState(initialInputs?.separator ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeRepeat({ text, count, separator }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setText(SAMPLE.text); setCount(SAMPLE.count); setSeparator(SAMPLE.separator);
    calculate(() => computeRepeat(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeRepeat({ text: initialInputs.text ?? '', count: initialInputs.count ?? '', separator: initialInputs.separator ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ text, count, separator }, { Result: result.result, Length: `${result.length} characters` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Text to repeat</label>
            <input type="text" value={text} onChange={e => setText(e.target.value)} placeholder="Hello!" className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Repeat count</label>
              <input type="number" min="1" max="1000" value={count} onChange={e => setCount(e.target.value)} placeholder="5" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Separator</label>
              <input type="text" value={separator} onChange={e => setSeparator(e.target.value)} placeholder="space" className={inputClass} />
            </div>
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Total length</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.length} characters</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="mb-2 text-sm text-muted">Result</p>
              <p className="text-sm text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.result}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter text and count, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
