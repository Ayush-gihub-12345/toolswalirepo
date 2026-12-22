import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[160px] resize-y font-mono';

const SAMPLE = { text: 'The quick brown fox jumps over the lazy dog. The dog barks at the fox, but the fox runs away quickly.' };

function computeWordFrequency({ text }) {
  if (!text.trim()) return { error: 'Enter some text.' };
  const words = text.toLowerCase().match(/[a-z0-9']+/g) || [];
  if (words.length === 0) return { error: 'No words found in the text.' };
  const freq = {};
  for (const w of words) freq[w] = (freq[w] || 0) + 1;
  const uniqueCount = Object.keys(freq).length;
  const topWords = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 10);
  return { totalWords: words.length, uniqueCount, topWords };
}

export default function WordFrequencyCounter({ onResult, initialInputs, resultActions }) {
  const [text, setText] = useState(initialInputs?.text ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeWordFrequency({ text }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setText(SAMPLE.text);
    calculate(() => computeWordFrequency(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeWordFrequency({ text: initialInputs.text ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ text }, {
      'Total Words': String(result.totalWords),
      'Unique Words': String(result.uniqueCount),
      'Most Common': result.topWords.map(([w, c]) => `${w}:${c}`).join(', '),
    });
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
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Total words</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.totalWords}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Unique words</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.uniqueCount}</p>
              </div>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <div className="flex items-center gap-2 mb-3">
                <p className="text-sm text-muted">Most common words</p>
              </div>
              <div className="space-y-1.5">
                {result.topWords.map(([word, count]) => (
                  <div key={word} className="flex items-center gap-2">
                    <span className="w-20 shrink-0 text-xs font-semibold text-[var(--fg)] truncate">{word}</span>
                    <div className="flex-1 h-2 rounded-full bg-[var(--surface-2)] overflow-hidden">
                      <div className="h-full bg-[var(--tool)] rounded-full" style={{ width: `${(count / result.topWords[0][1]) * 100}%` }} />
                    </div>
                    <span className="w-6 text-xs text-muted text-right">{count}</span>
                  </div>
                ))}
              </div>
            </div>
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
