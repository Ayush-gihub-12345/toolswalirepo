import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { totalClasses: '40', attended: '28', requiredPercent: '75' };

function computeAttendance({ totalClasses, attended, requiredPercent }) {
  const t = Number(totalClasses), a = Number(attended), r = Number(requiredPercent);
  if (!totalClasses || t <= 0) return { error: 'Enter the total number of classes held so far.' };
  if (attended === '' || a < 0 || a > t) return { error: 'Enter a valid number of classes attended.' };
  if (!requiredPercent || r <= 0 || r > 100) return { error: 'Enter a required attendance percentage.' };
  const currentPercent = (a / t) * 100;
  const req = r / 100;
  let need = null, canSkip = null;
  if (currentPercent < r) {
    // smallest x >= 0 such that (a+x)/(t+x) >= req
    let x = 0;
    while ((a + x) / (t + x) < req && x < 100000) x++;
    need = x;
  } else {
    // largest x >= 0 such that a/(t+x) >= req
    let x = 0;
    while (a / (t + x + 1) >= req && x < 100000) x++;
    canSkip = x;
  }
  return { currentPercent, need, canSkip, r };
}

export default function ClassAttendanceCalculator({ onResult, initialInputs, resultActions }) {
  const [totalClasses, setTotalClasses] = useState(initialInputs?.totalClasses ?? '');
  const [attended, setAttended] = useState(initialInputs?.attended ?? '');
  const [requiredPercent, setRequiredPercent] = useState(initialInputs?.requiredPercent ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ totalClasses, attended, requiredPercent });
  const handleCalculate = () => calculate(() => computeAttendance(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setTotalClasses(SAMPLE.totalClasses); setAttended(SAMPLE.attended); setRequiredPercent(SAMPLE.requiredPercent);
    calculate(() => computeAttendance(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeAttendance({ totalClasses: initialInputs.totalClasses ?? '', attended: initialInputs.attended ?? '', requiredPercent: initialInputs.requiredPercent ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Current Attendance': `${result.currentPercent.toFixed(1)}%`,
      ...(result.need !== null ? { 'Classes Needed': `${result.need} in a row` } : { 'Classes You Can Skip': String(result.canSkip) }),
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Total classes held</label>
              <input type="number" value={totalClasses} onChange={e => setTotalClasses(e.target.value)} placeholder="40" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Classes attended</label>
              <input type="number" value={attended} onChange={e => setAttended(e.target.value)} placeholder="28" className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Required attendance %</label>
            <input type="number" value={requiredPercent} onChange={e => setRequiredPercent(e.target.value)} placeholder="75" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Current attendance</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.currentPercent.toFixed(1)}%</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              {result.need !== null ? (
                <>
                  <p className="text-xs text-muted mb-1">Classes you must attend in a row</p>
                  <p className="text-lg font-bold text-[var(--fg)]">{result.need} more class{result.need === 1 ? '' : 'es'} to reach {result.r}%</p>
                </>
              ) : (
                <>
                  <p className="text-xs text-muted mb-1">Classes you could skip</p>
                  <p className="text-lg font-bold text-[var(--fg)]">{result.canSkip} class{result.canSkip === 1 ? '' : 'es'} and stay at/above {result.r}%</p>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your attendance details, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
