import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[180px] resize-y font-mono';

const MODES = [
  { key: 'minify', label: 'Minify', hint: 'Remove whitespace and comments' },
  { key: 'beautify', label: 'Beautify', hint: 'Add indentation and line breaks' },
];

const SAMPLE = { mode: 'beautify', html: '<div class="card"><h2>Title</h2><p>Some text goes here.</p><ul><li>One</li><li>Two</li></ul></div>' };
const SELF_CLOSING = new Set(['br', 'hr', 'img', 'input', 'meta', 'link', 'area', 'base', 'col', 'embed', 'source', 'track', 'wbr']);

function minifyHtml(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .replace(/\s+/g, ' ')
    .trim();
}

function beautifyHtml(html) {
  const clean = html.replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><').trim();
  const tokens = clean.match(/<[^>]+>|[^<]+/g) || [];
  let depth = 0;
  const lines = [];
  for (const token of tokens) {
    const text = token.trim();
    if (!text) continue;
    if (/^<\/[a-zA-Z]/.test(text)) {
      depth = Math.max(depth - 1, 0);
      lines.push(`${'  '.repeat(depth)}${text}`);
    } else if (/^<[a-zA-Z]/.test(text)) {
      lines.push(`${'  '.repeat(depth)}${text}`);
      const tagName = text.match(/^<([a-zA-Z0-9]+)/)?.[1]?.toLowerCase();
      const isSelfClosing = text.endsWith('/>') || (tagName && SELF_CLOSING.has(tagName));
      if (!isSelfClosing) depth++;
    } else {
      lines.push(`${'  '.repeat(depth)}${text}`);
    }
  }
  return lines.join('\n');
}

function computeHtml({ mode, html }) {
  if (!html.trim()) return { error: 'Paste some HTML to format.' };
  const result = mode === 'minify' ? minifyHtml(html) : beautifyHtml(html);
  return { result, before: html.length, after: result.length };
}

export default function HtmlMinifierBeautifier({ onResult, initialInputs, resultActions }) {
  const [mode, setMode] = useState(initialInputs?.mode || 'beautify');
  const [html, setHtml] = useState(initialInputs?.html ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeHtml({ mode, html }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setMode(SAMPLE.mode); setHtml(SAMPLE.html);
    calculate(() => computeHtml(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeHtml({ mode: initialInputs.mode || 'beautify', html: initialInputs.html ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ mode, html }, { Result: result.result, 'Size Change': `${result.before} → ${result.after} chars` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Mode" options={MODES} value={mode} onChange={setMode} />
          <textarea value={html} onChange={e => setHtml(e.target.value)} placeholder="Paste your HTML here..." className={textareaClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-4 flex items-center justify-between">
              <span className="text-xs text-muted">Characters: {result.before} → {result.after}</span>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4 max-h-96 overflow-y-auto">
              <p className="mb-2 text-sm text-muted">Result</p>
              <pre className="text-xs text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.result}</pre>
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
