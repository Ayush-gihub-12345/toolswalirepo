import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { callWorkerBackend } from '../lib/worker-backend.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const ORDERS = [{ key: 'relevance', label: 'Top comments' }, { key: 'time', label: 'Newest first' }];
const COUNTS = [{ key: '10', label: '10 comments' }, { key: '25', label: '25 comments' }, { key: '50', label: '50 comments' }];
const STOPWORDS = new Set(['the', 'a', 'an', 'is', 'it', 'to', 'of', 'and', 'or', 'for', 'in', 'on', 'at', 'with', 'this', 'that', 'i', 'you', 'was', 'be', 'are', 'so', 'my', 'your']);

const SAMPLE = { input: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', order: 'relevance', maxResults: '25' };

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

function stripHtml(html) {
  return String(html || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
}

async function computeComments({ input, order, maxResults }) {
  const videoId = extractVideoId(input);
  if (!videoId) return { error: 'Enter a valid YouTube video URL or 11-character video ID.' };

  const { ok, status, data } = await callWorkerBackend('youtube-comment-analyzer', 'default', { videoId, order, maxResults });
  if (!ok) {
    const message = data?.error?.message || data?.error;
    if (/disabled/i.test(String(message))) return { error: 'Comments are disabled for this video.' };
    return { error: message || `Request failed with status ${status}.` };
  }

  const items = Array.isArray(data?.items) ? data.items : [];
  if (items.length === 0) return { error: 'No comments found for this video.' };

  const comments = items.map(item => {
    const c = item.snippet?.topLevelComment?.snippet || {};
    return {
      author: c.authorDisplayName || 'Unknown',
      text: stripHtml(c.textDisplay),
      likes: Number(c.likeCount || 0),
    };
  });

  const totalLikes = comments.reduce((s, c) => s + c.likes, 0);
  const avgLikes = comments.length > 0 ? (totalLikes / comments.length) : 0;
  const mostLiked = comments.reduce((a, b) => (b.likes > a.likes ? b : a), comments[0]);

  const wordFreq = {};
  comments.forEach(c => {
    const words = c.text.toLowerCase().match(/[a-z0-9']+/g) || [];
    words.forEach(w => { if (w.length > 2 && !STOPWORDS.has(w)) wordFreq[w] = (wordFreq[w] || 0) + 1; });
  });
  const topWords = Object.entries(wordFreq).sort((a, b) => b[1] - a[1]).slice(0, 8);

  return { comments, avgLikes, mostLiked, topWords, count: comments.length };
}

export default function YoutubeCommentAnalyzer({ onResult, initialInputs, resultActions }) {
  const [input, setInput] = useState(initialInputs?.input ?? '');
  const [order, setOrder] = useState(initialInputs?.order || 'relevance');
  const [maxResults, setMaxResults] = useState(initialInputs?.maxResults || '25');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ input, order, maxResults });
  const handleCalculate = () => calculate(() => computeComments(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setInput(SAMPLE.input); setOrder(SAMPLE.order); setMaxResults(SAMPLE.maxResults);
    calculate(() => computeComments(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeComments({ input: initialInputs.input ?? '', order: initialInputs.order || 'relevance', maxResults: initialInputs.maxResults || '25' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Comments Analyzed': String(result.count), 'Avg Likes/Comment': result.avgLikes.toFixed(1) });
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
          <OptionDropdown label="Sort order" options={ORDERS} value={order} onChange={setOrder} />
          <OptionDropdown label="Comments to analyze" options={COUNTS} value={maxResults} onChange={setMaxResults} />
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
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.count}</p>
                <p className="text-sm text-muted">Comments analyzed</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.avgLikes.toFixed(1)}</p>
                <p className="text-sm text-muted">Avg likes/comment</p>
              </div>
            </div>

            {result.mostLiked && (
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <div className="flex items-center gap-2 mb-1.5">
                  <p className="text-sm text-muted">Most liked comment</p>
                </div>
                <p className="text-sm text-[var(--fg)] line-clamp-3">{result.mostLiked.text}</p>
                <p className="text-xs text-muted mt-1">— {result.mostLiked.author} · {result.mostLiked.likes} likes</p>
              </div>
            )}

            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-sm text-muted mb-2">Word frequency (top 8)</p>
              <div className="space-y-1.5">
                {result.topWords.map(([word, count]) => (
                  <div key={word} className="flex items-center gap-2">
                    <span className="w-24 shrink-0 text-xs font-semibold text-[var(--fg)] truncate">{word}</span>
                    <div className="flex-1 h-2 rounded-full bg-[var(--surface-2)] overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${(count / result.topWords[0][1]) * 100}%`, backgroundColor: '#FF0000' }} />
                    </div>
                    <span className="w-6 text-xs text-muted text-right">{count}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted mt-2">Frequency and engagement stats only — this is not sentiment analysis.</p>
            </div>

            <div>
              <p className="text-sm text-muted mb-2">Comments</p>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {result.comments.map((c, i) => (
                  <div key={i} className="rounded-lg bg-[var(--surface-2)] p-2.5">
                    <p className="text-xs text-[var(--fg)] line-clamp-2">{c.text}</p>
                    <p className="text-xs text-muted mt-1">{c.author} · {c.likes} likes</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Paste a video URL, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
