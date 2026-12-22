import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { areaSqFt: '200', depthInches: '3' };

function computeMulch({ areaSqFt, depthInches }) {
  const a = Number(areaSqFt), d = Number(depthInches);
  if (!areaSqFt || a <= 0) return { error: 'Enter an area greater than 0.' };
  if (!depthInches || d <= 0) return { error: 'Enter a mulch depth greater than 0.' };
  const cubicFeet = a * (d / 12);
  const cubicYards = cubicFeet / 27;
  const bags = Math.ceil(cubicFeet / 2);
  return { cubicFeet, cubicYards, bags };
}

export default function MulchCalculator({ onResult, initialInputs, resultActions }) {
  const [areaSqFt, setAreaSqFt] = useState(initialInputs?.areaSqFt ?? '');
  const [depthInches, setDepthInches] = useState(initialInputs?.depthInches ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ areaSqFt, depthInches });
  const handleCalculate = () => calculate(() => computeMulch(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setAreaSqFt(SAMPLE.areaSqFt); setDepthInches(SAMPLE.depthInches);
    calculate(() => computeMulch(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeMulch({ areaSqFt: initialInputs.areaSqFt ?? '', depthInches: initialInputs.depthInches ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Cubic Yards': result.cubicYards.toFixed(2), 'Bags (2 cu ft)': String(result.bags) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Area (sq ft)</label>
            <input type="number" value={areaSqFt} onChange={e => setAreaSqFt(e.target.value)} placeholder="200" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Desired depth (inches)</label>
            <input type="number" value={depthInches} onChange={e => setDepthInches(e.target.value)} placeholder="3" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Mulch needed</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.cubicYards.toFixed(2)} <span className="text-base font-normal text-muted">cu yd</span></p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Cubic feet</p>
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.cubicFeet.toFixed(1)}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">2-cu-ft Bags</p>
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.bags}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter area and depth, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
