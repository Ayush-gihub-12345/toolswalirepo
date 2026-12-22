import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[140px] resize-y font-mono';

const MODES = [
  { key: 'encode', label: 'Text to Morse', hint: 'Letters and numbers → dots and dashes' },
  { key: 'decode', label: 'Morse to Text', hint: 'Dots and dashes → letters and numbers' },
];

const SAMPLE = { mode: 'encode', text: 'SOS HELLO WORLD' };

const MORSE_MAP = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....',
  I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.',
  Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..',
  0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-',
  5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..',
};
const REVERSE_MAP = Object.fromEntries(Object.entries(MORSE_MAP).map(([k, v]) => [v, k]));

function computeMorse({ mode, text }) {
  if (!text.trim()) return { error: 'Enter some text.' };
  if (mode === 'encode') {
    const result = text.toUpperCase().split(' ').map(word =>
      word.split('').map(ch => MORSE_MAP[ch] || '').filter(Boolean).join(' ')
    ).join(' / ');
    return { result };
  }
  const words = text.trim().split(/\s*\/\s*/);
  const result = words.map(word =>
    word.trim().split(/\s+/).map(code => REVERSE_MAP[code] || '').join('')
  ).join(' ');
  if (!result.trim()) return { error: 'Could not decode — check your Morse code format (use spaces between letters, / between words).' };
  return { result };
}

export default function TextToMorseCode({ onResult, initialInputs, resultActions }) {
  const [mode, setMode] = useState(initialInputs?.mode || 'encode');
  const [text, setText] = useState(initialInputs?.text ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeMorse({ mode, text }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setMode(SAMPLE.mode); setText(SAMPLE.text);
    calculate(() => computeMorse(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeMorse({ mode: initialInputs.mode || 'encode', text: initialInputs.text ?? '' }));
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
          <textarea value={text} onChange={e => setText(e.target.value)} placeholder={mode === 'encode' ? 'SOS HELLO WORLD' : '... --- ... / .... . .-.. .-.. ---'} className={textareaClass} />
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
