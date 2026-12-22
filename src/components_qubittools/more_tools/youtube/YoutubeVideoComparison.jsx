import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { callWorkerBackend } from '../lib/worker-backend.js';

const textareaClass = 'input min-h-[140px] resize-y font-mono';

const SAMPLE = { input: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ\nhttps://www.youtube.com/watch?v=9bZkp7q19f0' };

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

function parseIsoDuration(iso) {
  const match = String(iso || '').match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return { label: '—', seconds: 0 };
  const h = Number(match[1] || 0), m = Number(match[2] || 0), s = Number(match[3] || 0);
  const parts = [];
  if (h) parts.push(String(h));
  parts.push(h ? String(m).padStart(2, '0') : String(m));
  parts.push(String(s).padStart(2, '0'));
  return { label: parts.join(':'), seconds: h * 3600 + m * 60 + s };
}

function formatCount(n) {
  const num = Number(n);
  if (!isFinite(num)) return '—';
  if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(1) + 'B';
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M';
  if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K';
  return String(num);
}

async function computeComparison({ input }) {
  const lines = String(input || '').split('\n').map(l => l.trim()).filter(Boolean).slice(0, 5);
  const ids = lines.map(extractVideoId).filter(Boolean);
  if (ids.length < 2) return { error: 'Enter at least 2 valid YouTube video URLs or IDs (one per line, max 5).' };

  const { ok, status, data } = await callWorkerBackend('youtube-video-comparison', 'default', { videoIds: ids.join(',') });
  if (!ok) {
    const message = data?.error?.message || data?.error;
    return { error: message || `Request failed with status ${status}.` };
  }

  const items = Array.isArray(data?.items) ? data.items : [];
  if (items.length === 0) return { error: 'No videos found for the given URLs/IDs.' };

  const videos = items.map(item => {
    const snippet = item.snippet || {};
    const stats = item.statistics || {};
    const details = item.contentDetails || {};
    const views = Number(stats.viewCount || 0);
    const likes = Number(stats.likeCount || 0);
    const comments = Number(stats.commentCount || 0);
    return {
      id: item.id,
      title: snippet.title || 'Untitled',
      channelTitle: snippet.channelTitle || 'Unknown',
      thumbnail: snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || '',
      publishedAt: snippet.publishedAt ? new Date(snippet.publishedAt).toISOString().split('T')[0] : '—',
      views, likes, comments,
      duration: parseIsoDuration(details.duration).label,
      engagementRate: views > 0 ? ((likes / views) * 100) : 0,
    };
  });

  const maxOf = (key) => Math.max(...videos.map(v => v[key]));
  return { videos, maxViews: maxOf('views'), maxLikes: maxOf('likes'), maxComments: maxOf('comments'), maxEngagement: maxOf('engagementRate') };
}

const cellClass = (val, max) => `text-sm tabular-nums px-2 py-1 rounded-md ${val === max && max > 0 ? 'font-bold text-white' : 'text-[var(--fg)]'}`;
const cellStyle = (val, max) => (val === max && max > 0 ? { backgroundColor: '#FF0000' } : {});

export default function YoutubeVideoComparison({ onResult, initialInputs, resultActions }) {
  const [input, setInput] = useState(initialInputs?.input ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ input });
  const handleCalculate = () => calculate(() => computeComparison(buildArgs()));
  const handleSample = () => {
    setInput(SAMPLE.input);
    calculate(() => computeComparison(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeComparison({ input: initialInputs.input ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Videos Compared': String(result.videos.length), 'Top by Views': result.videos.find(v => v.views === result.maxViews)?.title || '—' });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5">
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <textarea value={input} onChange={e => setInput(e.target.value)} placeholder={'https://youtube.com/watch?v=...\nhttps://youtube.com/watch?v=...\n(one per line, max 5)'} className={textareaClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-3">
            {result.videos.map(v => (
              <div key={v.id} className="rounded-xl bg-[var(--surface-2)] p-3">
                <div className="flex items-start gap-3 mb-2">
                  {v.thumbnail && <img src={v.thumbnail} alt="" className="w-20 h-12 rounded-lg object-cover shrink-0" />}
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[var(--fg)] line-clamp-1">{v.title}</p>
                    <p className="text-xs text-muted">{v.channelTitle} · {v.publishedAt} · {v.duration}</p>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-1.5 text-center">
                  <div>
                    <p className={cellClass(v.views, result.maxViews)} style={cellStyle(v.views, result.maxViews)}>{formatCount(v.views)}</p>
                    <p className="text-sm text-muted">Views</p>
                  </div>
                  <div>
                    <p className={cellClass(v.likes, result.maxLikes)} style={cellStyle(v.likes, result.maxLikes)}>{formatCount(v.likes)}</p>
                    <p className="text-sm text-muted">Likes</p>
                  </div>
                  <div>
                    <p className={cellClass(v.comments, result.maxComments)} style={cellStyle(v.comments, result.maxComments)}>{formatCount(v.comments)}</p>
                    <p className="text-sm text-muted">Comments</p>
                  </div>
                  <div>
                    <p className={cellClass(v.engagementRate, result.maxEngagement)} style={cellStyle(v.engagementRate, result.maxEngagement)}>{v.engagementRate.toFixed(2)}%</p>
                    <p className="text-sm text-muted">Engagement</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Paste 2-5 video URLs, one per line, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
