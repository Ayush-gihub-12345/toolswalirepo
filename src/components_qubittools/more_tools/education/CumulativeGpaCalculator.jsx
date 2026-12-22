import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { currentGpa: '3.4', currentCredits: '60', newSemesterGpa: '3.8', newSemesterCredits: '15' };

function computeCumulativeGpa({ currentGpa, currentCredits, newSemesterGpa, newSemesterCredits }) {
  const cg = Number(currentGpa), cc = Number(currentCredits), ng = Number(newSemesterGpa), nc = Number(newSemesterCredits);
  if (![cg, cc, ng, nc].every(isFinite) || cc < 0 || nc <= 0) return { error: 'Enter your current GPA/credits and new semester GPA/credits.' };
  const totalCredits = cc + nc;
  const combinedGpa = (cg * cc + ng * nc) / totalCredits;
  return { combinedGpa, totalCredits };
}

export default function CumulativeGpaCalculator({ onResult, initialInputs, resultActions }) {
  const [currentGpa, setCurrentGpa] = useState(initialInputs?.currentGpa ?? '');
  const [currentCredits, setCurrentCredits] = useState(initialInputs?.currentCredits ?? '');
  const [newSemesterGpa, setNewSemesterGpa] = useState(initialInputs?.newSemesterGpa ?? '');
  const [newSemesterCredits, setNewSemesterCredits] = useState(initialInputs?.newSemesterCredits ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ currentGpa, currentCredits, newSemesterGpa, newSemesterCredits });
  const handleCalculate = () => calculate(() => computeCumulativeGpa(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setCurrentGpa(SAMPLE.currentGpa); setCurrentCredits(SAMPLE.currentCredits); setNewSemesterGpa(SAMPLE.newSemesterGpa); setNewSemesterCredits(SAMPLE.newSemesterCredits);
    calculate(() => computeCumulativeGpa(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeCumulativeGpa({ currentGpa: initialInputs.currentGpa ?? '', currentCredits: initialInputs.currentCredits ?? '', newSemesterGpa: initialInputs.newSemesterGpa ?? '', newSemesterCredits: initialInputs.newSemesterCredits ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Cumulative GPA': result.combinedGpa.toFixed(3), 'Total Credits': String(result.totalCredits) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Current GPA</label>
            <input type="number" value={currentGpa} onChange={e => setCurrentGpa(e.target.value)} placeholder="3.4" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Current credits</label>
            <input type="number" value={currentCredits} onChange={e => setCurrentCredits(e.target.value)} placeholder="60" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>New semester GPA</label>
            <input type="number" value={newSemesterGpa} onChange={e => setNewSemesterGpa(e.target.value)} placeholder="3.8" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>New semester credits</label>
            <input type="number" value={newSemesterCredits} onChange={e => setNewSemesterCredits(e.target.value)} placeholder="15" className={inputClass} />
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
              <p className="text-sm text-muted mb-1">Combined cumulative GPA</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.combinedGpa.toFixed(3)}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Total credits</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.totalCredits}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your GPA and credit details, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
