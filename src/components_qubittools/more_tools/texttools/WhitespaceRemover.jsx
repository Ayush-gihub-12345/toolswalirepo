import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const inputClass = 'input min-h-[160px] resize-y font-mono';

const SAMPLE = { text: '  Hello    World  \n\n\n  This   has   extra   spaces  \n\n' };

function computeClean({ text, removeBlankLines, collapseSpaces, trimLines }) {
  if (!text) return { error: 'Enter some text to clean.' };
  let lines = text.split('\n');
  if (trimLines) lines = lines.map(l => l.trim());
  if (collapseSpaces) lines = lines.map(l => l.replace(/[ \t]+/g, ' '));
  if (removeBlankLines) lines = lines.filter(l => l.trim().length > 0);
  const result = lines.join('\n');
  return { result, before: text.length, after: result.length };
}

export default function WhitespaceRemover({ onResult, initialInputs, resultActions }) {
  const [text, setText] = useState(initialInputs?.text ?? '');
  const [removeBlankLines, setRemoveBlankLines] = useState(initialInputs?.removeBlankLines ?? true);
  const [collapseSpaces, setCollapseSpaces] = useState(initialInputs?.collapseSpaces ?? true);
  const [trimLines, setTrimLines] = useState(initialInputs?.trimLines ?? true);
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ text, removeBlankLines, collapseSpaces, trimLines });
  const handleCalculate = () => calculate(() => computeClean(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setText(SAMPLE.text);
    calculate(() => computeClean({ ...SAMPLE, removeBlankLines, collapseSpaces, trimLines }));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeClean({ text: initialInputs.text ?? '', removeBlankLines: initialInputs.removeBlankLines ?? true, collapseSpaces: initialInputs.collapseSpaces ?? true, trimLines: initialInputs.trimLines ?? true }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Cleaned Text': result.result, 'Characters Removed': String(result.before - result.after) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-3 mt-4">
          <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Paste messy text here..." className={inputClass} />
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input type="checkbox" checked={trimLines} onChange={e => setTrimLines(e.target.checked)} className="w-4 h-4 rounded accent-[var(--tool)]" />
            <span className="text-sm text-[var(--fg)]">Trim leading/trailing spaces per line</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input type="checkbox" checked={collapseSpaces} onChange={e => setCollapseSpaces(e.target.checked)} className="w-4 h-4 rounded accent-[var(--tool)]" />
            <span className="text-sm text-[var(--fg)]">Collapse multiple spaces into one</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input type="checkbox" checked={removeBlankLines} onChange={e => setRemoveBlankLines(e.target.checked)} className="w-4 h-4 rounded accent-[var(--tool)]" />
            <span className="text-sm text-[var(--fg)]">Remove blank lines</span>
          </label>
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
              <span className="text-xs font-semibold text-[#16a34a]">-{result.before - result.after}</span>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="mb-2 text-sm text-muted">Cleaned text</p>
              <p className="text-sm text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.result}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Paste text, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
