import React, { useEffect, useState } from 'react';
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { text: 'A man a plan a canal Panama' };

function computePalindrome({ text }) {
  if (!text.trim()) return { error: 'Enter a word, phrase, or number.' };
  const cleaned = text.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!cleaned) return { error: 'Enter some letters or numbers to check.' };
  const reversed = cleaned.split('').reverse().join('');
  const isPalindrome = cleaned === reversed;
  return { isPalindrome, cleaned, reversed };
}

export default function PalindromeCheckerCalculator({ onResult, initialInputs, resultActions }) {
  const [text, setText] = useState(initialInputs?.text ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computePalindrome({ text }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setText(SAMPLE.text);
    calculate(() => computePalindrome(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computePalindrome({ text: initialInputs.text ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ text }, { 'Is Palindrome?': result.isPalindrome ? 'Yes' : 'No', Cleaned: result.cleaned });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Word, Phrase, or Number</label>
            <input type="text" value={text} onChange={e => setText(e.target.value)} placeholder="A man a plan a canal Panama" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-6 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <p className="text-sm text-muted">Result</p>
              </div>
              <p className={`text-3xl font-bold ${result.isPalindrome ? 'text-emerald-500' : 'text-red-500'}`}>
                {result.isPalindrome ? 'Yes, it is a palindrome!' : 'Not a palindrome'}
              </p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Cleaned (letters/numbers only)</p>
              <p className="text-sm font-mono text-[var(--fg)] break-words">{result.cleaned}</p>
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
