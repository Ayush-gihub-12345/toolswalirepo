import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const textareaClass = `${inputClass} min-h-[120px] resize-y font-mono`;

const SAMPLE = { fields: 'id:number\nname:string\nemail:email\nactive:boolean', count: '3' };
const FIRST_NAMES = ['Alice', 'Bob', 'Carla', 'David', 'Elena', 'Farid', 'Grace', 'Hiro'];
const WORDS = ['lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing'];

function fakeValue(type, index) {
  switch (type.trim().toLowerCase()) {
    case 'number': return index + 1;
    case 'boolean': return index % 2 === 0;
    case 'email': return `${FIRST_NAMES[index % FIRST_NAMES.length].toLowerCase()}@example.com`;
    case 'name': return FIRST_NAMES[index % FIRST_NAMES.length];
    case 'date': return new Date(Date.now() - index * 86400000).toISOString().split('T')[0];
    case 'string':
    default:
      return `${WORDS[index % WORDS.length]} ${WORDS[(index + 1) % WORDS.length]}`;
  }
}

function computeLoremJson({ fields, count }) {
  const n = Math.round(Number(count));
  if (!count || isNaN(n) || n <= 0) return { error: 'Enter how many records to generate.' };
  if (n > 50) return { error: 'Try 50 or fewer records.' };
  const parsed = fields.split('\n').map(line => line.split(':').map(s => s.trim())).filter(([k]) => k);
  if (parsed.length === 0) return { error: 'Define at least one field as name:type.' };
  const records = Array.from({ length: n }, (_, i) => Object.fromEntries(parsed.map(([key, type]) => [key, fakeValue(type || 'string', i)])));
  return { result: JSON.stringify(records, null, 2) };
}

export default function LoremJsonGenerator({ onResult, initialInputs, resultActions }) {
  const [fields, setFields] = useState(initialInputs?.fields ?? '');
  const [count, setCount] = useState(initialInputs?.count ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ fields, count });
  const handleCalculate = () => calculate(() => computeLoremJson(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setFields(SAMPLE.fields); setCount(SAMPLE.count);
    calculate(() => computeLoremJson(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeLoremJson({ fields: initialInputs.fields ?? '', count: initialInputs.count ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Mock JSON': result.result });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Fields (name:type, one per line)</label>
            <textarea value={fields} onChange={e => setFields(e.target.value)} placeholder={'id:number\nname:string\nemail:email\nactive:boolean'} className={textareaClass} />
            <p className="text-xs text-muted mt-1">Supported types: string, number, boolean, email, name, date</p>
          </div>
          <div>
            <label className={labelClass}>Number of records</label>
            <input type="number" min="1" max="50" value={count} onChange={e => setCount(e.target.value)} placeholder="3" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-4 max-h-96 overflow-y-auto">
            <p className="mb-2 text-sm text-muted">Mock JSON data</p>
            <pre className="text-xs text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.result}</pre>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Define your fields, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
