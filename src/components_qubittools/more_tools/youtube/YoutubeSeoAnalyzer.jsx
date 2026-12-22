import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Search, XCircle } from "../icons.jsx";
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const textareaClass = 'input min-h-[180px] resize-y';

const SAMPLE = {
  title: 'iPhone 16 Pro Review — Is It Worth the Upgrade?',
  description: `Full iPhone 16 Pro review covering camera, battery, and performance.\n\nCheck out our detailed breakdown: https://example.com/iphone16pro\n\nTimestamps:\n0:00 Intro\n1:20 Design\n4:00 Camera Test\n8:30 Battery Life\n11:00 Verdict`,
};

const STOPWORDS = new Set(['the', 'a', 'an', 'is', 'it', 'to', 'of', 'and', 'or', 'for', 'in', 'on', 'at', 'with']);

function significantWords(title) {
  return title.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w && !STOPWORDS.has(w)).slice(0, 3);
}

function analyzeSeo({ title, description }) {
  const t = String(title || '').trim();
  const d = String(description || '').trim();
  if (!t && !d) return { error: 'Enter a title and description to analyze.' };

  const titleLen = t.length;
  const descLen = d.length;

  const checks = [];
  let score = 0;

  // Title length: 30 pts
  if (titleLen === 0) {
    checks.push({ label: 'Title Length', status: 'fail', detail: 'No title entered.' });
  } else if (titleLen <= 70) {
    checks.push({ label: 'Title Length', status: 'pass', detail: `${titleLen} characters — well within the ~70-char search-result display limit.` });
    score += 30;
  } else if (titleLen <= 100) {
    checks.push({ label: 'Title Length', status: 'warn', detail: `${titleLen} characters — may be truncated in search results (truncates around 70 chars), but under YouTube's 100-char max.` });
    score += 15;
  } else {
    checks.push({ label: 'Title Length', status: 'fail', detail: `${titleLen} characters exceeds YouTube's 100-character hard limit.` });
  }

  // Description length: 20 pts
  if (descLen === 0) {
    checks.push({ label: 'Description Length', status: 'fail', detail: 'No description entered.' });
  } else if (descLen > 5000) {
    checks.push({ label: 'Description Length', status: 'fail', detail: `${descLen} characters exceeds YouTube's 5,000-character max.` });
  } else if (descLen >= 157) {
    checks.push({ label: 'Description Length', status: 'pass', detail: `${descLen} characters — past the ~157-char "Show more" cutoff, giving search engines more context.` });
    score += 20;
  } else {
    checks.push({ label: 'Description Length', status: 'warn', detail: `${descLen} characters — under the ~157-char point where search/suggested truncate; consider adding more detail.` });
    score += 10;
  }

  // Keyword match: 20 pts
  const words = significantWords(t);
  const keywordMatch = words.length > 0 && words.some(w => d.toLowerCase().includes(w));
  if (words.length === 0) {
    checks.push({ label: 'Title/Description Keyword Match', status: 'warn', detail: 'Could not determine significant keywords from the title.' });
    score += 5;
  } else if (keywordMatch) {
    checks.push({ label: 'Title/Description Keyword Match', status: 'pass', detail: `Description reinforces title keyword(s): ${words.join(', ')}.` });
    score += 20;
  } else {
    checks.push({ label: 'Title/Description Keyword Match', status: 'fail', detail: `Description doesn't repeat the title's core keyword(s): ${words.join(', ')}.` });
  }

  // Link presence: 15 pts
  const hasLink = /https?:\/\//i.test(d);
  if (hasLink) {
    checks.push({ label: 'Link in Description', status: 'pass', detail: 'Has a link — good for CTAs (socials, website, related content).' });
    score += 15;
  } else {
    checks.push({ label: 'Link in Description', status: 'warn', detail: 'No link found — consider adding a CTA link.' });
  }

  // Chapters/timestamps: 15 pts
  const hasChapters = /^\s*(\d{1,2}:)?\d{1,2}:\d{2}/m.test(d);
  if (hasChapters) {
    checks.push({ label: 'Chapters/Timestamps', status: 'pass', detail: 'Has chapters — good for viewer navigation and watch time.' });
    score += 15;
  } else {
    checks.push({ label: 'Chapters/Timestamps', status: 'warn', detail: 'No timestamp pattern found — consider adding chapters.' });
  }

  return { titleLen, descLen, checks, score: Math.round(score) };
}

const statusIcon = { pass: CheckCircle2, warn: AlertTriangle, fail: XCircle };
const statusColor = { pass: 'text-emerald-600', warn: 'text-amber-500', fail: 'text-red-600' };

export default function YoutubeSeoAnalyzer({ onResult, initialInputs, resultActions }) {
  const [title, setTitle] = useState(initialInputs?.title ?? '');
  const [description, setDescription] = useState(initialInputs?.description ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ title, description });
  const handleCalculate = () => calculate(() => analyzeSeo(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setTitle(SAMPLE.title);
    setDescription(SAMPLE.description);
    calculate(() => analyzeSeo(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => analyzeSeo({ title: initialInputs.title ?? '', description: initialInputs.description ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'SEO Score': `${result.score}/100`, 'Title Length': String(result.titleLen), 'Description Length': String(result.descLen) });
  }, [result]);

  const band = result && !result.error ? (result.score >= 75 ? 'emerald' : result.score >= 45 ? 'amber' : 'red') : null;
  const bandColors = { emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-600', ring: 'border-emerald-500/20' }, amber: { bg: 'bg-amber-500/10', text: 'text-amber-500', ring: 'border-amber-500/20' }, red: { bg: 'bg-red-500/10', text: 'text-red-600', ring: 'border-red-500/20' } };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Video title</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="iPhone 16 Pro Review — Is It Worth the Upgrade?" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Video description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Full review covering camera, battery, and performance..." className={textareaClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className={`rounded-xl ${bandColors[band].bg} border ${bandColors[band].ring} p-5 text-center`}>
              <p className="text-sm text-muted mb-1">SEO score</p>
              <p className={`text-4xl font-bold tabular-nums ${bandColors[band].text}`}>{result.score}<span className="text-lg text-muted">/100</span></p>
            </div>
            <div className="space-y-2">
              {result.checks.map((c, i) => {
                const Icon = statusIcon[c.status];
                return (
                  <div key={i} className="rounded-xl bg-[var(--surface-2)] p-3 flex items-start gap-2.5">
                    <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${statusColor[c.status]}`} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--fg)]">{c.label}</p>
                      <p className="text-xs text-muted">{c.detail}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            <Search className="w-6 h-6 opacity-30" />
            {result?.error || 'Enter a title and description, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
