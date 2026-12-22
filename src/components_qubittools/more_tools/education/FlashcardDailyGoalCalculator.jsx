import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { totalCards: '600', daysUntilDeadline: '30', reviewBufferDays: '5' };

function computeGoal({ totalCards, daysUntilDeadline, reviewBufferDays }) {
  const total = Number(totalCards), days = Number(daysUntilDeadline), buf = Number(reviewBufferDays) || 0;
  if (!isFinite(total) || !isFinite(days) || total <= 0 || days <= 0) return { error: 'Enter total cards and days until your deadline.' };
  const newCardDays = Math.max(1, days - buf);
  const cardsPerDay = Math.ceil(total / newCardDays);
  return { newCardDays, cardsPerDay };
}

export default function FlashcardDailyGoalCalculator({ onResult, initialInputs, resultActions }) {
  const [totalCards, setTotalCards] = useState(initialInputs?.totalCards ?? '');
  const [daysUntilDeadline, setDaysUntilDeadline] = useState(initialInputs?.daysUntilDeadline ?? '');
  const [reviewBufferDays, setReviewBufferDays] = useState(initialInputs?.reviewBufferDays ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ totalCards, daysUntilDeadline, reviewBufferDays });
  const handleCalculate = () => calculate(() => computeGoal(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setTotalCards(SAMPLE.totalCards); setDaysUntilDeadline(SAMPLE.daysUntilDeadline); setReviewBufferDays(SAMPLE.reviewBufferDays);
    calculate(() => computeGoal(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeGoal({ totalCards: initialInputs.totalCards ?? '', daysUntilDeadline: initialInputs.daysUntilDeadline ?? '', reviewBufferDays: initialInputs.reviewBufferDays ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'New Cards/Day': String(result.cardsPerDay) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Total cards</label>
              <input type="number" value={totalCards} onChange={e => setTotalCards(e.target.value)} placeholder="600" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Days until deadline</label>
              <input type="number" value={daysUntilDeadline} onChange={e => setDaysUntilDeadline(e.target.value)} placeholder="30" className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Review buffer days (optional)</label>
            <input type="number" value={reviewBufferDays} onChange={e => setReviewBufferDays(e.target.value)} placeholder="5" className={inputClass} />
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
              <p className="text-sm text-muted mb-1">New cards per day</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.cardsPerDay}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Days allotted to new cards</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.newCardDays}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your flashcard goal details, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
