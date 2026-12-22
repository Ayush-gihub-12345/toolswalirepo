import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[160px] resize-y font-mono';
const SAMPLE = { courses: 'Calculus I, 4, A-\nEnglish Composition, 3, B+\nChemistry, 4, A\nHistory, 3, B' };

const GPA_POINTS = { 'A+': 4.0, 'A': 4.0, 'A-': 3.7, 'B+': 3.3, 'B': 3.0, 'B-': 2.7, 'C+': 2.3, 'C': 2.0, 'C-': 1.7, 'D+': 1.3, 'D': 1.0, 'D-': 0.7, 'F': 0.0 };

function computeSemesterGpa({ courses }) {
  const lines = String(courses || '').split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length === 0) return { error: 'Enter at least one course as "CourseName, Credits, Grade".' };
  const rows = [];
  for (const line of lines) {
    const parts = line.split(',').map(p => p.trim());
    if (parts.length < 3) return { error: `Could not parse line: "${line}". Use "CourseName, Credits, Grade".` };
    const [name, creditsStr, gradeRaw] = parts;
    const credits = Number(creditsStr);
    const grade = gradeRaw.toUpperCase();
    if (!name || !isFinite(credits) || credits <= 0) return { error: `Invalid credits on line: "${line}".` };
    if (!(grade in GPA_POINTS)) return { error: `Unrecognized letter grade "${gradeRaw}" on line: "${line}".` };
    rows.push({ name, credits, grade, points: GPA_POINTS[grade] });
  }
  const totalCredits = rows.reduce((s, r) => s + r.credits, 0);
  const totalPoints = rows.reduce((s, r) => s + r.credits * r.points, 0);
  const gpa = totalPoints / totalCredits;
  return { rows, totalCredits, gpa };
}

export default function SemesterGpaPlanner({ onResult, initialInputs, resultActions }) {
  const [courses, setCourses] = useState(initialInputs?.courses ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ courses });
  const handleCalculate = () => calculate(() => computeSemesterGpa(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setCourses(SAMPLE.courses);
    calculate(() => computeSemesterGpa(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeSemesterGpa({ courses: initialInputs.courses ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Semester GPA': result.gpa.toFixed(2), 'Total Credits': String(result.totalCredits) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 space-y-2">
          <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Courses (one per line: Name, Credits, Grade)</label>
          <textarea value={courses} onChange={e => setCourses(e.target.value)} placeholder={'Calculus I, 4, A-\nEnglish Composition, 3, B+'} className={textareaClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="text-sm text-muted mb-1">Semester GPA</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.gpa.toFixed(2)}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Total credits</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.totalCredits}</p>
            </div>
            <div className="space-y-2">
              {result.rows.map((r, i) => (
                <div key={i} className="rounded-xl bg-[var(--surface-2)] p-3 flex items-center justify-between">
                  <p className="text-sm font-semibold text-[var(--fg)]">{r.name}</p>
                  <p className="text-xs text-muted">{r.credits} cr · {r.grade} ({r.points.toFixed(1)})</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your courses, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
