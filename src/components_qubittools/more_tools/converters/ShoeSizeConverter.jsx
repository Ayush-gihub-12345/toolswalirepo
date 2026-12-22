import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass } from '../ui/field-styles.js';

const SYSTEMS = [
  { key: 'us_mens', label: "US Men's" },
  { key: 'us_womens', label: "US Women's" },
  { key: 'uk', label: 'UK' },
  { key: 'eu', label: 'EU' },
];

const SAMPLE = { value: '9', system: 'us_mens' };

// Table rows: [US Men's, US Women's, UK, EU] for common adult sizes.
const TABLE = [
  [5, 6.5, 4.5, 37.5], [5.5, 7, 5, 38], [6, 7.5, 5.5, 38.5], [6.5, 8, 6, 39],
  [7, 8.5, 6.5, 40], [7.5, 9, 7, 40.5], [8, 9.5, 7.5, 41], [8.5, 10, 8, 42],
  [9, 10.5, 8.5, 42.5], [9.5, 11, 9, 43], [10, 11.5, 9.5, 44], [10.5, 12, 10, 44.5],
  [11, 12.5, 10.5, 45], [11.5, 13, 11, 45.5], [12, 13.5, 11.5, 46], [13, 14.5, 12.5, 47],
];
const COL = { us_mens: 0, us_womens: 1, uk: 2, eu: 3 };

function computeShoeSize({ value, system }) {
  const v = Number(value);
  if (!value || isNaN(v)) return { error: 'Enter a shoe size.' };
  const col = COL[system];
  let closest = TABLE[0];
  let minDiff = Infinity;
  for (const row of TABLE) {
    const diff = Math.abs(row[col] - v);
    if (diff < minDiff) { minDiff = diff; closest = row; }
  }
  return { us_mens: closest[0], us_womens: closest[1], uk: closest[2], eu: closest[3], approximate: minDiff > 0.01 };
}

export default function ShoeSizeConverter({ onResult, initialInputs, resultActions }) {
  const [value, setValue] = useState(initialInputs?.value ?? '');
  const [system, setSystem] = useState(initialInputs?.system || 'us_mens');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ value, system });
  const handleCalculate = () => calculate(() => computeShoeSize(buildArgs()));
  const handleEnter = e => { if (e.key === 'Enter') handleCalculate(); };
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setValue(SAMPLE.value); setSystem(SAMPLE.system);
    calculate(() => computeShoeSize(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeShoeSize({ value: initialInputs.value ?? '', system: initialInputs.system || 'us_mens' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { "US Men's": String(result.us_mens), "US Women's": String(result.us_womens), UK: String(result.uk), EU: String(result.eu) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Shoe size</label>
            <input type="number" step="0.5" value={value} onChange={e => setValue(e.target.value)} onKeyDown={handleEnter} placeholder="9" className={inputClass} />
          </div>
          <OptionDropdown label="Sizing system" options={SYSTEMS} value={system} onChange={setSystem} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 px-1">
              <p className="text-sm text-muted">Equivalent sizes</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {SYSTEMS.map(s => (
                <div key={s.key} className={`rounded-xl p-4 ${system === s.key ? 'bg-[color-mix(in_srgb,var(--tool)_10%,transparent)]' : 'bg-[var(--surface-2)]'}`}>
                  <p className="text-xs text-muted mb-1">{s.label}</p>
                  <p className="text-lg font-bold text-[var(--fg)]">{result[s.key]}</p>
                </div>
              ))}
            </div>
            {result.approximate && <p className="text-xs text-muted px-1">Matched to the nearest standard size — sizing can vary slightly by brand.</p>}
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a size, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
