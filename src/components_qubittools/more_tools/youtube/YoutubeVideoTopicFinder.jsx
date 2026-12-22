import React, { useEffect, useState } from 'react';
import { ExternalLink } from "../icons.jsx";
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { callWorkerBackend } from '../lib/worker-backend.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { input: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' };

const CATEGORY_MAP = {
  1: 'Film & Animation', 2: 'Autos & Vehicles', 10: 'Music', 15: 'Pets & Animals',
  17: 'Sports', 19: 'Travel & Events', 20: 'Gaming', 22: 'People & Blogs',
  23: 'Comedy', 24: 'Entertainment', 25: 'News & Politics', 26: 'Howto & Style',
  27: 'Education', 28: 'Science & Technology', 29: 'Nonprofits & Activism',
};

function extractVideoId(raw) {
  const text = String(raw || '').trim();
  if (!text) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(text)) return text;
  try {
    const url = new URL(text.includes('://') ? text : `https://${text}`);
    if (url.hostname.includes('youtu.be')) return url.pathname.replace('/', '') || null;
    if (url.searchParams.get('v')) return url.searchParams.get('v');
    const m = url.pathname.match(/\/(shorts|embed)\/([a-zA-Z0-9_-]{11})/);
    if (m) return m[2];
  } catch {
    // fall through
  }
  return null;
}

function topicLabel(url) {
  const raw = String(url || '').split('/').pop() || '';
  return decodeURIComponent(raw).replace(/_/g, ' ');
}

async function computeTopics({ input }) {
  const videoId = extractVideoId(input);
  if (!videoId) return { error: 'Enter a valid YouTube video URL or 11-character video ID.' };

  const { ok, status, data } = await callWorkerBackend('youtube-video-topic-finder', 'default', { videoId });
  if (!ok) {
    const message = data?.error?.message || data?.error;
    return { error: message || `Request failed with status ${status}.` };
  }

  const item = Array.isArray(data?.items) ? data.items[0] : null;
  if (!item) return { error: 'No video found for that URL/ID.' };

  const snippet = item.snippet || {};
  const topicDetails = item.topicDetails || {};
  const topicUrls = Array.isArray(topicDetails.topicCategories) ? topicDetails.topicCategories : [];
  const categoryId = snippet.categoryId ? Number(snippet.categoryId) : null;

  return {
    title: snippet.title || 'Untitled',
    thumbnail: snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || '',
    category: categoryId !== null ? (CATEGORY_MAP[categoryId] || `Category ${categoryId}`) : 'Unknown',
    topics: topicUrls.map(url => ({ url, label: topicLabel(url) })),
  };
}

export default function YoutubeVideoTopicFinder({ onResult, initialInputs, resultActions }) {
  const [input, setInput] = useState(initialInputs?.input ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ input });
  const handleCalculate = () => calculate(() => computeTopics(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setInput(SAMPLE.input);
    calculate(() => computeTopics(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeTopics({ input: initialInputs.input ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      Video: result.title,
      Category: result.category,
      Topics: result.topics.map(t => t.label).join(', ') || 'None',
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>YouTube video URL or ID</label>
            <input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder="https://www.youtube.com/watch?v=dQw4w9WgXcQ" className={inputClass} />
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
              {result.thumbnail && <img src={result.thumbnail} alt="" className="w-20 h-12 rounded-lg object-cover shrink-0" />}
              <p className="text-sm font-bold text-[var(--fg)] line-clamp-2">{result.title}</p>
            </div>

            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-sm text-muted mb-1">Content category</p>
              <p className="text-sm font-bold text-[var(--fg)]">{result.category}</p>
            </div>

            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <div className="flex items-center gap-2 mb-3">
                <p className="text-sm text-muted">Wikipedia topic categories</p>
              </div>
              {result.topics.length === 0 ? (
                <p className="text-sm text-muted">This video has no associated topic categories.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {result.topics.map(topic => (
                    <a
                      key={topic.url}
                      href={topic.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-soft btn-sm"
                    >
                      {topic.label} <ExternalLink className="w-3 h-3 opacity-60" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Paste a video URL, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
