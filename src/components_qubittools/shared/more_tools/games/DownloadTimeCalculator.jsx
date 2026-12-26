import React, { useMemo, useState } from 'react';
import GamePicker from './GamePicker.jsx';
import GameToolFrame, { EmptyResult, Headline, useReportResult } from './GameToolFrame.jsx';
import { useGameLibrary } from '../hooks/useGameLibrary.js';
import { downloadSeconds, formatDuration } from '../lib/game-library.js';
import { fieldClass, labelClass } from '../ui/field-styles.js';

const PRESETS = [25, 50, 100, 200, 300, 500, 1000];
const COMPARE = [50, 100, 300, 1000];

export default function DownloadTimeCalculator({ onResult, resultActions }) {
  const { games, addSamples } = useGameLibrary();
  const [speed, setSpeed] = useState('');
  const [selected, setSelected] = useState([]);
  const [manualGb, setManualGb] = useState('');

  const game = games.find((g) => g.id === selected[0]);
  const sizeGb = manualGb !== '' ? Number(manualGb) : game?.sizeGb;
  const label = manualGb !== '' ? 'Custom size' : game?.name;

  const seconds = useMemo(() => downloadSeconds({ sizeGb, speedMbps: speed }), [sizeGb, speed]);
  const summary = seconds && { Download: label, Size: `${sizeGb} GB`, Speed: `${speed} Mbps`, 'Estimated time': formatDuration(seconds) };
  useReportResult(onResult, { speed, sizeGb }, summary);

  const loadSample = () => {
    const ids = addSamples();
    setSpeed('100');
    setManualGb('');
    setSelected([ids[3]]);
  };

  return (
    <GameToolFrame
      onSample={loadSample}
      resultActions={seconds ? resultActions : null}
      left={
        <div className="space-y-5">
          <div>
            <label htmlFor="speed" className={labelClass}>Your internet speed (Mbps)</label>
            <input id="speed" type="number" min="0" step="any" value={speed} onChange={(e) => setSpeed(e.target.value)} placeholder="e.g. 100" className={fieldClass} />
            <div className="mt-2 flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button key={p} type="button" onClick={() => setSpeed(String(p))} className="btn btn-soft btn-sm">
                  {p}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted">Use the speed on your plan or from a speed test. Real downloads run a bit slower, so this assumes 85% of it.</p>
          </div>
          <GamePicker title="Pick a game" selection="single" selectedIds={selected} onChange={(ids) => { setSelected(ids); setManualGb(''); }} fields={{ sizeGb: 'Size (GB)' }} />
          <div>
            <label htmlFor="manual-gb" className={labelClass}>Or enter a size directly (GB)</label>
            <input id="manual-gb" type="number" min="0" step="any" value={manualGb} onChange={(e) => setManualGb(e.target.value)} placeholder="e.g. 150" className={fieldClass} />
          </div>
        </div>
      }
      right={
        seconds ? (
          <div className="space-y-4">
            <Headline game={manualGb === '' ? game?.name : undefined} label={`${label} · ${sizeGb} GB at ${speed} Mbps`} value={formatDuration(seconds)} />
            <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
              <p className="text-sm font-semibold text-[var(--fg)]">Same download at other speeds</p>
              <ul className="mt-2 space-y-1 text-sm">
                {COMPARE.map((s) => (
                  <li key={s} className="flex justify-between gap-3 text-muted">
                    <span className="tabular-nums">{s} Mbps</span>
                    <span className="tabular-nums text-[var(--fg)]">{formatDuration(downloadSeconds({ sizeGb, speedMbps: s }))}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <EmptyResult>Enter your speed and pick a game (or type a size) to see the download time.</EmptyResult>
        )
      }
    />
  );
}
