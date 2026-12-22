import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[200px] resize-y font-mono';

const MODES = [
  { key: 'csv_to_tsv', label: 'CSV → TSV' },
  { key: 'tsv_to_csv', label: 'TSV → CSV' },
];

const SAMPLE = { mode: 'csv_to_tsv', text: 'name,age,city\nAlice,30,New York\nBob,25,Chicago' };

function parseDelimited(text, delimiter) {
  return text.trim().split(/\r?\n/).map(line => line.split(delimiter));
}

function computeConvert({ mode, text }) {
  if (!text.trim()) return { error: 'Paste some delimited data to convert.' };
  const fromDelim = mode === 'csv_to_tsv' ? ',' : '\t';
  const toDelim = mode === 'csv_to_tsv' ? '\t' : ',';
  const rows = parseDelimited(text, fromDelim);
  const result = rows.map(row => row.join(toDelim)).join('\n');
  return { result, rowCount: rows.length };
}

export default function CsvToTsvConverter({ onResult, initialInputs, resultActions }) {
  const [mode, setMode] = useState(initialInputs?.mode || 'csv_to_tsv');
  const [text, setText] = useState(initialInputs?.text ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeConvert({ mode, text }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setMode(SAMPLE.mode); setText(SAMPLE.text);
    calculate(() => computeConvert(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeConvert({ mode: initialInputs.mode || 'csv_to_tsv', text: initialInputs.text ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ mode, text }, { Result: result.result, Rows: String(result.rowCount) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Direction" options={MODES} value={mode} onChange={setMode} />
          <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Paste your delimited data here..." className={textareaClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-4 max-h-96 overflow-y-auto">
            <p className="mb-2 text-sm text-muted">Result ({result.rowCount} rows)</p>
            <pre className="text-xs text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.result}</pre>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Paste your data, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
