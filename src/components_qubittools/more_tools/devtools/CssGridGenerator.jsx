import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { columns: '3', rows: '2', gap: '16' };

function computeGrid({ columns, rows, gap }) {
  const c = Math.round(Number(columns));
  const r = Math.round(Number(rows));
  if (!columns || isNaN(c) || c <= 0) return { error: 'Enter a number of columns.' };
  if (!rows || isNaN(r) || r <= 0) return { error: 'Enter a number of rows.' };
  const css = `display: grid;\ngrid-template-columns: repeat(${c}, 1fr);\ngrid-template-rows: repeat(${r}, 1fr);\ngap: ${gap || 0}px;`;
  return { css, columns: c, rows: r, gap };
}

export default function CssGridGenerator({ onResult, initialInputs, resultActions }) {
  const [columns, setColumns] = useState(initialInputs?.columns ?? '');
  const [rows, setRows] = useState(initialInputs?.rows ?? '');
  const [gap, setGap] = useState(initialInputs?.gap ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ columns, rows, gap });
  const handleCalculate = () => calculate(() => computeGrid(buildArgs()));
  const handleEnter = e => { if (e.key === 'Enter') handleCalculate(); };
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setColumns(SAMPLE.columns); setRows(SAMPLE.rows); setGap(SAMPLE.gap);
    calculate(() => computeGrid(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeGrid({ columns: initialInputs.columns ?? '', rows: initialInputs.rows ?? '', gap: initialInputs.gap ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { CSS: result.css });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Columns</label>
              <input type="number" min="1" value={columns} onChange={e => setColumns(e.target.value)} onKeyDown={handleEnter} placeholder="3" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Rows</label>
              <input type="number" min="1" value={rows} onChange={e => setRows(e.target.value)} onKeyDown={handleEnter} placeholder="2" className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Gap (px)</label>
            <input type="number" min="0" value={gap} onChange={e => setGap(e.target.value)} onKeyDown={handleEnter} placeholder="16" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-4 h-32">
              <div className="h-full w-full" style={{ display: 'grid', gridTemplateColumns: `repeat(${result.columns}, 1fr)`, gridTemplateRows: `repeat(${result.rows}, 1fr)`, gap: `${result.gap || 0}px` }}>
                {Array.from({ length: result.columns * result.rows }).map((_, i) => (
                  <div key={i} className="rounded-lg bg-[color-mix(in_srgb,var(--tool)_60%,transparent)]" />
                ))}
              </div>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="mb-2 text-sm text-muted">CSS</p>
              <pre className="text-sm text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.css}</pre>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Set your grid options, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
