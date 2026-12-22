import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[160px] resize-y font-mono';

const MODES = [
  { key: 'encode', label: 'Encode', hint: 'Text → HTML entities' },
  { key: 'decode', label: 'Decode', hint: 'HTML entities → Text' },
];

const SAMPLE = { mode: 'encode', text: '<div class="box">Tom & Jerry\'s "great" day</div>' };

const ENCODE_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const DECODE_MAP = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&apos;': "'", '&nbsp;': ' ' };

function encode(text) {
  return text.replace(/[&<>"']/g, c => ENCODE_MAP[c]);
}
function decode(text) {
  return text.replace(/&amp;|&lt;|&gt;|&quot;|&#39;|&apos;|&nbsp;/g, m => DECODE_MAP[m]);
}

function computeEntities({ mode, text }) {
  if (!text) return { error: 'Enter some text.' };
  return { result: mode === 'encode' ? encode(text) : decode(text) };
}

export default function HtmlEntityEncoder({ onResult, initialInputs, resultActions }) {
  const [mode, setMode] = useState(initialInputs?.mode || 'encode');
  const [text, setText] = useState(initialInputs?.text ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeEntities({ mode, text }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setMode(SAMPLE.mode); setText(SAMPLE.text);
    calculate(() => computeEntities(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeEntities({ mode: initialInputs.mode || 'encode', text: initialInputs.text ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ mode, text }, { Result: result.result });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Mode" options={MODES} value={mode} onChange={setMode} />
          <textarea value={text} onChange={e => setText(e.target.value)} placeholder='<div class="box">Text & symbols</div>' className={textareaClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-5">
            <p className="mb-2 text-sm text-muted">Result</p>
            <p className="text-sm text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.result}</p>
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
