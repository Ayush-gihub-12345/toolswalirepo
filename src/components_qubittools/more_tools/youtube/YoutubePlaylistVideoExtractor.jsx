import React, { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink } from "../icons.jsx";
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { callWorkerBackend } from '../lib/worker-backend.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { input: 'https://www.youtube.com/playlist?list=PLbpi6ZahtOH6Blw3RGYpWkSByi_T7Rygb' };

function extractPlaylistId(raw) {
  const text = String(raw || '').trim();
  if (!text) return null;
  if (/^(PL|UU|LL|FL|RD)[a-zA-Z0-9_-]{10,}$/.test(text)) return text;
  try {
    const url = new URL(text.includes('://') ? text : `https://${text}`);
    return url.searchParams.get('list');
  } catch {
    return null;
  }
}

async function computePlaylist({ input }) {
  const playlistId = extractPlaylistId(input);
  if (!playlistId) return { error: 'Enter a valid YouTube playlist URL or ID.' };

  const { ok, status, data } = await callWorkerBackend('youtube-playlist-video-extractor', 'default', { playlistId });
  if (!ok) {
    const message = data?.error?.message || data?.error;
    return { error: message || `Request failed with status ${status}.` };
  }

  const items = Array.isArray(data?.items) ? data.items : [];
  if (items.length === 0) return { error: 'No videos found — the playlist may be private, empty, or invalid.' };

  const videos = items
    .filter(item => item?.contentDetails?.videoId)
    .map((item, i) => ({
      position: i + 1,
      videoId: item.contentDetails.videoId,
      title: item.snippet?.title || 'Untitled',
      thumbnail: item.snippet?.thumbnails?.default?.url || '',
    }));

  return {
    playlistId,
    count: videos.length,
    truncated: videos.length >= 50,
    videos,
    listText: videos.map(v => `${v.position}. ${v.title} — https://www.youtube.com/watch?v=${v.videoId}`).join('\n'),
  };
}

export default function YoutubePlaylistVideoExtractor({ onResult, initialInputs, resultActions }) {
  const [input, setInput] = useState(initialInputs?.input ?? '');
  const [copied, setCopied] = useState(false);
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ input });
  const handleCalculate = () => calculate(() => computePlaylist(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setInput(SAMPLE.input);
    calculate(() => computePlaylist(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computePlaylist({ input: initialInputs.input ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      Playlist: result.playlistId,
      'Video Count': String(result.count),
      List: result.listText,
    });
  }, [result]);

  const handleCopy = () => {
    if (!result?.listText) return;
    navigator.clipboard?.writeText(result.listText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>YouTube playlist URL or ID</label>
            <input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder="https://www.youtube.com/playlist?list=PL..." className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-3">
            <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
              <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.count}{result.truncated ? '+' : ''}</p>
              <p className="text-sm text-muted">Videos {result.truncated ? '(first 50 shown)' : 'found'}</p>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="btn btn-ghost w-full"
            >
              {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy full list as text</>}
            </button>

            <div className="space-y-1.5 max-h-[420px] overflow-y-auto pr-1">
              {result.videos.map(video => (
                <div key={video.videoId} className="rounded-lg bg-[var(--surface-2)] p-2.5 flex items-center gap-2.5">
                  <span className="text-xs font-bold text-muted w-5 shrink-0">{video.position}</span>
                  {video.thumbnail && <img src={video.thumbnail} alt="" className="w-14 h-9 rounded object-cover shrink-0" />}
                  <p className="text-xs text-[var(--fg)] line-clamp-2 flex-1 min-w-0">{video.title}</p>
                  <a
                    href={`https://www.youtube.com/watch?v=${video.videoId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0"
                    style={{ color: '#FF0000' }}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Paste a playlist URL, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
