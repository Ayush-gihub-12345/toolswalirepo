import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[160px] resize-y font-mono';

const SAMPLE = { text: 'The quick brown fox jumps over the lazy dog beautifully.' };

function countSyllables(word) {
  word = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!word) return 0;
  if (word.length <= 3) return 1;
  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
  word = word.replace(/^y/, '');
  const matches = word.match(/[aeiouy]{1,2}/g);
  return matches ? matches.length : 1;
}

function computeSyllables({ text }) {
  if (!text.trim()) return { error: 'Enter some text.' };
  const words = text.trim().split(/\s+/).filter(Boolean);
  const perWord = words.map(w => ({ word: w.replace(/[^a-zA-Z'-]/g, ''), syllables: countSyllables(w) })).filter(w => w.word);
  const total = perWord.reduce((s, w) => s + w.syllables, 0);
  const avg = perWord.length > 0 ? total / perWord.length : 0;
  return { perWord, total, avg, wordCount: perWord.length };
}

export default function SyllableCounter({ onResult, initialInputs, resultActions }) {
  const [text, setText] = useState(initialInputs?.text ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeSyllables({ text }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setText(SAMPLE.text);
    calculate(() => computeSyllables(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeSyllables({ text: initialInputs.text ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ text }, { 'Total Syllables': String(result.total), 'Word Count': String(result.wordCount), 'Avg per Word': result.avg.toFixed(2) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Paste your text here..." className={textareaClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="mb-1 text-sm text-muted">Total syllables</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.total}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Word count</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.wordCount}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Avg / word</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.avg.toFixed(2)}</p>
              </div>
            </div>
            <p className="text-xs text-muted px-1">Estimate based on vowel-group counting — most accurate for common English words.</p>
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
