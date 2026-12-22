import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[160px] resize-y font-mono';

const SAMPLE = { categories: 'Homework, 20, 92\nQuizzes, 15, 85\nMidterm, 25, 78\nFinal Exam, 30, 88\nParticipation, 10, 100' };

function computeWeightedGrade({ categories }) {
  const lines = String(categories || '').split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length === 0) return { error: 'Enter at least one category as "Name, Weight%, Score%".' };
  const rows = [];
  for (const line of lines) {
    const parts = line.split(',').map(p => p.trim());
    if (parts.length < 3) return { error: `Could not parse line: "${line}". Use "Name, Weight%, Score%".` };
    const [name, weightStr, scoreStr] = parts;
    const weight = Number(weightStr), score = Number(scoreStr);
    if (!name || !isFinite(weight) || !isFinite(score) || weight < 0) return { error: `Invalid numbers on line: "${line}".` };
    rows.push({ name, weight, score, contribution: weight * score });
  }
  const totalWeight = rows.reduce((s, r) => s + r.weight, 0);
  if (totalWeight <= 0) return { error: 'Total weight must be greater than 0.' };
  const totalContribution = rows.reduce((s, r) => s + r.contribution, 0);
  const finalGrade = totalContribution / totalWeight;
  return { rows, totalWeight, finalGrade };
}

export default function WeightedGradeCalculator({ onResult, initialInputs, resultActions }) {
  const [categories, setCategories] = useState(initialInputs?.categories ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ categories });
  const handleCalculate = () => calculate(() => computeWeightedGrade(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setCategories(SAMPLE.categories);
    calculate(() => computeWeightedGrade(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeWeightedGrade({ categories: initialInputs.categories ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Final Grade': `${result.finalGrade.toFixed(2)}%`, 'Categories': String(result.rows.length) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 space-y-2">
          <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Categories (one per line: Name, Weight%, Score%)</label>
          <textarea value={categories} onChange={e => setCategories(e.target.value)} placeholder={'Homework, 20, 92\nQuizzes, 15, 85\nFinal Exam, 30, 88'} className={textareaClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="text-sm text-muted mb-1">Final weighted grade</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.finalGrade.toFixed(2)}%</p>
            </div>
            <div className="space-y-2">
              {result.rows.map((r, i) => (
                <div key={i} className="rounded-xl bg-[var(--surface-2)] p-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[var(--fg)]">{r.name}</p>
                    <p className="text-xs text-muted">Weight {r.weight}% · Score {r.score}%</p>
                  </div>
                  <p className="text-sm font-bold text-[var(--fg)] tabular-nums">{((r.contribution / result.totalWeight)).toFixed(2)} pts</p>
                </div>
              ))}
            </div>
            {Math.round(result.totalWeight) !== 100 && (
              <p className="text-xs text-muted px-1">Weights sum to {result.totalWeight}% (not 100%) — the grade is normalized automatically.</p>
            )}
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your grade categories, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
