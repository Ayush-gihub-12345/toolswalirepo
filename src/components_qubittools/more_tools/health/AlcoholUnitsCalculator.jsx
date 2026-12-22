import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { ProgressRing } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { volumeMl: '175', abv: '12', quantity: '1' };

function computeUnits({ volumeMl, abv, quantity }) {
  const v = Number(volumeMl), a = Number(abv), q = quantity ? Number(quantity) : 1;
  if (!volumeMl || !abv || v <= 0 || a <= 0 || q <= 0) return { error: 'Enter drink volume and ABV.' };

  const unitsPerDrink = (v * a) / 1000;
  const totalUnits = unitsPerDrink * q;

  return { unitsPerDrink, totalUnits, quantity: q };
}

export default function AlcoholUnitsCalculator({ onResult, initialInputs, resultActions }) {
  const [volumeMl, setVolumeMl] = useState(initialInputs?.volumeMl ?? '');
  const [abv, setAbv] = useState(initialInputs?.abv ?? '');
  const [quantity, setQuantity] = useState(initialInputs?.quantity ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ volumeMl, abv, quantity });
  const handleCalculate = () => calculate(() => computeUnits(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setVolumeMl(SAMPLE.volumeMl); setAbv(SAMPLE.abv); setQuantity(SAMPLE.quantity);
    calculate(() => computeUnits(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeUnits({ volumeMl: initialInputs.volumeMl ?? '', abv: initialInputs.abv ?? '', quantity: initialInputs.quantity ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Total Units': result.totalUnits.toFixed(1) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Drink volume (mL)</label>
              <input type="number" value={volumeMl} onChange={e => setVolumeMl(e.target.value)} placeholder="175" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>ABV (%)</label>
              <input type="number" step="0.1" value={abv} onChange={e => setAbv(e.target.value)} placeholder="12" className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Number of drinks</label>
            <input type="number" value={quantity} onChange={e => setQuantity(e.target.value)} placeholder="1" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Total alcohol units</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.totalUnits.toFixed(1)} <span className="text-base font-normal text-muted">units</span></p>
              <p className="text-sm text-muted mt-2">{result.unitsPerDrink.toFixed(1)} units per drink x {result.quantity}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-sm text-[var(--fg)]">UK guidance suggests no more than 14 units per week, spread over 3 or more days. Guidelines vary by country.</p>
            </div>
            <ProgressRing value={result.totalUnits} max={14} color="#ef4444" label="of 14-unit weekly guidance (UK)" />
            <p className="text-xs text-muted px-1">Formula: units = (volume in mL x ABV%) ÷ 1000, UK standard. Educational estimate only, not medical advice.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter drink volume and ABV, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
