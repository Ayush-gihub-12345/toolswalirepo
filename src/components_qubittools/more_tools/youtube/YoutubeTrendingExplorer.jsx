import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { callWorkerBackend } from '../lib/worker-backend.js';

const COUNTRIES = [
  { key: 'US', label: 'United States' }, { key: 'GB', label: 'United Kingdom' },
  { key: 'CA', label: 'Canada' }, { key: 'AU', label: 'Australia' },
  { key: 'IN', label: 'India' }, { key: 'DE', label: 'Germany' },
  { key: 'FR', label: 'France' }, { key: 'JP', label: 'Japan' },
  { key: 'BR', label: 'Brazil' }, { key: 'KR', label: 'South Korea' },
];

const CATEGORIES = [
  { key: '', label: 'All Categories' }, { key: '10', label: 'Music' },
  { key: '20', label: 'Gaming' }, { key: '17', label: 'Sports' },
  { key: '24', label: 'Entertainment' }, { key: '25', label: 'News & Politics' },
  { key: '28', label: 'Science & Technology' }, { key: '22', label: 'People & Blogs' },
  { key: '23', label: 'Comedy' }, { key: '26', label: 'Howto & Style' },
];

const SAMPLE = { region: 'US', categoryId: '' };

function formatCount(n) {
  const num = Number(n);
  if (!isFinite(num)) return '—';
  if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(1) + 'B';
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M';
  if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K';
  return String(num);
}

async function computeTrending({ region, categoryId }) {
  const { ok, status, data } = await callWorkerBackend('youtube-trending-explorer', 'default', { region, categoryId: categoryId || '' });
  if (!ok) {
    const message = data?.error?.message || data?.error;
    return { error: message || `Request failed with status ${status}.` };
  }
  const items = Array.isArray(data?.items) ? data.items : [];
  if (items.length === 0) return { error: 'No trending videos found for that region/category.' };

  const videos = items.map((item, i) => {
    const snippet = item.snippet || {};
    const stats = item.statistics || {};
    return {
      rank: i + 1,
      id: item.id,
      title: snippet.title || 'Untitled',
      channelTitle: snippet.channelTitle || 'Unknown',
      thumbnail: snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || '',
      views: Number(stats.viewCount || 0),
      likes: Number(stats.likeCount || 0),
    };
  });

  return { videos, region, categoryId };
}

export default function YoutubeTrendingExplorer({ onResult, initialInputs, resultActions }) {
  const [region, setRegion] = useState(initialInputs?.region || 'US');
  const [categoryId, setCategoryId] = useState(initialInputs?.categoryId ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ region, categoryId });
  const handleCalculate = () => calculate(() => computeTrending(buildArgs()));
  const handleSample = () => {
    setRegion(SAMPLE.region);
    setCategoryId(SAMPLE.categoryId);
    calculate(() => computeTrending(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeTrending({ region: initialInputs.region || 'US', categoryId: initialInputs.categoryId ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { Region: result.region, '#1 Trending': result.videos[0]?.title || '—' });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5">
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Country" options={COUNTRIES} value={region} onChange={setRegion} />
          <OptionDropdown label="Category" options={CATEGORIES} value={categoryId} onChange={setCategoryId} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {result.videos.map(v => (
              <div key={v.id} className="rounded-xl bg-[var(--surface-2)] p-2.5 flex items-center gap-3">
                <span className="w-6 text-center text-sm font-bold shrink-0" style={{ color: '#FF0000' }}>{v.rank}</span>
                {v.thumbnail && <img src={v.thumbnail} alt="" className="w-20 h-12 rounded-lg object-cover shrink-0" />}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[var(--fg)] line-clamp-1">{v.title}</p>
                  <p className="text-xs text-muted truncate">{v.channelTitle}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-bold text-[var(--fg)] tabular-nums">{formatCount(v.views)}</p>
                  <p className="text-xs text-muted">{formatCount(v.likes)} likes</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Choose a country and category, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
