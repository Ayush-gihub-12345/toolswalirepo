import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const textareaClass = `${inputClass} min-h-[180px] resize-y font-mono`;

const SAMPLE = {
  text: 'Text summarization is the process of condensing a piece of text into a shorter version while keeping its most important information. There are two main approaches: extractive summarization, which selects existing sentences from the source text, and abstractive summarization, which generates new sentences to capture the meaning. Extractive methods are simpler and run entirely in a browser without any external service, since they only need to score and rank sentences already present in the text. This makes them well suited for a privacy-friendly tool that never uploads your content anywhere. Longer articles benefit the most from summarization, since readers can quickly decide whether the full piece is worth their time.',
  sentenceCount: '3',
};

const STOPWORDS = new Set(['a', 'an', 'the', 'and', 'or', 'but', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'to', 'of', 'in', 'on', 'at', 'for', 'with', 'as', 'by', 'that', 'this', 'it', 'its', 'from', 'which', 'their', 'they', 'them', 'these', 'those', 'has', 'have', 'had', 'not', 'no', 'so', 'if', 'than', 'then', 'can', 'will', 'would', 'should', 'could', 'also', 'into', 'over', 'such', 'other', 'more', 'most', 'some', 'each']);

function computeSummary({ text, sentenceCount }) {
  if (!text.trim()) return { error: 'Enter some text to summarize.' };
  const n = Math.round(Number(sentenceCount));
  if (!sentenceCount || isNaN(n) || n <= 0) return { error: 'Enter how many summary sentences you want.' };

  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  if (sentences.length <= n) return { summary: text.trim(), sentenceTotal: sentences.length, summaryCount: sentences.length };

  const freq = {};
  const words = text.toLowerCase().match(/[a-z0-9']+/g) || [];
  for (const w of words) {
    if (STOPWORDS.has(w)) continue;
    freq[w] = (freq[w] || 0) + 1;
  }

  const scored = sentences.map((sentence, index) => {
    const sWords = sentence.toLowerCase().match(/[a-z0-9']+/g) || [];
    const score = sWords.reduce((sum, w) => sum + (freq[w] || 0), 0) / Math.max(sWords.length, 1);
    return { sentence: sentence.trim(), index, score };
  });

  const top = scored.sort((a, b) => b.score - a.score).slice(0, n).sort((a, b) => a.index - b.index);
  const summary = top.map(s => s.sentence).join(' ');
  return { summary, sentenceTotal: sentences.length, summaryCount: top.length };
}

export default function TextSummarizer({ onResult, initialInputs, resultActions }) {
  const [text, setText] = useState(initialInputs?.text ?? '');
  const [sentenceCount, setSentenceCount] = useState(initialInputs?.sentenceCount ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ text, sentenceCount });
  const handleCalculate = () => calculate(() => computeSummary(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setText(SAMPLE.text); setSentenceCount(SAMPLE.sentenceCount);
    calculate(() => computeSummary(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeSummary({ text: initialInputs.text ?? '', sentenceCount: initialInputs.sentenceCount ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { Summary: result.summary, 'Sentences Kept': `${result.summaryCount} of ${result.sentenceTotal}` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Paste an article or long passage here..." className={textareaClass} />
          <div>
            <label className={labelClass}>Summary length (sentences)</label>
            <input type="number" min="1" max="10" value={sentenceCount} onChange={e => setSentenceCount(e.target.value)} placeholder="3" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Sentences kept</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.summaryCount} of {result.sentenceTotal}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="mb-2 text-sm text-muted">Summary</p>
              <p className="text-sm text-[var(--fg)] leading-relaxed whitespace-pre-wrap break-words">{result.summary}</p>
            </div>
            <p className="text-xs text-muted px-1">Extractive summary — picks the most information-dense original sentences.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Paste text, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
