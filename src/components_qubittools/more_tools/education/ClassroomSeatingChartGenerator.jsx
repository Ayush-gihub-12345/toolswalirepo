import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const textareaClass = 'input min-h-[140px] resize-y font-mono';
const SAMPLE = { studentNames: 'Ava\nLiam\nMia\nNoah\nEmma\nOliver\nSophia\nElijah\nIsabella\nJames\nCharlotte\nBenjamin', rows: '3', columns: '4' };

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function computeSeating({ studentNames, rows, columns }) {
  const names = String(studentNames || '').split('\n').map(s => s.trim()).filter(Boolean);
  const r = Number(rows), c = Number(columns);
  if (names.length === 0) return { error: 'Enter at least one student name.' };
  if (!isFinite(r) || !isFinite(c) || r <= 0 || c <= 0) return { error: 'Enter valid rows and columns.' };
  const seats = r * c;
  const shuffled = shuffle(names);
  const grid = [];
  let idx = 0;
  for (let row = 0; row < r; row++) {
    const rowArr = [];
    for (let col = 0; col < c; col++) {
      rowArr.push(idx < shuffled.length ? shuffled[idx] : '—');
      idx++;
    }
    grid.push(rowArr);
  }
  const mismatch = names.length !== seats;
  const leftover = names.length > seats ? names.length - seats : 0;
  return { grid, r, c, seats, count: names.length, mismatch, leftover };
}

export default function ClassroomSeatingChartGenerator({ onResult, initialInputs, resultActions }) {
  const [studentNames, setStudentNames] = useState(initialInputs?.studentNames ?? '');
  const [rows, setRows] = useState(initialInputs?.rows ?? '');
  const [columns, setColumns] = useState(initialInputs?.columns ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ studentNames, rows, columns });
  const handleCalculate = () => calculate(() => computeSeating(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setStudentNames(SAMPLE.studentNames); setRows(SAMPLE.rows); setColumns(SAMPLE.columns);
    calculate(() => computeSeating(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeSeating({ studentNames: initialInputs.studentNames ?? '', rows: initialInputs.rows ?? '', columns: initialInputs.columns ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Seats': `${result.r}x${result.c}`, 'Students': String(result.count) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 space-y-4">
          <div>
            <label className={labelClass}>Student names (one per line)</label>
            <textarea value={studentNames} onChange={e => setStudentNames(e.target.value)} placeholder={'Ava\nLiam\nMia\nNoah'} className={textareaClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Rows</label>
              <input type="number" value={rows} onChange={e => setRows(e.target.value)} placeholder="3" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Columns</label>
              <input type="number" value={columns} onChange={e => setColumns(e.target.value)} placeholder="4" className={inputClass} />
            </div>
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            {result.mismatch && (
              <p className="text-xs text-amber-500 px-1">
                {result.leftover > 0 ? `${result.leftover} student(s) have no seat — increase rows/columns.` : `Not enough students to fill all ${result.seats} seats — empty seats shown as "—".`}
              </p>
            )}
            <div className="space-y-2">
              {result.grid.map((row, ri) => (
                <div key={ri} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${result.c}, minmax(0, 1fr))` }}>
                  {row.map((name, ci) => (
                    <div key={ci} className="rounded-lg bg-[var(--surface-2)] p-2 text-center text-xs font-medium text-[var(--fg)] truncate">{name}</div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter student names and grid size, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
