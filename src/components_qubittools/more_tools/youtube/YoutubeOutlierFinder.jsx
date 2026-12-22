import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { callWorkerBackend } from '../lib/worker-backend.js';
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

function median(arr) {
  if (arr.length === 0) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

async function computeOutliers({ input }) {
  const { item: channel, error } = await resolveChannelItem('youtube-outlier-finder', input);
  if (error) return { error };
  if (!channel) return { error: 'No channel found for that handle/URL/ID.' };

  const uploadsPlaylistId = channel.contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsPlaylistId) return { error: 'Could not resolve this channel\'s uploads.' };

  const itemsRes = await callWorkerBackend('youtube-outlier-finder', 'items', { playlistId: uploadsPlaylistId });
  if (!itemsRes.ok) return { error: itemsRes.data?.error?.message || itemsRes.data?.error || `Request failed (${itemsRes.status}).` };
  const items = Array.isArray(itemsRes.data?.items) ? itemsRes.data.items : [];
  const videoIds = items.map(i => i.contentDetails?.videoId).filter(Boolean);
  if (videoIds.length < 5) return { error: 'Not enough recent videos from this channel to find meaningful outliers.' };

  const videosRes = await callWorkerBackend('youtube-outlier-finder', 'videos', { videoIds: videoIds.join(',') });
  if (!videosRes.ok) return { error: videosRes.data?.error?.message || videosRes.data?.error || `Request failed (${videosRes.status}).` };
  const recentVideos = Array.isArray(videosRes.data?.items) ? videosRes.data.items : [];

  const parsedVideos = recentVideos.map(v => ({
    id: v.id,
    title: v.snippet?.title || 'Untitled',
    thumbnail: v.snippet?.thumbnails?.medium?.url || v.snippet?.thumbnails?.default?.url || '',
    views: Number(v.statistics?.viewCount || 0),
  }));

  const viewsList = parsedVideos.map(v => v.views);
  const medianViews = median(viewsList);

  const withMultiple = parsedVideos.map(v => ({ ...v, multiple: medianViews > 0 ? v.views / medianViews : 0 }));
  const overperformers = withMultiple.filter(v => v.multiple >= 2).sort((a, b) => b.multiple - a.multiple);
  const underperformers = withMultiple.filter(v => v.multiple <= 0.5 && v.views > 0).sort((a, b) => a.multiple - b.multiple);

  return { sampleSize: parsedVideos.length, medianViews, overperformers, underperformers };
}

export default function YoutubeOutlierFinder({ onResult, initialInputs, resultActions }) {
  const [input, setInput] = useState(initialInputs?.input ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ input });
  const handleCalculate = () => calculate(() => computeOutliers(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setInput(SAMPLE.input);
    calculate(() => computeOutliers(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeOutliers({ input: initialInputs.input ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Channel Median Views': formatCount(result.medianViews),
      Overperformers: String(result.overperformers.length),
      Underperformers: String(result.underperformers.length),
    });
  }, [result]);

  const hasOutliers = result && !result.error && (result.overperformers.length > 0 || result.underperformers.length > 0);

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
            <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
              <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{formatCount(result.medianViews)}</p>
              <p className="text-sm text-muted">Channel Median Views (last {result.sampleSize})</p>
            </div>

            {!hasOutliers ? (
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center text-sm text-muted">
                This channel's uploads are fairly consistent — no major outliers in the last {result.sampleSize} videos.
              </div>
            ) : (
              <>
                {result.overperformers.length > 0 && (
                  <div>
                    <p className="text-sm mb-2 flex items-center gap-1.5" style={{ color: '#10b981' }}>
Overperformers
                    </p>
                    <div className="space-y-2">
                      {result.overperformers.map(v => (
                        <div key={v.id} className="rounded-xl bg-[var(--surface-2)] p-3 flex items-center gap-3">
                          {v.thumbnail && <img src={v.thumbnail} alt="" className="w-16 h-10 rounded-lg object-cover shrink-0" />}
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-[var(--fg)] line-clamp-1">{v.title}</p>
                            <p className="text-xs text-muted">{formatCount(v.views)} views</p>
                          </div>
                          <span className="text-sm font-bold shrink-0" style={{ color: '#10b981' }}>{v.multiple.toFixed(1)}x</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {result.underperformers.length > 0 && (
                  <div>
                    <p className="text-sm mb-2 flex items-center gap-1.5" style={{ color: '#ef4444' }}>
Underperformers
                    </p>
                    <div className="space-y-2">
                      {result.underperformers.map(v => (
                        <div key={v.id} className="rounded-xl bg-[var(--surface-2)] p-3 flex items-center gap-3">
                          {v.thumbnail && <img src={v.thumbnail} alt="" className="w-16 h-10 rounded-lg object-cover shrink-0" />}
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-[var(--fg)] line-clamp-1">{v.title}</p>
                            <p className="text-xs text-muted">{formatCount(v.views)} views</p>
                          </div>
                          <span className="text-sm font-bold shrink-0" style={{ color: '#ef4444' }}>{v.multiple.toFixed(1)}x</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
            <p className="text-xs text-muted px-1">"Performance multiple" is relative to this channel's own recent median — not absolute popularity across YouTube.</p>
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
