import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const MODES = [
  { key: 'count', label: 'Count Significant Figures' },
  { key: 'round', label: 'Round to N Sig Figs' },
];
const SAMPLE = { numberInput: '0.004500', mode: 'count', targetSigFigs: '2' };

function countSigFigs(raw) {
  let str = String(raw || '').trim();
  if (!str) return null;
  str = str.replace(/^[+-]/, '');
  if (!/^\d*\.?\d+$/.test(str) && !/^\d+\.?\d*$/.test(str)) return null;
  const hasDecimal = str.includes('.');
  let digits = str.replace('.', '');
  digits = digits.replace(/^0+/, '');
  if (digits === '') return 0;
  if (!hasDecimal) digits = digits.replace(/0+$/, '');
  return digits.length;
}

function computeSigFigs({ numberInput, mode, targetSigFigs }) {
  const raw = String(numberInput || '').trim();
  if (!raw) return { error: 'Enter a number, e.g. "0.004500" or "1200".' };
  if (!/^[+-]?\d*\.?\d+$/.test(raw)) return { error: 'Enter a valid plain decimal number (no scientific notation).' };
  const val = Number(raw);
  if (!isFinite(val)) return { error: 'Enter a valid number.' };

  if (mode === 'count') {
    const count = countSigFigs(raw);
    return { mode, count };
  }

  const n = Number(targetSigFigs);
  if (!isFinite(n) || n <= 0 || !Number.isInteger(n)) return { error: 'Enter a whole number of significant figures to round to.' };
  const rounded = Number(val.toPrecision(n));
  const scientific = val.toExponential(Math.max(0, n - 1));
  return { mode, rounded, scientific, n };
}

export default function SignificantFiguresCalculator({ onResult, initialInputs, resultActions }) {
  const [numberInput, setNumberInput] = useState(initialInputs?.numberInput ?? '');
  const [mode, setMode] = useState(initialInputs?.mode || 'count');
  const [targetSigFigs, setTargetSigFigs] = useState(initialInputs?.targetSigFigs ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ numberInput, mode, targetSigFigs });
  const handleCalculate = () => calculate(() => computeSigFigs(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setNumberInput(SAMPLE.numberInput); setMode(SAMPLE.mode); setTargetSigFigs(SAMPLE.targetSigFigs);
    calculate(() => computeSigFigs(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeSigFigs({ numberInput: initialInputs.numberInput ?? '', mode: initialInputs.mode || 'count', targetSigFigs: initialInputs.targetSigFigs ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), result.mode === 'count' ? { 'Sig Figs': String(result.count) } : { 'Rounded': String(result.rounded) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 space-y-4">
          <div>
            <label className={labelClass}>Number</label>
            <input type="text" value={numberInput} onChange={e => setNumberInput(e.target.value)} placeholder="0.004500" className={inputClass} />
          </div>
          <OptionDropdown label="Mode" options={MODES} value={mode} onChange={setMode} />
          {mode === 'round' && (
            <div>
              <label className={labelClass}>Round to N sig figs</label>
              <input type="number" value={targetSigFigs} onChange={e => setTargetSigFigs(e.target.value)} placeholder="2" className={inputClass} />
            </div>
          )}
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          result.mode === 'count' ? (
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="text-sm text-muted mb-1">Significant figures</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.count}</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl bg-[var(--surface-2)] p-5">
                <p className="text-sm text-muted mb-1">Rounded (standard notation)</p>
                <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.rounded}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Scientific notation</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.scientific}</p>
              </div>
            </div>
          )
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a number, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
