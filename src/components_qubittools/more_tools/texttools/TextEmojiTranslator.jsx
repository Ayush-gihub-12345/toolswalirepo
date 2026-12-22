import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[140px] resize-y font-mono';

const SAMPLE = { text: 'I love pizza and coffee, it makes me so happy! My dog and cat are the best, and I love watching the sun and stars at night.' };

const EMOJI_MAP = {
  love: '❤️', happy: '😊', sad: '😢', fire: '🔥', star: '⭐', stars: '✨', sun: '☀️', moon: '🌙',
  dog: '🐶', cat: '🐱', pizza: '🍕', coffee: '☕', money: '💰', party: '🎉', music: '🎵',
  heart: '❤️', laugh: '😂', cry: '😭', angry: '😠', cool: '😎', smile: '😊', kiss: '😘',
  rain: '🌧️', snow: '❄️', beach: '🏖️', ocean: '🌊', mountain: '⛰️', tree: '🌳', flower: '🌸',
  book: '📖', phone: '📱', computer: '💻', car: '🚗', plane: '✈️', rocket: '🚀', gift: '🎁',
  cake: '🎂', beer: '🍺', wine: '🍷', pizza2: '🍕', burger: '🍔', taco: '🌮', ice: '🧊',
  king: '👑', queen: '👑', crown: '👑', diamond: '💎', gold: '🥇', win: '🏆', trophy: '🏆',
  eyes: '👀', hands: '🙌', thumbsup: '👍', clap: '👏', pray: '🙏', wink: '😉',
  dead: '💀', ghost: '👻', alien: '👽', robot: '🤖', zombie: '🧟', devil: '😈', angel: '😇',
};

function computeEmoji({ text }) {
  if (!text.trim()) return { error: 'Enter some text to emojify.' };
  let replacements = 0;
  const result = text.replace(/\b[a-zA-Z]+\b/g, word => {
    const emoji = EMOJI_MAP[word.toLowerCase()];
    if (!emoji) return word;
    replacements++;
    return `${word} ${emoji}`;
  });
  return { result, replacements };
}

export default function TextEmojiTranslator({ onResult, initialInputs, resultActions }) {
  const [text, setText] = useState(initialInputs?.text ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeEmoji({ text }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setText(SAMPLE.text);
    calculate(() => computeEmoji(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeEmoji({ text: initialInputs.text ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ text }, { 'Emojified Text': result.result, 'Words Replaced': String(result.replacements) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Type or paste your text here..." className={textareaClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Words replaced</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.replacements}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="mb-2 text-sm text-muted">Emojified text</p>
              <p className="text-sm text-[var(--fg)] whitespace-pre-wrap break-words leading-relaxed">{result.result}</p>
            </div>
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
