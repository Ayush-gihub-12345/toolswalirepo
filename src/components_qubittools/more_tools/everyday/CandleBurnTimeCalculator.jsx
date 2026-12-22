import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { heightInches: '6', burnRateInchesPerHour: '0.12' };

function computeBurn({ heightInches, burnRateInchesPerHour }) {
  const h = Number(heightInches), r = Number(burnRateInchesPerHour);
  if (!heightInches || h <= 0) return { error: 'Enter the candle height in inches.' };
  if (!burnRateInchesPerHour || r <= 0) return { error: 'Enter the burn rate in inches per hour.' };
  const totalHours = h / r;
  const daysAt2hr = totalHours / 2;
  return { totalHours, daysAt2hr };
}

export default function CandleBurnTimeCalculator({ onResult, initialInputs, resultActions }) {
  const [heightInches, setHeightInches] = useState(initialInputs?.heightInches ?? '');
  const [burnRateInchesPerHour, setBurnRateInchesPerHour] = useState(initialInputs?.burnRateInchesPerHour ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ heightInches, burnRateInchesPerHour });
  const handleCalculate = () => calculate(() => computeBurn(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setHeightInches(SAMPLE.heightInches); setBurnRateInchesPerHour(SAMPLE.burnRateInchesPerHour);
    calculate(() => computeBurn(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeBurn({ heightInches: initialInputs.heightInches ?? '', burnRateInchesPerHour: initialInputs.burnRateInchesPerHour ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Total Burn Hours': result.totalHours.toFixed(1), 'Days at 2h/day': result.daysAt2hr.toFixed(1) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Candle height (inches)</label>
            <input type="number" value={heightInches} onChange={e => setHeightInches(e.target.value)} placeholder="6" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Burn rate (inches/hour)</label>
            <input type="number" value={burnRateInchesPerHour} onChange={e => setBurnRateInchesPerHour(e.target.value)} placeholder="0.12" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Total burn time</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.totalHours.toFixed(1)} <span className="text-base font-normal text-muted">hrs</span></p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">At 2 hours a day</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.daysAt2hr.toFixed(1)} days</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter candle height and burn rate, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
