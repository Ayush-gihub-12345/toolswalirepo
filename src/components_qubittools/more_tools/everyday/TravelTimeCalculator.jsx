import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const UNITS = [{ key: 'km', label: 'Kilometers' }, { key: 'miles', label: 'Miles' }];
const SAMPLE = { distance: '240', unit: 'km', speed: '80' };

function computeTravel({ distance, unit, speed }) {
  const d = Number(distance), s = Number(speed);
  if (!distance || d <= 0) return { error: 'Enter a distance greater than 0.' };
  if (!speed || s <= 0) return { error: 'Enter an average speed greater than 0.' };
  const hours = d / s;
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  const arrival = new Date(Date.now() + hours * 3600000);
  return { hours, h, m, unit, arrival: arrival.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
}

export default function TravelTimeCalculator({ onResult, initialInputs, resultActions }) {
  const [distance, setDistance] = useState(initialInputs?.distance ?? '');
  const [unit, setUnit] = useState(initialInputs?.unit || 'km');
  const [speed, setSpeed] = useState(initialInputs?.speed ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ distance, unit, speed });
  const handleCalculate = () => calculate(() => computeTravel(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setDistance(SAMPLE.distance); setUnit(SAMPLE.unit); setSpeed(SAMPLE.speed);
    calculate(() => computeTravel(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeTravel({ distance: initialInputs.distance ?? '', unit: initialInputs.unit || 'km', speed: initialInputs.speed ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Travel Time': `${result.h}h ${result.m}m`, 'Est. Arrival': result.arrival });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Distance</label>
              <input type="number" value={distance} onChange={e => setDistance(e.target.value)} placeholder="240" className={inputClass} />
            </div>
            <OptionDropdown label="Unit" options={UNITS} value={unit} onChange={setUnit} />
          </div>
          <div>
            <label className={labelClass}>Average Speed ({unit}/h)</label>
            <input type="number" value={speed} onChange={e => setSpeed(e.target.value)} placeholder="80" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Travel time</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.h}h {result.m}m</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Estimated arrival (leaving now)</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.arrival}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter distance and speed, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
