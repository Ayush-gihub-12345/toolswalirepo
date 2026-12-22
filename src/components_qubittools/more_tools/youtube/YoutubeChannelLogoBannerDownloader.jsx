import React, { useEffect, useState } from 'react';
import { Download } from "../icons.jsx";
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { resolveChannelItem, CHANNEL_SEARCH_HINT } from '../lib/youtube-channel-resolve.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { input: '@mkbhd' };

async function computeAssets({ input }) {
  const { item, error } = await resolveChannelItem('youtube-channel-logo-banner-downloader', input);
  if (error) return { error };
  if (!item) return { error: 'No channel found for that handle/URL/ID.' };

  const snippet = item.snippet || {};
  const branding = item.brandingSettings || {};

  return {
    title: snippet.title || 'Unknown channel',
    logo: snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || '',
    banner: branding.image?.bannerExternalUrl || null,
  };
}

function AssetCard({ label, url, aspect, filenamePrefix }) {
  if (!url) {
    return (
      <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center text-sm text-muted">
        No {label.toLowerCase()} is set for this channel.
      </div>
    );
  }
  return (
    <div className="rounded-xl bg-[var(--surface-2)] p-4">
      <p className="text-sm text-muted mb-2">{label}</p>
      <div className={`rounded-lg overflow-hidden bg-black/10 ${aspect}`}>
        <img src={url} alt={label} className="w-full h-full object-cover" />
      </div>
      <a
        href={url}
        download={`${filenamePrefix}.jpg`}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-soft btn-sm mt-3 w-full"
      >
        <Download className="w-3.5 h-3.5" /> Open full size
      </a>
    </div>
  );
}

export default function YoutubeChannelLogoBannerDownloader({ onResult, initialInputs, resultActions }) {
  const [input, setInput] = useState(initialInputs?.input ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ input });
  const handleCalculate = () => calculate(() => computeAssets(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setInput(SAMPLE.input);
    calculate(() => computeAssets(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeAssets({ input: initialInputs.input ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      Channel: result.title,
      'Logo URL': result.logo || 'None',
      'Banner URL': result.banner || 'Not set',
    });
  }, [result]);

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
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <p className="text-sm font-bold text-[var(--fg)]">{result.title}</p>
            <AssetCard label="Profile picture" url={result.logo} aspect="aspect-square max-w-[160px] mx-auto" filenamePrefix="channel-logo" />
            <AssetCard label="Channel banner" url={result.banner} aspect="aspect-[6/1]" filenamePrefix="channel-banner" />
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a channel handle or URL, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
