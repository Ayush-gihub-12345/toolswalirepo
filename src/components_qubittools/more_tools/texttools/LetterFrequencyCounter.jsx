import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[160px] resize-y font-mono';

const SAMPLE = { text: 'The quick brown fox jumps over the lazy dog 123!' };

function computeFrequency({ text }) {
  if (!text) return { error: 'Enter some text.' };
  let letters = 0, vowels = 0, consonants = 0, digits = 0, spaces = 0, other = 0;
  const freq = {};
  for (const ch of text) {
    const lower = ch.toLowerCase();
    if (/[a-z]/.test(lower)) {
      letters++;
      if ('aeiou'.includes(lower)) vowels++; else consonants++;
      freq[lower] = (freq[lower] || 0) + 1;
    } else if (/[0-9]/.test(ch)) digits++;
    else if (/\s/.test(ch)) spaces++;
    else other++;
  }
  const topLetters = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 8);
  return { letters, vowels, consonants, digits, spaces, other, total: text.length, topLetters };
}

export default function LetterFrequencyCounter({ onResult, initialInputs, resultActions }) {
  const [text, setText] = useState(initialInputs?.text ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeFrequency({ text }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setText(SAMPLE.text);
    calculate(() => computeFrequency(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeFrequency({ text: initialInputs.text ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ text }, {
      Letters: String(result.letters), Vowels: String(result.vowels), Consonants: String(result.consonants),
      Digits: String(result.digits), 'Most Common': result.topLetters.map(([l, c]) => `${l}:${c}`).join(', '),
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
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Letters</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.letters}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Vowels</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.vowels}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Consonants</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.consonants}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Digits</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.digits}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Spaces</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.spaces}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Other</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.other}</p>
              </div>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <div className="flex items-center gap-2 mb-3">
                <p className="text-sm text-muted">Most common letters</p>
              </div>
              <div className="space-y-1.5">
                {result.topLetters.map(([letter, count]) => (
                  <div key={letter} className="flex items-center gap-2">
                    <span className="w-4 text-sm font-semibold text-[var(--fg)]">{letter}</span>
                    <div className="flex-1 h-2 rounded-full bg-[var(--surface-2)] overflow-hidden">
                      <div className="h-full bg-[var(--tool)] rounded-full" style={{ width: `${(count / result.topLetters[0][1]) * 100}%` }} />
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
