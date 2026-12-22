import React, { useEffect, useState } from 'react';
import { Check, Copy } from "../icons.jsx";
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const textareaClass = `${inputClass} min-h-[80px] resize-y`;

const MAX_CHARS = 5000;

const SAMPLE = {
  hook: 'I spent 30 days testing every budget microphone I could find — here are the only three worth your money.',
  chapters: '0:00 Intro\n1:20 The Contenders\n4:45 Sound Tests\n9:10 Final Verdict',
  links: 'Mic #1 - https://example.com/mic1\nMic #2 - https://example.com/mic2',
  socials: 'Instagram - @creator\nTwitter/X - @creator',
  hashtags: 'microphone, budget audio, creator gear',
  disclaimer: 'Some links above are affiliate links — I may earn a small commission at no extra cost to you.',
};

function bulletize(raw, prefix = '') {
  return String(raw || '')
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean)
    .map(l => `${prefix}${l}`)
    .join('\n');
}

function computeDescription({ hook, chapters, links, socials, hashtags, disclaimer }) {
  if (!String(hook || '').trim()) return { error: 'Enter at least an opening hook.' };

  const blocks = [];
  blocks.push(String(hook).trim());

  const chap = bulletize(chapters);
  if (chap) blocks.push(`⏱ TIMESTAMPS\n${chap}`);

  const lnk = bulletize(links, '▸ ');
  if (lnk) blocks.push(`🔗 LINKS MENTIONED\n${lnk}`);

  const soc = bulletize(socials, '▸ ');
  if (soc) blocks.push(`📱 FOLLOW ME\n${soc}`);

  const tags = String(hashtags || '')
    .split(/[,\n]/)
    .map(t => t.trim().replace(/^#/, ''))
    .filter(Boolean)
    .map(t => `#${t.replace(/\s+/g, '')}`);
  if (tags.length) blocks.push(tags.join(' '));

  if (String(disclaimer || '').trim()) blocks.push(String(disclaimer).trim());

  const output = blocks.join('\n\n');
  const firstLine = String(hook).trim().slice(0, 150);

  return {
    output,
    charCount: output.length,
    overLimit: output.length > MAX_CHARS,
    hashtagCount: tags.length,
    hookPreview: firstLine,
  };
}

export default function YoutubeDescriptionTemplate({ onResult, initialInputs, resultActions }) {
  const [hook, setHook] = useState(initialInputs?.hook ?? '');
  const [chapters, setChapters] = useState(initialInputs?.chapters ?? '');
  const [links, setLinks] = useState(initialInputs?.links ?? '');
  const [socials, setSocials] = useState(initialInputs?.socials ?? '');
  const [hashtags, setHashtags] = useState(initialInputs?.hashtags ?? '');
  const [disclaimer, setDisclaimer] = useState(initialInputs?.disclaimer ?? '');
  const [copied, setCopied] = useState(false);
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ hook, chapters, links, socials, hashtags, disclaimer });
  const handleCalculate = () => calculate(() => computeDescription(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setHook(SAMPLE.hook); setChapters(SAMPLE.chapters); setLinks(SAMPLE.links);
    setSocials(SAMPLE.socials); setHashtags(SAMPLE.hashtags); setDisclaimer(SAMPLE.disclaimer);
    calculate(() => computeDescription(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeDescription({
      hook: initialInputs.hook ?? '', chapters: initialInputs.chapters ?? '', links: initialInputs.links ?? '',
      socials: initialInputs.socials ?? '', hashtags: initialInputs.hashtags ?? '', disclaimer: initialInputs.disclaimer ?? '',
    }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      Description: result.output,
      'Character Count': `${result.charCount} / ${MAX_CHARS}`,
      Hashtags: String(result.hashtagCount),
    });
  }, [result]);

  const handleCopy = () => {
    if (!result?.output) return;
    navigator.clipboard?.writeText(result.output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Opening hook</label>
            <textarea value={hook} onChange={e => setHook(e.target.value)} placeholder="The first 150 characters viewers see in search results..." className={textareaClass} />
          </div>
          <div>
            <label className={labelClass}>Chapters (one per line)</label>
            <textarea value={chapters} onChange={e => setChapters(e.target.value)} placeholder={'0:00 Intro\n1:20 Main Topic'} className={textareaClass} />
          </div>
          <div>
            <label className={labelClass}>Links mentioned (one per line)</label>
            <textarea value={links} onChange={e => setLinks(e.target.value)} placeholder="Product - https://example.com" className={textareaClass} />
          </div>
          <div>
            <label className={labelClass}>Social handles (one per line)</label>
            <textarea value={socials} onChange={e => setSocials(e.target.value)} placeholder="Instagram - @creator" className={textareaClass} />
          </div>
          <div>
            <label className={labelClass}>Hashtags (comma separated)</label>
            <input type="text" value={hashtags} onChange={e => setHashtags(e.target.value)} placeholder="tech, review, gear" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Disclaimer (optional)</label>
            <textarea value={disclaimer} onChange={e => setDisclaimer(e.target.value)} placeholder="Affiliate or sponsorship disclosure..." className={textareaClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className={`text-lg font-bold tabular-nums ${result.overLimit ? 'text-red-500' : 'text-[var(--fg)]'}`}>
                  {result.charCount}
                </p>
                <p className="text-sm text-muted">of {MAX_CHARS} chars</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.hashtagCount}</p>
                <p className="text-sm text-muted">Hashtags</p>
              </div>
            </div>

            {result.overLimit && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-600 dark:text-red-400">
                Over YouTube's 5,000 character limit — trim before pasting.
              </div>
            )}

            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-sm text-muted mb-2">Shows above "Show more"</p>
              <p className="text-xs text-[var(--fg)]">{result.hookPreview}</p>
            </div>

            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <pre className="text-xs text-[var(--fg)] whitespace-pre-wrap break-words font-sans">{result.output}</pre>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="btn btn-ghost w-full"
            >
              {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy full description</>}
            </button>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Fill in your description parts, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
