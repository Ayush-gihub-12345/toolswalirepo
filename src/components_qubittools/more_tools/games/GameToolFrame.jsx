import React, { useEffect, useRef } from 'react';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import GameBadge, { gameGradient } from './GameBadge.jsx';

/** Shared two-column layout for Gaming Tools: inputs on the left, live result on the right. */
export default function GameToolFrame({ left, right, resultActions, onSample }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5">
        {onSample && (
          <button
            type="button"
            onClick={onSample}
            className="btn btn-primary mb-5"
          >
Load a sample loadout
          </button>
        )}
        {left}
      </div>
      <CalculatorResultPanel>
        {right}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}

/** Highlighted headline value, same treatment as the home page answer. */
export function Headline({ label, value, note, game }) {
  if (game) {
    return (
      <div className="flex items-center gap-4 rounded-2xl p-5 text-white" style={{ background: gameGradient(game) }}>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold opacity-90">{label}</p>
          <p className="mt-1 break-words font-mono text-3xl font-semibold tabular-nums sm:text-4xl">{value}</p>
          {note && <p className="mt-2 text-sm font-medium opacity-90">{note}</p>}
        </div>
        <GameBadge name={game} size="lg" className="hidden border border-white/30 sm:inline-flex" />
      </div>
    );
  }
  return (
    <div className="rounded-2xl bg-[var(--tool)] p-5 text-white">
      <p className="text-sm font-medium opacity-80">{label}</p>
      <p className="mt-1 break-words font-mono text-3xl font-semibold tabular-nums sm:text-4xl">{value}</p>
      {note && <p className="mt-2 text-sm font-medium opacity-80">{note}</p>}
    </div>
  );
}

export function EmptyResult({ children }) {
  return <p className="rounded-xl border border-dashed border-[var(--line)] px-4 py-8 text-center text-sm text-muted">{children}</p>;
}

/** Reports a result to the tool page (for Copy / Share) whenever its content changes. */
export function useReportResult(onResult, inputs, summary) {
  const last = useRef('');
  useEffect(() => {
    if (!summary) return;
    const key = JSON.stringify(summary);
    if (key === last.current) return;
    last.current = key;
    onResult?.(inputs, summary);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [summary]);
}
