import React, { useEffect, useState } from 'react';
import { Check, Copy } from "../icons.jsx";
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const NICHE_TAGS = {
  General: { hashtags: ['#youtube', '#video', '#content', '#creator', '#viral', '#trending'], tags: ['youtube video', 'content creator', 'viral video', 'trending now'] },
  Gaming: { hashtags: ['#gaming', '#gamer', '#gameplay', '#letsplay', '#twitch', '#videogames'], tags: ['gaming', 'gameplay', 'lets play', 'walkthrough', 'game review'] },
  Tech: { hashtags: ['#tech', '#technology', '#gadgets', '#review', '#unboxing', '#innovation'], tags: ['tech review', 'gadget unboxing', 'technology news', 'product review'] },
  Beauty: { hashtags: ['#beauty', '#makeup', '#skincare', '#mua', '#glowup', '#beautytips'], tags: ['makeup tutorial', 'skincare routine', 'beauty tips', 'get ready with me'] },
  Fitness: { hashtags: ['#fitness', '#workout', '#gym', '#fitnessmotivation', '#health', '#training'], tags: ['fitness workout', 'gym motivation', 'home workout', 'training tips'] },
  Music: { hashtags: ['#music', '#newmusic', '#musicvideo', '#song', '#cover', '#musician'], tags: ['music video', 'new music', 'song cover', 'official music'] },
  Education: { hashtags: ['#education', '#learning', '#tutorial', '#howto', '#study', '#explained'], tags: ['tutorial', 'how to', 'educational video', 'study tips'] },
  Comedy: { hashtags: ['#comedy', '#funny', '#humor', '#sketch', '#lol', '#comedyvideo'], tags: ['funny video', 'comedy sketch', 'humor', 'stand up comedy'] },
  Food: { hashtags: ['#food', '#foodie', '#recipe', '#cooking', '#foodvideo', '#homecooking'], tags: ['recipe', 'cooking tutorial', 'food review', 'home cooking'] },
  Travel: { hashtags: ['#travel', '#travelvlog', '#wanderlust', '#adventure', '#explore', '#traveling'], tags: ['travel vlog', 'travel guide', 'adventure travel', 'destination guide'] },
};

const TAG_LIMIT = 500;
const SAMPLE = { keyword: 'iphone review', niche: 'Tech' };

function slugify(text) {
  return String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '').trim();
}

function generateHashtags({ keyword, niche }) {
  const kw = String(keyword || '').trim();
  if (!kw) return { error: 'Enter a topic or keyword.' };

  const nicheDef = NICHE_TAGS[niche] || NICHE_TAGS.General;
  const keywordTag = `#${slugify(kw)}`;

  const hashtagSet = [keywordTag, ...nicheDef.hashtags, ...NICHE_TAGS.General.hashtags]
    .filter((v, i, arr) => v.length > 1 && arr.indexOf(v) === i)
    .slice(0, 20);

  const tagSet = [kw, ...nicheDef.tags, ...NICHE_TAGS.General.tags]
    .filter((v, i, arr) => v && arr.indexOf(v) === i)
    .slice(0, 15);

  const combinedTagsLength = tagSet.join(', ').length;

  return {
    hashtags: hashtagSet,
    tags: tagSet,
    combinedTagsLength,
    remainingBudget: TAG_LIMIT - combinedTagsLength,
    overLimit: combinedTagsLength > TAG_LIMIT,
  };
}

function CopyAllButton({ items, label }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => { navigator.clipboard?.writeText(items.join(' ')); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
      className="btn btn-soft btn-sm"
    >
      {copied ? <><Check className="w-3.5 h-3.5" /> Copied</> : <><Copy className="w-3.5 h-3.5" /> {label}</>}
    </button>
  );
}

export default function YoutubeHashtagGenerator({ onResult, initialInputs, resultActions }) {
  const [keyword, setKeyword] = useState(initialInputs?.keyword ?? '');
  const [niche, setNiche] = useState(initialInputs?.niche || 'General');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ keyword, niche });
  const handleCalculate = () => calculate(() => generateHashtags(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setKeyword(SAMPLE.keyword);
    setNiche(SAMPLE.niche);
    calculate(() => generateHashtags(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => generateHashtags({ keyword: initialInputs.keyword ?? '', niche: initialInputs.niche || 'General' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      Hashtags: String(result.hashtags.length),
      Tags: String(result.tags.length),
      'Tag Chars Used': `${result.combinedTagsLength}/${TAG_LIMIT}`,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Topic / keyword</label>
            <input type="text" value={keyword} onChange={e => setKeyword(e.target.value)} placeholder="iphone review" className={inputClass} />
          </div>
          <OptionDropdown label="Niche" options={Object.keys(NICHE_TAGS).map(k => ({ key: k, label: k }))} value={niche} onChange={setNiche} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-muted">Suggested hashtags</p>
                <CopyAllButton items={result.hashtags} label="Copy all" />
              </div>
              <div className="flex flex-wrap gap-2">
                {result.hashtags.map((h, i) => (
                  <span key={h} className={`text-xs font-medium px-2.5 py-1 rounded-full ${i < 3 ? 'text-white' : 'bg-[var(--surface-2)] text-[var(--fg)]'}`} style={i < 3 ? { backgroundColor: '#FF0000' } : {}}>
                    {h}
                  </span>
                ))}
              </div>
              <p className="text-xs text-muted mt-2">Only the <strong>first 3</strong> hashtags used in a description display above the video title on YouTube — marked in red above.</p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-muted">Suggested tags</p>
                <CopyAllButton items={result.tags} label="Copy all" />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {result.tags.map(t => (
                  <span key={t} className="text-xs bg-[var(--surface-2)] text-[var(--fg)] px-2 py-1 rounded-xl">{t}</span>
                ))}
              </div>
              <p className={`text-xs mt-2 ${result.overLimit ? 'text-red-600 font-semibold' : 'text-muted'}`}>
                {result.combinedTagsLength}/{TAG_LIMIT} characters used
                {result.overLimit ? ' — over YouTube\'s 500-character tag limit, remove some tags.' : ` (${result.remainingBudget} remaining)`}
              </p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a keyword and niche, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
