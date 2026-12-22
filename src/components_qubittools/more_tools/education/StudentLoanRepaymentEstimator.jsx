import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { loanAmount: '30000', annualInterestRate: '5.5', termYears: '10' };

function computeLoan({ loanAmount, annualInterestRate, termYears }) {
  const p = Number(loanAmount), rate = Number(annualInterestRate), years = Number(termYears);
  if (!isFinite(p) || !isFinite(rate) || !isFinite(years) || p <= 0 || rate < 0 || years <= 0) return { error: 'Enter loan amount, interest rate, and term.' };
  const monthlyRate = rate / 100 / 12;
  const n = years * 12;
  let monthlyPayment;
  if (monthlyRate === 0) {
    monthlyPayment = p / n;
  } else {
    monthlyPayment = p * monthlyRate * Math.pow(1 + monthlyRate, n) / (Math.pow(1 + monthlyRate, n) - 1);
  }
  const totalPaid = monthlyPayment * n;
  const totalInterest = totalPaid - p;
  return { monthlyPayment, totalPaid, totalInterest };
}

export default function StudentLoanRepaymentEstimator({ onResult, initialInputs, resultActions, curSymbol = '$' }) {
  const [loanAmount, setLoanAmount] = useState(initialInputs?.loanAmount ?? '');
  const [annualInterestRate, setAnnualInterestRate] = useState(initialInputs?.annualInterestRate ?? '');
  const [termYears, setTermYears] = useState(initialInputs?.termYears ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ loanAmount, annualInterestRate, termYears });
  const handleCalculate = () => calculate(() => computeLoan(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setLoanAmount(SAMPLE.loanAmount); setAnnualInterestRate(SAMPLE.annualInterestRate); setTermYears(SAMPLE.termYears);
    calculate(() => computeLoan(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeLoan({ loanAmount: initialInputs.loanAmount ?? '', annualInterestRate: initialInputs.annualInterestRate ?? '', termYears: initialInputs.termYears ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Monthly Payment': `${curSymbol}${result.monthlyPayment.toFixed(2)}`, 'Total Interest': `${curSymbol}${result.totalInterest.toFixed(2)}` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 space-y-4">
          <div>
            <label className={labelClass}>Loan amount ({curSymbol})</label>
            <input type="number" value={loanAmount} onChange={e => setLoanAmount(e.target.value)} placeholder="30000" className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Annual interest rate (%)</label>
              <input type="number" value={annualInterestRate} onChange={e => setAnnualInterestRate(e.target.value)} placeholder="5.5" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Term (Years)</label>
              <input type="number" value={termYears} onChange={e => setTermYears(e.target.value)} placeholder="10" className={inputClass} />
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
              <p className="text-sm text-muted mb-1">Monthly payment</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{curSymbol}{result.monthlyPayment.toFixed(2)}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Total paid</p>
                <p className="text-lg font-bold text-[var(--fg)]">{curSymbol}{result.totalPaid.toFixed(2)}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Total interest</p>
                <p className="text-lg font-bold text-[var(--fg)]">{curSymbol}{result.totalInterest.toFixed(2)}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your loan details, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
