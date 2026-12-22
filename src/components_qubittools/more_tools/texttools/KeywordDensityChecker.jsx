import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const textareaClass = `${inputClass} min-h-[160px] resize-y font-mono`;

const SAMPLE = { text: 'Our free online calculator helps you calculate results fast. This calculator is simple, accurate, and the best calculator for everyday use. Try our calculator today.', keyword: 'calculator' };

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function computeDensity({ text, keyword }) {
  if (!text.trim()) return { error: 'Enter some text to analyze.' };
  if (!keyword.trim()) return { error: 'Enter a keyword or phrase to check.' };
  const words = text.trim().split(/\s+/).filter(Boolean);
  const re = new RegExp(`\\b${escapeRegExp(keyword.trim())}\\b`, 'gi');
  const occurrences = (text.match(re) || []).length;
  const keywordWordCount = keyword.trim().split(/\s+/).length;
  const density = words.length > 0 ? (occurrences * keywordWordCount / words.length) * 100 : 0;
  let verdict = 'Good density';
  if (density === 0) verdict = 'Keyword not found';
  else if (density < 0.5) verdict = 'Low — consider using it more';
  else if (density > 3) verdict = 'High — may look like keyword stuffing';
  return { occurrences, totalWords: words.length, density, verdict };
}

export default function KeywordDensityChecker({ onResult, initialInputs, resultActions }) {
  const [text, setText] = useState(initialInputs?.text ?? '');
  const [keyword, setKeyword] = useState(initialInputs?.keyword ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ text, keyword });
  const handleCalculate = () => calculate(() => computeDensity(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setText(SAMPLE.text); setKeyword(SAMPLE.keyword);
    calculate(() => computeDensity(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeDensity({ text: initialInputs.text ?? '', keyword: initialInputs.keyword ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Density': `${result.density.toFixed(2)}%`, 'Occurrences': String(result.occurrences), 'Verdict': result.verdict });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Paste your article or content here..." className={textareaClass} />
          <div>
            <label className={labelClass}>Target keyword or phrase</label>
            <input type="text" value={keyword} onChange={e => setKeyword(e.target.value)} placeholder="calculator" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Keyword density</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.density.toFixed(2)}%</p>
              <p className="text-sm text-muted mt-1">{result.verdict}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Occurrences</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.occurrences}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Total words</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.totalWords}</p>
              </div>
            </div>
            <p className="text-xs text-muted px-1">SEO guidance typically targets 0.5%-2.5% keyword density for natural-sounding content.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter content and a keyword, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
