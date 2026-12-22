import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { scholarshipAmount: '20000', tuitionPerSemester: '4500', otherExpensesPerSemester: '1500', semesters: '4' };

function computeBudget({ scholarshipAmount, tuitionPerSemester, otherExpensesPerSemester, semesters }) {
  const s = Number(scholarshipAmount), t = Number(tuitionPerSemester), o = Number(otherExpensesPerSemester), n = Number(semesters);
  if (![s, t, o, n].every(isFinite) || n <= 0) return { error: 'Enter scholarship amount, semester costs, and number of semesters.' };
  const totalCost = (t + o) * n;
  const remaining = s - totalCost;
  const perSemesterLeftover = remaining / n;
  return { totalCost, remaining, perSemesterLeftover, covers: remaining >= 0 };
}

export default function ScholarshipBudgetCalculator({ onResult, initialInputs, resultActions, curSymbol = '$' }) {
  const [scholarshipAmount, setScholarshipAmount] = useState(initialInputs?.scholarshipAmount ?? '');
  const [tuitionPerSemester, setTuitionPerSemester] = useState(initialInputs?.tuitionPerSemester ?? '');
  const [otherExpensesPerSemester, setOtherExpensesPerSemester] = useState(initialInputs?.otherExpensesPerSemester ?? '');
  const [semesters, setSemesters] = useState(initialInputs?.semesters ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ scholarshipAmount, tuitionPerSemester, otherExpensesPerSemester, semesters });
  const handleCalculate = () => calculate(() => computeBudget(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setScholarshipAmount(SAMPLE.scholarshipAmount); setTuitionPerSemester(SAMPLE.tuitionPerSemester); setOtherExpensesPerSemester(SAMPLE.otherExpensesPerSemester); setSemesters(SAMPLE.semesters);
    calculate(() => computeBudget(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeBudget({ scholarshipAmount: initialInputs.scholarshipAmount ?? '', tuitionPerSemester: initialInputs.tuitionPerSemester ?? '', otherExpensesPerSemester: initialInputs.otherExpensesPerSemester ?? '', semesters: initialInputs.semesters ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Remaining': `${curSymbol}${result.remaining.toFixed(2)}`, 'Covers Costs': result.covers ? 'Yes' : 'No' });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 space-y-4">
          <div>
            <label className={labelClass}>Total scholarship amount ({curSymbol})</label>
            <input type="number" value={scholarshipAmount} onChange={e => setScholarshipAmount(e.target.value)} placeholder="20000" className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Tuition / semester ({curSymbol})</label>
              <input type="number" value={tuitionPerSemester} onChange={e => setTuitionPerSemester(e.target.value)} placeholder="4500" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Other expenses / semester ({curSymbol})</label>
              <input type="number" value={otherExpensesPerSemester} onChange={e => setOtherExpensesPerSemester(e.target.value)} placeholder="1500" className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Number of semesters</label>
            <input type="number" value={semesters} onChange={e => setSemesters(e.target.value)} placeholder="4" className={inputClass} />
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
              <p className="text-sm text-muted mb-1">{result.covers ? 'Surplus' : 'Shortfall'}</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{curSymbol}{Math.abs(result.remaining).toFixed(2)}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Total cost</p>
                <p className="text-lg font-bold text-[var(--fg)]">{curSymbol}{result.totalCost.toFixed(2)}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Per Semester {result.covers ? 'Surplus' : 'Shortfall'}</p>
                <p className="text-lg font-bold text-[var(--fg)]">{curSymbol}{Math.abs(result.perSemesterLeftover).toFixed(2)}</p>
              </div>
            </div>
            <p className="text-sm text-[var(--fg)] px-1">{result.covers ? 'Your scholarship fully covers your costs.' : 'Your scholarship does not fully cover your costs.'}</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your scholarship and cost details, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
