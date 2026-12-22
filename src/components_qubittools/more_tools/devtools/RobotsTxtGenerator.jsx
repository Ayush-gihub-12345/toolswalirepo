import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const textareaClass = `${inputClass} min-h-[100px] resize-y font-mono`;

const SAMPLE = { disallow: '/admin/\n/private/', sitemapUrl: 'https://example.com/sitemap.xml', allowAll: true };

function computeRobots({ disallow, sitemapUrl, allowAll }) {
  const lines = ['User-agent: *'];
  if (allowAll) lines.push('Allow: /');
  disallow.split('\n').map(l => l.trim()).filter(Boolean).forEach(path => lines.push(`Disallow: ${path}`));
  if (sitemapUrl.trim()) lines.push('', `Sitemap: ${sitemapUrl.trim()}`);
  return { result: lines.join('\n') };
}

export default function RobotsTxtGenerator({ onResult, initialInputs, resultActions }) {
  const [disallow, setDisallow] = useState(initialInputs?.disallow ?? '');
  const [sitemapUrl, setSitemapUrl] = useState(initialInputs?.sitemapUrl ?? '');
  const [allowAll, setAllowAll] = useState(initialInputs?.allowAll ?? true);
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ disallow, sitemapUrl, allowAll });
  const handleCalculate = () => calculate(() => computeRobots(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setDisallow(SAMPLE.disallow); setSitemapUrl(SAMPLE.sitemapUrl); setAllowAll(SAMPLE.allowAll);
    calculate(() => computeRobots(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeRobots({ disallow: initialInputs.disallow ?? '', sitemapUrl: initialInputs.sitemapUrl ?? '', allowAll: initialInputs.allowAll ?? true }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'robots.txt': result.result });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input type="checkbox" checked={allowAll} onChange={e => setAllowAll(e.target.checked)} className="w-4 h-4 rounded accent-[var(--tool)]" />
            <span className="text-sm text-[var(--fg)]">Allow all crawlers by default</span>
          </label>
          <div>
            <label className={labelClass}>Disallowed paths (one per line)</label>
            <textarea value={disallow} onChange={e => setDisallow(e.target.value)} placeholder={'/admin/\n/private/'} className={textareaClass} />
          </div>
          <div>
            <label className={labelClass}>Sitemap URL (optional)</label>
            <input type="text" value={sitemapUrl} onChange={e => setSitemapUrl(e.target.value)} placeholder="https://example.com/sitemap.xml" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-4">
            <p className="mb-2 text-sm text-muted">robots.txt</p>
            <pre className="text-xs text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.result}</pre>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Set your options, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
