import React, { useMemo, useState } from 'react';
import GamePicker from './GamePicker.jsx';
import GameBadge from './GameBadge.jsx';
import GameToolFrame, { EmptyResult, Headline, useReportResult } from './GameToolFrame.jsx';
import { useGameLibrary } from '../hooks/useGameLibrary.js';
import { fieldClass, labelClass } from '../ui/field-styles.js';

const round = (n) => Math.round(n * 10) / 10;

export default function DataPlanCheck({ onResult, resultActions }) {
  const { games, addSamples } = useGameLibrary();
  const [selected, setSelected] = useState([]);
  const [cap, setCap] = useState('');
  const [used, setUsed] = useState('');

  const chosen = useMemo(() => games.filter((g) => selected.includes(g.id) && g.sizeGb > 0), [games, selected]);
  const report = useMemo(() => {
    const capN = Number(cap);
    if (chosen.length === 0 || !(capN > 0)) return null;
    const total = chosen.reduce((t, g) => t + g.sizeGb, 0);
    const left = capN - (Number(used) || 0);
    return { total, left, afterGb: left - total, fits: left >= total, share: Math.min(100, (total / capN) * 100) };
  }, [chosen, cap, used]);

  const summary = report && {
    Games: chosen.map((g) => g.name).join(', '),
    'Download size': `${round(report.total)} GB`,
    'Data left this month': `${round(report.left)} GB`,
    Result: report.fits ? `Fits, ${round(report.afterGb)} GB left over` : `Over by ${round(-report.afterGb)} GB`,
  };
  useReportResult(onResult, { cap, used, games: chosen.map((g) => g.name) }, summary);

  const loadSample = () => {
    const ids = addSamples();
    setCap('3300');
    setUsed('900');
    setSelected([ids[0], ids[1], ids[3]]);
  };

  return (
    <GameToolFrame
      onSample={loadSample}
      resultActions={report ? resultActions : null}
      left={
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="dp-cap" className={labelClass}>Monthly data limit (GB)</label>
              <input id="dp-cap" type="number" min="0" step="any" value={cap} onChange={(e) => setCap(e.target.value)} placeholder="e.g. 3300" className={fieldClass} />
            </div>
            <div>
              <label htmlFor="dp-used" className={labelClass}>Already used (GB)</label>
              <input id="dp-used" type="number" min="0" step="any" value={used} onChange={(e) => setUsed(e.target.value)} placeholder="e.g. 900" className={fieldClass} />
            </div>
          </div>
          <GamePicker title="Games to download" selection="multi" selectedIds={selected} onChange={setSelected} fields={{ sizeGb: 'Size (GB)' }} />
          <p className="text-xs text-muted">Use your plan’s fair-use or monthly limit. Updates and patches use data too, so leave some spare.</p>
        </div>
      }
      right={
        report ? (
          <div className="space-y-4">
            <Headline label={`${chosen.length} game${chosen.length === 1 ? '' : 's'} · ${round(report.total)} GB`} value={report.fits ? `Fits · ${round(report.afterGb)} GB spare` : `Over by ${round(-report.afterGb)} GB`} note={`${round(report.left)} GB of data left this month`} />
            <div>
              <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-2)]"><div className={`h-full rounded-full ${report.fits ? 'bg-[var(--tool)]' : 'bg-[#dc2626]'}`} style={{ width: `${report.share}%` }} /></div>
              <p className="mt-1 text-xs text-muted">{Math.round(report.share)}% of your monthly limit</p>
            </div>
            <ul className="space-y-2">
              {chosen.map((g) => (
                <li key={g.id} className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5">
                  <GameBadge name={g.name} size="sm" />
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold text-[var(--fg)]">{g.name}</span>
                  <span className="tabular-nums text-xs text-muted">{round(g.sizeGb)} GB</span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <EmptyResult>Enter your monthly data limit and add games with their sizes.</EmptyResult>
        )
      }
    />
  );
}
