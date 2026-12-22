import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const textareaClass = `${inputClass} min-h-[100px] resize-y font-mono`;

const METHODS = [
  { key: 'GET', label: 'GET' }, { key: 'POST', label: 'POST' }, { key: 'PUT', label: 'PUT' },
  { key: 'PATCH', label: 'PATCH' }, { key: 'DELETE', label: 'DELETE' },
];

const SAMPLE = { method: 'POST', url: 'https://api.example.com/users', headers: 'Content-Type: application/json\nAuthorization: Bearer TOKEN', body: '{\n  "name": "Alice"\n}' };

function computeCurl({ method, url, headers, body }) {
  if (!url.trim()) return { error: 'Enter a URL.' };
  const lines = [`curl -X ${method} \\`, `  "${url.trim()}"`];
  headers.split('\n').map(h => h.trim()).filter(Boolean).forEach(h => {
    lines.push(` \\\n  -H "${h}"`);
  });
  if (body.trim() && method !== 'GET') {
    const escaped = body.trim().replace(/'/g, "'\\''");
    lines.push(` \\\n  -d '${escaped}'`);
  }
  return { result: lines.join('').replace(/\n  /g, '\n  ') };
}

export default function CurlCommandGenerator({ onResult, initialInputs, resultActions }) {
  const [method, setMethod] = useState(initialInputs?.method || 'GET');
  const [url, setUrl] = useState(initialInputs?.url ?? '');
  const [headers, setHeaders] = useState(initialInputs?.headers ?? '');
  const [body, setBody] = useState(initialInputs?.body ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ method, url, headers, body });
  const handleCalculate = () => calculate(() => computeCurl(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setMethod(SAMPLE.method); setUrl(SAMPLE.url); setHeaders(SAMPLE.headers); setBody(SAMPLE.body);
    calculate(() => computeCurl(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeCurl({ method: initialInputs.method || 'GET', url: initialInputs.url ?? '', headers: initialInputs.headers ?? '', body: initialInputs.body ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'curl Command': result.result });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-3 gap-3">
            <OptionDropdown label="Method" options={METHODS} value={method} onChange={setMethod} />
            <div className="col-span-2">
              <label className={labelClass}>URL</label>
              <input type="text" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://api.example.com/users" className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Headers (one per line)</label>
            <textarea value={headers} onChange={e => setHeaders(e.target.value)} placeholder={'Content-Type: application/json\nAuthorization: Bearer TOKEN'} className={textareaClass} />
          </div>
          <div>
            <label className={labelClass}>Body (JSON, optional)</label>
            <textarea value={body} onChange={e => setBody(e.target.value)} placeholder='{"name": "Alice"}' className={textareaClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-4">
            <p className="mb-2 text-sm text-muted">curl Command</p>
            <pre className="text-xs text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.result}</pre>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a URL, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
