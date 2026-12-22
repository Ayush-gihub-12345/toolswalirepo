import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { percentage: '91.5' };

const GRADE_TABLE = [
  { min: 97, letter: 'A+', gpa: 4.0 },
  { min: 93, letter: 'A', gpa: 4.0 },
  { min: 90, letter: 'A-', gpa: 3.7 },
  { min: 87, letter: 'B+', gpa: 3.3 },
  { min: 83, letter: 'B', gpa: 3.0 },
  { min: 80, letter: 'B-', gpa: 2.7 },
  { min: 77, letter: 'C+', gpa: 2.3 },
  { min: 73, letter: 'C', gpa: 2.0 },
  { min: 70, letter: 'C-', gpa: 1.7 },
  { min: 67, letter: 'D+', gpa: 1.3 },
  { min: 63, letter: 'D', gpa: 1.0 },
  { min: 60, letter: 'D-', gpa: 0.7 },
  { min: -Infinity, letter: 'F', gpa: 0.0 },
];

function gradeFor(pct) {
  return GRADE_TABLE.find(g => pct >= g.min);
}

function computeLetterGrade({ percentage }) {
  const pct = Number(percentage);
  if (percentage === '' || percentage === undefined || !isFinite(pct)) return { error: 'Enter a percentage between 0 and 100.' };
  const clamped = Math.max(0, Math.min(100, pct));
  const grade = gradeFor(clamped);
  return { pct: clamped, letter: grade.letter, gpa: grade.gpa };
}

export default function LetterGradeConverter({ onResult, initialInputs, resultActions }) {
  const [percentage, setPercentage] = useState(initialInputs?.percentage ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ percentage });
  const handleCalculate = () => calculate(() => computeLetterGrade(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setPercentage(SAMPLE.percentage);
    calculate(() => computeLetterGrade(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeLetterGrade({ percentage: initialInputs.percentage ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Letter Grade': result.letter, 'GPA Points': result.gpa.toFixed(1) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <label className={labelClass}>Percentage score</label>
          <input type="number" value={percentage} onChange={e => setPercentage(e.target.value)} placeholder="91.5" className={inputClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="text-sm text-muted mb-1">Letter grade</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.letter}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">4.0-Scale GPA Points</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.gpa.toFixed(1)}</p>
            </div>
            <p className="text-xs text-muted px-1">{result.pct}% maps to {result.letter} on the standard US grading scale.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a percentage score, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
