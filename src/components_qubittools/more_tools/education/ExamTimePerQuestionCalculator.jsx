import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { totalMinutes: '90', totalQuestions: '50', reviewBufferMinutes: '10' };

function toMinSec(decimalMinutes) {
  const totalSeconds = Math.round(decimalMinutes * 60);
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function computeExamTime({ totalMinutes, totalQuestions, reviewBufferMinutes }) {
  const tm = Number(totalMinutes), tq = Number(totalQuestions), buf = Number(reviewBufferMinutes) || 0;
  if (!isFinite(tm) || !isFinite(tq) || tm <= 0 || tq <= 0) return { error: 'Enter total exam time and number of questions.' };
  const usableMinutes = tm - buf;
  if (usableMinutes <= 0) return { error: 'Review buffer leaves no usable time — reduce the buffer.' };
  const minutesPerQuestion = usableMinutes / tq;
  return { usableMinutes, minutesPerQuestion, mmss: toMinSec(minutesPerQuestion) };
}

export default function ExamTimePerQuestionCalculator({ onResult, initialInputs, resultActions }) {
  const [totalMinutes, setTotalMinutes] = useState(initialInputs?.totalMinutes ?? '');
  const [totalQuestions, setTotalQuestions] = useState(initialInputs?.totalQuestions ?? '');
  const [reviewBufferMinutes, setReviewBufferMinutes] = useState(initialInputs?.reviewBufferMinutes ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ totalMinutes, totalQuestions, reviewBufferMinutes });
  const handleCalculate = () => calculate(() => computeExamTime(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setTotalMinutes(SAMPLE.totalMinutes); setTotalQuestions(SAMPLE.totalQuestions); setReviewBufferMinutes(SAMPLE.reviewBufferMinutes);
    calculate(() => computeExamTime(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeExamTime({ totalMinutes: initialInputs.totalMinutes ?? '', totalQuestions: initialInputs.totalQuestions ?? '', reviewBufferMinutes: initialInputs.reviewBufferMinutes ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Time Per Question': `${result.minutesPerQuestion.toFixed(2)} min (${result.mmss})` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Total minutes</label>
              <input type="number" value={totalMinutes} onChange={e => setTotalMinutes(e.target.value)} placeholder="90" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Total questions</label>
              <input type="number" value={totalQuestions} onChange={e => setTotalQuestions(e.target.value)} placeholder="50" className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Review Buffer (minutes, optional)</label>
            <input type="number" value={reviewBufferMinutes} onChange={e => setReviewBufferMinutes(e.target.value)} placeholder="10" className={inputClass} />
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
              <p className="text-sm text-muted mb-1">Time per question</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.minutesPerQuestion.toFixed(2)} <span className="text-base font-normal text-muted">min ({result.mmss})</span></p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Usable exam time</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.usableMinutes} min</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter exam time and question count, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
