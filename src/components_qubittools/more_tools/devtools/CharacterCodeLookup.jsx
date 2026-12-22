import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass } from '../ui/field-styles.js';

const SAMPLE = { char: '€' };

function computeCharCode({ char }) {
  if (!char) return { error: 'Enter a character.' };
  const first = [...char][0];
  const code = first.codePointAt(0);
  const utf8 = [...new TextEncoder().encode(first)].map(b => b.toString(16).padStart(2, '0').toUpperCase()).join(' ');
  return {
    char: first,
    decimal: code,
    hex: `U+${code.toString(16).toUpperCase().padStart(4, '0')}`,
    htmlEntity: `&#${code};`,
    htmlHexEntity: `&#x${code.toString(16).toUpperCase()};`,
    utf8,
  };
}

export default function CharacterCodeLookup({ onResult, initialInputs, resultActions }) {
  const [char, setChar] = useState(initialInputs?.char ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeCharCode({ char }));
  const handleEnter = e => { if (e.key === 'Enter') handleCalculate(); };
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setChar(SAMPLE.char);
    calculate(() => computeCharCode(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeCharCode({ char: initialInputs.char ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ char }, { Character: result.char, 'Unicode': result.hex, Decimal: String(result.decimal), 'HTML Entity': result.htmlEntity, 'UTF-8 Bytes': result.utf8 });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <input type="text" value={char} onChange={e => setChar(e.target.value)} onKeyDown={handleEnter} placeholder="€" className={`${inputClass} text-2xl text-center`} maxLength={4} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-6 text-center">
              <p className="text-5xl font-extrabold text-[var(--tool)] mb-2">{result.char}</p>
              <div className="flex items-center justify-center gap-2">
                <p className="text-sm font-semibold text-[var(--tool)]">{result.hex}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Decimal</p>
                <p className="text-sm font-bold text-[var(--fg)] tabular-nums">{result.decimal}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">UTF-8 bytes</p>
                <p className="text-sm font-bold text-[var(--fg)] tabular-nums">{result.utf8}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">HTML entity</p>
                <p className="text-sm font-bold text-[var(--fg)] tabular-nums">{result.htmlEntity}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">HTML hex entity</p>
                <p className="text-sm font-bold text-[var(--fg)] tabular-nums">{result.htmlHexEntity}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a character, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
