import React, { useEffect, useState } from 'react';
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import CurrencyInput from './CurrencyInput.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { labelClass } from '../ui/field-styles.js';

const DENOMS = [100, 50, 20, 10, 5, 1, 0.25, 0.1, 0.05, 0.01];

const SAMPLE = { amount: '287.65' };

function computeChange({ amount }) {
  let cents = Math.round(Number(amount) * 100);
  if (amount === '' || isNaN(cents) || cents <= 0) return { error: 'Enter a positive amount.' };

  const breakdown = [];
  for (const denom of DENOMS) {
    const denomCents = Math.round(denom * 100);
    const count = Math.floor(cents / denomCents);
    if (count > 0) {
      breakdown.push({ denom, count });
      cents -= count * denomCents;
    }
  }
  const totalPieces = breakdown.reduce((s, b) => s + b.count, 0);
  return { breakdown, totalPieces };
}

export default function CashDenominationCalculator({ onResult, initialInputs, resultActions, curSymbol = '$' }) {
  const [amount, setAmount] = useState(initialInputs?.amount ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeChange({ amount }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setAmount(SAMPLE.amount);
    calculate(() => computeChange(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeChange({ amount: initialInputs.amount ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ amount }, Object.fromEntries(result.breakdown.map(b => [`${curSymbol}${b.denom}`, `× ${b.count}`])));
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Total amount</label>
            <CurrencyInput curSymbol={curSymbol} step="0.01" value={amount} onChange={e => setAmount(e.target.value)} placeholder="287.65" />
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
              <p className="mb-1 text-sm text-muted">Total pieces</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.totalPieces}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4 space-y-2">
              {result.breakdown.map(b => (
                <div key={b.denom} className="flex items-center justify-between text-sm rounded-lg bg-[var(--surface-2)] px-3 py-2">
                  <span className="text-muted">{curSymbol}{b.denom}</span>
                  <span className="font-semibold text-[var(--fg)] tabular-nums">× {b.count}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter an amount, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
