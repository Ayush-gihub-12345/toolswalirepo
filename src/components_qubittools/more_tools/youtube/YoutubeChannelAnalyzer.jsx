import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Eye, Minus } from "../icons.jsx";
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

/** Population standard deviation. */
function stdDev(arr, mean) {
  if (arr.length === 0) return 0;
  const variance = arr.reduce((sum, v) => sum + (v - mean) ** 2, 0) / arr.length;
  return Math.sqrt(variance);
}

/** Ordinary least-squares fit of y on x, with R². */
function fitLinear(xs, ys) {
  const n = xs.length;
  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
  for (let i = 0; i < n; i++) { sumX += xs[i]; sumY += ys[i]; sumXY += xs[i] * ys[i]; sumX2 += xs[i] * xs[i]; }
  const denom = n * sumX2 - sumX * sumX;
  if (Math.abs(denom) < 1e-9) return null;
  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;
  const meanY = sumY / n;
  let ssTot = 0, ssRes = 0;
  for (let i = 0; i < n; i++) {
    const pred = slope * xs[i] + intercept;
    ssTot += (ys[i] - meanY) ** 2;
    ssRes += (ys[i] - pred) ** 2;
  }
  const r2 = ssTot > 0 ? 1 - ssRes / ssTot : 0;
  return { slope, intercept, r2 };
}

function parseIsoDuration(iso) {
  const match = String(iso || '').match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const h = Number(match[1] || 0), m = Number(match[2] || 0), s = Number(match[3] || 0);
  return h * 3600 + m * 60 + s;
}

