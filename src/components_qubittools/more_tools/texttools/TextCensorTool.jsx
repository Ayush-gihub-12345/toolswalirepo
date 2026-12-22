import React, { useEffect, useState } from 'react';
import { EyeOff } from "../icons.jsx";
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const textareaClass = `${inputClass} min-h-[140px] resize-y font-mono`;

const SAMPLE = { text: 'Please contact John Smith at his office before the secret meeting about Project Falcon.', words: 'John Smith, secret, Project Falcon' };

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function computeCensor({ text, words }) {
  if (!text.trim()) return { error: 'Enter some text to censor.' };
  const list = words.split(',').map(w => w.trim()).filter(Boolean);
  if (list.length === 0) return { error: 'Enter at least one word or phrase to censor.' };
  let result = text;
  let count = 0;
  for (const word of list) {
    const re = new RegExp(escapeRegExp(word), 'gi');
    result = result.replace(re, match => {
      count++;
      return '*'.repeat(match.length);
    });
  }
  return { result, count };
}

export default function TextCensorTool({ onResult, initialInputs, resultActions }) {
  const [text, setText] = useState(initialInputs?.text ?? '');
  const [words, setWords] = useState(initialInputs?.words ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ text, words });
  const handleCalculate = () => calculate(() => computeCensor(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setText(SAMPLE.text); setWords(SAMPLE.words);
    calculate(() => computeCensor(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeCensor({ text: initialInputs.text ?? '', words: initialInputs.words ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Censored Text': result.result, 'Words Censored': String(result.count) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Paste your text here..." className={textareaClass} />
          <div>
            <label className={labelClass}>Words or phrases to censor (comma-separated)</label>
            <input type="text" value={words} onChange={e => setWords(e.target.value)} placeholder="John Smith, secret, Project Falcon" className={inputClass} />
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
              <p className="text-xs text-muted mb-1">Words censored</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.count}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <div className="flex items-center gap-2 mb-2">
                <EyeOff className="w-4 h-4 text-[var(--tool)]" />
                <p className="text-sm text-muted">Censored text</p>
              </div>
              <p className="text-sm text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.result}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter text and words to censor, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
