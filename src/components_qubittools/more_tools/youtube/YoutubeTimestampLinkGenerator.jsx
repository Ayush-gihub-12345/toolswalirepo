import React, { useEffect, useState } from 'react';
import { Check, Copy } from "../icons.jsx";
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { input: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', timestamp: '1:23' };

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

function parseTimestamp(raw) {
  const text = String(raw || '').trim();
  if (!text) return null;
  if (/^\d+$/.test(text)) return Number(text);
  const parts = text.split(':').map(p => p.trim());
  if (parts.some(p => !/^\d+$/.test(p))) return null;
  if (parts.length === 2) return Number(parts[0]) * 60 + Number(parts[1]);
  if (parts.length === 3) return Number(parts[0]) * 3600 + Number(parts[1]) * 60 + Number(parts[2]);
  return null;
}

function formatSeconds(total) {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    : `${m}:${String(s).padStart(2, '0')}`;
}

function computeLinks({ input, timestamp }) {
  const videoId = extractVideoId(input);
  if (!videoId) return { error: 'Enter a valid YouTube video URL or 11-character video ID.' };
  const seconds = parseTimestamp(timestamp);
  if (seconds === null) return { error: 'Enter a start time as seconds, M:SS, or H:MM:SS.' };

  return {
    videoId,
    seconds,
    pretty: formatSeconds(seconds),
    links: [
      { label: 'Standard watch link', url: `https://www.youtube.com/watch?v=${videoId}&t=${seconds}s` },
      { label: 'Short link (youtu.be)', url: `https://youtu.be/${videoId}?t=${seconds}` },
      { label: 'Embed link', url: `https://www.youtube.com/embed/${videoId}?start=${seconds}` },
    ],
  };
}

function CopyRow({ label, url }) {
  const [copied, setCopied] = useState(false);
  const doCopy = () => {
    navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="rounded-xl bg-[var(--surface-2)] p-4">
      <p className="text-sm text-muted mb-1.5">{label}</p>
      <p className="text-xs text-[var(--fg)] font-mono break-all mb-2.5">{url}</p>
      <button
        type="button"
        onClick={doCopy}
        className="btn btn-soft btn-sm"
      >
        {copied ? <><Check className="w-3.5 h-3.5" /> Copied</> : <><Copy className="w-3.5 h-3.5" /> Copy</>}
      </button>
    </div>
  );
}

export default function YoutubeTimestampLinkGenerator({ onResult, initialInputs, resultActions }) {
  const [input, setInput] = useState(initialInputs?.input ?? '');
  const [timestamp, setTimestamp] = useState(initialInputs?.timestamp ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ input, timestamp });
  const handleCalculate = () => calculate(() => computeLinks(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setInput(SAMPLE.input); setTimestamp(SAMPLE.timestamp);
    calculate(() => computeLinks(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeLinks({ input: initialInputs.input ?? '', timestamp: initialInputs.timestamp ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Start Time': `${result.pretty} (${result.seconds}s)`,
      'Watch Link': result.links[0].url,
      'Short Link': result.links[1].url,
      'Embed Link': result.links[2].url,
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
          <div>
            <label className={labelClass}>Start time</label>
            <input type="text" value={timestamp} onChange={e => setTimestamp(e.target.value)} placeholder="1:23" className={inputClass} />
            <p className="mt-1.5 text-xs text-muted">Accepts seconds (83), M:SS (1:23), or H:MM:SS (1:05:30).</p>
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
              <p className="text-2xl font-bold text-[var(--fg)] tabular-nums">{result.pretty}</p>
              <p className="text-sm text-muted mt-0.5">Jumps to {result.seconds} seconds</p>
            </div>
            {result.links.map(link => <CopyRow key={link.label} label={link.label} url={link.url} />)}
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a video URL and start time, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
