import React, { useEffect, useState } from 'react';
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { labelClass } from '../ui/field-styles.js';

const inputClass = 'input font-mono';

const SAMPLE = { password: 'Tr0ub4dor&3xample' };

const COMMON = ['password', '123456', 'qwerty', 'letmein', 'admin', 'welcome', 'abc123', 'password1'];

function computeStrength({ password }) {
  if (!password) return { error: 'Enter a password to check.' };

  const checks = {
    length12: password.length >= 12,
    length8: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    digit: /[0-9]/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
    notCommon: !COMMON.includes(password.toLowerCase()),
    noRepeat: !/(.)\1{2,}/.test(password),
  };

  let score = 0;
  if (checks.length8) score++;
  if (checks.length12) score++;
  if (checks.upper) score++;
  if (checks.lower) score++;
  if (checks.digit) score++;
  if (checks.symbol) score++;
  if (checks.notCommon) score++;
  if (checks.noRepeat) score++;

  const pct = (score / 8) * 100;
  let label = 'Very Weak', color = '#ef4444';
  if (pct >= 90) { label = 'Very Strong'; color = '#10b981'; }
  else if (pct >= 70) { label = 'Strong'; color = '#84cc16'; }
  else if (pct >= 50) { label = 'Moderate'; color = '#f59e0b'; }
  else if (pct >= 25) { label = 'Weak'; color = '#f97316'; }

  const charsetSize = (checks.lower ? 26 : 0) + (checks.upper ? 26 : 0) + (checks.digit ? 10 : 0) + (checks.symbol ? 32 : 0);
  const entropy = charsetSize > 0 ? Math.round(password.length * Math.log2(charsetSize)) : 0;

  return { pct, label, color, checks, entropy, length: password.length };
}

export default function PasswordStrengthCalculator({ onResult, initialInputs, resultActions }) {
  const [password, setPassword] = useState(initialInputs?.password ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeStrength({ password }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setPassword(SAMPLE.password);
    calculate(() => computeStrength(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeStrength({ password: initialInputs.password ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ password: '•'.repeat(password.length) }, { Strength: result.label, 'Entropy (bits)': String(result.entropy), Length: `${result.length} characters` });
  }, [result]);

  const CHECK_LABELS = [
    ['length8', 'At least 8 characters'],
    ['length12', 'At least 12 characters'],
    ['upper', 'Contains uppercase letter'],
    ['lower', 'Contains lowercase letter'],
    ['digit', 'Contains a number'],
    ['symbol', 'Contains a symbol'],
    ['notCommon', 'Not a common password'],
    ['noRepeat', 'No repeated character runs'],
  ];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Password</label>
            <input type="text" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter a password to test" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <p className="text-sm text-muted">Strength</p>
                </div>
                <span className="text-xs font-semibold px-3 py-1.5 rounded-full" style={{ backgroundColor: `${result.color}20`, color: result.color }}>{result.label}</span>
              </div>
              <div className="h-2 rounded-full bg-[var(--surface-2)] overflow-hidden mb-1">
                <div className="h-full rounded-full duration-300" style={{ width: `${result.pct}%`, backgroundColor: result.color }} />
              </div>
              <p className="text-xs text-muted">{result.entropy} bits of entropy · {result.length} characters</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4 space-y-2">
              {CHECK_LABELS.map(([key, label]) => (
                <div key={key} className="flex items-center justify-between text-sm">
                  <span className="text-muted">{label}</span>
                  <span className={result.checks[key] ? 'text-emerald-500' : 'text-muted'}>{result.checks[key] ? '✓' : '—'}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a password, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
