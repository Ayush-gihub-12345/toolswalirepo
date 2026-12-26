import React, { useEffect, useRef, useState } from 'react';
import { TYPING_PASSAGES as PASSAGES, typingStats } from '../lib/productivity.js';
import { fieldClass, labelClass } from '../ui/field-styles.js';
import { Big, Card, Note, Stat, btnPrimary } from './ui.jsx';

export default function TypingSpeedTest() {
  const [duration, setDuration] = useState('60');
  const [passage, setPassage] = useState(0);
  const [typed, setTyped] = useState('');
  const [startedAt, setStartedAt] = useState(null);
  const [now, setNow] = useState(0);
  const [finished, setFinished] = useState(false);
  const input = useRef(null);
  const target = PASSAGES[passage];
  const limit = Number(duration);

  useEffect(() => {
    if (!startedAt || finished) return undefined;
    const id = setInterval(() => {
      const t = (Date.now() - startedAt) / 1000;
      setNow(t);
      if (t >= limit) setFinished(true);
    }, 100);
    return () => clearInterval(id);
  }, [startedAt, finished, limit]);

  const change = (e) => {
    if (finished) return;
    const value = e.target.value.slice(0, target.length);
    if (!startedAt && value) setStartedAt(Date.now());
    setTyped(value);
    if (value.length >= target.length) {
      setNow((Date.now() - (startedAt || Date.now())) / 1000);
      setFinished(true);
    }
  };
  const restart = (nextPassage = passage) => {
    setPassage(nextPassage);
    setTyped('');
    setStartedAt(null);
    setNow(0);
    setFinished(false);
    setTimeout(() => input.current?.focus(), 0);
  };

  const elapsed = Math.min(now, limit);
  const stats = typingStats(typed, target, Math.max(elapsed, 1));

  return (
    <Card>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ty-duration" className={labelClass}>Test length</label>
          <select id="ty-duration" value={duration} onChange={(e) => { setDuration(e.target.value); restart(); }} className={fieldClass}>
            {[['30', '30 seconds'], ['60', '1 minute'], ['120', '2 minutes']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="ty-passage" className={labelClass}>Text</label>
          <select id="ty-passage" value={passage} onChange={(e) => restart(Number(e.target.value))} className={fieldClass}>
            {PASSAGES.map((_, i) => <option key={i} value={i}>Passage {i + 1}</option>)}
          </select>
        </div>
      </div>
      <div className="mt-6"><Big label={finished ? 'Result' : 'Net words per minute'}>{typed ? stats.netWpm : '0'}</Big></div>
      <p className="mt-6 select-none rounded-xl bg-[var(--surface-2)] p-4 font-mono text-base leading-relaxed" aria-hidden="true">
        {[...target].map((ch, i) => {
          let cls = 'text-muted';
          if (i < typed.length) cls = typed[i] === ch ? 'text-green-600' : 'bg-red-500/20 text-red-600';
          else if (i === typed.length) cls = 'bg-[color-mix(in_srgb,var(--tool)_40%,transparent)] text-[var(--fg)]';
          return <span key={i} className={cls}>{ch}</span>;
        })}
      </p>
      <label htmlFor="ty-input" className="sr-only">Type the text shown above</label>
      <textarea
        id="ty-input"
        ref={input}
        value={typed}
        onChange={change}
        disabled={finished}
        placeholder={startedAt ? '' : 'Click here and start typing. The timer begins with your first key.'}
        rows={3}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        onPaste={(e) => e.preventDefault()}
        className={`${fieldClass} mt-4 font-mono`}
      />
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Time left" value={`${Math.max(0, Math.ceil(limit - elapsed))} s`} />
        <Stat label="Accuracy" value={`${stats.accuracy}%`} />
        <Stat label="Raw speed" value={`${stats.grossWpm} WPM`} />
        <Stat label="Mistakes" value={stats.errors} />
      </div>
      <div className="mt-5 flex justify-center">
        <button type="button" className={btnPrimary} onClick={() => restart()}>{finished ? 'Try again' : 'Restart'}</button>
      </div>
      <Note>Net speed counts only the characters you typed correctly, with five characters as one word.</Note>
    </Card>
  );
}
