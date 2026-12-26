import React, { useMemo, useState } from 'react';
import GamePicker from './GamePicker.jsx';
import GameToolFrame, { EmptyResult, Headline, useReportResult } from './GameToolFrame.jsx';
import { useGameLibrary } from '../hooks/useGameLibrary.js';
import { finishDate } from '../lib/game-library.js';
import { fieldClass, labelClass } from '../ui/field-styles.js';

export default function FinishDatePlanner({ onResult, resultActions }) {
  const { games, addSamples } = useGameLibrary();
  const [selected, setSelected] = useState([]);
  const [perDay, setPerDay] = useState('');

  const game = games.find((g) => g.id === selected[0]);
  const plan = useMemo(
    () => (game ? finishDate({ storyHours: game.storyHours, playedHours: game.hours, hoursPerDay: perDay, from: new Date() }) : null),
    [game, perDay],
  );
  const dateText = plan?.date.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  const summary = plan && {
    Game: game.name,
    'Hours left': `${Math.round(plan.remainingHours * 10) / 10}`,
    'Days at your pace': `${plan.days}`,
    'Estimated finish': plan.remainingHours === 0 ? 'Already done' : dateText,
  };
  useReportResult(onResult, { game: game?.name, perDay }, summary);

  const loadSample = () => {
    const ids = addSamples();
    setPerDay('2');
    setSelected([ids[1]]);
  };

  return (
    <GameToolFrame
      onSample={loadSample}
      resultActions={plan ? resultActions : null}
      left={
        <div className="space-y-5">
          <div>
            <label htmlFor="per-day" className={labelClass}>Hours you play per day</label>
            <input id="per-day" type="number" min="0" step="any" value={perDay} onChange={(e) => setPerDay(e.target.value)} placeholder="e.g. 2" className={fieldClass} />
          </div>
          <GamePicker title="Pick a game" selection="single" selectedIds={selected} onChange={setSelected} fields={{ storyHours: 'Story length (hours)', hours: 'Hours played so far' }} />
          <p className="text-xs text-muted">Story length is your own estimate (for example from reviews or friends who finished). Nothing here is an official figure.</p>
        </div>
      }
      right={
        plan ? (
          <Headline
            game={game.name}
            label={game.name}
            value={plan.remainingHours === 0 ? 'Already finished' : dateText}
            note={plan.remainingHours === 0 ? undefined : `${Math.round(plan.remainingHours * 10) / 10} hours left · ${plan.days} days at ${perDay} h/day`}
          />
        ) : (
          <EmptyResult>Pick a game, add its story length and your daily hours.</EmptyResult>
        )
      }
    />
  );
}
