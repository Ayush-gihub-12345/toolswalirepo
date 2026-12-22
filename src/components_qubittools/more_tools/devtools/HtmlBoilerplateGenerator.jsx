import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { title: 'My Page', description: 'A short description of my page.', includeViewport: true };

function computeBoilerplate({ title, description, includeViewport }) {
  if (!title.trim()) return { error: 'Enter a page title.' };
  const result = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />${includeViewport ? '\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />' : ''}
  <meta name="description" content="${description.trim()}" />
  <title>${title.trim()}</title>
</head>
<body>
</body>
</html>`;
  return { result };
}

export default function HtmlBoilerplateGenerator({ onResult, initialInputs, resultActions }) {
  const [title, setTitle] = useState(initialInputs?.title ?? '');
  const [description, setDescription] = useState(initialInputs?.description ?? '');
  const [includeViewport, setIncludeViewport] = useState(initialInputs?.includeViewport ?? true);
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ title, description, includeViewport });
  const handleCalculate = () => calculate(() => computeBoilerplate(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setTitle(SAMPLE.title); setDescription(SAMPLE.description); setIncludeViewport(SAMPLE.includeViewport);
    calculate(() => computeBoilerplate(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeBoilerplate({ title: initialInputs.title ?? '', description: initialInputs.description ?? '', includeViewport: initialInputs.includeViewport ?? true }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { HTML: result.result });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Page title</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="My Page" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Meta description</label>
            <input type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="A short description of my page." className={inputClass} />
          </div>
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input type="checkbox" checked={includeViewport} onChange={e => setIncludeViewport(e.target.checked)} className="w-4 h-4 rounded accent-[var(--tool)]" />
            <span className="text-sm text-[var(--fg)]">Include responsive viewport meta tag</span>
          </label>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-4">
            <p className="mb-2 text-sm text-muted">HTML boilerplate</p>
            <pre className="text-xs text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.result}</pre>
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