function formatDuration(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = Math.floor(totalSeconds % 60);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

async function computeChannelAnalysis({ input }) {
  const { item: channel, error } = await resolveChannelItem('youtube-channel-analyzer', input);
  if (error) return { error };
  if (!channel) return { error: 'No channel found for that handle/URL/ID.' };

  const snippet = channel.snippet || {};
  const stats = channel.statistics || {};
  const uploadsPlaylistId = channel.contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsPlaylistId) return { error: 'Could not resolve this channel\'s uploads.' };

  const itemsRes = await callWorkerBackend('youtube-channel-analyzer', 'items', { playlistId: uploadsPlaylistId });
  if (!itemsRes.ok) return { error: itemsRes.data?.error?.message || itemsRes.data?.error || `Request failed (${itemsRes.status}).` };
  const items = Array.isArray(itemsRes.data?.items) ? itemsRes.data.items : [];
  const videoIds = items.map(i => i.contentDetails?.videoId).filter(Boolean);

  let recentVideos = [];
  if (videoIds.length > 0) {
    const videosRes = await callWorkerBackend('youtube-channel-analyzer', 'videos', { videoIds: videoIds.join(',') });
    if (!videosRes.ok) return { error: videosRes.data?.error?.message || videosRes.data?.error || `Request failed (${videosRes.status}).` };
    recentVideos = Array.isArray(videosRes.data?.items) ? videosRes.data.items : [];
  }

  const parsedVideos = recentVideos.map(v => ({
    id: v.id,
    title: v.snippet?.title || 'Untitled',
    thumbnail: v.snippet?.thumbnails?.medium?.url || v.snippet?.thumbnails?.default?.url || '',
    publishedAt: v.snippet?.publishedAt ? new Date(v.snippet.publishedAt).getTime() : 0,
    views: Number(v.statistics?.viewCount || 0),
    durationSeconds: parseIsoDuration(v.contentDetails?.duration),
  })).sort((a, b) => b.publishedAt - a.publishedAt);

  const viewsList = parsedVideos.map(v => v.views);
  const avgViews = viewsList.length > 0 ? Math.round(viewsList.reduce((a, b) => a + b, 0) / viewsList.length) : null;
  const medianViews = viewsList.length > 0 ? median(viewsList) : null;
  const totalWatchTime = parsedVideos.reduce((sum, v) => sum + v.durationSeconds, 0);

  let mostViewed = null, leastViewed = null;
  if (parsedVideos.length > 0) {
    mostViewed = parsedVideos.reduce((a, b) => (b.views > a.views ? b : a));
    leastViewed = parsedVideos.reduce((a, b) => (b.views < a.views ? b : a));
  }

  let uploadFrequencyDays = null;
  if (parsedVideos.length >= 2) {
    const times = parsedVideos.map(v => v.publishedAt).sort((a, b) => b - a);
    const gaps = [];
    for (let i = 0; i < times.length - 1; i++) gaps.push((times[i] - times[i + 1]) / (1000 * 60 * 60 * 24));
    uploadFrequencyDays = gaps.reduce((a, b) => a + b, 0) / gaps.length;
  }

  let trend = null;
  if (parsedVideos.length >= 10) {
    const newest5 = parsedVideos.slice(0, 5).map(v => v.views);
    const oldest5 = parsedVideos.slice(-5).map(v => v.views);
    const avgNew = newest5.reduce((a, b) => a + b, 0) / newest5.length;
    const avgOld = oldest5.reduce((a, b) => a + b, 0) / oldest5.length;
    const pct = avgOld > 0 ? ((avgNew - avgOld) / avgOld) * 100 : 0;
    trend = { direction: pct > 5 ? 'up' : pct < -5 ? 'down' : 'flat', pct };
  }

  // --- Statistical layer: per-video z-scores, growth regression, momentum score ---
  let standoutVideos = null, underperformers = null, growth = null, momentum = null, consistencyPct = null;
  if (parsedVideos.length >= 5 && avgViews !== null) {
    const sd = stdDev(viewsList, avgViews);
    const withZ = parsedVideos.map(v => ({ ...v, z: sd > 0 ? (v.views - avgViews) / sd : 0 }));
    standoutVideos = [...withZ].sort((a, b) => b.z - a.z).filter(v => v.z > 1).slice(0, 3);
    underperformers = [...withZ].sort((a, b) => a.z - b.z).filter(v => v.z < -1).slice(0, 2);
    consistencyPct = avgViews > 0 ? Math.max(0, 100 - (sd / avgViews) * 100) : null;

    // Chronological order (oldest first) for the growth-trend regression.
    const chrono = [...parsedVideos].reverse();
    const xs = chrono.map((_, i) => i);
    const ys = chrono.map(v => v.views);
    const fit = fitLinear(xs, ys);
    if (fit) {
      const nextIndex = xs.length;
      const forecastNext = Math.max(0, fit.slope * nextIndex + fit.intercept);
      const growthRatePct = avgViews > 0 ? (fit.slope / avgViews) * 100 : 0;
      growth = { slope: fit.slope, r2: fit.r2, forecastNext, growthRatePct };

      const latestZ = withZ[0]?.z || 0;
      const growthComponent = Math.max(-30, Math.min(30, growthRatePct * 3));
      const zComponent = Math.max(-15, Math.min(15, latestZ * 10));
      const consistencyComponent = consistencyPct !== null ? Math.max(-5, Math.min(5, (consistencyPct - 50) * 0.1)) : 0;
      momentum = Math.round(Math.max(0, Math.min(100, 50 + growthComponent + zComponent + consistencyComponent)));
    }
  }

  return {
    title: snippet.title || 'Unknown channel',
    avatar: snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || '',
    subscribers: stats.hiddenSubscriberCount ? null : stats.subscriberCount,
    hiddenSubs: !!stats.hiddenSubscriberCount,
    totalViews: Number(stats.viewCount || 0),
    totalVideos: Number(stats.videoCount || 0),
    publishedAt: snippet.publishedAt ? new Date(snippet.publishedAt).toISOString().split('T')[0] : '—',
    country: snippet.country || null,
    sampleSize: parsedVideos.length,
    avgViews, medianViews, totalWatchTime, mostViewed, leastViewed, uploadFrequencyDays, trend,
    standoutVideos, underperformers, growth, momentum, consistencyPct,
  };
}

