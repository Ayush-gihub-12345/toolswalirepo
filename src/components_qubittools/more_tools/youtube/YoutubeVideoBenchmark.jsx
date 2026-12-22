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

function median(arr) {
  if (arr.length === 0) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

async function computeBenchmark({ input }) {
  const videoId = extractVideoId(input);
  if (!videoId) return { error: 'Enter a valid YouTube video URL or 11-character video ID.' };

  const videoRes = await callWorkerBackend('youtube-video-benchmark', 'video', { videoId });
  if (!videoRes.ok) return { error: videoRes.data?.error?.message || videoRes.data?.error || `Request failed (${videoRes.status}).` };
  const video = Array.isArray(videoRes.data?.items) ? videoRes.data.items[0] : null;
  if (!video) return { error: 'No video found for that URL/ID.' };

  const channelId = video.snippet?.channelId;
  const thisViews = Number(video.statistics?.viewCount || 0);
  const thisLikes = Number(video.statistics?.likeCount || 0);
  const thisEngagement = thisViews > 0 ? (thisLikes / thisViews) * 100 : null;

  const chRes = await callWorkerBackend('youtube-video-benchmark', 'channel', { channelId });
  if (!chRes.ok) return { error: chRes.data?.error?.message || chRes.data?.error || `Request failed (${chRes.status}).` };
  const channel = Array.isArray(chRes.data?.items) ? chRes.data.items[0] : null;
  const uploadsPlaylistId = channel?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsPlaylistId) return { error: 'Could not resolve this video\'s channel uploads.' };

  const itemsRes = await callWorkerBackend('youtube-video-benchmark', 'items', { playlistId: uploadsPlaylistId });
  if (!itemsRes.ok) return { error: itemsRes.data?.error?.message || itemsRes.data?.error || `Request failed (${itemsRes.status}).` };
  const items = Array.isArray(itemsRes.data?.items) ? itemsRes.data.items : [];
  const recentIds = items.map(i => i.contentDetails?.videoId).filter(id => id && id !== videoId);

  if (recentIds.length < 3) return { error: 'Not enough other recent videos from this channel to build a benchmark.' };

  const recentRes = await callWorkerBackend('youtube-video-benchmark', 'videos', { videoIds: recentIds.join(',') });
  if (!recentRes.ok) return { error: recentRes.data?.error?.message || recentRes.data?.error || `Request failed (${recentRes.status}).` };
  const recentItems = Array.isArray(recentRes.data?.items) ? recentRes.data.items : [];

  const recentStats = recentItems.map(item => {
    const v = Number(item.statistics?.viewCount || 0);
    const l = Number(item.statistics?.likeCount || 0);
    return { views: v, engagement: v > 0 ? (l / v) * 100 : null };
  });

  const viewsList = recentStats.map(r => r.views);
  const medianViews = median(viewsList);
  const minViews = Math.min(...viewsList);
  const maxViews = Math.max(...viewsList);
  const percentVsMedian = medianViews > 0 ? ((thisViews - medianViews) / medianViews) * 100 : null;
  const rank = viewsList.filter(v => v <= thisViews).length;
  const percentile = Math.round((rank / (viewsList.length + 1)) * 100);

  const engagementList = recentStats.map(r => r.engagement).filter(e => e !== null);
  const medianEngagement = median(engagementList);
  const percentEngagementVsMedian = medianEngagement > 0 && thisEngagement !== null ? ((thisEngagement - medianEngagement) / medianEngagement) * 100 : null;

  return {
    title: video.snippet?.title || 'Untitled',
    thisViews, thisEngagement,
    medianViews, minViews, maxViews,
    percentVsMedian, percentile,
    medianEngagement, percentEngagementVsMedian,
    sampleSize: recentStats.length,
  };
}

export default function YoutubeVideoBenchmark({ onResult, initialInputs, resultActions }) {
  const [input, setInput] = useState(initialInputs?.input ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ input });
  const handleCalculate = () => calculate(() => computeBenchmark(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setInput(SAMPLE.input);
    calculate(() => computeBenchmark(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeBenchmark({ input: initialInputs.input ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'This Video Views': formatCount(result.thisViews),
      'vs. Channel Median': result.percentVsMedian !== null ? `${result.percentVsMedian > 0 ? '+' : ''}${result.percentVsMedian.toFixed(1)}%` : '—',
      Percentile: `${result.percentile}th`,
    });
  }, [result]);

  const scalePct = result && !result.error && result.maxViews > 0 ? Math.min(100, (result.thisViews / result.maxViews) * 100) : 0;
  const medianPct = result && !result.error && result.maxViews > 0 ? (result.medianViews / result.maxViews) * 100 : 0;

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
            <div className="rounded-xl p-5 text-center" style={{ backgroundColor: result.percentVsMedian >= 0 ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)' }}>
              <p className="text-sm text-muted mb-1">Performance vs. Channel Recent Average</p>
              <p className="text-2xl font-bold" style={{ color: result.percentVsMedian >= 0 ? '#10b981' : '#ef4444' }}>
                {result.percentVsMedian !== null ? `${result.percentVsMedian > 0 ? '+' : ''}${result.percentVsMedian.toFixed(0)}%` : '—'}
              </p>
              <p className="text-xs text-muted mt-1">{result.percentVsMedian >= 0 ? 'above' : 'below'} this channel's median of its last {result.sampleSize} videos</p>
            </div>

            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-sm text-muted mb-3">Views: Min → Median → Max (last {result.sampleSize})</p>
              <div className="relative h-3 rounded-full bg-[var(--surface-2)] overflow-hidden">
                <div className="absolute top-0 bottom-0 w-0.5 bg-[color-mix(in_srgb,var(--fg)_40%,transparent)]" style={{ left: `${medianPct}%` }} />
                <div className="absolute top-0 bottom-0 w-1 rounded-full" style={{ left: `calc(${scalePct}% - 2px)`, backgroundColor: '#FF0000' }} />
              </div>
              <div className="flex justify-between text-xs text-muted mt-1.5">
                <span>{formatCount(result.minViews)}</span>
                <span>median {formatCount(result.medianViews)}</span>
                <span>{formatCount(result.maxViews)}</span>
              </div>
              <p className="text-xs text-muted mt-2">Red marker = this video's view count.</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.percentile}th</p>
                <p className="text-sm text-muted">Percentile rank</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">
                  {result.percentEngagementVsMedian !== null ? `${result.percentEngagementVsMedian > 0 ? '+' : ''}${result.percentEngagementVsMedian.toFixed(0)}%` : '—'}
                </p>
                <p className="text-sm text-muted">Engagement vs. Median</p>
              </div>
            </div>
            <p className="text-xs text-muted px-1">"Median of last {result.sampleSize}" is a rough baseline for context, not a scientific benchmark — channel performance varies by topic, seasonality, and promotion.</p>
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
