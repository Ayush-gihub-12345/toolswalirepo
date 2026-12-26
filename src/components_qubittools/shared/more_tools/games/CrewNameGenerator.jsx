import React, { useState } from 'react';
import { Check, Copy } from "../icons.jsx";
import GameBadge from './GameBadge.jsx';
import GameToolFrame from './GameToolFrame.jsx';
import { generateCrewNames } from '../lib/game-library.js';

const STYLES = [
  { id: 'cool', label: 'Cool' },
  { id: 'funny', label: 'Funny' },
  { id: 'stealth', label: 'Stealth' },
];

export default function CrewNameGenerator() {
  const [style, setStyle] = useState('cool');
  const [names, setNames] = useState(() => generateCrewNames('cool', 8));
  const [copied, setCopied] = useState('');

  const roll = (next = style) => setNames(generateCrewNames(next, 8));
  const copy = async (name) => {
    try {
      await navigator.clipboard.writeText(name);
      setCopied(name);
      window.setTimeout(() => setCopied(''), 1400);
    } catch {
      /* clipboard unavailable: the name is still on screen */
    }
  };

  return (
    <GameToolFrame
      left={
        <div className="space-y-5">
          <h3 className="text-lg font-bold text-[var(--fg)]">Pick a style</h3>
          <div role="group" aria-label="Name style" className="grid grid-cols-3 gap-2">
            {STYLES.map((s) => (
              <button key={s.id} type="button" aria-pressed={style === s.id} onClick={() => { setStyle(s.id); roll(s.id); }} className="pill" data-active={!!(style === s.id)}>
                {s.label}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => roll()} className="btn btn-primary w-full sm:w-auto sm:min-w-48">
            Roll new names
          </button>
          <p className="text-xs text-muted">Names are built from plain word lists, so they are original and free to use for your crew, clan or lobby. Check a game’s own naming rules before you register one.</p>
        </div>
      }
      right={
        <ul className="space-y-2">
          {names.map((n) => (
            <li key={n} className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5">
              <GameBadge name={n} size="sm" />
              <span className="min-w-0 flex-1 truncate text-base font-bold text-[var(--fg)]">{n}</span>
              <button type="button" onClick={() => copy(n)} aria-label={`Copy ${n}`} className="btn btn-soft btn-sm">
                {copied === n ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                {copied === n ? 'Copied' : 'Copy'}
              </button>
            </li>
          ))}
        </ul>
      }
    />
  );
}
