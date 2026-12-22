import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { studentsCorrect: '32', totalStudents: '40' };

function classify(p) {
  if (p > 0.9) return 'Very Easy';
  if (p >= 0.7) return 'Easy';
  if (p >= 0.3) return 'Moderate (ideal range)';
  if (p >= 0.1) return 'Hard';
  return 'Very Hard';
}

function computeDifficulty({ studentsCorrect, totalStudents }) {
  const c = Number(studentsCorrect), t = Number(totalStudents);
  if (!isFinite(c) || !isFinite(t) || t <= 0 || c < 0 || c > t) return { error: 'Enter valid students-correct and total-students counts.' };
  const p = c / t;
  return { p, label: classify(p) };
}

export default function ExamDifficultyIndexCalculator({ onResult, initialInputs, resultActions }) {
  const [studentsCorrect, setStudentsCorrect] = useState(initialInputs?.studentsCorrect ?? '');
  const [totalStudents, setTotalStudents] = useState(initialInputs?.totalStudents ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ studentsCorrect, totalStudents });
  const handleCalculate = () => calculate(() => computeDifficulty(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setStudentsCorrect(SAMPLE.studentsCorrect); setTotalStudents(SAMPLE.totalStudents);
    calculate(() => computeDifficulty(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeDifficulty({ studentsCorrect: initialInputs.studentsCorrect ?? '', totalStudents: initialInputs.totalStudents ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Difficulty Index': result.p.toFixed(2), 'Classification': result.label });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Students who answered correctly</label>
            <input type="number" value={studentsCorrect} onChange={e => setStudentsCorrect(e.target.value)} placeholder="32" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Total students</label>
            <input type="number" value={totalStudents} onChange={e => setTotalStudents(e.target.value)} placeholder="40" className={inputClass} />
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
              <p className="text-sm text-muted mb-1">Difficulty index (P)</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.p.toFixed(2)}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Classification</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.label}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter correct answers and total students, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
