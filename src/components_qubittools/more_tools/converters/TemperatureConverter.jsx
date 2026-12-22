import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass } from '../ui/field-styles.js';

const UNITS = [
  { key: 'c', label: 'Celsius (°C)' },
  { key: 'f', label: 'Fahrenheit (°F)' },
  { key: 'k', label: 'Kelvin (K)' },
];

const SAMPLE = { value: '100', fromUnit: 'c' };

function toCelsius(v, unit) {
  if (unit === 'c') return v;
  if (unit === 'f') return (v - 32) * (5 / 9);
  return v - 273.15;
}

function computeTemp({ value, fromUnit }) {
  const v = Number(value);
  if (!value || isNaN(v)) return { error: 'Enter a temperature to convert.' };
  const c = toCelsius(v, fromUnit);
  const f = c * (9 / 5) + 32;
  const k = c + 273.15;
  if (k < 0) return { error: 'That temperature is below absolute zero (0 K) and is not physically possible.' };
  return { c, f, k };
}

export default function TemperatureConverter({ onResult, initialInputs, resultActions }) {
  const [value, setValue] = useState(initialInputs?.value ?? '');
  const [fromUnit, setFromUnit] = useState(initialInputs?.fromUnit || 'c');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ value, fromUnit });
  const handleCalculate = () => calculate(() => computeTemp(buildArgs()));
  const handleEnter = e => { if (e.key === 'Enter') handleCalculate(); };
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setValue(SAMPLE.value); setFromUnit(SAMPLE.fromUnit);
    calculate(() => computeTemp(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeTemp({ value: initialInputs.value ?? '', fromUnit: initialInputs.fromUnit || 'c' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { Celsius: `${result.c.toFixed(2)}°C`, Fahrenheit: `${result.f.toFixed(2)}°F`, Kelvin: `${result.k.toFixed(2)} K` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Temperature</label>
            <input type="number" value={value} onChange={e => setValue(e.target.value)} onKeyDown={handleEnter} placeholder="100" className={inputClass} />
          </div>
          <OptionDropdown label="From unit" options={UNITS} value={fromUnit} onChange={setFromUnit} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 px-1">
              <p className="text-sm text-muted">Converted temperatures</p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className={`rounded-xl p-4 text-center ${fromUnit === 'c' ? 'bg-[color-mix(in_srgb,var(--tool)_10%,transparent)]' : 'bg-[var(--surface-2)]'}`}>
                <p className="text-xs text-muted mb-1">Celsius</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.c.toFixed(2)}°</p>
              </div>
              <div className={`rounded-xl p-4 text-center ${fromUnit === 'f' ? 'bg-[color-mix(in_srgb,var(--tool)_10%,transparent)]' : 'bg-[var(--surface-2)]'}`}>
                <p className="text-xs text-muted mb-1">Fahrenheit</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.f.toFixed(2)}°</p>
              </div>
              <div className={`rounded-xl p-4 text-center ${fromUnit === 'k' ? 'bg-[color-mix(in_srgb,var(--tool)_10%,transparent)]' : 'bg-[var(--surface-2)]'}`}>
                <p className="text-xs text-muted mb-1">Kelvin</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.k.toFixed(2)}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a temperature, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
