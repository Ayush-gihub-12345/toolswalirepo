import React, { useEffect, useState } from 'react';
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { names: 'Alex\nJordan\nTaylor\nMorgan\nCasey\nRiley\nSam\nJamie', teamCount: '2' };

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function computeTeams({ names, teamCount }) {
  const list = String(names || '').split('\n').map(n => n.trim()).filter(Boolean);
  if (list.length === 0) return { error: 'Enter at least one name per line.' };
  const n = Math.round(Number(teamCount));
  if (!teamCount || isNaN(n) || n < 2) return { error: 'Enter at least 2 teams.' };
  if (n > list.length) return { error: 'You have more teams than people.' };

  const shuffled = shuffle(list);
  const teams = Array.from({ length: n }, () => []);
  shuffled.forEach((name, i) => teams[i % n].push(name));

  return { teams, total: list.length };
}

export default function RandomTeamGeneratorCalculator({ onResult, initialInputs, resultActions }) {
  const [names, setNames] = useState(initialInputs?.names ?? '');
  const [teamCount, setTeamCount] = useState(initialInputs?.teamCount ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeTeams({ names, teamCount }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setNames(SAMPLE.names); setTeamCount(SAMPLE.teamCount);
    calculate(() => computeTeams(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeTeams({ names: initialInputs.names ?? '', teamCount: initialInputs.teamCount ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ names, teamCount }, Object.fromEntries(result.teams.map((t, i) => [`Team ${i + 1}`, t.join(', ')])));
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
            <label className={labelClass}>Number of teams</label>
            <input type="number" min="2" value={teamCount} onChange={e => setTeamCount(e.target.value)} placeholder="2" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 px-1">
              <p className="text-sm text-muted">{result.total} people, {result.teams.length} teams</p>
            </div>
            {result.teams.map((t, i) => (
              <div key={i} className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-sm text-[var(--tool)] font-semibold mb-2">Team {i + 1}</p>
                <p className="text-sm text-[var(--fg)]">{t.join(', ')}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Add names and team count, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
