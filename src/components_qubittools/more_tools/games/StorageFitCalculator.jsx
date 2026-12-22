import React, { useMemo, useState } from 'react';
import GamePicker from './GamePicker.jsx';
import GameToolFrame, { EmptyResult, Headline, useReportResult } from './GameToolFrame.jsx';
import { useGameLibrary } from '../hooks/useGameLibrary.js';
import { fitReport } from '../lib/game-library.js';
import { fieldClass, labelClass } from '../ui/field-styles.js';

const gb = (n) => `${Math.round(n * 10) / 10} GB`;

export default function StorageFitCalculator({ onResult, resultActions }) {
  const { games, addSamples } = useGameLibrary();
  const [freeGb, setFreeGb] = useState('');
  const [selected, setSelected] = useState([]);
  const [useOthers, setUseOthers] = useState(true);

  const target = games.find((g) => g.id === selected[0]);
  const report = useMemo(() => {
    if (!target?.sizeGb || freeGb === '') return null;
    const installed = useOthers ? games.filter((g) => g.id !== target.id && g.sizeGb) : [];
    return { ...fitReport({ freeGb, needGb: target.sizeGb, installed }), name: target.name, needGb: target.sizeGb };
  }, [target, freeGb, games, useOthers]);

  const summary = report && {
    Game: report.name,
    'Needs': gb(report.needGb),
    'Free space': gb(Number(freeGb)),
    Result: report.fits ? `Fits, ${gb(report.remainingGb)} left` : `Short by ${gb(report.shortfallGb)}`,
    ...(report.delete.length ? { 'Delete to make room': report.delete.map((g) => `${g.name} (${gb(g.sizeGb)})`).join(', ') } : {}),
  };
  useReportResult(onResult, { freeGb, game: target?.name }, summary);

  const loadSample = () => {
    const ids = addSamples();
    setFreeGb('120');
    setSelected([ids[3]]);
    setUseOthers(true);
  };

  return (
    <GameToolFrame
      onSample={loadSample}
      resultActions={report ? resultActions : null}
      left={
        <div className="space-y-5">
          <div>
            <label htmlFor="free-gb" className={labelClass}>Free space on your console or drive (GB)</label>
            <input id="free-gb" type="number" min="0" step="any" value={freeGb} onChange={(e) => setFreeGb(e.target.value)} placeholder="e.g. 350" className={fieldClass} />
          </div>
          <GamePicker title="Pick the game to install" selection="single" selectedIds={selected} onChange={setSelected} fields={{ sizeGb: 'Size (GB)' }} />
          <label className="flex items-center gap-2 text-sm text-[var(--fg)]">
            <input type="checkbox" checked={useOthers} onChange={(e) => setUseOthers(e.target.checked)} className="h-4 w-4 accent-[var(--tool)]" />
            My other games here are installed (suggest what to delete)
          </label>
        </div>
      }
      right={
        report ? (
          <div className="space-y-4">
            <Headline
              game={report.name}
              label={report.name}
              value={report.fits ? `Fits · ${gb(report.remainingGb)} left` : `Short by ${gb(report.shortfallGb)}`}
              note={`Needs ${gb(report.needGb)} · you have ${gb(Number(freeGb))} free`}
            />
            {!report.fits && (
              <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
                <p className="text-sm font-semibold text-[var(--fg)]">
                  {report.canFitAfterDeleting ? 'Delete these to make room' : 'Not enough even after deleting your other games'}
                </p>
                {report.delete.length > 0 && (
                  <ul className="mt-2 space-y-1 text-sm text-muted">
                    {report.delete.map((g) => (
                      <li key={g.id} className="flex justify-between gap-3"><span className="truncate">{g.name}</span><span className="tabular-nums">{gb(g.sizeGb)}</span></li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        ) : (
          <EmptyResult>Enter your free space, then pin and select a game with its size.</EmptyResult>
        )
      }
    />
  );
}
