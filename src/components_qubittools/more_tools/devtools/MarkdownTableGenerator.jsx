import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { headers: 'Name, Role, Location', rows: 'Alice, Engineer, NYC\nBob, Designer, Chicago' };

function computeTable({ headers, rows }) {
  const headerList = headers.split(',').map(h => h.trim()).filter(Boolean);
  if (headerList.length === 0) return { error: 'Enter at least one column header.' };
  const rowLines = rows.split('\n').map(r => r.trim()).filter(Boolean);
  const md = [
    `| ${headerList.join(' | ')} |`,
    `| ${headerList.map(() => '---').join(' | ')} |`,
    ...rowLines.map(line => {
      const cells = line.split(',').map(c => c.trim());
      while (cells.length < headerList.length) cells.push('');
      return `| ${cells.slice(0, headerList.length).join(' | ')} |`;
    }),
  ].join('\n');
  return { result: md };
}

export default function MarkdownTableGenerator({ onResult, initialInputs, resultActions }) {
  const [headers, setHeaders] = useState(initialInputs?.headers ?? '');
  const [rows, setRows] = useState(initialInputs?.rows ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ headers, rows });
  const handleCalculate = () => calculate(() => computeTable(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setHeaders(SAMPLE.headers); setRows(SAMPLE.rows);
    calculate(() => computeTable(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeTable({ headers: initialInputs.headers ?? '', rows: initialInputs.rows ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Markdown Table': result.result });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Column headers (comma-separated)</label>
            <input type="text" value={headers} onChange={e => setHeaders(e.target.value)} placeholder="Name, Role, Location" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Rows (one per line, comma-separated values)</label>
            <textarea value={rows} onChange={e => setRows(e.target.value)} placeholder={'Alice, Engineer, NYC\nBob, Designer, Chicago'} className={`${inputClass} min-h-[140px] resize-y font-mono`} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-4">
            <p className="mb-2 text-sm text-muted">Markdown table</p>
            <pre className="text-xs text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.result}</pre>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter headers and rows, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
