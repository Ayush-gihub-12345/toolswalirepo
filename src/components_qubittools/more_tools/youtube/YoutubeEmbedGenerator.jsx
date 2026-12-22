import React, { useEffect, useState } from 'react';
import { Check, Copy } from "../icons.jsx";
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const checkboxRow = 'flex items-center gap-2 text-sm text-[var(--fg)]';

const SAMPLE = { input: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', width: '560', height: '315', responsive: true, autoplay: false, mute: false, loop: false, hideControls: false, start: '', privacyMode: true };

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

function buildEmbed(args) {
  const videoId = extractVideoId(args.input);
  if (!videoId) return { error: 'Enter a valid YouTube video URL or 11-character video ID.' };

  const width = Number(args.width) > 0 ? Number(args.width) : 560;
  const height = Number(args.height) > 0 ? Number(args.height) : 315;
  const domain = args.privacyMode ? 'www.youtube-nocookie.com' : 'www.youtube.com';

  const params = [];
  if (args.autoplay) params.push('autoplay=1');
  if (args.mute) params.push('mute=1');
  if (args.loop) params.push(`loop=1&playlist=${videoId}`);
  if (args.hideControls) params.push('controls=0');
  const start = Number(args.start);
  if (args.start && isFinite(start) && start > 0) params.push(`start=${Math.floor(start)}`);

  const query = params.length ? `?${params.join('&')}` : '';
  const src = `https://${domain}/embed/${videoId}${query}`;

  const iframeTag = `<iframe width="${width}" height="${height}" src="${src}" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;

  const responsiveSnippet = `<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;">
  <iframe src="${src}" title="YouTube video player" style="position:absolute;top:0;left:0;width:100%;height:100%;" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
</div>`;

  return { videoId, width, height, src, iframeTag, responsiveSnippet, responsive: !!args.responsive };
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => { navigator.clipboard?.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
      className="btn btn-soft btn-sm"
    >
      {copied ? <><Check className="w-3.5 h-3.5" /> Copied</> : <><Copy className="w-3.5 h-3.5" /> Copy</>}
    </button>
  );
}

export default function YoutubeEmbedGenerator({ onResult, initialInputs, resultActions }) {
  const [input, setInput] = useState(initialInputs?.input ?? '');
  const [width, setWidth] = useState(initialInputs?.width ?? '');
  const [height, setHeight] = useState(initialInputs?.height ?? '');
  const [responsive, setResponsive] = useState(initialInputs?.responsive ?? true);
  const [autoplay, setAutoplay] = useState(initialInputs?.autoplay ?? false);
  const [mute, setMute] = useState(initialInputs?.mute ?? false);
  const [loop, setLoop] = useState(initialInputs?.loop ?? false);
  const [hideControls, setHideControls] = useState(initialInputs?.hideControls ?? false);
  const [start, setStart] = useState(initialInputs?.start ?? '');
  const [privacyMode, setPrivacyMode] = useState(initialInputs?.privacyMode ?? true);
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ input, width, height, responsive, autoplay, mute, loop, hideControls, start, privacyMode });
  const handleCalculate = () => calculate(() => buildEmbed(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setInput(SAMPLE.input); setWidth(SAMPLE.width); setHeight(SAMPLE.height);
    setResponsive(SAMPLE.responsive); setAutoplay(SAMPLE.autoplay); setMute(SAMPLE.mute);
    setLoop(SAMPLE.loop); setHideControls(SAMPLE.hideControls); setStart(SAMPLE.start); setPrivacyMode(SAMPLE.privacyMode);
    calculate(() => buildEmbed(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => buildEmbed(buildArgs()));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Video ID': result.videoId, Size: `${result.width}x${result.height}`, 'Privacy Mode': privacyMode ? 'On' : 'Off' });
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
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Width</label>
              <input type="number" value={width} onChange={e => setWidth(e.target.value)} placeholder="560" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Height</label>
              <input type="number" value={height} onChange={e => setHeight(e.target.value)} placeholder="315" className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Start Time (seconds, optional)</label>
            <input type="number" min="0" value={start} onChange={e => setStart(e.target.value)} placeholder="e.g. 30" className={inputClass} />
          </div>
          <div className="space-y-2">
            <label className={checkboxRow}><input type="checkbox" checked={responsive} onChange={e => setResponsive(e.target.checked)} /> Responsive (fill container width)</label>
            <label className={checkboxRow}><input type="checkbox" checked={autoplay} onChange={e => setAutoplay(e.target.checked)} /> Autoplay</label>
            <label className={checkboxRow}><input type="checkbox" checked={mute} onChange={e => setMute(e.target.checked)} /> Mute</label>
            <label className={checkboxRow}><input type="checkbox" checked={loop} onChange={e => setLoop(e.target.checked)} /> Loop</label>
            <label className={checkboxRow}><input type="checkbox" checked={hideControls} onChange={e => setHideControls(e.target.checked)} /> Hide player controls</label>
            <label className={checkboxRow}><input type="checkbox" checked={privacyMode} onChange={e => setPrivacyMode(e.target.checked)} /> Privacy-enhanced mode (youtube-nocookie.com)</label>
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-3 overflow-hidden">
              <div className={result.responsive ? 'relative w-full' : ''} style={result.responsive ? { paddingBottom: '56.25%', height: 0 } : {}}>
                <iframe
                  src={result.src}
                  title="YouTube preview"
                  width={result.responsive ? undefined : result.width}
                  height={result.responsive ? undefined : result.height}
                  className={result.responsive ? 'absolute top-0 left-0 w-full h-full rounded-sm' : 'rounded-sm max-w-full'}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-sm text-muted">Embed HTML</p>
                <CopyButton text={result.iframeTag} />
              </div>
              <textarea readOnly value={result.iframeTag} className="input h-24 font-mono resize-none" />
            </div>
            {result.responsive && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-sm text-muted">Responsive wrapper snippet</p>
                  <CopyButton text={result.responsiveSnippet} />
                </div>
                <textarea readOnly value={result.responsiveSnippet} className="input h-32 font-mono resize-none" />
              </div>
            )}
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Paste a video URL, configure options, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
