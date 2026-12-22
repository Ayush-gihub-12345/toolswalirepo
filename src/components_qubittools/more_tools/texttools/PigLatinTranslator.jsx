import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[140px] resize-y font-mono';

const SAMPLE = { text: 'The quick brown fox jumps over the lazy dog' };
const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);

function pigLatinWord(word) {
  const match = word.match(/^([a-zA-Z]+)([^a-zA-Z]*)$/);
  if (!match) return word;
  const [, letters, trailing] = match;
  const lower = letters.toLowerCase();
  const isCapitalized = letters[0] === letters[0].toUpperCase();

  let translated;
  if (VOWELS.has(lower[0])) {
    translated = `${lower}way`;
  } else {
    let i = 0;
    while (i < lower.length && !VOWELS.has(lower[i])) i++;
    translated = `${lower.slice(i)}${lower.slice(0, i)}ay`;
  }
  if (isCapitalized) translated = translated.charAt(0).toUpperCase() + translated.slice(1);
  return translated + trailing;
}

function computePigLatin({ text }) {
  if (!text.trim()) return { error: 'Enter some text to translate.' };
  const result = text.split(' ').map(pigLatinWord).join(' ');
  return { result };
}

export default function PigLatinTranslator({ onResult, initialInputs, resultActions }) {
  const [text, setText] = useState(initialInputs?.text ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computePigLatin({ text }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setText(SAMPLE.text);
    calculate(() => computePigLatin(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computePigLatin({ text: initialInputs.text ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ text }, { 'Pig Latin': result.result });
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
            <p className="mb-2 text-sm text-muted">Pig Latin</p>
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
