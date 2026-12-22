import React, { useEffect, useState } from 'react';
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { names: 'Alex\nJordan\nTaylor\nMorgan\nCasey', winnerCount: '1' };

function computePicker({ names, winnerCount }) {
  const list = String(names || '').split('\n').map(n => n.trim()).filter(Boolean);
  if (list.length === 0) return { error: 'Enter at least one name per line.' };
  const n = Math.round(Number(winnerCount)) || 1;
  if (n > list.length) return { error: 'Number of winners exceeds the list size.' };

  const pool = [...list];
  const winners = [];
  for (let i = 0; i < n; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    winners.push(pool.splice(idx, 1)[0]);
  }
  return { winners, total: list.length };
}

export default function RandomNamePickerCalculator({ onResult, initialInputs, resultActions }) {
  const [names, setNames] = useState(initialInputs?.names ?? '');
  const [winnerCount, setWinnerCount] = useState(initialInputs?.winnerCount ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computePicker({ names, winnerCount }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setNames(SAMPLE.names); setWinnerCount(SAMPLE.winnerCount);
    calculate(() => computePicker(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computePicker({ names: initialInputs.names ?? '', winnerCount: initialInputs.winnerCount ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ names, winnerCount }, { Winner: result.winners.join(', '), 'Total Entries': String(result.total) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Names (one per line)</label>
            <textarea value={names} onChange={e => setNames(e.target.value)} placeholder={'Alex\nJordan\nTaylor'} rows={6} className={`${inputClass} font-mono resize-y`} />
          </div>
          <div>
            <label className={labelClass}>Number of winners</label>
            <input type="number" min="1" value={winnerCount} onChange={e => setWinnerCount(e.target.value)} placeholder="1" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <div className="flex items-center gap-2 mb-3">
                <p className="text-sm text-muted">{result.winners.length > 1 ? 'Winners' : 'Winner'}</p>
              </div>
              <div className="space-y-2">
                {result.winners.map((w, i) => (
                  <p key={i} className="text-2xl font-bold text-[var(--fg)]">{w}</p>
                ))}
              </div>
            </div>
            <p className="text-xs text-muted px-1">Picked from {result.total} entries.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Add names, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
