import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const textareaClass = `${inputClass} min-h-[160px] resize-y font-mono`;

const SAMPLE = { text: 'The cat sat on the mat. The cat was happy.', find: 'cat', replace: 'dog', caseSensitive: true };

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function computeReplace({ text, find, replace, caseSensitive }) {
  if (!text) return { error: 'Enter some text.' };
  if (!find) return { error: 'Enter text to find.' };
  const flags = caseSensitive ? 'g' : 'gi';
  const re = new RegExp(escapeRegExp(find), flags);
  const matches = (text.match(re) || []).length;
  const result = text.replace(re, replace);
  return { result, matches };
}

export default function FindAndReplaceTool({ onResult, initialInputs, resultActions }) {
  const [text, setText] = useState(initialInputs?.text ?? '');
  const [find, setFind] = useState(initialInputs?.find ?? '');
  const [replace, setReplace] = useState(initialInputs?.replace ?? '');
  const [caseSensitive, setCaseSensitive] = useState(initialInputs?.caseSensitive ?? true);
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ text, find, replace, caseSensitive });
  const handleCalculate = () => calculate(() => computeReplace(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setText(SAMPLE.text); setFind(SAMPLE.find); setReplace(SAMPLE.replace); setCaseSensitive(SAMPLE.caseSensitive);
    calculate(() => computeReplace(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeReplace({ text: initialInputs.text ?? '', find: initialInputs.find ?? '', replace: initialInputs.replace ?? '', caseSensitive: initialInputs.caseSensitive ?? true }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { Result: result.result, 'Replacements Made': String(result.matches) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Paste your text here..." className={textareaClass} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Find</label>
              <input type="text" value={find} onChange={e => setFind(e.target.value)} placeholder="cat" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Replace with</label>
              <input type="text" value={replace} onChange={e => setReplace(e.target.value)} placeholder="dog" className={inputClass} />
            </div>
          </div>
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input type="checkbox" checked={caseSensitive} onChange={e => setCaseSensitive(e.target.checked)} className="w-4 h-4 rounded accent-[var(--tool)]" />
            <span className="text-sm text-[var(--fg)]">Case-sensitive</span>
          </label>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Replacements made</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.matches}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="mb-2 text-sm text-muted">Result</p>
              <p className="text-sm text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.result}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Fill in text and find value, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
