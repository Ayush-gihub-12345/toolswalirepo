import React, { useEffect, useState } from 'react';
import { Lock } from "../icons.jsx";
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { username: 'admin', password: 'secret123' };

function computeAuthHeader({ username, password }) {
  if (!username) return { error: 'Enter a username.' };
  const encoded = btoa(`${username}:${password}`);
  return { header: `Authorization: Basic ${encoded}`, encoded };
}

export default function HttpBasicAuthGenerator({ onResult, initialInputs, resultActions }) {
  const [username, setUsername] = useState(initialInputs?.username ?? '');
  const [password, setPassword] = useState(initialInputs?.password ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ username, password });
  const handleCalculate = () => calculate(() => computeAuthHeader(buildArgs()));
  const handleEnter = e => { if (e.key === 'Enter') handleCalculate(); };
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setUsername(SAMPLE.username); setPassword(SAMPLE.password);
    calculate(() => computeAuthHeader(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeAuthHeader({ username: initialInputs.username ?? '', password: initialInputs.password ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Authorization Header': result.header });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Username</label>
            <input type="text" value={username} onChange={e => setUsername(e.target.value)} onKeyDown={handleEnter} placeholder="admin" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Password</label>
            <input type="text" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={handleEnter} placeholder="secret123" className={`${inputClass} font-mono`} />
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
              <p className="text-xs text-muted mb-1">Base64 (user:pass)</p>
              <p className="text-sm font-mono text-[var(--fg)] break-all">{result.encoded}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <div className="flex items-center gap-2 mb-2">
                <Lock className="w-4 h-4 text-[var(--tool)]" />
                <p className="text-sm text-muted">Authorization header</p>
              </div>
              <p className="text-sm font-mono text-[var(--fg)] break-all">{result.header}</p>
            </div>
            <p className="text-xs text-muted px-1">Basic auth encodes credentials, it does not encrypt them — only use it over HTTPS.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter credentials, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
