import React, { useEffect, useState } from 'react';
import { Check, Copy } from "../icons.jsx";
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { callWorkerBackend } from '../lib/worker-backend.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { input: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' };

function extractVideoId(raw) {
  const text = String(raw || '').trim();
  if (!text) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(text)) return text;
  try {
    const url = new URL(text.includes('://') ? text : `https://${text}`);
    if (url.hostname.includes('youtu.be')) return url.pathname.replace('/', '') || null;
    if (url.searchParams.get('v')) return url.searchParams.get('v');
    const shortsMatch = url.pathname.match(/\/(shorts|embed)\/([a-zA-Z0-9_-]{11})/);
    if (shortsMatch) return shortsMatch[2];
  } catch {
    // fall through
  }
  return null;
}

async function computeTags({ input }) {
  const videoId = extractVideoId(input);
  if (!videoId) return { error: 'Enter a valid YouTube video URL or 11-character video ID.' };

  const { ok, status, data } = await callWorkerBackend('youtube-tag-extractor', 'default', { videoId });
  if (!ok) {
    const message = data?.error?.message || data?.error;
    return { error: message || `Request failed with status ${status}.` };
  }

  const item = Array.isArray(data?.items) ? data.items[0] : null;
  if (!item) return { error: 'No video found for that URL/ID.' };

  const snippet = item.snippet || {};
  const tags = Array.isArray(snippet.tags) ? snippet.tags : [];

  return {
    title: snippet.title || 'Untitled',
    thumbnail: snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || '',
    tags,
    tagCount: tags.length,
    charCount: tags.join(',').length,
  };
}

export default function YoutubeTagExtractor({ onResult, initialInputs, resultActions }) {
  const [input, setInput] = useState(initialInputs?.input ?? '');
  const [copied, setCopied] = useState(false);
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ input });
  const handleCalculate = () => calculate(() => computeTags(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setInput(SAMPLE.input);
    calculate(() => computeTags(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeTags({ input: initialInputs.input ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      Video: result.title,
      'Tag Count': String(result.tagCount),
      'Character Count': String(result.charCount),
    });
  }, [result]);

  const handleCopy = () => {
    if (!result || !result.tags?.length) return;
    navigator.clipboard?.writeText(result.tags.join(', '));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>YouTube video URL or ID</label>
            <input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder="https://www.youtube.com/watch?v=dQw4w9WgXcQ" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              {result.thumbnail && <img src={result.thumbnail} alt="" className="w-20 h-12 rounded-lg object-cover shrink-0" />}
              <p className="text-sm font-bold text-[var(--fg)] line-clamp-2">{result.title}</p>
            </div>

            {result.tagCount === 0 ? (
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center text-sm text-muted">
                This video has no visible tags set.
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                    <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.tagCount}</p>
                    <p className="text-sm text-muted">Total tags</p>
                  </div>
                  <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                    <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.charCount}/500</p>
                    <p className="text-sm text-muted">Characters used</p>
                  </div>
                </div>

                <div className="rounded-xl bg-[var(--surface-2)] p-4">
                  <div className="flex flex-wrap gap-1.5">
                    {result.tags.map((tag, i) => (
                      <span key={i} className="inline-block rounded-full border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1 text-xs text-[var(--fg)]">{tag}</span>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="btn btn-ghost w-full"
                >
                  {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy all as comma-separated list</>}
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Paste a video URL, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
