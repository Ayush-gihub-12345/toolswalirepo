import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { resolveChannelItem, CHANNEL_SEARCH_HINT } from '../lib/youtube-channel-resolve.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { channelA: '@mkbhd', channelB: '@LinusTechTips' };

function formatCount(n) {
  const num = Number(n);
  if (!isFinite(num)) return '—';
  if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(1) + 'B';
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M';
  if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K';
  return String(num);
}

async function fetchChannel(label, raw) {
  const { item, error } = await resolveChannelItem('youtube-channel-comparison', raw);
  if (error) throw new Error(`${label}: ${error}`);
  if (!item) throw new Error(`${label}: no channel found for that handle/URL/ID.`);

  const snippet = item.snippet || {};
  const stats = item.statistics || {};
  const views = Number(stats.viewCount || 0);
  const videos = Number(stats.videoCount || 0);

  return {
    title: snippet.title || 'Unknown channel',
    avatar: snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || '',
    subscribers: stats.hiddenSubscriberCount ? null : Number(stats.subscriberCount || 0),
    hiddenSubs: !!stats.hiddenSubscriberCount,
    views,
    videos,
    avgViewsPerVideo: videos > 0 ? Math.round(views / videos) : 0,
    publishedAt: snippet.publishedAt ? new Date(snippet.publishedAt).toISOString().split('T')[0] : '—',
  };
}

async function computeComparison({ channelA, channelB }) {
  if (!String(channelA || '').trim() || !String(channelB || '').trim()) {
    return { error: 'Enter both Channel A and Channel B.' };
  }
  try {
    const [a, b] = await Promise.all([fetchChannel('Channel A', channelA), fetchChannel('Channel B', channelB)]);
    return { a, b };
  } catch (err) {
    return { error: err?.message || 'Something went wrong fetching one of the channels.' };
  }
}

const Row = ({ label, aVal, bVal, aDisplay, bDisplay }) => {
  const aWins = aVal > bVal;
  const bWins = bVal > aVal;
  return (
    <div className="grid grid-cols-3 items-center gap-2 py-2 border-b border-[var(--line)] last:border-0">
      <p className={`text-sm tabular-nums text-right ${aWins ? 'font-bold' : 'text-[var(--fg)]'}`} style={aWins ? { color: '#FF0000' } : {}}>{aDisplay}</p>
      <p className="text-sm text-muted text-center">{label}</p>
      <p className={`text-sm tabular-nums text-left ${bWins ? 'font-bold' : 'text-[var(--fg)]'}`} style={bWins ? { color: '#FF0000' } : {}}>{bDisplay}</p>
    </div>
  );
};

export default function YoutubeChannelComparison({ onResult, initialInputs, resultActions }) {
  const [channelA, setChannelA] = useState(initialInputs?.channelA ?? '');
  const [channelB, setChannelB] = useState(initialInputs?.channelB ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ channelA, channelB });
  const handleCalculate = () => calculate(() => computeComparison(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setChannelA(SAMPLE.channelA);
    setChannelB(SAMPLE.channelB);
    calculate(() => computeComparison(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeComparison({ channelA: initialInputs.channelA ?? '', channelB: initialInputs.channelB ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Channel A': result.a.title,
      'Channel B': result.b.title,
      'Higher Subscribers': (result.a.subscribers ?? 0) >= (result.b.subscribers ?? 0) ? result.a.title : result.b.title,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Channel A @handle, URL, ID, or name</label>
            <input type="text" value={channelA} onChange={e => setChannelA(e.target.value)} placeholder="@mkbhd" className={inputClass} />
            <p className="mt-1 text-xs text-muted">{CHANNEL_SEARCH_HINT}</p>
          </div>
          <div>
            <label className={labelClass}>Channel B @handle, URL, ID, or name</label>
            <input type="text" value={channelB} onChange={e => setChannelB(e.target.value)} placeholder="@LinusTechTips" className={inputClass} />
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
            <div className="grid grid-cols-2 gap-3">
              {[result.a, result.b].map((ch, i) => (
                <div key={i} className="flex flex-col items-center text-center gap-1">
                  {ch.avatar && <img src={ch.avatar} alt="" className="w-14 h-14 rounded-full object-cover" />}
                  <p className="text-sm font-bold text-[var(--fg)] line-clamp-1">{ch.title}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <Row label="Subscribers" aVal={result.a.subscribers ?? -1} bVal={result.b.subscribers ?? -1}
                aDisplay={result.a.hiddenSubs ? 'Hidden' : `≈${formatCount(result.a.subscribers)}`}
                bDisplay={result.b.hiddenSubs ? 'Hidden' : `≈${formatCount(result.b.subscribers)}`} />
              <Row label="Total views" aVal={result.a.views} bVal={result.b.views} aDisplay={formatCount(result.a.views)} bDisplay={formatCount(result.b.views)} />
              <Row label="Videos" aVal={result.a.videos} bVal={result.b.videos} aDisplay={String(result.a.videos)} bDisplay={String(result.b.videos)} />
              <Row label="Avg views/video" aVal={result.a.avgViewsPerVideo} bVal={result.b.avgViewsPerVideo} aDisplay={formatCount(result.a.avgViewsPerVideo)} bDisplay={formatCount(result.b.avgViewsPerVideo)} />
              <Row label="Joined" aVal={0} bVal={0} aDisplay={result.a.publishedAt} bDisplay={result.b.publishedAt} />
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter two channels, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
