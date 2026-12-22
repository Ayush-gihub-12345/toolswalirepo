import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const UNITS = [
  { key: 'paragraphs', label: 'Paragraphs' },
  { key: 'sentences', label: 'Sentences' },
  { key: 'words', label: 'Words' },
];

const WORDS = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum'.split(' ');

const SAMPLE = { unit: 'paragraphs', count: '3' };

function randomWord() {
  return WORDS[Math.floor(Math.random() * WORDS.length)];
}
function makeSentence(minWords = 6, maxWords = 14) {
  const n = minWords + Math.floor(Math.random() * (maxWords - minWords));
  const words = Array.from({ length: n }, randomWord);
  const s = words.join(' ');
  return s.charAt(0).toUpperCase() + s.slice(1) + '.';
}
function makeParagraph(sentenceCount = 5) {
  return Array.from({ length: sentenceCount }, () => makeSentence()).join(' ');
}

function computeLorem({ unit, count }) {
  const n = Math.round(Number(count));
  if (!count || isNaN(n) || n <= 0) return { error: 'Enter how many to generate.' };
  if (n > 100) return { error: 'Try 100 or fewer.' };

  let text;
  if (unit === 'words') text = Array.from({ length: n }, randomWord).join(' ');
  else if (unit === 'sentences') text = Array.from({ length: n }, () => makeSentence()).join(' ');
  else text = Array.from({ length: n }, () => makeParagraph()).join('\n\n');

  text = text.charAt(0).toUpperCase() + text.slice(1);
  return { text, wordCount: text.split(/\s+/).length };
}

export default function LoremIpsumGenerator({ onResult, initialInputs, resultActions }) {
  const [unit, setUnit] = useState(initialInputs?.unit || 'paragraphs');
  const [count, setCount] = useState(initialInputs?.count || '3');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeLorem({ unit, count }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setUnit(SAMPLE.unit); setCount(SAMPLE.count);
    calculate(() => computeLorem(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeLorem({ unit: initialInputs.unit || 'paragraphs', count: initialInputs.count || '3' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ unit, count }, { 'Generated Text': result.text, 'Word Count': String(result.wordCount) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Generate by" options={UNITS} value={unit} onChange={setUnit} />
          <div>
            <label className={labelClass}>Count</label>
            <input type="number" min="1" max="100" value={count} onChange={e => setCount(e.target.value)} placeholder="3" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-5">
            <p className="mb-2 text-sm text-muted">Generated Text ({result.wordCount} words)</p>
            <p className="text-sm text-[var(--fg)] whitespace-pre-wrap break-words leading-relaxed">{result.text}</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Set a count, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
