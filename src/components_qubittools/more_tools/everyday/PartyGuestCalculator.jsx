import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { guests: '20', hours: '4' };

function computeParty({ guests, hours }) {
  const g = Number(guests), h = Number(hours);
  if (!guests || g <= 0) return { error: 'Enter the number of guests.' };
  if (!hours || h <= 0) return { error: 'Enter the event duration in hours.' };
  const food = g * 0.75 * Math.max(1, h / 3);
  const drinks = g * h * 1;
  const ice = g * 1;
  return { food: Math.round(food), drinks: Math.round(drinks), ice: Math.round(ice) };
}

export default function PartyGuestCalculator({ onResult, initialInputs, resultActions }) {
  const [guests, setGuests] = useState(initialInputs?.guests ?? '');
  const [hours, setHours] = useState(initialInputs?.hours ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ guests, hours });
  const handleCalculate = () => calculate(() => computeParty(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setGuests(SAMPLE.guests); setHours(SAMPLE.hours);
    calculate(() => computeParty(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeParty({ guests: initialInputs.guests ?? '', hours: initialInputs.hours ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { Food: `${result.food} lbs`, Drinks: `${result.drinks} servings`, Ice: `${result.ice} lbs` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Guests</label>
              <input type="number" value={guests} onChange={e => setGuests(e.target.value)} placeholder="20" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Duration (hours)</label>
              <input type="number" value={hours} onChange={e => setHours(e.target.value)} placeholder="4" className={inputClass} />
            </div>
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Food</p>
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.food} lbs</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Drinks</p>
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.drinks}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Ice</p>
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.ice} lbs</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter guests and duration, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
