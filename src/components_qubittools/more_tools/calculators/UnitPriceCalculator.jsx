import React, { useEffect, useState } from 'react';
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import CurrencyInput from './CurrencyInput.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { priceA: '4.99', qtyA: '12', priceB: '7.49', qtyB: '18' };

function computeUnitPrice({ priceA, qtyA, priceB, qtyB }) {
  const pa = Number(priceA), qa = Number(qtyA), pb = Number(priceB), qb = Number(qtyB);
  if (!priceA || !qtyA || isNaN(pa) || isNaN(qa) || qa <= 0) return { error: 'Enter price and quantity for Item A.' };
  if (!priceB || !qtyB || isNaN(pb) || isNaN(qb) || qb <= 0) return { error: 'Enter price and quantity for Item B.' };

  const unitA = pa / qa;
  const unitB = pb / qb;
  const winner = unitA <= unitB ? 'A' : 'B';
  const savingsPct = Math.abs(unitA - unitB) / Math.max(unitA, unitB) * 100;

  return { unitA, unitB, winner, savingsPct };
}

export default function UnitPriceCalculator({ onResult, initialInputs, resultActions, curSymbol = '$' }) {
  const [priceA, setPriceA] = useState(initialInputs?.priceA ?? '');
  const [qtyA, setQtyA] = useState(initialInputs?.qtyA ?? '');
  const [priceB, setPriceB] = useState(initialInputs?.priceB ?? '');
  const [qtyB, setQtyB] = useState(initialInputs?.qtyB ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeUnitPrice({ priceA, qtyA, priceB, qtyB }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setPriceA(SAMPLE.priceA); setQtyA(SAMPLE.qtyA); setPriceB(SAMPLE.priceB); setQtyB(SAMPLE.qtyB);
    calculate(() => computeUnitPrice(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeUnitPrice({ priceA: initialInputs.priceA ?? '', qtyA: initialInputs.qtyA ?? '', priceB: initialInputs.priceB ?? '', qtyB: initialInputs.qtyB ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ priceA, qtyA, priceB, qtyB }, {
      'Item A Unit Price': `${curSymbol}${result.unitA.toFixed(4)}`,
      'Item B Unit Price': `${curSymbol}${result.unitB.toFixed(4)}`,
      'Better Deal': `Item ${result.winner}`,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <p className="text-sm text-muted">Item A</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Price</label>
              <CurrencyInput curSymbol={curSymbol} value={priceA} onChange={e => setPriceA(e.target.value)} placeholder="4.99" />
            </div>
            <div>
              <label className={labelClass}>Quantity</label>
              <input type="number" value={qtyA} onChange={e => setQtyA(e.target.value)} placeholder="12" className={inputClass} />
            </div>
          </div>
          <p className="text-sm text-muted pt-2">Item B</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Price</label>
              <CurrencyInput curSymbol={curSymbol} value={priceB} onChange={e => setPriceB(e.target.value)} placeholder="7.49" />
            </div>
            <div>
              <label className={labelClass}>Quantity</label>
              <input type="number" value={qtyB} onChange={e => setQtyB(e.target.value)} placeholder="18" className={inputClass} />
            </div>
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
              <p className="mb-1 text-sm text-muted">Better deal</p>
              <p className="text-4xl font-extrabold text-[var(--tool)]">Item {result.winner}</p>
              <p className="text-xs text-muted mt-1">{result.savingsPct.toFixed(1)}% cheaper per unit</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className={`rounded-xl p-4 ${result.winner === 'A' ? 'bg-[color-mix(in_srgb,var(--tool)_10%,transparent)]' : 'bg-[var(--surface-2)]'}`}>
                <p className="text-xs text-muted mb-1">Item A / unit</p>
                <p className="text-lg font-bold text-[var(--fg)]">{curSymbol}{result.unitA.toFixed(4)}</p>
              </div>
              <div className={`rounded-xl p-4 ${result.winner === 'B' ? 'bg-[color-mix(in_srgb,var(--tool)_10%,transparent)]' : 'bg-[var(--surface-2)]'}`}>
                <p className="text-xs text-muted mb-1">Item B / unit</p>
                <p className="text-lg font-bold text-[var(--fg)]">{curSymbol}{result.unitB.toFixed(4)}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter both items, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
