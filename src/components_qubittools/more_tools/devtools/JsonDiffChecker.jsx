import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { labelClass } from '../ui/field-styles.js';

const textareaClass = 'input min-h-[140px] resize-y font-mono';

const SAMPLE = {
  jsonA: '{\n  "name": "QubitTools",\n  "version": "1.0",\n  "active": true\n}',
  jsonB: '{\n  "name": "QubitTools",\n  "version": "2.0",\n  "active": true,\n  "beta": false\n}',
};

function diffObjects(a, b, path = '') {
  const diffs = [];
  const keys = new Set([...(a && typeof a === 'object' ? Object.keys(a) : []), ...(b && typeof b === 'object' ? Object.keys(b) : [])]);
  for (const key of keys) {
    const fullPath = path ? `${path}.${key}` : key;
    const inA = a && typeof a === 'object' && key in a;
    const inB = b && typeof b === 'object' && key in b;
    if (!inA) { diffs.push({ path: fullPath, type: 'added', value: b[key] }); continue; }
    if (!inB) { diffs.push({ path: fullPath, type: 'removed', value: a[key] }); continue; }
    const valA = a[key];
    const valB = b[key];
    if (typeof valA === 'object' && valA !== null && typeof valB === 'object' && valB !== null && !Array.isArray(valA) && !Array.isArray(valB)) {
      diffs.push(...diffObjects(valA, valB, fullPath));
    } else if (JSON.stringify(valA) !== JSON.stringify(valB)) {
      diffs.push({ path: fullPath, type: 'changed', from: valA, to: valB });
    }
  }
  return diffs;
}

function computeDiff({ jsonA, jsonB }) {
  if (!jsonA.trim() || !jsonB.trim()) return { error: 'Enter both JSON documents to compare.' };
  let a, b;
  try {
    a = JSON.parse(jsonA);
  } catch {
    return { error: 'JSON A is not valid — check for syntax errors.' };
  }
  try {
    b = JSON.parse(jsonB);
  } catch {
    return { error: 'JSON B is not valid — check for syntax errors.' };
  }
  const diffs = diffObjects(a, b);
  return { diffs, count: diffs.length };
}

export default function JsonDiffChecker({ onResult, initialInputs, resultActions }) {
  const [jsonA, setJsonA] = useState(initialInputs?.jsonA ?? '');
  const [jsonB, setJsonB] = useState(initialInputs?.jsonB ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeDiff({ jsonA, jsonB }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setJsonA(SAMPLE.jsonA); setJsonB(SAMPLE.jsonB);
    calculate(() => computeDiff(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeDiff({ jsonA: initialInputs.jsonA ?? '', jsonB: initialInputs.jsonB ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ jsonA, jsonB }, {
      'Differences Found': String(result.count),
      Differences: result.diffs.map(d => `${d.path}: ${d.type}`).join(', '),
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>JSON A</label>
            <textarea value={jsonA} onChange={e => setJsonA(e.target.value)} placeholder="Paste the first JSON document..." className={textareaClass} />
          </div>
          <div>
            <label className={labelClass}>JSON B</label>
            <textarea value={jsonB} onChange={e => setJsonB(e.target.value)} placeholder="Paste the second JSON document..." className={textareaClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <p className="text-sm text-muted">Differences</p>
              </div>
              <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${result.count === 0 ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'}`}>
                {result.count} found
              </span>
            </div>
            {result.count === 0 ? (
              <p className="text-sm text-muted text-center py-4">No differences — both JSON documents are equivalent.</p>
            ) : (
              <div className="space-y-1.5 max-h-96 overflow-y-auto">
                {result.diffs.map((d, i) => (
                  <div key={i} className="rounded-lg bg-[var(--surface-2)] p-3 text-xs">
                    <p className="tabular-nums font-semibold text-[var(--fg)] mb-1">{d.path}</p>
                    {d.type === 'added' && <p className="text-[#16a34a]">+ added: {JSON.stringify(d.value)}</p>}
                    {d.type === 'removed' && <p className="text-red-500">- removed: {JSON.stringify(d.value)}</p>}
                    {d.type === 'changed' && (
                      <>
                        <p className="text-red-500">- {JSON.stringify(d.from)}</p>
                        <p className="text-[#16a34a]">+ {JSON.stringify(d.to)}</p>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Paste two JSON documents, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
