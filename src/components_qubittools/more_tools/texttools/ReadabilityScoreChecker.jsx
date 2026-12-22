import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[160px] resize-y font-mono';

const SAMPLE = { text: 'Reading well is a skill that grows with practice. Short sentences are often easier to follow than long, complex ones. Clear writing helps readers understand ideas quickly and stay engaged with the text.' };

function countSyllables(word) {
  word = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!word) return 0;
  if (word.length <= 3) return 1;
  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const matches = word.match(/[aeiouy]{1,2}/g);
  return matches ? matches.length : 1;
}

function readingLevelLabel(score) {
  if (score >= 90) return 'Very Easy (5th grade)';
  if (score >= 80) return 'Easy (6th grade)';
  if (score >= 70) return 'Fairly Easy (7th grade)';
  if (score >= 60) return 'Standard (8th-9th grade)';
  if (score >= 50) return 'Fairly Difficult (10th-12th grade)';
  if (score >= 30) return 'Difficult (college level)';
  return 'Very Confusing (graduate level)';
}

function computeReadability({ text }) {
  if (!text.trim()) return { error: 'Enter some text to analyze.' };
  const words = text.trim().split(/\s+/).filter(Boolean);
  const sentences = text.split(/[.!?]+(?:\s|$)/).filter(s => s.trim().length > 0);
  const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0);
  if (words.length === 0 || sentences.length === 0) return { error: 'Enter at least one full sentence.' };

  const wordsPerSentence = words.length / sentences.length;
  const syllablesPerWord = syllables / words.length;
  const fleschScore = Math.max(0, Math.min(100, 206.835 - 1.015 * wordsPerSentence - 84.6 * syllablesPerWord));
  const gradeLevel = Math.max(0, 0.39 * wordsPerSentence + 11.8 * syllablesPerWord - 15.59);

  return {
    fleschScore,
    gradeLevel,
    label: readingLevelLabel(fleschScore),
    words: words.length,
    sentences: sentences.length,
    avgWordsPerSentence: wordsPerSentence,
  };
}

export default function ReadabilityScoreChecker({ onResult, initialInputs, resultActions }) {
  const [text, setText] = useState(initialInputs?.text ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeReadability({ text }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setText(SAMPLE.text);
    calculate(() => computeReadability(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeReadability({ text: initialInputs.text ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ text }, {
      'Flesch Reading Ease': result.fleschScore.toFixed(1),
      'Grade Level': result.gradeLevel.toFixed(1),
      'Reading Level': result.label,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Paste an article, essay, or paragraph..." className={textareaClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="mb-1 text-sm text-muted">Flesch reading ease</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.fleschScore.toFixed(1)}</p>
              <p className="text-sm text-muted mt-1">{result.label}</p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Grade level</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.gradeLevel.toFixed(1)}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Words</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.words}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Sentences</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.sentences}</p>
              </div>
            </div>
            <p className="text-xs text-muted px-1">Avg. {result.avgWordsPerSentence.toFixed(1)} words per sentence. Higher Flesch scores mean easier reading.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Paste text, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
