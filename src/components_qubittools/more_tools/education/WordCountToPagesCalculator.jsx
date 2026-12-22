import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const FORMATS = [
  { key: 'double-12pt', label: 'Double-spaced, 12pt (~275 words/page)' },
  { key: 'single-12pt', label: 'Single-spaced, 12pt (~550 words/page)' },
];
const WORDS_PER_PAGE = { 'double-12pt': 275, 'single-12pt': 550 };
const SAMPLE = { wordCount: '2500', format: 'double-12pt' };

function computePages({ wordCount, format }) {
  const w = Number(wordCount);
  if (!isFinite(w) || w <= 0) return { error: 'Enter a word count.' };
  const perPage = WORDS_PER_PAGE[format] || 275;
  const pages = w / perPage;
  return { pages, wholePages: Math.ceil(pages), perPage };
}

export default function WordCountToPagesCalculator({ onResult, initialInputs, resultActions }) {
  const [wordCount, setWordCount] = useState(initialInputs?.wordCount ?? '');
  const [format, setFormat] = useState(initialInputs?.format || 'double-12pt');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ wordCount, format });
  const handleCalculate = () => calculate(() => computePages(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setWordCount(SAMPLE.wordCount); setFormat(SAMPLE.format);
    calculate(() => computePages(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computePages({ wordCount: initialInputs.wordCount ?? '', format: initialInputs.format || 'double-12pt' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Pages': `${result.pages.toFixed(1)} (${result.wholePages} rounded up)` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 space-y-4">
          <div>
            <label className={labelClass}>Word count</label>
            <input type="number" value={wordCount} onChange={e => setWordCount(e.target.value)} placeholder="2500" className={inputClass} />
          </div>
          <OptionDropdown label="Format" options={FORMATS} value={format} onChange={setFormat} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="text-sm text-muted mb-1">Pages</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.pages.toFixed(1)}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Rounded up to whole pages</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.wholePages}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a word count, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
