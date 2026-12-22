import React, { useEffect, useState } from 'react';
import { Eye } from "../icons.jsx";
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
    const m = url.pathname.match(/\/(shorts|embed)\/([a-zA-Z0-9_-]{11})/);
    if (m) return m[2];
  } catch {
    // fall through
  }
  return null;
}

function formatCount(n) {
  const num = Number(n);
  if (!isFinite(num)) return '—';
  if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(1) + 'B';
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M';
  if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K';
  return num.toLocaleString();
}

async function computeViewsPerDay({ input }) {
  const videoId = extractVideoId(input);
  if (!videoId) return { error: 'Enter a valid YouTube video URL or 11-character video ID.' };

  const { ok, status, data } = await callWorkerBackend('youtube-views-per-day-calculator', 'default', { videoId });
  if (!ok) {
    const message = data?.error?.message || data?.error;
    return { error: message || `Request failed with status ${status}.` };
  }

  const item = Array.isArray(data?.items) ? data.items[0] : null;
  if (!item) return { error: 'No video found for that URL/ID.' };

  const snippet = item.snippet || {};
  const stats = item.statistics || {};
  const views = Number(stats.viewCount || 0);
  const publishedAt = snippet.publishedAt ? new Date(snippet.publishedAt) : null;
  if (!publishedAt) return { error: 'Could not determine publish date for this video.' };

  const days = Math.max(1, Math.floor((Date.now() - publishedAt.getTime()) / 86400000));
  const perDay = views / days;

  return {
    title: snippet.title || 'Untitled',
    thumbnail: snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || '',
    views,
    days,
    perDay,
    publishedAt: publishedAt.toISOString().split('T')[0],
  };
}

export default function YoutubeViewsPerDayCalculator({ onResult, initialInputs, resultActions }) {
  const [input, setInput] = useState(initialInputs?.input ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ input });
  const handleCalculate = () => calculate(() => computeViewsPerDay(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setInput(SAMPLE.input);
    calculate(() => computeViewsPerDay(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeViewsPerDay({ input: initialInputs.input ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      Video: result.title,
      'Total Views': formatCount(result.views),
      'Days Since Publish': String(result.days),
      'Views Per Day': formatCount(Math.round(result.perDay)),
    });
  }, [result]);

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

            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="mb-1 text-sm text-muted">Views per day</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{formatCount(Math.round(result.perDay))}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <Eye className="w-4 h-4 mx-auto mb-1" style={{ color: '#FF0000' }} />
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{formatCount(result.views)}</p>
                <p className="text-sm text-muted">Total views</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.days}</p>
                <p className="text-sm text-muted">Days live</p>
              </div>
            </div>

            <p className="text-xs text-muted px-1">Published {result.publishedAt}. This is a lifetime average, not today's actual pace.</p>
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
