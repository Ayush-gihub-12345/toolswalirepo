import React, { useEffect, useState } from 'react';
import { Check, Copy } from "../icons.jsx";
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { input: '@mkbhd', buttonText: 'Subscribe on YouTube' };

/** Resolve any channel-ish input into the correct channel base URL, client-side only. */
function resolveChannelUrl(raw) {
  const text = String(raw || '').trim();
  if (!text) return null;

  if (text.startsWith('@')) return `https://www.youtube.com/${text}`;
  if (/^UC[a-zA-Z0-9_-]{22}$/.test(text)) return `https://www.youtube.com/channel/${text}`;

  try {
    const url = new URL(text.includes('://') ? text : `https://${text}`);
    if (!url.hostname.includes('youtube.com')) return null;
    const path = url.pathname.replace(/\/$/, '');
    const m = path.match(/^\/(channel\/UC[a-zA-Z0-9_-]{22}|c\/[^/]+|user\/[^/]+|@[^/]+)/);
    if (m) return `https://www.youtube.com/${m[1]}`;
  } catch {
    // fall through
  }
  // Bare custom name with no @ and no URL — assume it is a handle.
  if (/^[a-zA-Z0-9_.-]+$/.test(text)) return `https://www.youtube.com/@${text}`;
  return null;
}

function computeSubscribeLink({ input, buttonText }) {
  const channelUrl = resolveChannelUrl(input);
  if (!channelUrl) return { error: 'Enter a channel @handle, channel URL, or UC... channel ID.' };

  const subscribeUrl = `${channelUrl}?sub_confirmation=1`;
  const label = String(buttonText || '').trim() || 'Subscribe on YouTube';
  const htmlButton = `<a href="${subscribeUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background:#FF0000;color:#fff;padding:10px 20px;border-radius:8px;font-family:sans-serif;font-weight:600;text-decoration:none;">${label}</a>`;
  const markdown = `[${label}](${subscribeUrl})`;

  return { channelUrl, subscribeUrl, label, htmlButton, markdown };
}

function CopyRow({ title, value, mono }) {
  const [copied, setCopied] = useState(false);
  const doCopy = () => {
    navigator.clipboard?.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="rounded-xl bg-[var(--surface-2)] p-4">
      <p className="text-sm text-muted mb-1.5">{title}</p>
      <p className={`text-xs text-[var(--fg)] break-all mb-2.5 ${mono ? 'font-mono' : ''}`}>{value}</p>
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

export default function YoutubeSubscribeLinkGenerator({ onResult, initialInputs, resultActions }) {
  const [input, setInput] = useState(initialInputs?.input ?? '');
  const [buttonText, setButtonText] = useState(initialInputs?.buttonText ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ input, buttonText });
  const handleCalculate = () => calculate(() => computeSubscribeLink(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setInput(SAMPLE.input); setButtonText(SAMPLE.buttonText);
    calculate(() => computeSubscribeLink(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeSubscribeLink({ input: initialInputs.input ?? '', buttonText: initialInputs.buttonText ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Subscribe Link': result.subscribeUrl,
      'Channel URL': result.channelUrl,
      'HTML Button': result.htmlButton,
      Markdown: result.markdown,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Channel Handle, URL, or ID</label>
            <input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder="@mkbhd" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Button text (optional)</label>
            <input type="text" value={buttonText} onChange={e => setButtonText(e.target.value)} placeholder="Subscribe on YouTube" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-3">
            <div className="rounded-xl bg-[var(--surface-2)] p-5 flex justify-center">
              <a
                href={result.subscribeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block rounded-lg px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
                style={{ background: '#FF0000' }}
              >
                {result.label}
              </a>
            </div>
            <CopyRow title="One-click subscribe link" value={result.subscribeUrl} mono />
            <CopyRow title="HTML button code" value={result.htmlButton} mono />
            <CopyRow title="Markdown link" value={result.markdown} mono />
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
