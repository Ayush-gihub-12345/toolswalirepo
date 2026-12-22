import React, { useState } from 'react';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { Loader2 } from "../icons.jsx";
import { getSampleInputs } from '../lib/sample-data.js';
import AmortizationTable from '../AmortizationTable.jsx';
import PieChartCard from '../PieChartCard.jsx';
import { sentence } from "../sentence.js";

function fmt(value, curSymbol) {
  const num = Number(value) || 0;
  return `${curSymbol}${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function buildSchedule({ principal, monthlyRate, termMonths }) {
  const rows = [];
  let balance = principal;
  const payment = monthlyRate === 0
    ? principal / termMonths
    : (principal * monthlyRate * Math.pow(1 + monthlyRate, termMonths)) / (Math.pow(1 + monthlyRate, termMonths) - 1);
  const start = new Date();

  for (let month = 1; month <= termMonths && balance > 0.01; month++) {
    const interest = balance * monthlyRate;
    let principalPaid = payment - interest;
    if (principalPaid > balance) principalPaid = balance;
    balance = Math.max(balance - principalPaid, 0);
    const rowDate = new Date(start.getFullYear(), start.getMonth() + month - 1, 1);
    rows.push({
      month,
      date: rowDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      payment: interest + principalPaid,
      principal: principalPaid,
      interest,
      balance,
    });
  }
  return { rows, payment };
}

export default function AutoLoanCalculator({ curSymbol, onResult }) {
  const [form, setForm] = useState({
    price: '35000',
    tradeIn: '5000',
    downPayment: '2000',
    salesTax: '7',
    fees: '500',
    rate: '7.5',
    months: '60',
  });
  const [calculating, setCalculating] = useState(false);
  const [result, setResult] = useState(null);
  const [schedule, setSchedule] = useState(null);

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSampleFill = () => {
    const sampleValues = getSampleInputs({ inputs: [
      { id: 'price', label: 'Vehicle Price', type: 'number', placeholder: '35000' },
      { id: 'tradeIn', label: 'Trade-in Value', type: 'number', placeholder: '5000' },
      { id: 'downPayment', label: 'Down Payment', type: 'number', placeholder: '2000' },
      { id: 'salesTax', label: 'Sales Tax (%)', type: 'number', placeholder: '7' },
      { id: 'fees', label: 'Fees', type: 'number', placeholder: '500' },
      { id: 'rate', label: 'Interest Rate (% per year)', type: 'number', placeholder: '7.5' },
      { id: 'months', label: 'Loan Term (months)', type: 'number', placeholder: '60' },
    ] });
    setForm(prev => ({
      ...prev,
      price: sampleValues.price,
      tradeIn: sampleValues.tradeIn,
      downPayment: sampleValues.downPayment,
      salesTax: sampleValues.salesTax,
      fees: sampleValues.fees,
      rate: sampleValues.rate,
      months: sampleValues.months,
    }));
    calculate();
  };

  const calculate = () => {
    setCalculating(true);
    setTimeout(() => {
      const price = Number(form.price) || 0;
      const tradeIn = Number(form.tradeIn) || 0;
      const downPayment = Number(form.downPayment) || 0;
      const fees = Number(form.fees) || 0;
      const taxRate = Number(form.salesTax) || 0;
      const rate = Number(form.rate) || 0;
      const months = Number(form.months) || 0;

      const taxableAmount = Math.max(price - tradeIn, 0);
      const salesTaxAmount = (taxableAmount * taxRate) / 100;
      const principal = Math.max(price - tradeIn - downPayment + salesTaxAmount + fees, 0);
      const monthlyRate = rate / 1200;

      const { rows, payment } = buildSchedule({ principal, monthlyRate, termMonths: months });
      const totalInterest = rows.reduce((sum, row) => sum + row.interest, 0);
      const totalCost = downPayment + payment * rows.length;

      const nextResult = {
        'Monthly Payment': fmt(payment, curSymbol),
        'Amount Financed': fmt(principal, curSymbol),
        'Sales Tax': fmt(salesTaxAmount, curSymbol),
        'Total Interest': fmt(totalInterest, curSymbol),
        'Total Cost (incl. down payment)': fmt(totalCost, curSymbol),
        breakdown: [
          { name: 'Principal', value: principal },
          { name: 'Interest', value: totalInterest },
          { name: 'Sales Tax', value: salesTaxAmount },
          { name: 'Fees', value: fees },
        ].filter(item => item.value > 0.01),
      };

      setResult(nextResult);
      setSchedule(rows);
      onResult?.(form, nextResult);
      setCalculating(false);
    }, 500);
  };

  const handleContainerEnter = useEnterToAdvance(calculate);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
        <div className="card space-y-4 p-5" onKeyDown={handleContainerEnter}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Vehicle & loan details</h2>
            <button
              type="button"
              onClick={handleSampleFill}
              className="btn btn-soft btn-sm"
            >
Load example
            </button>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Vehicle price</label>
            <input type="number" value={form.price} onChange={e => update('price', e.target.value)} className="input" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Trade-in value</label>
              <input type="number" value={form.tradeIn} onChange={e => update('tradeIn', e.target.value)} className="input" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Down payment</label>
              <input type="number" value={form.downPayment} onChange={e => update('downPayment', e.target.value)} className="input" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Sales tax (%)</label>
              <input type="number" step="any" value={form.salesTax} onChange={e => update('salesTax', e.target.value)} className="input" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Fees (title, registration, etc.)</label>
              <input type="number" value={form.fees} onChange={e => update('fees', e.target.value)} className="input" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Interest rate (% per year)</label>
              <input type="number" step="any" value={form.rate} onChange={e => update('rate', e.target.value)} className="input" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Loan term (months)</label>
              <input type="number" value={form.months} onChange={e => update('months', e.target.value)} className="input" />
            </div>
          </div>

          <button
            type="button"
            onClick={calculate}
            disabled={calculating}
            className="btn btn-primary mt-2 w-full"
          >
            {calculating ? <><Loader2 className="h-4 w-4 animate-spin" /> Calculating...</> : <>Calculate</>}
          </button>
        </div>

        <div className="card space-y-4 p-5">
          <h2 className="text-lg font-bold">Answer</h2>
          {result ? (
            <div>
              {Object.entries(result).filter(([key]) => key !== 'breakdown').map(([key, value]) => (
                <div key={key} className="flex items-baseline justify-between gap-4 border-b border-[var(--line)] py-2.5 last:border-0">
                  <span className="text-sm text-muted">{sentence(key)}</span>
                  <span className="text-end text-sm font-bold tabular-nums">{value}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-muted text-sm">
              Enter vehicle and loan details, then press Calculate
            </div>
          )}
        </div>
      </div>

      {result?.breakdown && <PieChartCard data={result.breakdown} curSymbol={curSymbol} title="Total cost breakdown" />}
      {schedule && <AmortizationTable rows={schedule} curSymbol={curSymbol} />}
    </div>
  );
}
