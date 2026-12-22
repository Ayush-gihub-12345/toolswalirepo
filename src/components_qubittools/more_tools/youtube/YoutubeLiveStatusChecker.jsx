import React, { useEffect, useState } from 'react';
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

function formatCount(n) {
  const num = Number(n);
  if (!isFinite(num)) return '—';
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M';
  if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K';
  return String(num);
}

function formatDate(iso) {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return iso;
  }
}

function formatDurationBetween(startIso, endIso) {
  const start = new Date(startIso).getTime();
  const end = new Date(endIso).getTime();
  const totalSeconds = Math.max(0, Math.round((end - start) / 1000));
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

function formatZones(iso) {
  if (!iso) return null;
  const date = new Date(iso);
  if (isNaN(date.getTime())) return null;
  const zones = [
    { label: 'US ET', tz: 'America/New_York' },
    { label: 'UK/CET', tz: 'Europe/London' },
    { label: 'IST', tz: 'Asia/Kolkata' },
  ];
  return zones
    .map(z => `${z.label} ${new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: z.tz }).format(date)}`)
    .join(' · ');
}

function ZoneLine({ iso }) {
  const text = formatZones(iso);
  if (!text) return null;
  return <p className="text-xs text-muted mt-1">{text}</p>;
}

function formatTimeUntil(iso) {
  const target = new Date(iso).getTime();
  const now = Date.now();
  const diffSeconds = Math.round((target - now) / 1000);
  if (diffSeconds <= 0) return 'starting any moment';
  const days = Math.floor(diffSeconds / 86400);
  const hours = Math.floor((diffSeconds % 86400) / 3600);
  const minutes = Math.floor((diffSeconds % 3600) / 60);
  const parts = [];
  if (days) parts.push(`${days}d`);
  if (hours) parts.push(`${hours}h`);
  if (minutes && !days) parts.push(`${minutes}m`);
  return parts.length ? `in ${parts.join(' ')}` : 'in less than a minute';
}

async function computeLiveStatus({ input }) {
  const videoId = extractVideoId(input);
  if (!videoId) return { error: 'Enter a valid YouTube video URL or 11-character video ID.' };

  const { ok, status, data } = await callWorkerBackend('youtube-live-status-checker', 'default', { videoId });
  if (!ok) {
    const message = data?.error?.message || data?.error;
    return { error: message || `Request failed with status ${status}.` };
  }

  const item = Array.isArray(data?.items) ? data.items[0] : null;
  if (!item) return { error: 'No video found for that URL/ID.' };

  const snippet = item.snippet || {};
  const live = item.liveStreamingDetails || null;
  const broadcastContent = snippet.liveBroadcastContent || 'none';

  let state = 'regular';
  if (broadcastContent === 'live') state = 'live';
  else if (broadcastContent === 'upcoming') state = 'upcoming';
  else if (live && live.actualStartTime && live.actualEndTime) state = 'ended';

  return {
    title: snippet.title || 'Untitled',
    thumbnail: snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || '',
    state,
    concurrentViewers: live?.concurrentViewers || null,
    actualStartTime: live?.actualStartTime || null,
    actualEndTime: live?.actualEndTime || null,
    scheduledStartTime: live?.scheduledStartTime || null,
  };
}

const STATE_META = {
  live: { label: 'LIVE NOW', dot: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
  upcoming: { label: 'UPCOMING', dot: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
  ended: { label: 'ENDED STREAM', dot: '#9ca3af', bg: 'rgba(156,163,175,0.1)' },
  regular: { label: 'REGULAR VIDEO', dot: '#374151', bg: 'rgba(55,65,81,0.08)' },
};

export default function YoutubeLiveStatusChecker({ onResult, initialInputs, resultActions }) {
  const [input, setInput] = useState(initialInputs?.input ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ input });
  const handleCalculate = () => calculate(() => computeLiveStatus(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setInput(SAMPLE.input);
    calculate(() => computeLiveStatus(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeLiveStatus({ input: initialInputs.input ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      Video: result.title,
      Status: STATE_META[result.state]?.label || result.state,
    });
  }, [result]);

  const meta = result && !result.error ? STATE_META[result.state] : null;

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

            <div className="rounded-xl p-4 text-center" style={{ backgroundColor: meta.bg }}>
              <span className="inline-flex items-center gap-2 text-sm font-bold" style={{ color: meta.dot }}>
                <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: meta.dot }} />
                {meta.label}
              </span>
            </div>

            {result.state === 'live' && (
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                  <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.concurrentViewers ? formatCount(result.concurrentViewers) : '—'}</p>
                  <p className="text-sm text-muted">Watching now</p>
                </div>
                <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                  <p className="text-sm font-bold text-[var(--fg)]">{formatDate(result.actualStartTime) || '—'}</p>
                  <p className="text-sm text-muted">Started</p>
                  <ZoneLine iso={result.actualStartTime} />
                </div>
              </div>
            )}

            {result.state === 'upcoming' && (
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-sm font-bold text-[var(--fg)]">{formatDate(result.scheduledStartTime) || '—'}</p>
                <p className="text-sm text-muted mb-1">Scheduled start</p>
                <ZoneLine iso={result.scheduledStartTime} />
                <p className="text-xs text-muted mt-1">Starts {result.scheduledStartTime ? formatTimeUntil(result.scheduledStartTime) : '—'}</p>
              </div>
            )}

            {result.state === 'ended' && (
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                  <p className="text-sm font-bold text-[var(--fg)]">{formatDate(result.actualStartTime) || '—'}</p>
                  <p className="text-sm text-muted">Started</p>
                  <ZoneLine iso={result.actualStartTime} />
                </div>
                <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                  <p className="text-sm font-bold text-[var(--fg)]">{formatDate(result.actualEndTime) || '—'}</p>
                  <p className="text-sm text-muted">Ended</p>
                  <ZoneLine iso={result.actualEndTime} />
                </div>
                <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center col-span-2">
                  <p className="text-sm font-bold text-[var(--fg)]">{result.actualStartTime && result.actualEndTime ? formatDurationBetween(result.actualStartTime, result.actualEndTime) : '—'}</p>
                  <p className="text-sm text-muted">Stream duration</p>
                </div>
              </div>
            )}

            {result.state === 'regular' && (
              <p className="text-sm text-muted text-center px-4">This is a regular video — it has never been broadcast as a livestream.</p>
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
