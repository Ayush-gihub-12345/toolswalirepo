import React, { useEffect, useState } from 'react';
import { ExternalLink } from "../icons.jsx";
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { resolveChannelItem, CHANNEL_SEARCH_HINT } from '../lib/youtube-channel-resolve.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { input: '@mkbhd' };

function topicLabel(url) {
  const raw = String(url || '').split('/').pop() || '';
  return decodeURIComponent(raw).replace(/_/g, ' ');
}

async function computeChannelTopics({ input }) {
  const { item, error } = await resolveChannelItem('youtube-channel-topic-finder', input);
  if (error) return { error };
  if (!item) return { error: 'No channel found for that handle/URL/ID.' };

  const snippet = item.snippet || {};
  const topicDetails = item.topicDetails || {};
  const topicUrls = Array.isArray(topicDetails.topicCategories) ? topicDetails.topicCategories : [];

  return {
    title: snippet.title || 'Unknown channel',
    avatar: snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || '',
    topics: topicUrls.map(url => ({ url, label: topicLabel(url) })),
  };
}

export default function YoutubeChannelTopicFinder({ onResult, initialInputs, resultActions }) {
  const [input, setInput] = useState(initialInputs?.input ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ input });
  const handleCalculate = () => calculate(() => computeChannelTopics(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setInput(SAMPLE.input);
    calculate(() => computeChannelTopics(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeChannelTopics({ input: initialInputs.input ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      Channel: result.title,
      Topics: result.topics.map(t => t.label).join(', ') || 'None',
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
            <div className="flex items-center gap-3">
              {result.avatar && <img src={result.avatar} alt="" className="w-14 h-14 rounded-full object-cover shrink-0" />}
              <p className="text-base font-bold text-[var(--fg)] truncate">{result.title}</p>
            </div>

            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <div className="flex items-center gap-2 mb-3">
                <p className="text-sm text-muted">Wikipedia topic categories</p>
              </div>
              {result.topics.length === 0 ? (
                <p className="text-sm text-muted">This channel has no associated topic categories.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {result.topics.map(topic => (
                    <a
                      key={topic.url}
                      href={topic.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-soft btn-sm"
                    >
                      {topic.label} <ExternalLink className="w-3 h-3 opacity-60" />
                    </a>
                  ))}
                </div>
              )}
            </div>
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
