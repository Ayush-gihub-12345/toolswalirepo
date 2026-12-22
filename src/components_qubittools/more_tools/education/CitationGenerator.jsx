import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const STYLES = [{ key: 'apa', label: 'APA' }, { key: 'mla', label: 'MLA' }];
const SAMPLE = { style: 'apa', author: 'Smith, Jane', title: 'The Art of Learning', source: 'Penguin Books', year: '2019', url: '' };

function computeCitation({ style, author, title, source, year, url }) {
  if (!author || !title) return { error: 'Enter at least an author and title.' };
  let citation;
  if (style === 'apa') {
    citation = `${author}. (${year || 'n.d.'}). ${title}. ${source ? source + '. ' : ''}${url || ''}`.trim();
  } else {
    citation = `${author}. "${title}." ${source ? source + ', ' : ''}${year || 'n.d.'}${url ? ', ' + url : ''}.`;
  }
  return { citation: citation.replace(/\s+/g, ' ').trim() };
}

export default function CitationGenerator({ onResult, initialInputs, resultActions }) {
  const [style, setStyle] = useState(initialInputs?.style || 'apa');
  const [author, setAuthor] = useState(initialInputs?.author ?? '');
  const [title, setTitle] = useState(initialInputs?.title ?? '');
  const [source, setSource] = useState(initialInputs?.source ?? '');
  const [year, setYear] = useState(initialInputs?.year ?? '');
  const [url, setUrl] = useState(initialInputs?.url ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ style, author, title, source, year, url });
  const handleCalculate = () => calculate(() => computeCitation(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setStyle(SAMPLE.style); setAuthor(SAMPLE.author); setTitle(SAMPLE.title); setSource(SAMPLE.source); setYear(SAMPLE.year); setUrl(SAMPLE.url);
    calculate(() => computeCitation(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeCitation({ style: initialInputs.style || 'apa', author: initialInputs.author ?? '', title: initialInputs.title ?? '', source: initialInputs.source ?? '', year: initialInputs.year ?? '', url: initialInputs.url ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Citation': result.citation });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 space-y-4">
          <OptionDropdown label="Citation style" options={STYLES} value={style} onChange={setStyle} />
          <div>
            <label className={labelClass}>Author (Last, First)</label>
            <input type="text" value={author} onChange={e => setAuthor(e.target.value)} placeholder="Smith, Jane" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Title</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="The Art of Learning" className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Source / publisher</label>
              <input type="text" value={source} onChange={e => setSource(e.target.value)} placeholder="Penguin Books" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Year</label>
              <input type="text" value={year} onChange={e => setYear(e.target.value)} placeholder="2019" className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>URL (optional)</label>
            <input type="text" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://example.com" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-5">
            <p className="text-sm text-muted mb-2">{style.toUpperCase()} Citation</p>
            <p className="text-sm text-[var(--fg)] leading-relaxed select-all">{result.citation}</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter source details, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
