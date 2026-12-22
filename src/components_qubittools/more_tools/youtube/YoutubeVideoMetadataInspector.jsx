import React, { useEffect, useState } from 'react';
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
    const shortsMatch = url.pathname.match(/\/(shorts|embed)\/([a-zA-Z0-9_-]{11})/);
    if (shortsMatch) return shortsMatch[2];
  } catch {
    // fall through
  }
  return null;
}

async function computeMetadata({ input }) {
  const videoId = extractVideoId(input);
  if (!videoId) return { error: 'Enter a valid YouTube video URL or 11-character video ID.' };

  const { ok, status, data } = await callWorkerBackend('youtube-video-metadata-inspector', 'default', { videoId });
  if (!ok) {
    const message = data?.error?.message || data?.error;
    return { error: message || `Request failed with status ${status}.` };
  }

  const item = Array.isArray(data?.items) ? data.items[0] : null;
  if (!item) return { error: 'No video found for that URL/ID.' };

  const snippet = item.snippet || {};
  const status_ = item.status || {};
  const details = item.contentDetails || {};
  const categoryId = snippet.categoryId ? Number(snippet.categoryId) : null;
  const contentRating = details.contentRating && Object.keys(details.contentRating).length > 0 ? details.contentRating : null;

  return {
    title: snippet.title || 'Untitled',
    thumbnail: snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || '',
    category: categoryId !== null ? (CATEGORY_MAP[categoryId] || `Category ${categoryId}`) : 'Unknown',
    defaultLanguage: snippet.defaultLanguage || 'Not specified',
    defaultAudioLanguage: snippet.defaultAudioLanguage || 'Not specified',
    license: status_.license === 'creativeCommon' ? 'Creative Commons' : 'Standard YouTube License',
    isCreativeCommons: status_.license === 'creativeCommon',
    embeddable: status_.embeddable ? 'Yes' : 'No',
    contentRating,
    definition: (details.definition || 'sd').toUpperCase(),
    caption: details.caption === 'true' ? 'Available' : 'Not available',
  };
}

export default function YoutubeVideoMetadataInspector({ onResult, initialInputs, resultActions }) {
  const [input, setInput] = useState(initialInputs?.input ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ input });
  const handleCalculate = () => calculate(() => computeMetadata(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setInput(SAMPLE.input);
    calculate(() => computeMetadata(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeMetadata({ input: initialInputs.input ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      Video: result.title,
      Category: result.category,
      License: result.license,
      Definition: result.definition,
    });
  }, [result]);

  const rows = result && !result.error ? [
    ['Category', result.category],
    ['Default Language', result.defaultLanguage],
    ['Default Audio Language', result.defaultAudioLanguage],
    ['Embeddable', result.embeddable],
    ['Definition', result.definition],
    ['Captions', result.caption],
    ['Content Rating', result.contentRating ? Object.entries(result.contentRating).map(([k, v]) => `${k}: ${v}`).join(', ') : 'No restrictions'],
  ] : [];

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

            {result.isCreativeCommons && (
              <div className="rounded-xl p-3 flex items-center gap-2 justify-center" style={{ backgroundColor: 'rgba(16,185,129,0.1)' }}>

                <span className="text-sm font-bold" style={{ color: '#10b981' }}>Creative Commons licensed — reusable/remixable</span>
              </div>
            )}

            <div className="rounded-xl bg-[var(--surface-2)] divide-y divide-[var(--line)]">
              {rows.map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <span className="text-xs text-muted shrink-0">{label}</span>
                  <span className="text-sm font-medium text-[var(--fg)] text-right">{value}</span>
                </div>
              ))}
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
