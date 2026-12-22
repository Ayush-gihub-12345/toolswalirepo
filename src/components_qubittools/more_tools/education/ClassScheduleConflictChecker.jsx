import React, { useEffect, useState } from 'react';
import { AlertCircle } from "../icons.jsx";
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[160px] resize-y font-mono';
const SAMPLE = { schedule: 'Calculus, 09:00, 10:15, MWF\nChemistry Lab, 10:00, 12:00, TTh\nEnglish, 09:30, 10:30, MW\nPhysics, 13:00, 14:15, TTh' };

function parseDays(str) {
  const s = String(str || '').trim();
  const tokens = [];
  let i = 0;
  while (i < s.length) {
    if (s.substr(i, 2) === 'Th') { tokens.push('Th'); i += 2; }
    else if (s.substr(i, 2) === 'Sa') { tokens.push('Sa'); i += 2; }
    else if (s.substr(i, 2) === 'Su') { tokens.push('Su'); i += 2; }
    else { tokens.push(s[i]); i += 1; }
  }
  return tokens;
}

function toMinutes(hhmm) {
  const m = String(hhmm || '').trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

function computeConflicts({ schedule }) {
  const lines = String(schedule || '').split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length === 0) return { error: 'Enter at least one class as "ClassName, Start, End, Days".' };
  const classes = [];
  for (const line of lines) {
    const parts = line.split(',').map(p => p.trim());
    if (parts.length < 4) return { error: `Could not parse line: "${line}". Use "ClassName, HH:MM, HH:MM, Days".` };
    const [name, startStr, endStr, daysStr] = parts;
    const start = toMinutes(startStr), end = toMinutes(endStr);
    if (start === null || end === null) return { error: `Invalid time on line: "${line}". Use 24-hour HH:MM.` };
    classes.push({ name, start, end, days: parseDays(daysStr) });
  }
  const conflicts = [];
  for (let i = 0; i < classes.length; i++) {
    for (let j = i + 1; j < classes.length; j++) {
      const a = classes[i], b = classes[j];
      const sharedDay = a.days.some(d => b.days.includes(d));
      if (!sharedDay) continue;
      const overlaps = a.start < b.end && b.start < a.end;
      if (overlaps) conflicts.push(`${a.name} conflicts with ${b.name}`);
    }
  }
  return { classes, conflicts };
}

export default function ClassScheduleConflictChecker({ onResult, initialInputs, resultActions }) {
  const [schedule, setSchedule] = useState(initialInputs?.schedule ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ schedule });
  const handleCalculate = () => calculate(() => computeConflicts(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setSchedule(SAMPLE.schedule);
    calculate(() => computeConflicts(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeConflicts({ schedule: initialInputs.schedule ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Conflicts': result.conflicts.length ? String(result.conflicts.length) : 'None' });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Schedule (one per line: ClassName, Start, End, Days)</label>
          <textarea value={schedule} onChange={e => setSchedule(e.target.value)} placeholder={'Calculus, 09:00, 10:15, MWF\nChemistry Lab, 10:00, 12:00, TTh'} className={textareaClass} />
          <p className="text-xs text-muted mt-1.5">Days use letters: M, T, W, Th, F, Sa, Su (e.g. "MWF" or "TTh").</p>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-3">
            {result.conflicts.length === 0 ? (
              <div className="rounded-xl bg-[var(--surface-2)] p-5">
                <p className="text-sm font-semibold text-[var(--fg)]">No conflicts found</p>
              </div>
            ) : (
              result.conflicts.map((c, i) => (
                <div key={i} className="rounded-xl bg-red-500/10 border border-red-500/20 p-3">
                  <p className="text-sm font-semibold text-[var(--fg)]">{c}</p>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="text-muted text-sm">
            <AlertCircle className="w-6 h-6 opacity-30" />
            {result?.error || 'Enter your class schedule, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
