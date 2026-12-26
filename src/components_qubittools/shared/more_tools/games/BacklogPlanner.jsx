import React, { useMemo, useState } from 'react';
import GamePicker from './GamePicker.jsx';
import GameBadge from './GameBadge.jsx';
import GameToolFrame, { EmptyResult, Headline, useReportResult } from './GameToolFrame.jsx';
import { useGameLibrary } from '../hooks/useGameLibrary.js';
import { finishDate } from '../lib/game-library.js';
import { fieldClass, labelClass } from '../ui/field-styles.js';

const round = (n) => Math.round(n * 10) / 10;

export default function BacklogPlanner({ onResult, resultActions }) {
  const { games, addSamples } = useGameLibrary();
  const [selected, setSelected] = useState([]);
  const [perDay, setPerDay] = useState('');

  const rows = useMemo(
    () => games.filter((g) => selected.includes(g.id) && g.storyHours > 0).map((g) => ({ ...g, left: Math.max(0, g.storyHours - (g.hours || 0)) })),
    [games, selected],
  );
  const plan = useMemo(() => {
    if (rows.length === 0) return null;
    const story = rows.reduce((t, g) => t + g.storyHours, 0);
    const played = rows.reduce((t, g) => t + Math.min(g.hours || 0, g.storyHours), 0);
    return { story, played, ...finishDate({ storyHours: story, playedHours: played, hoursPerDay: perDay, from: new Date() }) };
  }, [rows, perDay]);
  const valid = plan && plan.date;
  const dateText = valid && plan.date.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  const summary = valid && {
    Games: rows.map((g) => g.name).join(', '),
    'Hours left': `${round(plan.remainingHours)}`,
    'Days at your pace': `${plan.days}`,
    'Backlog cleared by': plan.remainingHours === 0 ? 'Already done' : dateText,
  };
  useReportResult(onResult, { games: rows.map((g) => g.name), perDay }, summary);

  const loadSample = () => {
    const ids = addSamples();
    setPerDay('3');
    setSelected(ids);
  };

  return (
    <GameToolFrame
      onSample={loadSample}
      resultActions={valid ? resultActions : null}
      left={
        <div className="space-y-5">
          <div>
            <label htmlFor="bl-per-day" className={labelClass}>Hours you play per day</label>
            <input id="bl-per-day" type="number" min="0" step="any" value={perDay} onChange={(e) => setPerDay(e.target.value)} placeholder="e.g. 2" className={fieldClass} />
          </div>
          <GamePicker title="Games in your backlog" selection="multi" selectedIds={selected} onChange={setSelected} fields={{ storyHours: 'Story length (hours)', hours: 'Hours played so far' }} />
          <p className="text-xs text-muted">Story length is your own estimate. Games without a story length are left out.</p>
        </div>
      }
      right={
        valid ? (
          <div className="space-y-4">
            <Headline label={`${rows.length} game${rows.length === 1 ? '' : 's'} in your backlog`} value={plan.remainingHours === 0 ? 'All finished' : dateText} note={plan.remainingHours === 0 ? undefined : `${round(plan.remainingHours)} hours left · ${plan.days} days at ${perDay} h/day`} />
            <ul className="space-y-2">
              {rows.map((g) => {
                const done = Math.min(100, ((g.hours || 0) / g.storyHours) * 100);
                return (
                  <li key={g.id} className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3">
                    <div className="flex items-center gap-3">
                      <GameBadge name={g.name} size="sm" />
                      <span className="min-w-0 flex-1 truncate text-sm font-semibold text-[var(--fg)]">{g.name}</span>
                      <span className="tabular-nums text-xs text-muted">{round(g.left)} h left</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--surface-2)]"><div className="h-full rounded-full bg-[var(--tool)]" style={{ width: `${done}%` }} /></div>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <EmptyResult>Add games, fill in story length and hours played, then set your daily hours.</EmptyResult>
        )
      }
    />
  );
}
