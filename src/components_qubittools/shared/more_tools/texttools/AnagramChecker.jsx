import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { textA: 'Listen', textB: 'Silent' };

function normalize(s) {
  return s.toLowerCase().replace(/[^a-z0-9]/g, '').split('').sort().join('');
}

function computeAnagram({ textA, textB }) {
  if (!textA.trim() || !textB.trim()) return { error: 'Enter both words or phrases.' };
  const normA = normalize(textA);
  const normB = normalize(textB);
  const isAnagram = normA.length > 0 && normA === normB;
  return { isAnagram, letterCount: normA.length };
}

export default function AnagramChecker({ onResult, initialInputs, resultActions }) {
  const [textA, setTextA] = useState(initialInputs?.textA ?? '');
  const [textB, setTextB] = useState(initialInputs?.textB ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeAnagram({ textA, textB }));
  const handleEnter = e => { if (e.key === 'Enter') handleCalculate(); };
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setTextA(SAMPLE.textA); setTextB(SAMPLE.textB);
    calculate(() => computeAnagram(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeAnagram({ textA: initialInputs.textA ?? '', textB: initialInputs.textB ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ textA, textB }, { 'Are Anagrams?': result.isAnagram ? 'Yes' : 'No', 'Letters Compared': String(result.letterCount) });
  }, [result]);

  return (
    <div className="qt-flow">
      <div className="card qt-ask" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="qt-fields mt-4">
          <div>
            <label className={labelClass}>First word or phrase</label>
            <input type="text" value={textA} onChange={e => setTextA(e.target.value)} onKeyDown={handleEnter} placeholder="Listen" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Second word or phrase</label>
            <input type="text" value={textB} onChange={e => setTextB(e.target.value)} onKeyDown={handleEnter} placeholder="Silent" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className={`rounded-xl p-6 text-center ${result.isAnagram ? 'bg-emerald-500/10' : 'bg-[var(--surface-2)]'}`}>
            <p className={`text-3xl font-bold ${result.isAnagram ? 'text-emerald-500' : 'text-[var(--fg)]'}`}>
              {result.isAnagram ? 'Anagrams!' : 'Not Anagrams'}
            </p>
            <p className="text-xs text-muted mt-2">Compared {result.letterCount} letters, ignoring spaces, case, and punctuation.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter two words, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
