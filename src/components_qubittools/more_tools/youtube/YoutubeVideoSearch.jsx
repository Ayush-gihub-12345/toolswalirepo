import React, { useEffect, useState } from 'react';
import { ExternalLink, Search } from "../icons.jsx";
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { callWorkerBackend } from '../lib/worker-backend.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const ORDERS = [
  { key: 'relevance', label: 'Relevance' },
  { key: 'viewCount', label: 'View count' },
  { key: 'date', label: 'Upload date (newest)' },
  { key: 'rating', label: 'Rating' },
];

const UPLOADED = [
  { key: 'any', label: 'Any time' },
  { key: '7', label: 'Last 7 days' },
  { key: '30', label: 'Last 30 days' },
  { key: '365', label: 'Last year' },
];

const DURATIONS = [
  { key: 'any', label: 'Any length' },
  { key: 'short', label: 'Short (< 4 min)' },
  { key: 'medium', label: 'Medium (4-20 min)' },
  { key: 'long', label: 'Long (> 20 min)' },
];

const COUNTS = [
  { key: '10', label: '10 results' },
  { key: '25', label: '25 results' },
];

const SAMPLE = { query: 'iphone 16 review', order: 'viewCount', uploaded: '30', duration: 'any', maxResults: '10' };

async function computeSearch({ query, order, uploaded, duration, maxResults }) {
  const q = String(query || '').trim();
  if (!q) return { error: 'Enter a search keyword.' };

  const params = {
    query: q,
    order: order || 'relevance',
    maxResults: maxResults || '10',
    duration: duration && duration !== 'any' ? duration : '',
    publishedAfter: '',
  };

  if (uploaded && uploaded !== 'any') {
    const days = Number(uploaded);
    params.publishedAfter = new Date(Date.now() - days * 86400000).toISOString();
  }

  const { ok, status, data } = await callWorkerBackend('youtube-video-search', 'default', params);
  if (!ok) {
    const message = data?.error?.message || data?.error;
    return { error: message || `Request failed with status ${status}.` };
  }

  const items = Array.isArray(data?.items) ? data.items : [];
  if (items.length === 0) return { error: 'No videos found for that search. Try a broader keyword or wider filters.' };

  return {
    query: q,
    total: items.length,
    results: items
      .filter(item => item?.id?.videoId)
      .map(item => ({
        videoId: item.id.videoId,
        title: item.snippet?.title || 'Untitled',
        channel: item.snippet?.channelTitle || 'Unknown channel',
        thumbnail: item.snippet?.thumbnails?.medium?.url || item.snippet?.thumbnails?.default?.url || '',
        published: item.snippet?.publishedAt ? new Date(item.snippet.publishedAt).toISOString().split('T')[0] : '',
      })),
  };
}

export default function YoutubeVideoSearch({ onResult, initialInputs, resultActions }) {
  const [query, setQuery] = useState(initialInputs?.query ?? '');
  const [order, setOrder] = useState(initialInputs?.order || 'relevance');
  const [uploaded, setUploaded] = useState(initialInputs?.uploaded || 'any');
  const [duration, setDuration] = useState(initialInputs?.duration || 'any');
  const [maxResults, setMaxResults] = useState(initialInputs?.maxResults || '10');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ query, order, uploaded, duration, maxResults });
  const handleCalculate = () => calculate(() => computeSearch(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setQuery(SAMPLE.query); setOrder(SAMPLE.order); setUploaded(SAMPLE.uploaded);
    setDuration(SAMPLE.duration); setMaxResults(SAMPLE.maxResults);
    calculate(() => computeSearch(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeSearch({
      query: initialInputs.query ?? '', order: initialInputs.order || 'relevance',
      uploaded: initialInputs.uploaded || 'any', duration: initialInputs.duration || 'any',
      maxResults: initialInputs.maxResults || '10',
    }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      Query: result.query,
      'Results Found': String(result.total),
      'Top Result': result.results[0] ? `${result.results[0].title} — ${result.results[0].channel}` : '—',
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Search keyword</label>
            <input type="text" value={query} onChange={e => setQuery(e.target.value)} placeholder="iphone 16 review" className={inputClass} />
          </div>
          <OptionDropdown label="Sort by" options={ORDERS} value={order} onChange={setOrder} />
          <div className="grid grid-cols-2 gap-3">
            <OptionDropdown label="Uploaded" options={UPLOADED} value={uploaded} onChange={setUploaded} />
            <OptionDropdown label="Duration" options={DURATIONS} value={duration} onChange={setDuration} />
          </div>
          <OptionDropdown label="Results" options={COUNTS} value={maxResults} onChange={setMaxResults} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-3">
            <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
              <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.total}</p>
              <p className="text-sm text-muted">Results for "{result.query}"</p>
            </div>

            {result.results.map((video, i) => (
              <div key={video.videoId} className="rounded-xl bg-[var(--surface-2)] p-3 flex gap-3">
                <span className="text-xs font-bold text-muted w-5 shrink-0 pt-1">{i + 1}</span>
                {video.thumbnail && (
                  <img src={video.thumbnail} alt="" className="w-24 h-14 rounded-lg object-cover shrink-0" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[var(--fg)] line-clamp-2">{video.title}</p>
                  <p className="text-xs text-muted mt-0.5">{video.channel}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-muted">{video.published}</span>
                    <a
                      href={`https://www.youtube.com/watch?v=${video.videoId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs font-medium hover:underline"
                      style={{ color: '#FF0000' }}
                    >
                      Watch <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-muted text-sm">
            <Search className="w-6 h-6 opacity-30" />
            {result?.error || 'Enter a keyword and filters, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
