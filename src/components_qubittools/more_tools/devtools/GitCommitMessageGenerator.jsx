import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const textareaClass = `${inputClass} min-h-[90px] resize-y`;

const TYPES = [
  { key: 'feat', label: 'feat', hint: 'A new feature' }, { key: 'fix', label: 'fix', hint: 'A bug fix' },
  { key: 'docs', label: 'docs', hint: 'Documentation only' }, { key: 'style', label: 'style', hint: 'Formatting, no code change' },
  { key: 'refactor', label: 'refactor', hint: 'Code change, no feature/fix' }, { key: 'test', label: 'test', hint: 'Adding or fixing tests' },
  { key: 'chore', label: 'chore', hint: 'Build process or tooling' },
];

const SAMPLE = { type: 'feat', scope: 'auth', description: 'add password reset flow', body: '', breaking: false };

function computeCommit({ type, scope, description, body, breaking }) {
  if (!description.trim()) return { error: 'Enter a short description of the change.' };
  const scopePart = scope.trim() ? `(${scope.trim()})` : '';
  const breakingMark = breaking ? '!' : '';
  const header = `${type}${scopePart}${breakingMark}: ${description.trim()}`;
  const lines = [header];
  if (body.trim()) lines.push('', body.trim());
  if (breaking) lines.push('', `BREAKING CHANGE: ${description.trim()}`);
  return { result: lines.join('\n') };
}

export default function GitCommitMessageGenerator({ onResult, initialInputs, resultActions }) {
  const [type, setType] = useState(initialInputs?.type || 'feat');
  const [scope, setScope] = useState(initialInputs?.scope ?? '');
  const [description, setDescription] = useState(initialInputs?.description ?? '');
  const [body, setBody] = useState(initialInputs?.body ?? '');
  const [breaking, setBreaking] = useState(initialInputs?.breaking || false);
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ type, scope, description, body, breaking });
  const handleCalculate = () => calculate(() => computeCommit(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setType(SAMPLE.type); setScope(SAMPLE.scope); setDescription(SAMPLE.description); setBody(SAMPLE.body); setBreaking(SAMPLE.breaking);
    calculate(() => computeCommit(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeCommit({ type: initialInputs.type || 'feat', scope: initialInputs.scope ?? '', description: initialInputs.description ?? '', body: initialInputs.body ?? '', breaking: initialInputs.breaking || false }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Commit Message': result.result });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <OptionDropdown label="Type" options={TYPES} value={type} onChange={setType} />
            <div>
              <label className={labelClass}>Scope (optional)</label>
              <input type="text" value={scope} onChange={e => setScope(e.target.value)} placeholder="auth" className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Short description</label>
            <input type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="add password reset flow" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Body (optional)</label>
            <textarea value={body} onChange={e => setBody(e.target.value)} placeholder="More detail about the change..." className={textareaClass} />
          </div>
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input type="checkbox" checked={breaking} onChange={e => setBreaking(e.target.checked)} className="w-4 h-4 rounded accent-[var(--tool)]" />
            <span className="text-sm text-[var(--fg)]">Breaking change</span>
          </label>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-4">
            <p className="mb-2 text-sm text-muted">Commit message</p>
            <pre className="text-sm text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.result}</pre>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Describe your change, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
