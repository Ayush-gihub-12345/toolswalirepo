import React, { useEffect, useState } from 'react';
import { Check, Copy } from "../icons.jsx";
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { resolveChannelItem, CHANNEL_SEARCH_HINT } from '../lib/youtube-channel-resolve.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { input: '@mkbhd' };

async function computeChannelId({ input }) {
  const { item, error } = await resolveChannelItem('youtube-channel-id-finder', input);
  if (error) return { error };
  if (!item) return { error: 'No channel found for that input.' };

  const channelId = item.id;
  return {
    channelId,
    title: item.snippet?.title || 'Unknown channel',
    uploadsPlaylistId: item.contentDetails?.relatedPlaylists?.uploads || null,
    rssUrl: `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`,
    channelUrl: `https://www.youtube.com/channel/${channelId}`,
  };
}

function CopyField({ value }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => { navigator.clipboard?.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
      className="btn btn-soft btn-sm"
    >
      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}

function ResultRow({ label, value }) {
  return (
    <div className="rounded-xl bg-[var(--surface-2)] p-3 flex items-center gap-2">
      <div className="min-w-0 flex-1">
        <p className="text-sm text-muted">{label}</p>
        <p className="text-sm font-mono text-[var(--fg)] truncate">{value}</p>
      </div>
      <CopyField value={value} />
    </div>
  );
}

export default function YoutubeChannelIdFinder({ onResult, initialInputs, resultActions }) {
  const [input, setInput] = useState(initialInputs?.input ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ input });
  const handleCalculate = () => calculate(() => computeChannelId(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setInput(SAMPLE.input);
    calculate(() => computeChannelId(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeChannelId({ input: initialInputs.input ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { Channel: result.title, 'Channel ID': result.channelId });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>@handle, Custom URL, Username, Channel URL, or name</label>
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
          <div className="space-y-3">
            <p className="text-sm font-bold text-[var(--fg)]">{result.title}</p>
            <ResultRow label="Channel ID" value={result.channelId} />
            {result.uploadsPlaylistId && <ResultRow label="Uploads playlist ID" value={result.uploadsPlaylistId} />}
            <ResultRow label="Channel URL" value={result.channelUrl} />
            <ResultRow label="RSS feed URL" value={result.rssUrl} />
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a handle, username, or URL, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
