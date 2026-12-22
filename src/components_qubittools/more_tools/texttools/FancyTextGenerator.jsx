import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass } from '../ui/field-styles.js';

const SAMPLE = { text: 'QubitTools' };

function mapChar(ch, { upperBase, lowerBase, digitBase, exceptions }) {
  if (exceptions && exceptions[ch]) return exceptions[ch];
  const code = ch.codePointAt(0);
  if (upperBase !== undefined && code >= 65 && code <= 90) return String.fromCodePoint(upperBase + (code - 65));
  if (lowerBase !== undefined && code >= 97 && code <= 122) return String.fromCodePoint(lowerBase + (code - 97));
  if (digitBase !== undefined && code >= 48 && code <= 57) return String.fromCodePoint(digitBase + (code - 48));
  return ch;
}

const DOUBLE_STRUCK_EXCEPTIONS = { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' };
const CIRCLED_EXCEPTIONS = { 0: '⓪' };

function transform(text, opts) {
  return [...text].map(ch => mapChar(ch, opts)).join('');
}

function fullwidth(text) {
  return [...text].map(ch => {
    if (ch === ' ') return '　';
    const code = ch.codePointAt(0);
    return code >= 0x21 && code <= 0x7E ? String.fromCodePoint(code + 0xFEE0) : ch;
  }).join('');
}

function italic(text) {
  return [...text].map(ch => {
    if (ch === 'h') return 'ℎ';
    const code = ch.codePointAt(0);
    if (code >= 65 && code <= 90) return String.fromCodePoint(0x1D434 + (code - 65));
    if (code >= 97 && code <= 122) return String.fromCodePoint(0x1D44E + (code - 97));
    return ch;
  }).join('');
}

function circled(text) {
  return [...text].map(ch => {
    if (CIRCLED_EXCEPTIONS[ch]) return CIRCLED_EXCEPTIONS[ch];
    const code = ch.codePointAt(0);
    if (code >= 49 && code <= 57) return String.fromCodePoint(0x2460 + (code - 49));
    if (code >= 65 && code <= 90) return String.fromCodePoint(0x24B6 + (code - 65));
    if (code >= 97 && code <= 122) return String.fromCodePoint(0x24D0 + (code - 97));
    return ch;
  }).join('');
}

function computeFancy({ text }) {
  if (!text.trim()) return { error: 'Enter some text to stylize.' };
  return {
    Bold: transform(text, { upperBase: 0x1D400, lowerBase: 0x1D41A, digitBase: 0x1D7CE }),
    Italic: italic(text),
    'Bold Italic': transform(text, { upperBase: 0x1D468, lowerBase: 0x1D482 }),
    'Double-Struck': transform(text, { upperBase: 0x1D538, lowerBase: 0x1D552, digitBase: 0x1D7D8, exceptions: DOUBLE_STRUCK_EXCEPTIONS }),
    Monospace: transform(text, { upperBase: 0x1D670, lowerBase: 0x1D68A, digitBase: 0x1D7F6 }),
    Circled: circled(text),
    Fullwidth: fullwidth(text),
  };
}

export default function FancyTextGenerator({ onResult, initialInputs, resultActions }) {
  const [text, setText] = useState(initialInputs?.text ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeFancy({ text }));
  const handleEnter = e => { if (e.key === 'Enter') handleCalculate(); };
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setText(SAMPLE.text);
    calculate(() => computeFancy(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeFancy({ text: initialInputs.text ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ text }, result);
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <input type="text" value={text} onChange={e => setText(e.target.value)} onKeyDown={handleEnter} placeholder="QubitTools" className={inputClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 px-1">
              <p className="text-sm text-muted">Fancy Styles — Tap to Copy</p>
            </div>
            {Object.entries(result).map(([label, value]) => (
              <button
                type="button"
                key={label}
                onClick={() => navigator.clipboard?.writeText(value)}
                className="w-full rounded-xl bg-[var(--surface-2)] p-3 text-left hover:bg-[var(--surface-2)] transition-colors"
                title="Click to copy"
              >
                <p className="text-sm text-muted font-semibold mb-1">{label}</p>
                <p className="text-sm text-[var(--fg)] break-words">{value}</p>
              </button>
            ))}
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter text, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
