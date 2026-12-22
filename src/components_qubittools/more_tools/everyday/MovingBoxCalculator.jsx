import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const BEDROOMS = [
  { key: 'Studio', label: 'Studio', counts: { small: 8, medium: 6, large: 3 } },
  { key: '1BR', label: '1 Bedroom', counts: { small: 12, medium: 10, large: 5 } },
  { key: '2BR', label: '2 Bedrooms', counts: { small: 18, medium: 15, large: 8 } },
  { key: '3BR', label: '3 Bedrooms', counts: { small: 25, medium: 20, large: 12 } },
  { key: '4BR+', label: '4+ Bedrooms', counts: { small: 32, medium: 26, large: 16 } },
];
const SAMPLE = { bedrooms: '2BR' };

function computeBoxes({ bedrooms }) {
  const home = BEDROOMS.find(b => b.key === bedrooms);
  if (!home) return { error: 'Choose a home size.' };
  const { small, medium, large } = home.counts;
  return { small, medium, large, total: small + medium + large, label: home.label };
}

export default function MovingBoxCalculator({ onResult, initialInputs, resultActions }) {
  const [bedrooms, setBedrooms] = useState(initialInputs?.bedrooms || '2BR');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ bedrooms });
  const handleCalculate = () => calculate(() => computeBoxes(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setBedrooms(SAMPLE.bedrooms);
    calculate(() => computeBoxes(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeBoxes({ bedrooms: initialInputs.bedrooms || '2BR' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { Small: String(result.small), Medium: String(result.medium), Large: String(result.large), Total: String(result.total) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Home size" options={BEDROOMS} value={bedrooms} onChange={setBedrooms} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="mb-1 text-sm text-muted">Total Boxes ({result.label})</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.total}</p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Small</p>
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.small}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Medium</p>
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.medium}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Large</p>
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.large}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Choose a home size, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
