import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[160px] resize-y font-mono';

const SAMPLE = { csv: 'name,age,city\nAlice,30,New York\nBob,25,Chicago' };

function parseCsvLine(line) {
  const fields = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') { current += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else current += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ',') { fields.push(current); current = ''; }
    else current += ch;
  }
  fields.push(current);
  return fields;
}

function computeMarkdownTable({ csv }) {
  if (!csv.trim()) return { error: 'Paste some CSV to convert.' };
  const lines = csv.trim().split(/\r?\n/);
  if (lines.length < 2) return { error: 'CSV needs a header row plus at least one data row.' };
  const rows = lines.map(parseCsvLine);
  const [header, ...body] = rows;
  const md = [
    `| ${header.join(' | ')} |`,
    `| ${header.map(() => '---').join(' | ')} |`,
    ...body.map(row => `| ${row.join(' | ')} |`),
  ].join('\n');
  return { result: md, rowCount: body.length };
}

export default function CsvToMarkdownTableConverter({ onResult, initialInputs, resultActions }) {
  const [csv, setCsv] = useState(initialInputs?.csv ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeMarkdownTable({ csv }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setCsv(SAMPLE.csv);
    calculate(() => computeMarkdownTable(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeMarkdownTable({ csv: initialInputs.csv ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ csv }, { 'Markdown Table': result.result, Rows: String(result.rowCount) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <textarea value={csv} onChange={e => setCsv(e.target.value)} placeholder="Paste your CSV here (with a header row)..." className={textareaClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-4 max-h-96 overflow-y-auto">
            <p className="mb-2 text-sm text-muted">Markdown table</p>
            <pre className="text-xs text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.result}</pre>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Paste CSV, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
