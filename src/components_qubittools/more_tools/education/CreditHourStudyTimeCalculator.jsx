import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { creditHours: '15', studyHoursPerCredit: '2.5' };

function computeStudyTime({ creditHours, studyHoursPerCredit }) {
  const c = Number(creditHours), s = Number(studyHoursPerCredit);
  if (!isFinite(c) || !isFinite(s) || c <= 0 || s < 0) return { error: 'Enter your credit hours and study hours per credit.' };
  const weeklyStudyHours = c * s;
  const totalWeeklyCommitment = c + weeklyStudyHours;
  return { weeklyStudyHours, totalWeeklyCommitment };
}

export default function CreditHourStudyTimeCalculator({ onResult, initialInputs, resultActions }) {
  const [creditHours, setCreditHours] = useState(initialInputs?.creditHours ?? '');
  const [studyHoursPerCredit, setStudyHoursPerCredit] = useState(initialInputs?.studyHoursPerCredit ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ creditHours, studyHoursPerCredit });
  const handleCalculate = () => calculate(() => computeStudyTime(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setCreditHours(SAMPLE.creditHours); setStudyHoursPerCredit(SAMPLE.studyHoursPerCredit);
    calculate(() => computeStudyTime(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeStudyTime({ creditHours: initialInputs.creditHours ?? '', studyHoursPerCredit: initialInputs.studyHoursPerCredit ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Weekly Study Hours': result.weeklyStudyHours.toFixed(1), 'Total Weekly Commitment': result.totalWeeklyCommitment.toFixed(1) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Credit hours</label>
            <input type="number" value={creditHours} onChange={e => setCreditHours(e.target.value)} placeholder="15" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Study hours per credit</label>
            <input type="number" value={studyHoursPerCredit} onChange={e => setStudyHoursPerCredit(e.target.value)} placeholder="2.5" className={inputClass} />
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
              <p className="text-sm text-muted mb-1">Weekly study hours</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.weeklyStudyHours.toFixed(1)}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Total Weekly Commitment (Class + Study)</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.totalWeeklyCommitment.toFixed(1)} hrs</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter credit hours and study hours per credit, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
