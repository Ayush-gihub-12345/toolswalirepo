import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const CHOICES = [
  { key: '2', label: '2 choices (True/False)' },
  { key: '3', label: '3 choices' },
  { key: '4', label: '4 choices' },
  { key: '5', label: '5 choices' },
];
const SAMPLE = { questions: '20', choices: '4' };

function binomialAtLeastHalf(n, p) {
  const threshold = n / 2;
  const q = 1 - p;
  let pmf = Math.pow(q, n); // P(X=0)
  let total = 0;
  for (let k = 0; k <= n; k++) {
    if (k >= threshold) total += pmf;
    if (k < n) pmf = pmf * ((n - k) / (k + 1)) * (p / q);
  }
  return total;
}

function computeGuessing({ questions, choices }) {
  const n = Number(questions), c = Number(choices);
  if (!isFinite(n) || n <= 0 || !Number.isInteger(n) || n > 100) return { error: 'Enter a whole number of questions (1-100).' };
  if (!c || c <= 0) return { error: 'Choose the number of answer choices per question.' };
  const p = 1 / c;
  const expectedCorrect = n * p;
  const expectedPercent = p * 100;
  const probAtLeastHalf = binomialAtLeastHalf(n, p) * 100;
  return { n, c, expectedCorrect, expectedPercent, probAtLeastHalf };
}

export default function MultipleChoiceGuessingCalculator({ onResult, initialInputs, resultActions }) {
  const [questions, setQuestions] = useState(initialInputs?.questions ?? '');
  const [choices, setChoices] = useState(initialInputs?.choices || '4');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ questions, choices });
  const handleCalculate = () => calculate(() => computeGuessing(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setQuestions(SAMPLE.questions); setChoices(SAMPLE.choices);
    calculate(() => computeGuessing(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeGuessing({ questions: initialInputs.questions ?? '', choices: initialInputs.choices || '4' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Expected Score': `${result.expectedPercent.toFixed(1)}%`, 'P(≥50% by guessing)': `${result.probAtLeastHalf.toFixed(2)}%` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 space-y-4">
          <div>
            <label className={labelClass}>Number of questions</label>
            <input type="number" value={questions} onChange={e => setQuestions(e.target.value)} placeholder="20" className={inputClass} />
          </div>
          <OptionDropdown label="Choices per question" options={CHOICES} value={choices} onChange={setChoices} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="text-sm text-muted mb-1">Expected score by guessing</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.expectedCorrect.toFixed(1)} <span className="text-base font-normal text-muted">/ {result.n} ({result.expectedPercent.toFixed(1)}%)</span></p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Probability of scoring at least 50% by pure guessing</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.probAtLeastHalf.toFixed(2)}%</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter question count and choices, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
