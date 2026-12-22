import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Pause, Play, Search } from "../icons.jsx";
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { labelClass } from '../ui/field-styles.js';

const textareaClass = 'input min-h-[160px] resize-y font-mono';
const SETTINGS_KEY = 'qt_tts_settings';

const SAMPLE = { text: 'Welcome to QubitTools. This is a text to speech tool with full control over voice, pace, pitch, and volume.', rate: '1', pitch: '1', volume: '1' };

function loadPersistedSettings() {
  if (typeof window === 'undefined' || !window.localStorage) return {};
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function savePersistedSettings(settings) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {}
}

function computeSpeech({ text, rate }) {
  if (!text.trim()) return { error: 'Enter some text to speak.' };
  if (typeof window === 'undefined' || !window.speechSynthesis) return { error: 'Speech synthesis is not supported in this browser.' };
  const words = text.trim().split(/\s+/).length;
  const estimatedSeconds = Math.round((words / 150) * 60 / (Number(rate) || 1));
  return { text, words, estimatedSeconds };
}

function tokenizeForHighlight(text) {
  const tokens = [];
  const regex = /\S+|\s+/g;
  let match;
  let offset = 0;
  while ((match = regex.exec(text))) {
    tokens.push({ text: match[0], start: offset, end: offset + match[0].length, isWord: /\S/.test(match[0]) });
    offset += match[0].length;
  }
  return tokens;
}

