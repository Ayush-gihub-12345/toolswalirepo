import React, { useEffect, useState } from 'react';
import { ArrowLeftRight } from "../icons.jsx";
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass } from '../ui/field-styles.js';

function formatNumber(n) {
  if (!isFinite(n)) return '—';
  const abs = Math.abs(n);
  if (abs !== 0 && (abs < 0.0001 || abs >= 1e9)) return n.toExponential(4);
  return n.toLocaleString(undefined, { maximumFractionDigits: 6 }).replace(/\.?0+$/, m => (m.includes('.') ? '' : m));
}

/**
 * Generic linear-factor unit converter — driven entirely by tool.converterConfig
 * ({ units: [{key,label,factor}], defaultUnit }), where `factor` is how many
 * base units equal 1 of that unit. Reused across ~20 converter tools.
 */
export default function LinearUnitConverterTool({ tool, onResult, initialInputs, resultActions }) {
  const config = tool?.converterConfig;
  const units = config?.units || [];
  const options = units.map(u => ({ key: u.key, label: u.label }));

  const [value, setValue] = useState(initialInputs?.value ?? '');
  const [fromUnit, setFromUnit] = useState(initialInputs?.fromUnit || config?.defaultUnit || units[0]?.key);
  const { output: result, calculating, calculate } = useManualCalculate();

  const computeAll = ({ value, fromUnit }) => {
    const v = Number(value);
    if (!value || isNaN(v)) return { error: 'Enter a value to convert.' };
    const from = units.find(u => u.key === fromUnit);
    if (!from) return { error: 'Choose a unit to convert from.' };
    const base = v * from.factor;
    const results = units.map(u => ({ key: u.key, label: u.label, value: base / u.factor }));
    return { results };
  };

  const buildArgs = () => ({ value, fromUnit });
  const handleCalculate = () => calculate(() => computeAll(buildArgs()));
  const handleEnter = e => { if (e.key === 'Enter') handleCalculate(); };
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    const sampleValue = config?.sampleValue ?? '1';
    const sampleUnit = config?.defaultUnit || units[0]?.key;
    setValue(sampleValue); setFromUnit(sampleUnit);
    calculate(() => computeAll({ value: sampleValue, fromUnit: sampleUnit }));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeAll({ value: initialInputs.value ?? '', fromUnit: initialInputs.fromUnit || config?.defaultUnit || units[0]?.key }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), Object.fromEntries(result.results.map(r => [r.label, formatNumber(r.value)])));
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Value</label>
            <input type="number" value={value} onChange={e => setValue(e.target.value)} onKeyDown={handleEnter} placeholder={config?.sampleValue ?? '1'} className={inputClass} />
          </div>
          <OptionDropdown label="From unit" options={options} value={fromUnit} onChange={setFromUnit} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 px-1">
              <ArrowLeftRight className="w-4 h-4 text-[var(--tool)]" />
              <p className="text-sm text-muted">Converted values</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {result.results.map(r => (
                <div key={r.key} className={`rounded-xl p-4 ${r.key === fromUnit ? 'bg-[color-mix(in_srgb,var(--tool)_10%,transparent)]' : 'bg-[var(--surface-2)]'}`}>
                  <p className="text-xs text-muted mb-1">{r.label}</p>
                  <p className="text-lg font-bold text-[var(--fg)] tabular-nums break-all">{formatNumber(r.value)}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a value, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
