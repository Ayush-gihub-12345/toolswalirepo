import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[160px] resize-y font-mono';

const SAMPLE = { html: '<div class="post"><h1>Hello <b>World</b></h1><p>This is a <a href="#">sample</a> paragraph.</p></div>' };

const ENTITY_MAP = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&apos;': "'", '&nbsp;': ' ' };

function computeStrip({ html }) {
  if (!html.trim()) return { error: 'Paste some HTML to clean.' };
  const tagCount = (html.match(/<[^>]+>/g) || []).length;
  let text = html.replace(/<[^>]+>/g, ' ');
  text = text.replace(/&amp;|&lt;|&gt;|&quot;|&#39;|&apos;|&nbsp;/g, m => ENTITY_MAP[m]);
  text = text.replace(/[ \t]+/g, ' ').replace(/\n\s*\n\s*/g, '\n\n').trim();
  return { text, tagCount };
}

export default function RemoveHtmlTags({ onResult, initialInputs, resultActions }) {
  const [html, setHtml] = useState(initialInputs?.html ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeStrip({ html }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setHtml(SAMPLE.html);
    calculate(() => computeStrip(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeStrip({ html: initialInputs.html ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ html }, { 'Plain Text': result.text, 'Tags Removed': String(result.tagCount) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <textarea value={html} onChange={e => setHtml(e.target.value)} placeholder="Paste HTML markup here..." className={textareaClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Tags removed</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.tagCount}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="mb-2 text-sm text-muted">Plain text</p>
              <p className="text-sm text-[var(--fg)] whitespace-pre-wrap break-words">{result.text}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Paste HTML, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
