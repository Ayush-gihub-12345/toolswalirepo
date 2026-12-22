import React, { useEffect, useState } from 'react';
import { Eye } from "../icons.jsx";
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { resolveChannelItem, CHANNEL_SEARCH_HINT } from '../lib/youtube-channel-resolve.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { input: '@mkbhd' };

function formatCount(n) {
  const num = Number(n);
  if (!isFinite(num)) return '—';
  if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(1) + 'B';
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M';
  if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K';
  return String(num);
}

async function computeChannelStats({ input }) {
  const { item, error } = await resolveChannelItem('youtube-channel-stats', input);
  if (error) return { error };
  if (!item) return { error: 'No channel found for that handle/URL/ID.' };

  const snippet = item.snippet || {};
  const stats = item.statistics || {};
  const details = item.contentDetails || {};
  const views = Number(stats.viewCount || 0);
  const videos = Number(stats.videoCount || 0);

  return {
    title: snippet.title || 'Unknown channel',
    avatar: snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || '',
    subscribers: stats.hiddenSubscriberCount ? null : stats.subscriberCount,
    hiddenSubs: !!stats.hiddenSubscriberCount,
    views,
    videos,
    publishedAt: snippet.publishedAt ? new Date(snippet.publishedAt).toISOString().split('T')[0] : '—',
    country: snippet.country || null,
    uploadsPlaylistId: details.relatedPlaylists?.uploads || null,
    avgViewsPerVideo: videos > 0 ? Math.round(views / videos) : null,
  };
}

export default function YoutubeChannelStats({ onResult, initialInputs, resultActions }) {
  const [input, setInput] = useState(initialInputs?.input ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ input });
  const handleCalculate = () => calculate(() => computeChannelStats(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setInput(SAMPLE.input);
    calculate(() => computeChannelStats(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeChannelStats({ input: initialInputs.input ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      Channel: result.title,
      Subscribers: result.hiddenSubs ? 'Hidden' : `≈${formatCount(result.subscribers)}`,
      'Total Views': formatCount(result.views),
      Videos: String(result.videos),
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Channel @handle, URL, ID, or name</label>
            <input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder="@mkbhd" className={inputClass} />
            <p className="mt-1 text-xs text-muted">{CHANNEL_SEARCH_HINT}</p>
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
              {result.avatar && <img src={result.avatar} alt="" className="w-14 h-14 rounded-full object-cover shrink-0" />}
              <div className="min-w-0">
                <p className="text-base font-bold text-[var(--fg)] truncate">{result.title}</p>
                <div className="flex items-center gap-1 text-xs text-muted">
Joined {result.publishedAt}
                  {result.country && <span className="flex items-center gap-1 ml-2">{result.country}</span>}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.hiddenSubs ? 'Hidden' : `≈${formatCount(result.subscribers)}`}</p>
                <p className="text-sm text-muted">Subscribers</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <Eye className="w-4 h-4 mx-auto mb-1" style={{ color: '#FF0000' }} />
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{formatCount(result.views)}</p>
                <p className="text-sm text-muted">Total views</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.videos}</p>
                <p className="text-sm text-muted">Videos</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <Eye className="w-4 h-4 mx-auto mb-1 opacity-60" />
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.avgViewsPerVideo !== null ? formatCount(result.avgViewsPerVideo) : '—'}</p>
                <p className="text-sm text-muted">Avg views/video</p>
              </div>
            </div>
            {result.uploadsPlaylistId && (
              <p className="text-xs text-muted px-1 font-mono truncate">Uploads playlist: {result.uploadsPlaylistId}</p>
            )}
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a channel handle, URL, or ID, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
