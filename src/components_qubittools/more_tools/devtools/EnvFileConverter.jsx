import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[180px] resize-y font-mono';

const MODES = [{ key: 'env_to_json', label: '.env → JSON' }, { key: 'json_to_env', label: 'JSON → .env' }];
const SAMPLE = { mode: 'env_to_json', text: 'DATABASE_URL=postgres://localhost:5432/db\nAPI_KEY=abc123\nDEBUG=true' };

function computeEnvConvert({ mode, text }) {
  if (!text.trim()) return { error: 'Enter some data to convert.' };
  if (mode === 'env_to_json') {
    const obj = {};
    text.split('\n').forEach(line => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) return;
      const idx = trimmed.indexOf('=');
      if (idx === -1) return;
      const key = trimmed.slice(0, idx).trim();
      let value = trimmed.slice(idx + 1).trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
      obj[key] = value;
    });
    if (Object.keys(obj).length === 0) return { error: 'No KEY=VALUE pairs found.' };
    return { result: JSON.stringify(obj, null, 2) };
  }
  let data;
  try {
    data = JSON.parse(text);
  } catch (err) {
    return { error: `Invalid JSON: ${err.message}` };
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return { error: 'Provide a flat JSON object.' };
  const lines = Object.entries(data).map(([k, v]) => `${k}=${String(v)}`);
  return { result: lines.join('\n') };
}

export default function EnvFileConverter({ onResult, initialInputs, resultActions }) {
  const [mode, setMode] = useState(initialInputs?.mode || 'env_to_json');
  const [text, setText] = useState(initialInputs?.text ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeEnvConvert({ mode, text }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setMode(SAMPLE.mode); setText(SAMPLE.text);
    calculate(() => computeEnvConvert(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeEnvConvert({ mode: initialInputs.mode || 'env_to_json', text: initialInputs.text ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ mode, text }, { Result: result.result });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Direction" options={MODES} value={mode} onChange={setMode} />
          <textarea value={text} onChange={e => setText(e.target.value)} placeholder={mode === 'env_to_json' ? 'KEY=value' : '{ "KEY": "value" }'} className={textareaClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-4 max-h-96 overflow-y-auto">
            <p className="mb-2 text-sm text-muted">Result</p>
            <pre className="text-xs text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.result}</pre>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter data, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