function VoicePicker({ voices, value, onChange }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    const handler = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    if (open) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => searchRef.current?.focus(), 0);
    }
  }, [open]);

  const active = voices.find(v => v.voiceURI === value);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return voices;
    return voices.filter(v => v.name.toLowerCase().includes(q) || v.lang.toLowerCase().includes(q));
  }, [query, voices]);

  return (
    <div ref={ref} className="relative">
      <label className={labelClass}>Voice</label>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        disabled={voices.length === 0}
        className="w-full flex items-center justify-between gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-4 py-3 text-sm text-[var(--fg)] hover:border-[color-mix(in_srgb,var(--tool)_30%,transparent)]"
      >
        <span className="truncate text-left">
          {active ? `${active.name} — ${active.lang}` : voices.length === 0 ? 'Loading voices...' : 'Select a voice'}
        </span>
        <ChevronDown className="w-4 h-4 shrink-0 text-muted" />
      </button>

      {open && (
        <div className="card absolute left-0 right-0 z-50 mt-2 overflow-hidden p-2 shadow-2xl">
          <div className="border-b border-[var(--line)] px-1 pb-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search voices or languages..."
                className="input pl-8 pr-3"
              />
            </div>
          </div>
          <div className="max-h-64 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-muted">No voices found.</p>
            ) : (
              filtered.map(voice => (
                <button
                  type="button"
                  key={voice.voiceURI}
                  onClick={() => { onChange(voice.voiceURI); setOpen(false); }}
                  className="pill" data-active={!!(value === voice.voiceURI)}
                >
                  <div className="min-w-0 flex-1">
                    <p className={`truncate text-sm font-medium ${value === voice.voiceURI ? 'text-[var(--tool)]' : 'text-[var(--fg)]'}`}>{voice.name}</p>
                    <p className="truncate text-xs text-muted">{voice.lang}{voice.localService ? ' · On-device' : ' · Online'}</p>
                  </div>
                  {value === voice.voiceURI && <Check className="h-4 w-4 shrink-0 text-[var(--tool)]" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TextToSpeechTool({ onResult, initialInputs, resultActions }) {
  const persisted = useMemo(loadPersistedSettings, []);
  const [text, setText] = useState(initialInputs?.text ?? '');
  const [rate, setRate] = useState(initialInputs?.rate || persisted.rate || '1');
  const [pitch, setPitch] = useState(initialInputs?.pitch || persisted.pitch || '1');
  const [volume, setVolume] = useState(initialInputs?.volume || persisted.volume || '1');
  const [voices, setVoices] = useState([]);
  const [voiceURI, setVoiceURI] = useState(persisted.voiceURI || '');
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [spokenCharIndex, setSpokenCharIndex] = useState(-1);
  const utterRef = useRef(null);
  const { output: result, calculating, calculate } = useManualCalculate(300);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length === 0) return;
      const sorted = [...list].sort((a, b) => a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name));
      setVoices(sorted);
      setVoiceURI(prev => {
        if (prev && sorted.some(v => v.voiceURI === prev)) return prev;
        const markMatch = sorted.find(v => v.name.toLowerCase().includes('microsoft mark'));
        if (markMatch) return markMatch.voiceURI;
        const browserLang = (navigator.language || 'en').toLowerCase();
        const langMatch = sorted.find(v => v.lang.toLowerCase() === browserLang) || sorted.find(v => v.lang.toLowerCase().startsWith(browserLang.split('-')[0]));
        return (langMatch || sorted[0])?.voiceURI || '';
      });
    };
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
  }, []);

  useEffect(() => {
    savePersistedSettings({ voiceURI, rate, pitch, volume });
  }, [voiceURI, rate, pitch, volume]);

  const resetPlayback = () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
    setSpokenCharIndex(-1);
  };

  const handleCalculate = () => {
    resetPlayback();
    calculate(() => computeSpeech({ text, rate }));
  };
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    resetPlayback();
    setText(SAMPLE.text); setRate(SAMPLE.rate); setPitch(SAMPLE.pitch); setVolume(SAMPLE.volume);
    calculate(() => computeSpeech(SAMPLE));
  };

  const buildUtterance = (spokenText) => {
    const utter = new SpeechSynthesisUtterance(spokenText);
    utter.rate = Number(rate) || 1;
    utter.pitch = Number(pitch) || 1;
    utter.volume = Number(volume) || 1;
    const voice = voices.find(v => v.voiceURI === voiceURI);
    if (voice) utter.voice = voice;
    return utter;
  };

  const handlePlay = () => {
    if (!result || result.error || typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utter = buildUtterance(result.text);
    utter.onstart = () => { setSpeaking(true); setPaused(false); };
    utter.onend = () => { setSpeaking(false); setPaused(false); setSpokenCharIndex(-1); };
    utter.onerror = () => { setSpeaking(false); setPaused(false); setSpokenCharIndex(-1); };
    utter.onboundary = (e) => { if (e.name === 'word' || e.name === undefined) setSpokenCharIndex(e.charIndex); };
    utterRef.current = utter;
    window.speechSynthesis.speak(utter);
  };

  const handlePauseResume = () => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    if (paused) {
      window.speechSynthesis.resume();
      setPaused(false);
    } else {
      window.speechSynthesis.pause();
      setPaused(true);
    }
  };

  const handleStop = resetPlayback;

  // Chrome silently stops (and can get stuck) if an utterance runs past ~15s
  // in a background/inactive tab — periodically nudging pause/resume keeps
  // the speech engine alive instead of freezing mid-sentence.
  useEffect(() => {
    if (!speaking || paused || typeof window === 'undefined' || !window.speechSynthesis) return;
    const interval = setInterval(() => {
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.pause();
        window.speechSynthesis.resume();
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [speaking, paused]);

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeSpeech({ text: initialInputs.text ?? '', rate: initialInputs.rate || '1' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    const voice = voices.find(v => v.voiceURI === voiceURI);
    onResult?.({ text, rate, pitch, volume }, {
      'Word Count': String(result.words),
      'Estimated Duration': `${result.estimatedSeconds}s`,
      Voice: voice ? `${voice.name} (${voice.lang})` : 'Default',
    });
  }, [result]);

  useEffect(() => () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
  }, []);

  const activeVoice = voices.find(v => v.voiceURI === voiceURI);
  const highlightTokens = useMemo(() => (result && !result.error ? tokenizeForHighlight(result.text) : []), [result]);
  const canPause = typeof window !== 'undefined' && !!window.speechSynthesis?.pause;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-5 mt-4">
          <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Type or paste text to speak..." className={textareaClass} />

          <VoicePicker voices={voices} value={voiceURI} onChange={setVoiceURI} />

          <div className="rounded-xl bg-[var(--surface-2)] p-4 space-y-4">
            <div className="flex items-center gap-2 text-sm text-muted">
Voice Controls
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-[var(--fg)]">Speed</label>
                <span className="text-xs font-semibold text-[var(--tool)] tabular-nums">{Number(rate).toFixed(1)}x</span>
              </div>
              <input type="range" min="0.5" max="2" step="0.1" value={rate} onChange={e => setRate(e.target.value)} className="w-full accent-[var(--tool)]" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-[var(--fg)]">Pitch</label>
                <span className="text-xs font-semibold text-[var(--tool)] tabular-nums">{Number(pitch).toFixed(1)}</span>
              </div>
              <input type="range" min="0" max="2" step="0.1" value={pitch} onChange={e => setPitch(e.target.value)} className="w-full accent-[var(--tool)]" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-[var(--fg)]">Volume</label>
                <span className="text-xs font-semibold text-[var(--tool)] tabular-nums">{Math.round(Number(volume) * 100)}%</span>
              </div>
              <input type="range" min="0" max="1" step="0.05" value={volume} onChange={e => setVolume(e.target.value)} className="w-full accent-[var(--tool)]" />
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleCalculate}
          disabled={calculating}
          className="btn btn-primary mt-6 w-full"
        >
Prepare Speech
        </button>
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <div className="flex items-center gap-2 mb-3">
                <p className="text-sm text-muted">
                  {speaking ? (paused ? 'Paused' : 'Speaking...') : 'Ready to Play'}
                </p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={handlePlay} disabled={speaking && !paused} className="btn btn-primary flex-1">
                  <Play className="w-4 h-4" /> Play
                </button>
                {canPause && (
                  <button type="button" onClick={handlePauseResume} disabled={!speaking} className="btn btn-ghost flex-1">
                    {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />} {paused ? 'Resume' : 'Pause'}
                  </button>
                )}
                <button type="button" onClick={handleStop} disabled={!speaking} className="btn btn-ghost flex-1">
                  Stop
                </button>
              </div>
              {activeVoice && (
                <div className="mt-3 flex items-center gap-1.5 text-xs text-muted">
{activeVoice.name} ({activeVoice.lang})
                </div>
              )}
            </div>

            <div className="rounded-xl bg-[var(--surface-2)] p-4 max-h-40 overflow-y-auto">
              <p className="text-sm text-muted mb-2">
Live Preview
              </p>
              <p className="text-sm leading-relaxed text-[var(--fg)]">
                {highlightTokens.map((token, i) => (
                  <span
                    key={i}
                    className={token.isWord && spokenCharIndex >= token.start && spokenCharIndex < token.end ? 'bg-[color-mix(in_srgb,var(--tool)_25%,transparent)] text-[var(--fg)] rounded px-0.5' : ''}
                  >
                    {token.text}
                  </span>
                ))}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Word count</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.words}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Est. Duration</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.estimatedSeconds}s</p>
              </div>
            </div>
            <p className="text-xs text-muted px-1">Voice options depend on your device and OS.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter text, then click Prepare Speech.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
