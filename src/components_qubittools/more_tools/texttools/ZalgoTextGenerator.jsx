import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass } from '../ui/field-styles.js';

const INTENSITIES = [
  { key: 'low', label: 'Low', hint: 'A light glitch effect' },
  { key: 'medium', label: 'Medium', hint: 'A noticeable glitch effect' },
  { key: 'high', label: 'High', hint: 'Maximum chaos' },
];

const SAMPLE = { text: 'QubitTools', intensity: 'medium' };

const MARKS_UP = ['̍', '̎', '̄', '̅', '̿', '̑', '̆', '̐', '͒', '͗', '͑', '̇', '̈', '̊', '͂', '̓', '̈́', '͊', '͋', '͌'];
const MARKS_DOWN = ['̖', '̗', '̘', '̙', '̜', '̝', '̞', '̟', '̠', '̤', '̥', '̦', '̩', '̪', '̫', '̬', '̭', '̮', '̯', '̰'];
const MARKS_MID = ['̕', '̛', '̀', '́', '͘', '̡', '̢', '̧', '̨', '̴', '̵', '̶', '̷', '̸'];

const INTENSITY_COUNTS = { low: 2, medium: 5, high: 10 };

function randomMark(pool) {
  return pool[Math.floor(Math.random() * pool.length)];
}

function zalgofy(text, intensity) {
  const count = INTENSITY_COUNTS[intensity] || 5;
  return [...text].map(ch => {
    if (ch === ' ' || ch === '\n') return ch;
    let out = ch;
    for (let i = 0; i < count; i++) out += randomMark(MARKS_UP);
    for (let i = 0; i < count; i++) out += randomMark(MARKS_DOWN);
    for (let i = 0; i < Math.ceil(count / 2); i++) out += randomMark(MARKS_MID);
    return out;
  }).join('');
}

function computeZalgo({ text, intensity }) {
  if (!text.trim()) return { error: 'Enter some text to corrupt.' };
  return { result: zalgofy(text, intensity) };
}

export default function ZalgoTextGenerator({ onResult, initialInputs, resultActions }) {
  const [text, setText] = useState(initialInputs?.text ?? '');
  const [intensity, setIntensity] = useState(initialInputs?.intensity || 'medium');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeZalgo({ text, intensity }));
  const handleEnter = e => { if (e.key === 'Enter') handleCalculate(); };
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setText(SAMPLE.text); setIntensity(SAMPLE.intensity);
    calculate(() => computeZalgo(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeZalgo({ text: initialInputs.text ?? '', intensity: initialInputs.intensity || 'medium' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ text, intensity }, { 'Zalgo Text': result.result });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <input type="text" value={text} onChange={e => setText(e.target.value)} onKeyDown={handleEnter} placeholder="QubitTools" className={inputClass} />
          <OptionDropdown label="Intensity" options={INTENSITIES} value={intensity} onChange={setIntensity} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-5">
            <p className="mb-2 text-sm text-muted">Zalgo text</p>
            <p className="text-lg text-[var(--fg)] break-words leading-loose">{result.result}</p>
            <p className="text-xs text-muted mt-3">Click Calculate again for a new random glitch pattern.</p>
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
