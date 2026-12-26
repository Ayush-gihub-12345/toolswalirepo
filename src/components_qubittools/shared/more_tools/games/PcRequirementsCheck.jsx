import React, { useMemo, useState } from 'react';
import { Check, X } from "../icons.jsx";
import GamePicker from './GamePicker.jsx';
import GameToolFrame, { EmptyResult, Headline, useReportResult } from './GameToolFrame.jsx';
import { useGameLibrary } from '../hooks/useGameLibrary.js';
import { checkRequirements } from '../lib/game-library.js';
import { fieldClass, labelClass } from '../ui/field-styles.js';

function Verdict({ ok, label, detail }) {
  const Icon = ok === null ? HelpCircle : ok ? Check : X;
  return (
    <li className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5">
      <span className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${ok === null ? 'bg-[var(--surface-2)] text-muted' : ok ? 'bg-[var(--tool)] text-white' : 'bg-[#dc2626] text-white'}`}>
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1 text-sm font-semibold text-[var(--fg)]">{label}</span>
      <span className="tabular-nums text-xs text-muted">{detail}</span>
    </li>
  );
}

export default function PcRequirementsCheck({ onResult, resultActions }) {
  const { games, addSamples } = useGameLibrary();
  const [selected, setSelected] = useState([]);
  const [ramGb, setRamGb] = useState('');
  const [freeGb, setFreeGb] = useState('');
  const [manualRam, setManualRam] = useState('');
  const [manualStorage, setManualStorage] = useState('');

  const game = games.find((g) => g.id === selected[0]);
  const listed = game?.details?.requirements;
  const manual = game && !listed && (manualRam !== '' || manualStorage !== '');
  const reqs = listed || (manual ? { minimum: `Memory: ${manualRam || 0} GB RAM\nStorage: ${manualStorage || game.sizeGb || 0} GB available space`, recommended: null } : null);
  const checks = useMemo(() => {
    if (!reqs || (ramGb === '' && freeGb === '')) return null;
    return { min: reqs.minimum ? checkRequirements({ ramGb, freeGb }, reqs.minimum) : null, rec: reqs.recommended ? checkRequirements({ ramGb, freeGb }, reqs.recommended) : null };
  }, [reqs, ramGb, freeGb]);

  const word = (ok) => (ok === null ? 'unknown' : ok ? 'OK' : 'Not enough');
  const summary = checks && {
    Game: game.name,
    ...(checks.min ? { 'Minimum: RAM': word(checks.min.ramOk), 'Minimum: storage': word(checks.min.storageOk) } : {}),
    ...(checks.rec ? { 'Recommended: RAM': word(checks.rec.ramOk), 'Recommended: storage': word(checks.rec.storageOk) } : {}),
  };
  useReportResult(onResult, { ramGb, freeGb, game: game?.name }, summary);

  const level = checks?.min;
  const headline = !level ? 'Check needs details' : level.ramOk === false || level.storageOk === false ? 'Below minimum' : level.ramOk === null && level.storageOk === null ? 'Not enough data' : 'Meets the minimum';

  const loadSample = () => {
    const ids = addSamples();
    setRamGb('16');
    setFreeGb('100');
    setSelected([ids[1]]);
  };

  return (
    <GameToolFrame
      onSample={loadSample}
      resultActions={checks ? resultActions : null}
      left={
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="pc-ram" className={labelClass}>Your RAM (GB)</label>
              <input id="pc-ram" type="number" min="0" step="any" value={ramGb} onChange={(e) => setRamGb(e.target.value)} placeholder="e.g. 16" className={fieldClass} />
            </div>
            <div>
              <label htmlFor="pc-free" className={labelClass}>Free storage (GB)</label>
              <input id="pc-free" type="number" min="0" step="any" value={freeGb} onChange={(e) => setFreeGb(e.target.value)} placeholder="e.g. 200" className={fieldClass} />
            </div>
          </div>
          <GamePicker title="Pick a PC game" selection="single" selectedIds={selected} onChange={setSelected} />
          {game && !listed && (
            <div className="rounded-xl border border-dashed border-[var(--line)] p-3">
              <p className="mb-2 text-sm font-semibold text-[var(--fg)]">No requirements listed for this game</p>
              <p className="mb-3 text-xs text-muted">Console-only and unlisted games have none. If you know them, type the minimum here.</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="pc-need-ram" className={labelClass}>Required RAM (GB)</label>
                  <input id="pc-need-ram" type="number" min="0" step="any" value={manualRam} onChange={(e) => setManualRam(e.target.value)} placeholder="e.g. 8" className={fieldClass} />
                </div>
                <div>
                  <label htmlFor="pc-need-storage" className={labelClass}>Required storage (GB)</label>
                  <input id="pc-need-storage" type="number" min="0" step="any" value={manualStorage} onChange={(e) => setManualStorage(e.target.value)} placeholder="e.g. 60" className={fieldClass} />
                </div>
              </div>
            </div>
          )}
          <p className="text-xs text-muted">Requirements come from the game’s store listing when online lookup is available. This checks memory and storage only. Compare your processor and graphics card yourself using the text shown under the game.</p>
        </div>
      }
      right={
        checks ? (
          <div className="space-y-4">
            <Headline label={game.name} value={headline} game={game.name} note="Memory and storage only" />
            {checks.min && (
              <div>
                <p className="mb-2 text-sm font-bold text-[var(--fg)]">Minimum</p>
                <ul className="space-y-2">
                  <Verdict ok={checks.min.ramOk} label="Memory" detail={checks.min.needRam ? `needs ${checks.min.needRam} GB` : 'not listed'} />
                  <Verdict ok={checks.min.storageOk} label="Storage" detail={checks.min.needStorage ? `needs ${checks.min.needStorage} GB` : 'not listed'} />
                </ul>
              </div>
            )}
            {checks.rec && (
              <div>
                <p className="mb-2 text-sm font-bold text-[var(--fg)]">Recommended</p>
                <ul className="space-y-2">
                  <Verdict ok={checks.rec.ramOk} label="Memory" detail={checks.rec.needRam ? `needs ${checks.rec.needRam} GB` : 'not listed'} />
                  <Verdict ok={checks.rec.storageOk} label="Storage" detail={checks.rec.needStorage ? `needs ${checks.rec.needStorage} GB` : 'not listed'} />
                </ul>
              </div>
            )}
          </div>
        ) : (
          <EmptyResult>{game && !reqs ? 'This game has no listed requirements. Type the RAM and storage it needs under the picker, or pick a PC game from the store.' : 'Enter your RAM and free storage, then pick a PC game that has requirements.'}</EmptyResult>
        )
      }
    />
  );
}
