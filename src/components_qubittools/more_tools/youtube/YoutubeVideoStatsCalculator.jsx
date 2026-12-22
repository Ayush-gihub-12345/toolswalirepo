import React, { useEffect, useState } from 'react';
import { ExternalLink, Eye } from "../icons.jsx";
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
    if (url.hostname.includes('youtu.be')) {
      return url.pathname.replace('/', '') || null;
    }
    if (url.searchParams.get('v')) return url.searchParams.get('v');
    const shortsMatch = url.pathname.match(/\/(shorts|embed)\/([a-zA-Z0-9_-]{11})/);
    if (shortsMatch) return shortsMatch[2];
  } catch {
    // fall through
  }
  return null;
}

function parseIsoDuration(iso) {
  const match = String(iso || '').match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return '—';
  const h = Number(match[1] || 0), m = Number(match[2] || 0), s = Number(match[3] || 0);
  const parts = [];
  if (h) parts.push(String(h));
  parts.push(h ? String(m).padStart(2, '0') : String(m));
  parts.push(String(s).padStart(2, '0'));
  return parts.join(':');
}

function formatCount(n) {
  const num = Number(n);
  if (!isFinite(num)) return '—';
  if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(1) + 'B';
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M';
  if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K';
  return String(num);
}

function timeAgo(isoDate) {
  if (!isoDate) return '';
  const then = new Date(isoDate).getTime();
  if (isNaN(then)) return '';
  const days = Math.floor((Date.now() - then) / 86400000);
  if (days < 1) return 'today';
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months === 1 ? '' : 's'} ago`;
  const years = Math.floor(days / 365);
  return `${years} year${years === 1 ? '' : 's'} ago`;
}

async function computeVideoStats({ input }) {
  const videoId = extractVideoId(input);
  if (!videoId) return { error: 'Enter a valid YouTube video URL or 11-character video ID.' };

  const { ok, status, data } = await callWorkerBackend('youtube-video-stats', 'default', { videoId });
  if (!ok) {
    const message = data?.error?.message || data?.error;
    return { error: message || `Request failed with status ${status}.` };
  }

  const item = Array.isArray(data?.items) ? data.items[0] : null;
  if (!item) return { error: 'No video found for that URL/ID — it may be private, deleted, or invalid.' };

  const snippet = item.snippet || {};
  const stats = item.statistics || {};
  const details = item.contentDetails || {};

  return {
    videoId,
    title: snippet.title || 'Untitled video',
    channelTitle: snippet.channelTitle || 'Unknown channel',
    thumbnail: snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || '',
    publishedAt: snippet.publishedAt ? new Date(snippet.publishedAt).toISOString().split('T')[0] : '—',
    publishedAgo: timeAgo(snippet.publishedAt),
    views: stats.viewCount ?? null,
    likes: stats.likeCount ?? null,
    comments: stats.commentCount ?? null,
    engagementRate: stats.viewCount > 0 && stats.likeCount != null ? ((Number(stats.likeCount) / Number(stats.viewCount)) * 100) : null,
    duration: parseIsoDuration(details.duration),
  };
}

export default function YoutubeVideoStatsCalculator({ onResult, initialInputs, resultActions }) {
  const [input, setInput] = useState(initialInputs?.input ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ input });
  const handleCalculate = () => calculate(() => computeVideoStats(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setInput(SAMPLE.input);
    calculate(() => computeVideoStats(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeVideoStats({ input: initialInputs.input ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      Title: result.title,
      Channel: result.channelTitle,
      Views: formatCount(result.views),
      Likes: formatCount(result.likes),
      Comments: formatCount(result.comments),
      'Engagement Rate': result.engagementRate !== null ? `${result.engagementRate.toFixed(2)}%` : '—',
      Duration: result.duration,
      'Published On': result.publishedAt,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>YouTube video URL or ID</label>
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=dQw4w9WgXcQ"
              className={inputClass}
            />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] overflow-hidden">
              {result.thumbnail && (
                <div className="relative w-full aspect-video bg-black/10">
                  <img src={result.thumbnail} alt="" className="w-full h-full object-cover" />
                  <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs font-semibold px-1.5 py-0.5 rounded">
                    {result.duration}
                  </span>
                </div>
              )}
              <div className="p-4">
                <p className="text-sm font-bold text-[var(--fg)] line-clamp-2">{result.title}</p>
                <div className="flex items-center justify-between mt-1.5">
                  <p className="text-xs text-muted">{result.channelTitle}</p>
                  <a
                    href={`https://www.youtube.com/watch?v=${result.videoId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs font-medium shrink-0 hover:underline"
                    style={{ color: '#FF0000' }}
                  >
                    Watch <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="flex items-center gap-1 text-xs text-muted mt-2">
{result.publishedAt}
                  {result.publishedAgo && <span className="text-muted">({result.publishedAgo})</span>}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <Eye className="w-4 h-4 mx-auto mb-1" style={{ color: '#FF0000' }} />
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{formatCount(result.views)}</p>
                <p className="text-sm text-muted">Views</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{formatCount(result.likes)}</p>
                <p className="text-sm text-muted">Likes</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{formatCount(result.comments)}</p>
                <p className="text-sm text-muted">Comments</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.engagementRate !== null ? `${result.engagementRate.toFixed(2)}%` : '—'}</p>
                <p className="text-sm text-muted">Engagement</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Paste a YouTube video URL or ID, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
