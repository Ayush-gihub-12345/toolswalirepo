import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle } from "../icons.jsx";
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { callWorkerBackend } from '../lib/worker-backend.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SHORTS_LIMIT_SECONDS = 180;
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

function parseIsoDuration(iso) {
  const match = String(iso || '').match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const h = Number(match[1] || 0), m = Number(match[2] || 0), s = Number(match[3] || 0);
  return h * 3600 + m * 60 + s;
}

function formatSeconds(total) {
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  const parts = [];
  if (h) parts.push(String(h));
  parts.push(h ? String(m).padStart(2, '0') : String(m));
  parts.push(String(s).padStart(2, '0'));
  return parts.join(':');
}

async function computeEligibility({ input }) {
  const videoId = extractVideoId(input);
  if (!videoId) return { error: 'Enter a valid YouTube video URL or 11-character video ID.' };

  const { ok, status, data } = await callWorkerBackend('youtube-shorts-eligibility-checker', 'default', { videoId });
  if (!ok) {
    const message = data?.error?.message || data?.error;
    return { error: message || `Request failed with status ${status}.` };
  }

  const item = Array.isArray(data?.items) ? data.items[0] : null;
  if (!item) return { error: 'No video found for that URL/ID.' };

  const snippet = item.snippet || {};
  const details = item.contentDetails || {};
  const seconds = parseIsoDuration(details.duration);

  const thumb = snippet.thumbnails?.high || snippet.thumbnails?.medium || snippet.thumbnails?.default;
  let orientation = 'uncertain';
  if (thumb?.width && thumb?.height) {
    orientation = thumb.height > thumb.width ? 'vertical' : thumb.width === thumb.height ? 'square' : 'horizontal';
  }

  const durationEligible = seconds > 0 && seconds <= SHORTS_LIMIT_SECONDS;
  const likelyShort = durationEligible && orientation !== 'horizontal';

  return {
    title: snippet.title || 'Untitled',
    thumbnail: snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || '',
    seconds,
    duration: formatSeconds(seconds),
    durationEligible,
    orientation,
    likelyShort,
  };
}

export default function YoutubeShortsEligibilityChecker({ onResult, initialInputs, resultActions }) {
  const [input, setInput] = useState(initialInputs?.input ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ input });
  const handleCalculate = () => calculate(() => computeEligibility(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setInput(SAMPLE.input);
    calculate(() => computeEligibility(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeEligibility({ input: initialInputs.input ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      Video: result.title,
      Duration: result.duration,
      'Duration Eligible (≤3 min)': result.durationEligible ? 'Yes' : 'No',
      Orientation: result.orientation,
      'Likely a Short': result.likelyShort ? 'Yes' : 'No',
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

            <div className={`rounded-xl p-5 text-center ${result.likelyShort ? 'bg-emerald-500/10 border border-emerald-500/30' : 'bg-[var(--surface-2)]'}`}>
              {result.likelyShort ? (
                <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-[#16a34a]" />
              ) : (
                <XCircle className="w-8 h-8 mx-auto mb-2 text-muted" />
              )}
              <p className="text-lg font-bold text-[var(--fg)]">{result.likelyShort ? 'Likely a Short' : 'Not a Short'}</p>
              <p className="text-xs text-muted mt-1">Duration {result.duration} · {result.orientation}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.duration}</p>
                <p className="text-sm text-muted">Duration</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-lg font-bold text-[var(--fg)] capitalize">{result.orientation}</p>
                <p className="text-sm text-muted">Aspect ratio</p>
              </div>
            </div>

            <p className="text-xs text-muted px-1">
              Based on YouTube's current 3-minute Shorts duration limit. Aspect ratio is inferred from the thumbnail and may be uncertain.
            </p>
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
