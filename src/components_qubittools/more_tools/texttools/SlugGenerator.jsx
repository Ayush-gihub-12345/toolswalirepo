import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { title: 'How to Build a SaaS Product in 2026!', separator: '-' };

function computeSlug({ title, separator }) {
  if (!title.trim()) return { error: 'Enter a title to slugify.' };
  const sep = separator || '-';
  const slug = title
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, sep);
  return { slug, length: slug.length };
}

export default function SlugGenerator({ onResult, initialInputs, resultActions }) {
  const [title, setTitle] = useState(initialInputs?.title ?? '');
  const [separator, setSeparator] = useState(initialInputs?.separator || '-');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeSlug({ title, separator }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setTitle(SAMPLE.title); setSeparator(SAMPLE.separator);
    calculate(() => computeSlug(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeSlug({ title: initialInputs.title ?? '', separator: initialInputs.separator || '-' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ title, separator }, { Slug: result.slug, Length: `${result.length} characters` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Title / text</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="How to Build a SaaS Product in 2026!" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Separator</label>
            <div className="flex flex-wrap gap-2">
              {['-', '_'].map(s => (
                <button key={s} type="button" onClick={() => setSeparator(s)} className="pill" data-active={!!(separator === s)}>
                  {s === '-' ? 'Hyphen (-)' : 'Underscore (_)'}
                </button>
              ))}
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
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="mb-2 text-sm text-muted">URL slug</p>
              <p className="text-lg font-bold text-[var(--fg)] font-mono break-all">{result.slug}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Length</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.length} characters</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a title, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
