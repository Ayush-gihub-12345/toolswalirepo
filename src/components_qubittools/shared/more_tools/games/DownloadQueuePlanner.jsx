import React, { useMemo, useState } from 'react';
import GamePicker from './GamePicker.jsx';
import GameBadge from './GameBadge.jsx';
import GameToolFrame, { EmptyResult, Headline, useReportResult } from './GameToolFrame.jsx';
import { useGameLibrary } from '../hooks/useGameLibrary.js';
import { downloadSeconds, formatDuration } from '../lib/game-library.js';
import { fieldClass, labelClass } from '../ui/field-styles.js';

export default function DownloadQueuePlanner({ onResult, resultActions }) {
  const { games, addSamples } = useGameLibrary();
  const [selected, setSelected] = useState([]);
  const [speed, setSpeed] = useState('');
  const [start, setStart] = useState('');

  const queue = useMemo(() => games.filter((g) => selected.includes(g.id) && g.sizeGb > 0), [games, selected]);
  const plan = useMemo(() => {
    if (queue.length === 0) return null;
    let elapsed = 0;
    const items = queue.map((g) => {
      const seconds = downloadSeconds({ sizeGb: g.sizeGb, speedMbps: speed });
      if (seconds === null) return null;
      elapsed += seconds;
      return { ...g, seconds, doneAt: elapsed };
    });
    if (items.includes(null)) return null;
    return { items, totalGb: queue.reduce((t, g) => t + g.sizeGb, 0), totalSeconds: elapsed };
  }, [queue, speed]);

  const clock = (offsetSeconds) => {
    if (!/^\d{2}:\d{2}$/.test(start)) return null;
    const [h, m] = start.split(':').map(Number);
    const t = (h * 3600 + m * 60 + offsetSeconds) % 86400;
    const days = Math.floor((h * 3600 + m * 60 + offsetSeconds) / 86400);
    return `${String(Math.floor(t / 3600)).padStart(2, '0')}:${String(Math.floor((t % 3600) / 60)).padStart(2, '0')}${days > 0 ? ` (+${days} d)` : ''}`;
  };

  const summary = plan && {
    Queue: plan.items.map((g) => g.name).join(', '),
    'Total size': `${Math.round(plan.totalGb * 10) / 10} GB`,
    Speed: `${speed} Mbps`,
    'Total time': formatDuration(plan.totalSeconds),
    ...(clock(plan.totalSeconds) ? { 'Everything done at': clock(plan.totalSeconds) } : {}),
  };
  useReportResult(onResult, { speed, queue: queue.map((g) => g.name) }, summary);

  const loadSample = () => {
    const ids = addSamples();
    setSpeed('150');
    setStart('18:00');
    setSelected([ids[0], ids[1], ids[3]]);
  };

  return (
    <GameToolFrame
      onSample={loadSample}
      resultActions={plan ? resultActions : null}
      left={
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="dq-speed" className={labelClass}>Internet speed (Mbps)</label>
              <input id="dq-speed" type="number" min="0" step="any" value={speed} onChange={(e) => setSpeed(e.target.value)} placeholder="e.g. 100" className={fieldClass} />
            </div>
            <div>
              <label htmlFor="dq-start" className={labelClass}>Start time (optional)</label>
              <input id="dq-start" type="time" value={start} onChange={(e) => setStart(e.target.value)} className={fieldClass} />
            </div>
          </div>
          <GamePicker title="Games to download" selection="multi" selectedIds={selected} onChange={setSelected} fields={{ sizeGb: 'Size (GB)' }} />
        </div>
      }
      right={
        plan ? (
          <div className="space-y-4">
            <Headline label={`${plan.items.length} game${plan.items.length === 1 ? '' : 's'} · ${Math.round(plan.totalGb * 10) / 10} GB at ${speed} Mbps`} value={formatDuration(plan.totalSeconds)} note={clock(plan.totalSeconds) ? `Done at ${clock(plan.totalSeconds)}` : undefined} />
            <ol className="space-y-2">
              {plan.items.map((g) => (
                <li key={g.id} className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5">
                  <GameBadge name={g.name} size="sm" />
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold text-[var(--fg)]">{g.name}</span>
                  <span className="text-right tabular-nums text-xs text-muted">{formatDuration(g.seconds)}<br />ready after {formatDuration(g.doneAt)}</span>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <EmptyResult>Add games with their sizes, then enter your speed to plan the whole queue.</EmptyResult>
        )
      }
    />
  );
}
