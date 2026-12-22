import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { wordCount: '4', separator: '-', capitalize: true, includeNumber: true };

const WORDLIST = [
  'apple', 'river', 'cloud', 'tiger', 'stone', 'bridge', 'forest', 'meadow', 'planet', 'shadow',
  'garden', 'harbor', 'island', 'jungle', 'castle', 'desert', 'ocean', 'valley', 'summit', 'canyon',
  'falcon', 'dragon', 'phoenix', 'wizard', 'knight', 'rocket', 'comet', 'nebula', 'galaxy', 'crystal',
  'thunder', 'breeze', 'flame', 'frost', 'marble', 'copper', 'silver', 'golden', 'velvet', 'amber',
  'coral', 'jasper', 'willow', 'maple', 'cedar', 'orchid', 'lotus', 'jasmine', 'saffron', 'cinnamon',
  'harmony', 'melody', 'rhythm', 'echo', 'whisper', 'journey', 'voyage', 'horizon', 'compass', 'anchor',
  'lantern', 'candle', 'ember', 'spark', 'blaze', 'glacier', 'tundra', 'prairie', 'savanna', 'reef',
];

function computePassphrase({ wordCount, separator, capitalize, includeNumber }) {
  const n = Math.round(Number(wordCount));
  if (!wordCount || isNaN(n) || n < 2 || n > 8) return { error: 'Choose between 2 and 8 words.' };
  const words = [];
  for (let i = 0; i < n; i++) {
    let word = WORDLIST[Math.floor(Math.random() * WORDLIST.length)];
    if (capitalize) word = word.charAt(0).toUpperCase() + word.slice(1);
    words.push(word);
  }
  const sep = separator || '-';
  let passphrase = words.join(sep);
  if (includeNumber) passphrase += sep + String(Math.floor(Math.random() * 90) + 10);
  return { passphrase, entropy: Math.round(n * Math.log2(WORDLIST.length) + (includeNumber ? Math.log2(90) : 0)) };
}

export default function PassphraseGenerator({ onResult, initialInputs, resultActions }) {
  const [wordCount, setWordCount] = useState(initialInputs?.wordCount ?? '');
  const [separator, setSeparator] = useState(initialInputs?.separator ?? '');
  const [capitalize, setCapitalize] = useState(initialInputs?.capitalize ?? true);
  const [includeNumber, setIncludeNumber] = useState(initialInputs?.includeNumber ?? true);
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ wordCount, separator, capitalize, includeNumber });
  const handleCalculate = () => calculate(() => computePassphrase(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setWordCount(SAMPLE.wordCount); setSeparator(SAMPLE.separator); setCapitalize(SAMPLE.capitalize); setIncludeNumber(SAMPLE.includeNumber);
    calculate(() => computePassphrase(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computePassphrase({ wordCount: initialInputs.wordCount ?? '', separator: initialInputs.separator ?? '', capitalize: initialInputs.capitalize ?? true, includeNumber: initialInputs.includeNumber ?? true }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { Passphrase: result.passphrase, 'Estimated Entropy': `${result.entropy} bits` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Word count</label>
              <input type="number" min="2" max="8" value={wordCount} onChange={e => setWordCount(e.target.value)} placeholder="4" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Separator</label>
              <input type="text" value={separator} onChange={e => setSeparator(e.target.value)} placeholder="-" className={inputClass} />
            </div>
          </div>
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input type="checkbox" checked={capitalize} onChange={e => setCapitalize(e.target.checked)} className="w-4 h-4 rounded accent-[var(--tool)]" />
            <span className="text-sm text-[var(--fg)]">Capitalize each word</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input type="checkbox" checked={includeNumber} onChange={e => setIncludeNumber(e.target.checked)} className="w-4 h-4 rounded accent-[var(--tool)]" />
            <span className="text-sm text-[var(--fg)]">Append a random number</span>
          </label>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="mb-2 text-sm text-muted">Passphrase</p>
              <p className="text-xl font-bold text-[var(--fg)] font-mono break-all">{result.passphrase}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Estimated entropy</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.entropy} bits</p>
            </div>
            <p className="text-xs text-muted px-1">Click Calculate again for a new random passphrase.</p>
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
