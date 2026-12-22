import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[160px] resize-y font-mono';
const SAMPLE = { books: 'Calculus Vol 1, 89.99\nOrganic Chemistry, 145.50\nIntro to Psychology, 62.00\nWorld History Reader, 38.75' };

function computeCost({ books }) {
  const lines = String(books || '').split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length === 0) return { error: 'Enter at least one book as "BookName, Price".' };
  const rows = [];
  for (const line of lines) {
    const idx = line.lastIndexOf(',');
    if (idx === -1) return { error: `Could not parse line: "${line}". Use "BookName, Price".` };
    const name = line.slice(0, idx).trim();
    const price = Number(line.slice(idx + 1).trim());
    if (!name || !isFinite(price) || price < 0) return { error: `Invalid price on line: "${line}".` };
    rows.push({ name, price });
  }
  const total = rows.reduce((s, r) => s + r.price, 0);
  const average = total / rows.length;
  return { rows, total, average };
}

export default function TextbookCostCalculator({ onResult, initialInputs, resultActions, curSymbol = '$' }) {
  const [books, setBooks] = useState(initialInputs?.books ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ books });
  const handleCalculate = () => calculate(() => computeCost(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setBooks(SAMPLE.books);
    calculate(() => computeCost(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeCost({ books: initialInputs.books ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Total Cost': `${curSymbol}${result.total.toFixed(2)}`, 'Books': String(result.rows.length) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Books (one per line: BookName, Price)</label>
          <textarea value={books} onChange={e => setBooks(e.target.value)} placeholder={'Calculus Vol 1, 89.99\nOrganic Chemistry, 145.50'} className={textareaClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="text-sm text-muted mb-1">Total cost</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{curSymbol}{result.total.toFixed(2)}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Books</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.rows.length}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Average price</p>
                <p className="text-lg font-bold text-[var(--fg)]">{curSymbol}{result.average.toFixed(2)}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your textbooks and prices, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
