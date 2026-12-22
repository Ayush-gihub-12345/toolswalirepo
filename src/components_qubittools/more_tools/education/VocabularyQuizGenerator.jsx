import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[160px] resize-y font-mono';
const SAMPLE = { pairs: 'Ubiquitous: present everywhere\nEphemeral: lasting a very short time\nResilient: able to recover quickly\nCandid: truthful and straightforward' };

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function computeQuiz({ pairs }) {
  const lines = String(pairs || '').split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length === 0) return { error: 'Enter at least one "word: definition" pair.' };
  const parsed = [];
  for (const line of lines) {
    const idx = line.indexOf(':');
    if (idx === -1) return { error: `Could not parse line: "${line}". Use "word: definition".` };
    const word = line.slice(0, idx).trim();
    const definition = line.slice(idx + 1).trim();
    if (!word || !definition) return { error: `Could not parse line: "${line}". Use "word: definition".` };
    parsed.push({ word, definition });
  }
  return { items: shuffle(parsed) };
}

export default function VocabularyQuizGenerator({ onResult, initialInputs, resultActions }) {
  const [pairs, setPairs] = useState(initialInputs?.pairs ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ pairs });
  const handleCalculate = () => calculate(() => computeQuiz(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setPairs(SAMPLE.pairs);
    calculate(() => computeQuiz(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeQuiz({ pairs: initialInputs.pairs ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Quiz Items': String(result.items.length) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Word Pairs (one per line: word: definition)</label>
          <textarea value={pairs} onChange={e => setPairs(e.target.value)} placeholder={'Ubiquitous: present everywhere\nEphemeral: lasting a very short time'} className={textareaClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
        <p className="text-xs text-muted mt-2">Clicking Calculate re-shuffles the quiz order each time.</p>
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-2">
            {result.items.map((item, i) => (
              <details key={i} className="rounded-xl bg-[var(--surface-2)] p-3">
                <summary className="text-sm font-semibold text-[var(--fg)] cursor-pointer">{i + 1}. {item.word}</summary>
                <p className="text-sm text-muted mt-2">{item.definition}</p>
              </details>
            ))}
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter word/definition pairs, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
