import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const textareaClass = `${inputClass} min-h-[90px] resize-y`;

const SAMPLE = {
  title: 'QubitTools - Online Calculators & Tools',
  description: 'Free online calculators, converters, and developer tools for everyday work.',
  url: 'https://www.example.com',
  image: 'https://www.example.com/og-image.png',
};

function escapeAttr(s) {
  return s.replace(/"/g, '&quot;');
}

function computeMetaTags({ title, description, url, image }) {
  if (!title.trim()) return { error: 'Enter a page title.' };
  const lines = [
    `<title>${escapeAttr(title)}</title>`,
    `<meta name="description" content="${escapeAttr(description)}" />`,
    url ? `<link rel="canonical" href="${escapeAttr(url)}" />` : null,
    `<meta property="og:title" content="${escapeAttr(title)}" />`,
    `<meta property="og:description" content="${escapeAttr(description)}" />`,
    url ? `<meta property="og:url" content="${escapeAttr(url)}" />` : null,
    image ? `<meta property="og:image" content="${escapeAttr(image)}" />` : null,
    '<meta property="og:type" content="website" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escapeAttr(title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(description)}" />`,
    image ? `<meta name="twitter:image" content="${escapeAttr(image)}" />` : null,
  ].filter(Boolean);
  return { html: lines.join('\n') };
}

export default function MetaTagGenerator({ onResult, initialInputs, resultActions }) {
  const [title, setTitle] = useState(initialInputs?.title ?? '');
  const [description, setDescription] = useState(initialInputs?.description ?? '');
  const [url, setUrl] = useState(initialInputs?.url ?? '');
  const [image, setImage] = useState(initialInputs?.image ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ title, description, url, image });
  const handleCalculate = () => calculate(() => computeMetaTags(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setTitle(SAMPLE.title); setDescription(SAMPLE.description); setUrl(SAMPLE.url); setImage(SAMPLE.image);
    calculate(() => computeMetaTags(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeMetaTags({ title: initialInputs.title ?? '', description: initialInputs.description ?? '', url: initialInputs.url ?? '', image: initialInputs.image ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Meta Tags': result.html });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Page title</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="My Awesome Page" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Meta description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="A short, compelling description of the page..." className={textareaClass} />
          </div>
          <div>
            <label className={labelClass}>Page URL</label>
            <input type="text" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://example.com/page" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Social share image URL</label>
            <input type="text" value={image} onChange={e => setImage(e.target.value)} placeholder="https://example.com/og-image.png" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-4">
            <p className="mb-2 text-sm text-muted">Meta tags</p>
            <pre className="text-xs text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.html}</pre>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a title, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
