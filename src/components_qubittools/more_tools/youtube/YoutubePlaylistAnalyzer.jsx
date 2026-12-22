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

const SAMPLE = { input: 'PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI' };

function formatCount(n) {
  const num = Number(n);
  if (!isFinite(num)) return '—';
  if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(1) + 'B';
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M';
  if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K';
  return String(num);
}

function parseIsoDurationSeconds(iso) {
  const match = String(iso || '').match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const h = Number(match[1] || 0), m = Number(match[2] || 0), s = Number(match[3] || 0);
  return h * 3600 + m * 60 + s;
}

function extractPlaylistId(raw) {
  const text = String(raw || '').trim();
  if (!text) return null;
  if (/^(PL|UU|LL|FL)[a-zA-Z0-9_-]{10,}$/.test(text)) return text;
  try {
    const url = new URL(text.includes('://') ? text : `https://${text}`);
    const list = url.searchParams.get('list');
    if (list) return list;
  } catch {
    // fall through
  }
  return null;
}

async function computePlaylist({ input }) {
  const playlistId = extractPlaylistId(input);
  if (!playlistId) return { error: 'Enter a valid playlist URL or ID.' };

  const itemsRes = await callWorkerBackend('youtube-playlist-analyzer', 'items', { playlistId });
  if (!itemsRes.ok) {
    const message = itemsRes.data?.error?.message || itemsRes.data?.error;
    return { error: message || `Request failed with status ${itemsRes.status}.` };
  }
  const items = Array.isArray(itemsRes.data?.items) ? itemsRes.data.items : [];
  if (items.length === 0) return { error: 'No videos found in that playlist — it may be private, empty, or invalid.' };

  const videoIds = items.map(i => i.contentDetails?.videoId).filter(Boolean);
  const truncated = !!itemsRes.data?.nextPageToken;

  const videosRes = await callWorkerBackend('youtube-playlist-analyzer', 'videos', { videoIds: videoIds.join(',') });
  if (!videosRes.ok) {
    const message = videosRes.data?.error?.message || videosRes.data?.error;
    return { error: message || `Request failed with status ${videosRes.status}.` };
  }
  const videoItems = Array.isArray(videosRes.data?.items) ? videosRes.data.items : [];

  const videos = videoItems.map(item => {
    const snippet = item.snippet || {};
    const stats = item.statistics || {};
    const details = item.contentDetails || {};
    return {
      id: item.id,
      title: snippet.title || 'Untitled',
      channelTitle: snippet.channelTitle || 'Unknown',
      thumbnail: snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || '',
      views: Number(stats.viewCount || 0),
      durationSeconds: parseIsoDurationSeconds(details.duration),
    };
  });

  const totalViews = videos.reduce((sum, v) => sum + v.views, 0);
  const totalSeconds = videos.reduce((sum, v) => sum + v.durationSeconds, 0);
  const totalHours = Math.floor(totalSeconds / 3600);
  const totalMinutes = Math.floor((totalSeconds % 3600) / 60);
  const avgViews = videos.length > 0 ? Math.round(totalViews / videos.length) : 0;
  const mostViewed = videos.reduce((a, b) => (b.views > a.views ? b : a), videos[0]);
  const leastViewed = videos.reduce((a, b) => (b.views < a.views ? b : a), videos[0]);

  return { videos, totalViews, totalHours, totalMinutes, avgViews, mostViewed, leastViewed, truncated };
}

export default function YoutubePlaylistAnalyzer({ onResult, initialInputs, resultActions }) {
  const [input, setInput] = useState(initialInputs?.input ?? '');
  const [sortDesc, setSortDesc] = useState(true);
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ input });
  const handleCalculate = () => calculate(() => computePlaylist(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setInput(SAMPLE.input);
    calculate(() => computePlaylist(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computePlaylist({ input: initialInputs.input ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Videos Analyzed': String(result.videos.length),
      'Combined Views': formatCount(result.totalViews),
      'Total Watch Time': `${result.totalHours}h ${result.totalMinutes}m`,
    });
  }, [result]);

  const sortedVideos = result && !result.error
    ? [...result.videos].sort((a, b) => sortDesc ? b.views - a.views : a.views - b.views)
    : [];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Playlist URL or ID</label>
            <input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder="https://www.youtube.com/playlist?list=PL..." className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            {result.truncated && (
              <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 px-3 py-2 text-xs text-amber-600">First 50 videos (playlist has more).</div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <Eye className="w-4 h-4 mx-auto mb-1" style={{ color: '#FF0000' }} />
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{formatCount(result.totalViews)}</p>
                <p className="text-sm text-muted">Combined views</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.totalHours}h {result.totalMinutes}m</p>
                <p className="text-sm text-muted">Total watch time</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{formatCount(result.avgViews)}</p>
                <p className="text-sm text-muted">Avg views/video</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.videos.length}</p>
                <p className="text-sm text-muted">Videos analyzed</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-[var(--surface-2)] p-3">
                <p className="text-muted mb-1">Most viewed</p>
                <p className="font-semibold text-[var(--fg)] line-clamp-2">{result.mostViewed?.title}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-3">
                <p className="text-muted mb-1">Least viewed</p>
                <p className="font-semibold text-[var(--fg)] line-clamp-2">{result.leastViewed?.title}</p>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-muted">All videos</p>
                <button type="button" onClick={() => setSortDesc(s => !s)} className="qt-link text-sm">
                  Sort by views ({sortDesc ? 'high→low' : 'low→high'})
                </button>
              </div>
              <div className="space-y-1.5 max-h-80 overflow-y-auto">
                {sortedVideos.map(v => (
                  <div key={v.id} className="flex items-center gap-2 rounded-lg bg-[var(--surface-2)] p-2">
                    {v.thumbnail && <img src={v.thumbnail} alt="" className="w-14 h-8 rounded object-cover shrink-0" />}
                    <p className="text-xs text-[var(--fg)] flex-1 min-w-0 line-clamp-1">{v.title}</p>
                    <p className="text-xs font-semibold text-[var(--fg)] shrink-0">{formatCount(v.views)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Paste a playlist URL or ID, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