export default function YoutubeChannelAnalyzer({ onResult, initialInputs, resultActions }) {
  const [input, setInput] = useState(initialInputs?.input ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ input });
  const handleCalculate = () => calculate(() => computeChannelAnalysis(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setInput(SAMPLE.input);
    calculate(() => computeChannelAnalysis(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeChannelAnalysis({ input: initialInputs.input ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      Channel: result.title,
      Subscribers: result.hiddenSubs ? 'Hidden' : `≈${formatCount(result.subscribers)}`,
      'Avg Views (recent)': result.avgViews !== null ? formatCount(result.avgViews) : '—',
      Trend: result.trend ? `${result.trend.direction} ${result.trend.pct.toFixed(1)}%` : '—',
      'Momentum Score': result.momentum !== null ? `${result.momentum}/100` : '—',
      'Next Video Forecast': result.growth ? `~${formatCount(Math.round(result.growth.forecastNext))} views` : '—',
    });
  }, [result]);

  const TrendIcon = result?.trend?.direction === 'up' ? ArrowUp : result?.trend?.direction === 'down' ? ArrowDown : Minus;
  const trendColor = result?.trend?.direction === 'up' ? '#10b981' : result?.trend?.direction === 'down' ? '#ef4444' : '#6b7280';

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
                <div className="flex items-center gap-1 text-xs text-muted flex-wrap">
Joined {result.publishedAt}
                  {result.country && <span className="flex items-center gap-1 ml-2">{result.country}</span>}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-[var(--surface-2)] p-3 text-center">
                <p className="text-sm font-bold text-[var(--fg)] tabular-nums">{result.hiddenSubs ? 'Hidden' : `≈${formatCount(result.subscribers)}`}</p>
                <p className="text-sm text-muted">Subscribers</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-3 text-center">
                <Eye className="w-4 h-4 mx-auto mb-1" style={{ color: '#FF0000' }} />
                <p className="text-sm font-bold text-[var(--fg)] tabular-nums">{formatCount(result.totalViews)}</p>
                <p className="text-sm text-muted">Total views</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-3 text-center">
                <p className="text-sm font-bold text-[var(--fg)] tabular-nums">{result.totalVideos}</p>
                <p className="text-sm text-muted">Videos</p>
              </div>
            </div>

            {result.sampleSize > 0 && (
              <>
                <p className="text-sm text-muted px-1">Last {result.sampleSize} uploads</p>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-[var(--surface-2)] p-3 text-center">
                    <p className="text-sm font-bold text-[var(--fg)] tabular-nums">{result.avgViews !== null ? formatCount(result.avgViews) : '—'}</p>
                    <p className="text-sm text-muted">Avg views</p>
                  </div>
                  <div className="rounded-xl bg-[var(--surface-2)] p-3 text-center">
                    <p className="text-sm font-bold text-[var(--fg)] tabular-nums">{result.medianViews !== null ? formatCount(result.medianViews) : '—'}</p>
                    <p className="text-sm text-muted">Median views</p>
                  </div>
                  <div className="rounded-xl bg-[var(--surface-2)] p-3 text-center">
                    <p className="text-sm font-bold text-[var(--fg)] tabular-nums">{result.uploadFrequencyDays !== null ? `${result.uploadFrequencyDays.toFixed(1)}d` : '—'}</p>
                    <p className="text-sm text-muted">Days between uploads</p>
                  </div>
                  <div className="rounded-xl bg-[var(--surface-2)] p-3 text-center">
                    <p className="text-sm font-bold text-[var(--fg)] tabular-nums">{formatDuration(result.totalWatchTime)}</p>
                    <p className="text-sm text-muted">Sample watch time</p>
                  </div>
                </div>

                {result.trend && (
                  <div className="rounded-xl p-3 flex items-center gap-2 justify-center" style={{ backgroundColor: `${trendColor}1a` }}>
                    <TrendIcon className="w-4 h-4" style={{ color: trendColor }} />
                    <span className="text-sm font-bold" style={{ color: trendColor }}>
                      Trending {result.trend.direction} {result.trend.pct !== 0 ? `${Math.abs(result.trend.pct).toFixed(1)}%` : ''}
                    </span>
                    <span className="text-xs text-muted">(newest 5 vs oldest 5 of sample)</span>
                  </div>
                )}

                {result.momentum !== null && (
                  <div className="rounded-xl border p-4" style={{ borderColor: '#8B5CF640', backgroundColor: '#8B5CF60d' }}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm text-muted">Momentum score</p>
                      </div>
                      <span className="text-2xl font-bold tabular-nums" style={{ color: '#8B5CF6' }}>{result.momentum}<span className="text-sm text-muted">/100</span></span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--surface-2)] overflow-hidden mb-2">
                      <div className="h-full rounded-full" style={{ width: `${result.momentum}%`, backgroundColor: '#8B5CF6' }} />
                    </div>
                    <p className="text-xs text-muted">
                      Composite of upload-to-upload growth trend (regression slope, R² {result.growth.r2.toFixed(2)}),
                      the latest video's z-score vs. this channel's own baseline, and upload consistency — not a comparison to other channels.
                    </p>
                    {result.growth && (
                      <p className="text-xs font-semibold text-[var(--fg)] mt-2">
                        Trend-projected next upload: ~{formatCount(Math.round(result.growth.forecastNext))} views
                        {' '}({result.growth.growthRatePct >= 0 ? '+' : ''}{result.growth.growthRatePct.toFixed(1)}% per upload)
                      </p>
                    )}
                  </div>
                )}

                {(result.standoutVideos?.length > 0 || result.underperformers?.length > 0) && (
                  <div className="rounded-xl bg-[var(--surface-2)] p-3 space-y-2.5">
                    <p className="text-sm text-muted">Statistical outliers vs. this channel's own baseline (z-score)</p>
                    {result.standoutVideos?.map(v => (
                      <div key={v.id} className="flex items-center gap-2.5">
                        {v.thumbnail && <img src={v.thumbnail} alt="" className="w-14 h-8 rounded object-cover shrink-0" />}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-[var(--fg)] line-clamp-1">{v.title}</p>
                          <p className="text-xs text-muted">{formatCount(v.views)} views</p>
                        </div>
                        <span className="shrink-0 flex items-center gap-1 text-xs font-bold text-orange-500">
z={v.z.toFixed(1)}
                        </span>
                      </div>
                    ))}
                    {result.underperformers?.map(v => (
                      <div key={v.id} className="flex items-center gap-2.5">
                        {v.thumbnail && <img src={v.thumbnail} alt="" className="w-14 h-8 rounded object-cover shrink-0" />}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-[var(--fg)] line-clamp-1">{v.title}</p>
                          <p className="text-xs text-muted">{formatCount(v.views)} views</p>
                        </div>
                        <span className="shrink-0 flex items-center gap-1 text-xs font-bold text-muted">
z={v.z.toFixed(1)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {result.mostViewed && (
                  <div className="rounded-xl bg-[var(--surface-2)] p-3">
                    <p className="text-sm text-muted mb-2">Top performing recent video</p>
                    <div className="flex items-center gap-3">
                      {result.mostViewed.thumbnail && <img src={result.mostViewed.thumbnail} alt="" className="w-20 h-12 rounded-lg object-cover shrink-0" />}
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[var(--fg)] line-clamp-2">{result.mostViewed.title}</p>
                        <p className="text-xs text-muted">{formatCount(result.mostViewed.views)} views</p>
                      </div>
                    </div>
                  </div>
                )}
              </>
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
