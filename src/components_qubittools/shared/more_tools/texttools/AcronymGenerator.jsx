import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { phrase: 'Random Access Memory' };
const SMALL_WORDS = new Set(['a', 'an', 'the', 'of', 'and', 'or', 'in', 'on', 'for', 'to', 'at', 'by', 'with']);

function computeAcronym({ phrase }) {
  if (!phrase.trim()) return { error: 'Enter a phrase.' };
  const words = phrase.trim().split(/\s+/);
  const letters = words.filter(w => /[a-zA-Z]/.test(w));
  const acronymAll = letters.map(w => w[0].toUpperCase()).join('');
  const acronymSkipSmall = letters
    .filter((w, i) => i === 0 || !SMALL_WORDS.has(w.toLowerCase()))
    .map(w => w[0].toUpperCase())
    .join('');

  return { acronymAll, acronymSkipSmall, wordCount: words.length };
}

export default function AcronymGenerator({ onResult, initialInputs, resultActions }) {
  const [phrase, setPhrase] = useState(initialInputs?.phrase ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeAcronym({ phrase }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setPhrase(SAMPLE.phrase);
    calculate(() => computeAcronym(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeAcronym({ phrase: initialInputs.phrase ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ phrase }, { Acronym: result.acronymAll, 'Skipping Small Words': result.acronymSkipSmall });
  }, [result]);

  return (
    <div className="qt-flow">
      <div className="card qt-ask" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="qt-fields mt-4">
          <div>
            <label className={labelClass}>Phrase</label>
            <input type="text" value={phrase} onChange={e => setPhrase(e.target.value)} placeholder="Random Access Memory" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="qt-sheet">
            <div className="qt-lead">
              <div className="flex items-center justify-center gap-2 mb-2">
                <p className="text-sm text-muted">Acronym</p>
              </div>
              <p className="text-4xl font-bold text-[var(--tool)]">{result.acronymAll}</p>
            </div>
            <div className="qt-fact">
              <p className="text-xs text-muted mb-1">Skipping Small Words (a, the, of...)</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.acronymSkipSmall}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a phrase, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
