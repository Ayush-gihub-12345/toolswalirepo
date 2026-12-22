import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const textareaClass = `${inputClass} min-h-[200px] resize-y font-mono`;

const SAMPLE = { json: '{\n  "id": 1,\n  "name": "Alice",\n  "active": true,\n  "tags": ["admin", "user"],\n  "address": { "city": "NYC", "zip": "10001" }\n}', interfaceName: 'RootObject' };

function toPascalCase(key) {
  return key.charAt(0).toUpperCase() + key.slice(1).replace(/[^a-zA-Z0-9]/g, '');
}

function inferType(value, keyName, nestedInterfaces) {
  if (value === null) return 'null';
  if (Array.isArray(value)) {
    if (value.length === 0) return 'any[]';
    return `${inferType(value[0], keyName, nestedInterfaces)}[]`;
  }
  if (typeof value === 'object') {
    const name = toPascalCase(keyName) || 'Nested';
    nestedInterfaces.push(buildInterface(value, name, nestedInterfaces));
    return name;
  }
  if (typeof value === 'number') return 'number';
  if (typeof value === 'boolean') return 'boolean';
  return 'string';
}

function buildInterface(obj, name, nestedInterfaces) {
  const lines = Object.entries(obj).map(([key, value]) => `  ${key}: ${inferType(value, key, nestedInterfaces)};`);
  return `interface ${name} {\n${lines.join('\n')}\n}`;
}

function computeInterface({ json, interfaceName }) {
  if (!json.trim()) return { error: 'Paste a JSON object to convert.' };
  let data;
  try {
    data = JSON.parse(json);
  } catch (err) {
    return { error: `Invalid JSON: ${err.message}` };
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return { error: 'Provide a single JSON object (not an array or primitive).' };
  const nested = [];
  const main = buildInterface(data, interfaceName || 'RootObject', nested);
  return { result: [main, ...nested].reverse().join('\n\n') };
}

export default function JsonToTypescriptInterfaceConverter({ onResult, initialInputs, resultActions }) {
  const [json, setJson] = useState(initialInputs?.json ?? '');
  const [interfaceName, setInterfaceName] = useState(initialInputs?.interfaceName ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ json, interfaceName });
  const handleCalculate = () => calculate(() => computeInterface(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setJson(SAMPLE.json); setInterfaceName(SAMPLE.interfaceName);
    calculate(() => computeInterface(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeInterface({ json: initialInputs.json ?? '', interfaceName: initialInputs.interfaceName ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'TypeScript Interfaces': result.result });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Interface name</label>
            <input type="text" value={interfaceName} onChange={e => setInterfaceName(e.target.value)} placeholder="RootObject" className={inputClass} />
          </div>
          <textarea value={json} onChange={e => setJson(e.target.value)} placeholder="Paste a sample JSON object..." className={textareaClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-4 max-h-96 overflow-y-auto">
            <p className="mb-2 text-sm text-muted">TypeScript</p>
            <pre className="text-xs text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.result}</pre>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Paste a JSON object, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
