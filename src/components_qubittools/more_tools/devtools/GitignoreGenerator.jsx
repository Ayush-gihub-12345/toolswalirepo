import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const TEMPLATES = {
  Node: ['node_modules/', 'npm-debug.log*', 'yarn-error.log', '.env', 'dist/', 'build/'],
  Python: ['__pycache__/', '*.pyc', '.venv/', 'venv/', '*.egg-info/', '.pytest_cache/'],
  React: ['node_modules/', 'build/', '.env.local', '.DS_Store', 'coverage/'],
  Java: ['*.class', 'target/', '.gradle/', 'build/', '*.jar'],
  macOS: ['.DS_Store', '.AppleDouble', '.LSOverride'],
  Windows: ['Thumbs.db', 'desktop.ini', '$RECYCLE.BIN/'],
  VSCode: ['.vscode/*', '!.vscode/extensions.json'],
  Java_ignore_alias: [],
};

const OPTIONS = ['Node', 'React', 'Python', 'Java', 'macOS', 'Windows', 'VSCode'];
const SAMPLE = { selected: ['Node', 'React', 'macOS'] };

function computeGitignore({ selected }) {
  if (!selected || selected.length === 0) return { error: 'Select at least one platform or language.' };
  const sections = selected.map(name => `# ${name}\n${(TEMPLATES[name] || []).join('\n')}`);
  return { result: sections.join('\n\n') };
}

export default function GitignoreGenerator({ onResult, initialInputs, resultActions }) {
  const [selected, setSelected] = useState(initialInputs?.selected || []);
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ selected });
  const handleCalculate = () => calculate(() => computeGitignore(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setSelected(SAMPLE.selected);
    calculate(() => computeGitignore(SAMPLE));
  };
  const toggle = (name) => setSelected(prev => prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]);

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeGitignore({ selected: initialInputs.selected || [] }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { '.gitignore': result.result });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <label className="mb-2 block text-sm font-medium text-[var(--fg)]">Languages / platforms</label>
          <div className="flex flex-wrap gap-2">
            {OPTIONS.map(name => (
              <button
                key={name}
                type="button"
                onClick={() => toggle(name)}
                className="pill" data-active={!!(selected.includes(name))}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-4 max-h-96 overflow-y-auto">
            <p className="mb-2 text-sm text-muted">.gitignore</p>
            <pre className="text-xs text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.result}</pre>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Select platforms, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
