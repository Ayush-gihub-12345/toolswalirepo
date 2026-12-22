import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const textareaClass = `${inputClass} min-h-[140px] resize-y font-mono`;

const MODES = [
  { key: 'characters', label: 'By Characters', hint: 'Truncate to N characters' },
  { key: 'words', label: 'By Words', hint: 'Truncate to N words' },
];

const SAMPLE = { mode: 'characters', text: 'This is a long piece of text that we want to truncate down to a shorter excerpt for previews.', limit: '50' };

function computeTruncate({ mode, text, limit }) {
  if (!text) return { error: 'Enter some text.' };
  const n = Math.round(Number(limit));
  if (!limit || isNaN(n) || n <= 0) return { error: 'Enter a limit.' };

  let truncated;
  if (mode === 'characters') {
    truncated = text.length > n ? text.slice(0, n).trim() + '…' : text;
  } else {
    const words = text.trim().split(/\s+/);
    truncated = words.length > n ? words.slice(0, n).join(' ') + '…' : text;
  }
  return { truncated, originalLength: text.length, wasTruncated: truncated !== text };
}

export default function TextTruncator({ onResult, initialInputs, resultActions }) {
  const [mode, setMode] = useState(initialInputs?.mode || 'characters');
  const [text, setText] = useState(initialInputs?.text ?? '');
  const [limit, setLimit] = useState(initialInputs?.limit ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ mode, text, limit });
  const handleCalculate = () => calculate(() => computeTruncate(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setMode(SAMPLE.mode); setText(SAMPLE.text); setLimit(SAMPLE.limit);
    calculate(() => computeTruncate(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeTruncate({ mode: initialInputs.mode || 'characters', text: initialInputs.text ?? '', limit: initialInputs.limit ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { Truncated: result.truncated, 'Was Truncated?': result.wasTruncated ? 'Yes' : 'No' });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Truncate by" options={MODES} value={mode} onChange={setMode} />
          <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Paste your text here..." className={textareaClass} />
          <div>
            <label className={labelClass}>Limit</label>
            <input type="number" min="1" value={limit} onChange={e => setLimit(e.target.value)} placeholder="50" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-5">
            <p className="mb-2 text-sm text-muted">Truncated text</p>
            <p className="text-sm text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.truncated}</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter text and a limit, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
