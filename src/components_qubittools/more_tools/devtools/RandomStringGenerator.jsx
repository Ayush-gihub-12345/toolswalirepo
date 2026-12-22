import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const CHARSETS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{}',
};

const SAMPLE = { length: '32', uppercase: true, lowercase: true, numbers: true, symbols: false, count: '3' };

function randomChar(pool) {
  return pool[Math.floor(Math.random() * pool.length)];
}

function computeRandomString({ length, uppercase, lowercase, numbers, symbols, count }) {
  const len = Math.round(Number(length));
  const n = Math.round(Number(count));
  if (!length || isNaN(len) || len < 4 || len > 256) return { error: 'Choose a length between 4 and 256 characters.' };
  if (!count || isNaN(n) || n <= 0 || n > 20) return { error: 'Choose how many strings to generate (1-20).' };
  let pool = '';
  if (uppercase) pool += CHARSETS.uppercase;
  if (lowercase) pool += CHARSETS.lowercase;
  if (numbers) pool += CHARSETS.numbers;
  if (symbols) pool += CHARSETS.symbols;
  if (!pool) return { error: 'Select at least one character set.' };
  const strings = Array.from({ length: n }, () => Array.from({ length: len }, () => randomChar(pool)).join(''));
  return { strings };
}

export default function RandomStringGenerator({ onResult, initialInputs, resultActions }) {
  const [length, setLength] = useState(initialInputs?.length ?? '');
  const [uppercase, setUppercase] = useState(initialInputs?.uppercase ?? true);
  const [lowercase, setLowercase] = useState(initialInputs?.lowercase ?? true);
  const [numbers, setNumbers] = useState(initialInputs?.numbers ?? true);
  const [symbols, setSymbols] = useState(initialInputs?.symbols ?? false);
  const [count, setCount] = useState(initialInputs?.count ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ length, uppercase, lowercase, numbers, symbols, count });
  const handleCalculate = () => calculate(() => computeRandomString(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setLength(SAMPLE.length); setUppercase(SAMPLE.uppercase); setLowercase(SAMPLE.lowercase);
    setNumbers(SAMPLE.numbers); setSymbols(SAMPLE.symbols); setCount(SAMPLE.count);
    calculate(() => computeRandomString(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeRandomString({
      length: initialInputs.length ?? '', uppercase: initialInputs.uppercase ?? true, lowercase: initialInputs.lowercase ?? true,
      numbers: initialInputs.numbers ?? true, symbols: initialInputs.symbols ?? false, count: initialInputs.count ?? '',
    }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { Strings: result.strings.join(' | ') });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Length</label>
              <input type="number" min="4" max="256" value={length} onChange={e => setLength(e.target.value)} placeholder="32" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>How many</label>
              <input type="number" min="1" max="20" value={count} onChange={e => setCount(e.target.value)} placeholder="3" className={inputClass} />
            </div>
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" checked={uppercase} onChange={e => setUppercase(e.target.checked)} className="w-4 h-4 rounded accent-[var(--tool)]" />
              <span className="text-sm text-[var(--fg)]">Uppercase (A-Z)</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" checked={lowercase} onChange={e => setLowercase(e.target.checked)} className="w-4 h-4 rounded accent-[var(--tool)]" />
              <span className="text-sm text-[var(--fg)]">Lowercase (a-z)</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" checked={numbers} onChange={e => setNumbers(e.target.checked)} className="w-4 h-4 rounded accent-[var(--tool)]" />
              <span className="text-sm text-[var(--fg)]">Numbers (0-9)</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" checked={symbols} onChange={e => setSymbols(e.target.checked)} className="w-4 h-4 rounded accent-[var(--tool)]" />
              <span className="text-sm text-[var(--fg)]">Symbols (!@#$...)</span>
            </label>
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-4 max-h-96 overflow-y-auto">
            <div className="flex items-center gap-2 mb-3">
              <p className="text-sm text-muted">Generated Strings ({result.strings.length})</p>
            </div>
            <div className="space-y-1.5">
              {result.strings.map((s, i) => (
                <p key={i} className="text-sm text-[var(--fg)] font-mono break-all rounded-lg bg-[var(--surface-2)] px-3 py-2">{s}</p>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Set your options, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
