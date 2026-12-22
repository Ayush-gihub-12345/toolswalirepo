import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const textareaClass = `${inputClass} min-h-[160px] resize-y font-mono`;

const SAMPLE = { text: 'This is a long line of text that needs to be wrapped so that no single line exceeds a fixed character width, which is useful for code comments, terminals, and plain text emails.', width: '40' };

function wrapLine(line, width) {
  if (line.length === 0) return [''];
  const words = line.split(' ');
  const out = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > width && current) {
      out.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) out.push(current);
  return out;
}

function computeWrap({ text, width }) {
  if (!text) return { error: 'Enter some text to wrap.' };
  const n = Math.round(Number(width));
  if (!width || isNaN(n) || n < 10) return { error: 'Enter a line width of at least 10 characters.' };
  const wrapped = text.split('\n').flatMap(line => wrapLine(line, n)).join('\n');
  const lineCount = wrapped.split('\n').length;
  return { wrapped, lineCount, width: n };
}

export default function WordWrapTool({ onResult, initialInputs, resultActions }) {
  const [text, setText] = useState(initialInputs?.text ?? '');
  const [width, setWidth] = useState(initialInputs?.width ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ text, width });
  const handleCalculate = () => calculate(() => computeWrap(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setText(SAMPLE.text); setWidth(SAMPLE.width);
    calculate(() => computeWrap(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeWrap({ text: initialInputs.text ?? '', width: initialInputs.width ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Wrapped Text': result.wrapped, 'Line Count': String(result.lineCount) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Paste your text here..." className={textareaClass} />
          <div>
            <label className={labelClass}>Line width (characters)</label>
            <input type="number" min="10" value={width} onChange={e => setWidth(e.target.value)} placeholder="40" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Lines</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.lineCount}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="mb-2 text-sm text-muted">Wrapped Text (max {result.width} chars/line)</p>
              <p className="text-sm text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.wrapped}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter text and a width, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
