import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle } from "../icons.jsx";
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';

const textareaClass = 'input min-h-[220px] resize-y font-mono';

const SAMPLE = { text: `0:00 Intro\n0:45 - Unboxing\n2:10 Setup\n5:30 - First Impressions\n8:15 Deep Dive\n12:00 - Final Thoughts` };

const TS_RE = /^(\d{1,2}:)?(\d{1,2}):(\d{2})\s*-?\s*(.+)$/;

function parseTimestampLine(line) {
  const m = line.trim().match(TS_RE);
  if (!m) return null;
  const hasHours = !!m[1];
  const h = hasHours ? Number(m[1].replace(':', '')) : 0;
  const mm = Number(m[2]);
  const ss = Number(m[3]);
  const label = m[4].trim();
  if (mm > 59 || ss > 59 || !label) return null;
  const seconds = h * 3600 + mm * 60 + ss;
  return { seconds, label, hasHours };
}

function formatTimestamp(seconds, useHours) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (useHours || h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
}

function computeChapters({ text }) {
  const rawLines = String(text || '').split('\n').map(l => l.trim()).filter(Boolean);
  if (rawLines.length === 0) return { error: 'Paste at least a few timestamp lines to get started.', lines: rawLines };

  const errors = [];
  const parsed = [];
  rawLines.forEach((line, idx) => {
    const p = parseTimestampLine(line);
    if (!p) {
      errors.push(`Line ${idx + 1}: "${line}" — could not parse a timestamp + label (expected formats like "0:00 Intro" or "1:23:45 - Big Finale").`);
      return;
    }
    parsed.push({ ...p, lineNo: idx + 1, raw: line });
  });

  if (parsed.length < 3) {
    errors.push(`Found ${parsed.length} valid timestamp line(s), but YouTube chapters require at least 3.`);
  }
  if (parsed.length > 0 && parsed[0].seconds !== 0) {
    errors.push(`The first chapter must start at 0:00 — found "${parsed[0].raw}" instead.`);
  }
  for (let i = 1; i < parsed.length; i++) {
    if (parsed[i].seconds <= parsed[i - 1].seconds) {
      errors.push(`Line ${parsed[i].lineNo}: "${parsed[i].raw}" is not after the previous chapter's timestamp — timestamps must be strictly ascending.`);
    } else if (parsed[i].seconds - parsed[i - 1].seconds < 10) {
      errors.push(`Line ${parsed[i].lineNo}: "${parsed[i].raw}" is only ${parsed[i].seconds - parsed[i - 1].seconds}s after the previous chapter — each chapter must be at least 10 seconds long.`);
    }
  }

  const useHours = parsed.some(p => p.seconds >= 3600);
  const chapters = parsed.map((p, i) => ({
    timestamp: formatTimestamp(p.seconds, useHours),
    label: p.label,
    durationToNext: i < parsed.length - 1 ? formatDuration(parsed[i + 1].seconds - p.seconds) : null,
  }));

  const chapterBlock = chapters.map(c => `${c.timestamp} ${c.label}`).join('\n');

  return {
    valid: errors.length === 0,
    errors,
    chapters,
    chapterBlock,
    rawLines,
  };
}

export default function YoutubeChapterGenerator({ onResult, initialInputs, resultActions }) {
  const [text, setText] = useState(initialInputs?.text ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ text });
  const handleCalculate = () => calculate(() => computeChapters(buildArgs()));
  const handleSample = () => {
    setText(SAMPLE.text);
    calculate(() => computeChapters(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeChapters({ text: initialInputs.text ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      Valid: result.valid ? 'Yes' : 'No',
      Chapters: String(result.chapters.length),
      Issues: String(result.errors.length),
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5">
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <textarea value={text} onChange={e => setText(e.target.value)} placeholder={'0:00 Intro\n1:35 - Setup\n5:20 Deep Dive'} className={textareaClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            {result.valid ? (
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 flex items-center gap-2 text-sm font-medium text-emerald-600">
                <CheckCircle2 className="w-4 h-4 shrink-0" /> Valid — will display as YouTube chapters
              </div>
            ) : (
              <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-red-600 mb-2">
                  <XCircle className="w-4 h-4 shrink-0" /> {result.errors.length} issue{result.errors.length === 1 ? '' : 's'} found
                </div>
                <ul className="space-y-1 text-xs text-red-600/90 list-disc pl-4">
                  {result.errors.map((e, i) => <li key={i}>{e}</li>)}
                </ul>
              </div>
            )}

            {result.chapters.length > 0 && (
              <>
                <div>
                  <p className="text-sm text-muted mb-2">Chapter preview</p>
                  <div className="rounded-xl bg-[var(--surface-2)] divide-y divide-[var(--line)] overflow-hidden">
                    {result.chapters.map((c, i) => (
                      <div key={i} className="flex items-center justify-between px-4 py-2.5">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-xs tabular-nums font-semibold text-[var(--fg)] shrink-0" style={{ color: '#FF0000' }}>{c.timestamp}</span>
                          <span className="text-sm text-[var(--fg)] truncate">{c.label}</span>
                        </div>
                        {c.durationToNext && <span className="text-xs text-muted shrink-0 ml-2">{c.durationToNext}</span>}
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted mb-2">Copy-ready chapter block</p>
                  <textarea readOnly value={result.chapterBlock} className="input h-32 font-mono resize-none" />
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Paste your timestamp lines, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
