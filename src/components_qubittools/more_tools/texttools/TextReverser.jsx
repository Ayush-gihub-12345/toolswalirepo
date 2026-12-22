import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const inputClass = 'input min-h-[160px] resize-y font-mono';

const MODES = [
  { key: 'characters', label: 'Reverse Characters', hint: 'olleH → olleH backward' },
  { key: 'words', label: 'Reverse Word Order', hint: 'Keep words, flip order' },
  { key: 'lines', label: 'Reverse Line Order', hint: 'Flip line order' },
];

const SAMPLE = { mode: 'characters', text: 'Hello World' };

function computeReverse({ mode, text }) {
  if (!text) return { error: 'Enter some text to reverse.' };
  if (mode === 'characters') return { result: text.split('').reverse().join('') };
  if (mode === 'words') return { result: text.split(/\s+/).reverse().join(' ') };
  return { result: text.split('\n').reverse().join('\n') };
}

export default function TextReverser({ onResult, initialInputs, resultActions }) {
  const [mode, setMode] = useState(initialInputs?.mode || 'characters');
  const [text, setText] = useState(initialInputs?.text ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeReverse({ mode, text }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setMode(SAMPLE.mode); setText(SAMPLE.text);
    calculate(() => computeReverse(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeReverse({ mode: initialInputs.mode || 'characters', text: initialInputs.text ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ mode, text }, { Result: result.result });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Reverse mode" options={MODES} value={mode} onChange={setMode} />
          <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Type or paste text here..." className={inputClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-5">
            <p className="mb-2 text-sm text-muted">Result</p>
            <p className="text-sm text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.result}</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter text, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
