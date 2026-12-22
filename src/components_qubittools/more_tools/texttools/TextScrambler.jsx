import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[140px] resize-y font-mono';

const SAMPLE = { text: 'According to a well-known internet claim, your brain can still read scrambled words as long as the first and last letters stay the same.' };

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function scrambleWord(word) {
  const match = word.match(/^([a-zA-Z]+)([^a-zA-Z]*)$/);
  if (!match) return word;
  const [, letters, trailing] = match;
  if (letters.length <= 3) return word;
  const middle = shuffle(letters.slice(1, -1).split(''));
  return letters[0] + middle.join('') + letters[letters.length - 1] + trailing;
}

function computeScramble({ text }) {
  if (!text.trim()) return { error: 'Enter some text to scramble.' };
  const result = text.split(' ').map(scrambleWord).join(' ');
  return { result };
}

export default function TextScrambler({ onResult, initialInputs, resultActions }) {
  const [text, setText] = useState(initialInputs?.text ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeScramble({ text }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setText(SAMPLE.text);
    calculate(() => computeScramble(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeScramble({ text: initialInputs.text ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ text }, { 'Scrambled Text': result.result });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Type or paste your text here..." className={textareaClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-5">
            <p className="mb-2 text-sm text-muted">Scrambled text</p>
            <p className="text-sm text-[var(--fg)] whitespace-pre-wrap break-words">{result.result}</p>
            <p className="text-xs text-muted mt-3">Click Calculate again for a new random scramble. First and last letters of each word stay fixed.</p>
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
