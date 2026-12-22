import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { totalTopics: '24', daysUntilExam: '12', hoursPerDay: '2' };

function computeStudyPlan({ totalTopics, daysUntilExam, hoursPerDay }) {
  const t = Number(totalTopics), d = Number(daysUntilExam), h = Number(hoursPerDay);
  if (!isFinite(t) || !isFinite(d) || !isFinite(h) || t <= 0 || d <= 0 || h <= 0) return { error: 'Enter total topics, days until exam, and hours per day.' };
  const topicsPerDay = t / d;
  const totalStudyHours = d * h;
  const hoursPerTopic = totalStudyHours / t;
  return { topicsPerDay, totalStudyHours, hoursPerTopic };
}

export default function StudyTimePlanner({ onResult, initialInputs, resultActions }) {
  const [totalTopics, setTotalTopics] = useState(initialInputs?.totalTopics ?? '');
  const [daysUntilExam, setDaysUntilExam] = useState(initialInputs?.daysUntilExam ?? '');
  const [hoursPerDay, setHoursPerDay] = useState(initialInputs?.hoursPerDay ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ totalTopics, daysUntilExam, hoursPerDay });
  const handleCalculate = () => calculate(() => computeStudyPlan(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setTotalTopics(SAMPLE.totalTopics); setDaysUntilExam(SAMPLE.daysUntilExam); setHoursPerDay(SAMPLE.hoursPerDay);
    calculate(() => computeStudyPlan(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeStudyPlan({ totalTopics: initialInputs.totalTopics ?? '', daysUntilExam: initialInputs.daysUntilExam ?? '', hoursPerDay: initialInputs.hoursPerDay ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Topics/Day': result.topicsPerDay.toFixed(2), 'Hours/Topic': result.hoursPerTopic.toFixed(2) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 grid grid-cols-1 gap-3">
          <div>
            <label className={labelClass}>Total topics to cover</label>
            <input type="number" value={totalTopics} onChange={e => setTotalTopics(e.target.value)} placeholder="24" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Days until exam</label>
            <input type="number" value={daysUntilExam} onChange={e => setDaysUntilExam(e.target.value)} placeholder="12" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Hours available per day</label>
            <input type="number" value={hoursPerDay} onChange={e => setHoursPerDay(e.target.value)} placeholder="2" className={inputClass} />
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
              <p className="text-sm text-muted mb-1">Topics per day</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.topicsPerDay.toFixed(2)}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Total study hours</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.totalStudyHours}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Hours per topic</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.hoursPerTopic.toFixed(2)}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your study plan details, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
