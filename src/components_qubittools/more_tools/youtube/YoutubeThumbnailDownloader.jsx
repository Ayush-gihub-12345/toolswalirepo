import React, { useEffect, useState } from 'react';
import { Download, ImageOff } from "../icons.jsx";
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { input: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' };

function extractVideoId(raw) {
  const text = String(raw || '').trim();
  if (!text) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(text)) return text;
  try {
    const url = new URL(text.includes('://') ? text : `https://${text}`);
    if (url.hostname.includes('youtu.be')) {
      return url.pathname.replace('/', '') || null;
    }
    if (url.searchParams.get('v')) return url.searchParams.get('v');
    const shortsMatch = url.pathname.match(/\/(shorts|embed)\/([a-zA-Z0-9_-]{11})/);
    if (shortsMatch) return shortsMatch[2];
  } catch {
    // fall through
  }
  return null;
}

const RESOLUTIONS = [
  { key: 'maxresdefault', label: 'Max Resolution', size: '1280x720' },
  { key: 'sddefault', label: 'Standard Definition', size: '640x480' },
  { key: 'hqdefault', label: 'High Quality', size: '480x360' },
  { key: 'mqdefault', label: 'Medium Quality', size: '320x180' },
  { key: 'default', label: 'Default', size: '120x90' },
];

function computeThumbnails({ input }) {
  const videoId = extractVideoId(input);
  if (!videoId) return { error: 'Enter a valid YouTube video URL or 11-character video ID.' };
  return {
    videoId,
    thumbnails: RESOLUTIONS.map(r => ({ ...r, url: `https://img.youtube.com/vi/${videoId}/${r.key}.jpg` })),
  };
}

export default function YoutubeThumbnailDownloader({ onResult, initialInputs, resultActions }) {
  const [input, setInput] = useState(initialInputs?.input ?? '');
  const [maxresFailed, setMaxresFailed] = useState(false);
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ input });
  const handleCalculate = () => { setMaxresFailed(false); calculate(() => computeThumbnails(buildArgs())); };
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setInput(SAMPLE.input);
    setMaxresFailed(false);
    calculate(() => computeThumbnails(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeThumbnails({ input: initialInputs.input ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Video ID': result.videoId, 'Thumbnails Found': String(result.thumbnails.length) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>YouTube video URL or ID</label>
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=dQw4w9WgXcQ"
              className={inputClass}
            />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-3">
            {result.thumbnails.map(t => (
              <div key={t.key} className="rounded-xl bg-[var(--surface-2)] p-3 flex items-center gap-3">
                <div className="w-28 h-16 shrink-0 rounded-lg overflow-hidden bg-black/10 flex items-center justify-center">
                  {t.key === 'maxresdefault' && maxresFailed ? (
                    <ImageOff className="w-5 h-5 text-muted" />
                  ) : (
                    <img
                      src={t.url}
                      alt={t.label}
                      className="w-full h-full object-cover"
                      onError={t.key === 'maxresdefault' ? () => setMaxresFailed(true) : undefined}
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[var(--fg)]">{t.label}</p>
                  <p className="text-xs text-muted">{t.size}{t.key === 'maxresdefault' && maxresFailed ? ' — Not available in this resolution' : ''}</p>
                </div>
                <a
                  href={t.url}
                  download={`${result.videoId}-${t.key}.jpg`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-soft btn-sm"
                >
                  <Download className="w-3.5 h-3.5" /> Download
                </a>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Paste a YouTube video URL or ID, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
