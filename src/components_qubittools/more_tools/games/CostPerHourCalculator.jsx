import React, { useMemo } from 'react';
import GamePicker from './GamePicker.jsx';
import GameBadge from './GameBadge.jsx';
import GameToolFrame, { EmptyResult, Headline, useReportResult } from './GameToolFrame.jsx';
import { useGameLibrary } from '../hooks/useGameLibrary.js';
import { costPerHour } from '../lib/game-library.js';

export default function CostPerHourCalculator({ onResult, resultActions, curSymbol = '$' }) {
  const { games, addSamples } = useGameLibrary();
  const ranked = useMemo(
    () =>
      games
        .map((g) => ({ ...g, perHour: costPerHour(g.price, g.hours) }))
        .filter((g) => g.perHour !== null)
        .sort((a, b) => a.perHour - b.perHour),
    [games],
  );
  const money = (n) => `${curSymbol}${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  const best = ranked[0];
  const summary = best && Object.fromEntries(ranked.map((g) => [g.name, `${money(g.perHour)} per hour`]));
  useReportResult(onResult, { games: ranked.map((g) => [g.name, g.price, g.hours]) }, summary);

  const loadSample = () => {
    addSamples();
  };

  return (
    <GameToolFrame
      onSample={loadSample}
      resultActions={best ? resultActions : null}
      left={
        <div>
          <p className="mb-4 text-sm text-muted">Enter what you paid ({curSymbol}) and the hours you have played. Update the hours as you play and the ranking follows.</p>
          <GamePicker title="Your games" fields={{ price: `Price (${curSymbol})`, hours: 'Hours played' }} />
        </div>
      }
      right={
        best ? (
          <div className="space-y-4">
            <Headline game={best.name} label={`Best value so far: ${best.name}`} value={`${money(best.perHour)} / hour`} note={`${money(best.price)} over ${best.hours} hours`} />
            <ol className="space-y-2">
              {ranked.map((g, i) => (
                <li key={g.id} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3">
                  <span className="flex min-w-0 items-center gap-3"><GameBadge name={g.name} size="sm" /><span className="min-w-0 truncate text-sm font-semibold text-[var(--fg)]"><span className="mr-2 tabular-nums text-xs text-muted">#{i + 1}</span>{g.name}</span></span>
                  <span className="shrink-0 tabular-nums text-sm text-[var(--fg)]">{money(g.perHour)}/h</span>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <EmptyResult>Pin games and fill in price and hours played to rank them by value.</EmptyResult>
        )
      }
    />
  );
}
