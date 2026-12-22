import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const SYSTEMS = [
  { key: 'us', label: 'US' },
  { key: 'uk', label: 'UK' },
  { key: 'eu', label: 'EU' },
  { key: 'intl', label: 'International (XS-XXL)' },
];

const SAMPLE = { size: 'us', value: 'M' };

// Rows: [US, UK, EU, International] for general adult apparel.
const TABLE = [
  ['XS', 'XS', '40', 'XS'], ['S', 'S', '44', 'S'], ['M', 'M', '48', 'M'],
  ['L', 'L', '52', 'L'], ['XL', 'XL', '56', 'XL'], ['XXL', 'XXL', '60', 'XXL'],
];
const COL = { us: 0, uk: 1, eu: 2, intl: 3 };

function computeClothingSize({ size, value }) {
  if (!value) return { error: 'Choose a size to convert.' };
  const col = COL[size];
  const row = TABLE.find(r => r[col].toLowerCase() === String(value).toLowerCase());
  if (!row) return { error: 'That size was not found — try a standard size like S, M, L, or XL.' };
  return { us: row[0], uk: row[1], eu: row[2], intl: row[3] };
}

export default function ClothingSizeConverter({ onResult, initialInputs, resultActions }) {
  const [size, setSize] = useState(initialInputs?.size || 'us');
  const [value, setValue] = useState(initialInputs?.value || 'M');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ size, value });
  const handleCalculate = () => calculate(() => computeClothingSize(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setSize(SAMPLE.size); setValue(SAMPLE.value);
    calculate(() => computeClothingSize(SAMPLE));
  };

  const currentOptions = TABLE.map(r => ({ key: r[COL[size]], label: r[COL[size]] }));

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeClothingSize({ size: initialInputs.size || 'us', value: initialInputs.value || 'M' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { US: result.us, UK: result.uk, EU: result.eu, International: result.intl });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Sizing system" options={SYSTEMS} value={size} onChange={setSize} />
          <OptionDropdown label="Size" options={currentOptions} value={value} onChange={setValue} />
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
                <div key={s.key} className={`rounded-xl p-4 ${size === s.key ? 'bg-[color-mix(in_srgb,var(--tool)_10%,transparent)]' : 'bg-[var(--surface-2)]'}`}>
                  <p className="text-xs text-muted mb-1">{s.label}</p>
                  <p className="text-lg font-bold text-[var(--fg)]">{result[s.key]}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted px-1">Sizing charts vary by brand — use this as a general guide.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Choose a size, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
