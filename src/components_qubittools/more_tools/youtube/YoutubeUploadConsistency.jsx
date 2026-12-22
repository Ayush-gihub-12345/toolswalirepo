import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { callWorkerBackend } from '../lib/worker-backend.js';
import { resolveChannelItem, CHANNEL_SEARCH_HINT } from '../lib/youtube-channel-resolve.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const COUNTS = [{ key: '10', label: '10 videos' }, { key: '25', label: '25 videos' }, { key: '50', label: '50 videos' }];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const SAMPLE = { input: '@mkbhd', maxResults: '25' };

function formatHourInZones(hourUtc) {
  const ref = new Date();
  ref.setUTCHours(hourUtc, 0, 0, 0);
  const zones = [
    { label: 'ET', tz: 'America/New_York' },
    { label: 'UK', tz: 'Europe/London' },
    { label: 'IST', tz: 'Asia/Kolkata' },
  ];
  return zones.map(z => ({
    label: z.label,
    time: new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: z.tz }).format(ref),
  }));
}

function formatCount(n) {
  const num = Number(n);
  if (!isFinite(num)) return '—';
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M';
  if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K';
  return String(num);
}

async function computeConsistency({ input, maxResults }) {
  const { item: channel, error } = await resolveChannelItem('youtube-upload-consistency', input);
  if (error) return { error };
  if (!channel) return { error: 'No channel found for that input.' };
  const uploadsPlaylistId = channel.contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsPlaylistId) return { error: 'Could not find an uploads playlist for this channel.' };

  const itemsRes = await callWorkerBackend('youtube-upload-consistency', 'items', { playlistId: uploadsPlaylistId, maxResults });
  if (!itemsRes.ok) return { error: itemsRes.data?.error?.message || itemsRes.data?.error || `Request failed (${itemsRes.status}).` };
  const items = Array.isArray(itemsRes.data?.items) ? itemsRes.data.items : [];
  if (items.length < 2) return { error: 'Not enough uploads found to analyze consistency (need at least 2).' };
  const videoIds = items.map(i => i.contentDetails?.videoId).filter(Boolean);

  const videosRes = await callWorkerBackend('youtube-upload-consistency', 'videos', { videoIds: videoIds.join(',') });
  if (!videosRes.ok) return { error: videosRes.data?.error?.message || videosRes.data?.error || `Request failed (${videosRes.status}).` };
  const videoItems = Array.isArray(videosRes.data?.items) ? videosRes.data.items : [];

  const uploads = videoItems
    .map(item => ({ publishedAt: item.snippet?.publishedAt, views: Number(item.statistics?.viewCount || 0) }))
    .filter(u => u.publishedAt)
    .sort((a, b) => new Date(a.publishedAt) - new Date(b.publishedAt));

  if (uploads.length < 2) return { error: 'Not enough valid publish dates found to analyze.' };

  const gaps = [];
  for (let i = 1; i < uploads.length; i++) {
    gaps.push((new Date(uploads[i].publishedAt) - new Date(uploads[i - 1].publishedAt)) / 86400000);
  }
  const avgGapDays = gaps.reduce((s, g) => s + g, 0) / gaps.length;
  const longestGapDays = Math.max(...gaps);

  const dayCounts = new Array(7).fill(0);
  const hourCounts = new Array(24).fill(0);
  const viewsByDay = new Array(7).fill(0).map(() => ({ total: 0, count: 0 }));
  uploads.forEach(u => {
    const d = new Date(u.publishedAt);
    const day = d.getUTCDay();
    dayCounts[day]++;
    hourCounts[d.getUTCHours()]++;
    viewsByDay[day].total += u.views;
    viewsByDay[day].count++;
  });

  const mostCommonDay = DAYS[dayCounts.indexOf(Math.max(...dayCounts))];
  const mostCommonHour = hourCounts.indexOf(Math.max(...hourCounts));

  const dayBars = DAYS.map((d, i) => ({
    day: d,
    count: dayCounts[i],
    avgViews: viewsByDay[i].count > 0 ? Math.round(viewsByDay[i].total / viewsByDay[i].count) : 0,
  }));

  return {
    channelTitle: channel.snippet?.title || 'Unknown channel',
    videosAnalyzed: uploads.length,
    avgGapDays,
    longestGapDays,
    mostCommonDay,
    mostCommonHour,
    dayBars,
  };
}

export default function YoutubeUploadConsistency({ onResult, initialInputs, resultActions }) {
  const [input, setInput] = useState(initialInputs?.input ?? '');
  const [maxResults, setMaxResults] = useState(initialInputs?.maxResults || '25');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ input, maxResults });
  const handleCalculate = () => calculate(() => computeConsistency(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setInput(SAMPLE.input); setMaxResults(SAMPLE.maxResults);
    calculate(() => computeConsistency(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeConsistency({ input: initialInputs.input ?? '', maxResults: initialInputs.maxResults || '25' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      Channel: result.channelTitle,
      'Avg Days Between Uploads': result.avgGapDays.toFixed(1),
      'Most Common Upload Day': result.mostCommonDay,
    });
  }, [result]);

  const maxAvgViews = result && !result.error ? Math.max(...result.dayBars.map(d => d.avgViews), 1) : 1;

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
          <OptionDropdown label="Recent videos to analyze" options={COUNTS} value={maxResults} onChange={setMaxResults} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <p className="text-sm font-bold text-[var(--fg)]">{result.channelTitle}</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.avgGapDays.toFixed(1)}d</p>
                <p className="text-sm text-muted">Avg days between uploads</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.longestGapDays.toFixed(0)}d</p>
                <p className="text-sm text-muted">Longest gap</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-lg font-bold text-[var(--fg)]">{result.mostCommonDay}</p>
                <p className="text-sm text-muted">Most common day</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.mostCommonHour}:00 UTC</p>
                <p className="text-sm text-muted">Most common hour</p>
                <p className="text-xs text-muted mt-1">
                  {formatHourInZones(result.mostCommonHour).map(z => `${z.time} ${z.label}`).join(' · ')}
                </p>
              </div>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <div className="flex items-center gap-2 mb-3">
                <p className="text-sm text-muted">Avg views by upload day</p>
              </div>
              <div className="flex items-end justify-between gap-1.5 h-24">
                {result.dayBars.map(d => (
                  <div key={d.day} className="flex-1 flex flex-col items-center justify-end gap-1">
                    <div className="w-full rounded-t-md" style={{ height: `${(d.avgViews / maxAvgViews) * 100}%`, minHeight: d.avgViews > 0 ? 4 : 0, backgroundColor: '#FF0000', opacity: 0.7 }} />
                    <span className="text-xs text-muted">{d.day}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted mt-2">Upload times are shown in UTC — adjust for your channel's local timezone.</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a channel and video count, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
