import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { labelClass } from '../ui/field-styles.js';

const textareaClass = 'input min-h-[140px] resize-y font-mono';

const SAMPLE = {
  textA: 'The quick brown fox jumps over the lazy dog',
  textB: 'The fast brown fox leaps over the lazy dog',
};

function wordsOf(text) {
  return new Set((text.toLowerCase().match(/[a-z0-9']+/g) || []));
}

function computeSimilarity({ textA, textB }) {
  if (!textA.trim() || !textB.trim()) return { error: 'Enter both texts to compare.' };
  const setA = wordsOf(textA);
  const setB = wordsOf(textB);
  const intersection = [...setA].filter(w => setB.has(w));
  const union = new Set([...setA, ...setB]);
  const similarity = union.size > 0 ? (intersection.length / union.size) * 100 : 0;
  return {
    similarity,
    common: intersection.length,
    uniqueA: setA.size - intersection.length,
    uniqueB: setB.size - intersection.length,
  };
}

export default function TextSimilarityChecker({ onResult, initialInputs, resultActions }) {
  const [textA, setTextA] = useState(initialInputs?.textA ?? '');
  const [textB, setTextB] = useState(initialInputs?.textB ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeSimilarity({ textA, textB }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setTextA(SAMPLE.textA); setTextB(SAMPLE.textB);
    calculate(() => computeSimilarity(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeSimilarity({ textA: initialInputs.textA ?? '', textB: initialInputs.textB ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ textA, textB }, { 'Similarity': `${result.similarity.toFixed(1)}%`, 'Common Words': String(result.common) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Text A</label>
            <textarea value={textA} onChange={e => setTextA(e.target.value)} placeholder="Paste the first text..." className={textareaClass} />
          </div>
          <div>
            <label className={labelClass}>Text B</label>
            <textarea value={textB} onChange={e => setTextB(e.target.value)} placeholder="Paste the second text..." className={textareaClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="mb-1 text-sm text-muted">Similarity score</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.similarity.toFixed(1)}%</p>
              <div className="mt-3 h-2 rounded-full bg-[var(--surface-2)] overflow-hidden">
                <div className="h-full bg-[var(--tool)] rounded-full" style={{ width: `${result.similarity}%` }} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Common</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.common}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Unique to A</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.uniqueA}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Unique to B</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.uniqueB}</p>
              </div>
            </div>
            <p className="text-xs text-muted px-1">Based on shared vocabulary (word overlap), not sentence order or meaning.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Paste two texts, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
