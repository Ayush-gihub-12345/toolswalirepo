import React, { useEffect, useState } from 'react';
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { question: 'Should I order pizza tonight?' };
const RESPONSES = ['Yes', 'No', 'Yes', 'No', 'Ask again later', 'Yes', 'No', 'Definitely'];

function computeDecision({ question }) {
  const answer = RESPONSES[Math.floor(Math.random() * RESPONSES.length)];
  return { question: question || 'Your question', answer };
}

export default function YesNoDecisionCalculator({ onResult, initialInputs, resultActions }) {
  const [question, setQuestion] = useState(initialInputs?.question ?? '');
  const { output: result, calculating, calculate } = useManualCalculate(500);

  const handleCalculate = () => calculate(() => computeDecision({ question }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setQuestion(SAMPLE.question);
    calculate(() => computeDecision(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeDecision({ question: initialInputs.question ?? '' }));
  }, []);

  useEffect(() => {
    if (!result) return;
    onResult?.({ question }, { Question: result.question, Answer: result.answer });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Your question (optional)</label>
            <input type="text" value={question} onChange={e => setQuestion(e.target.value)} placeholder="Should I order pizza tonight?" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-6 text-center">
              <div className="flex items-center justify-center gap-2 mb-3">
                <p className="text-sm text-muted">{result.question}</p>
              </div>
              <p className="text-4xl font-bold text-[var(--tool)]">{result.answer}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            Ask a question (or leave blank), then click Calculate.
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
