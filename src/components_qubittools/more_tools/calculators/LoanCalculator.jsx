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

const COMPOUNDING = [
  { value: '1', label: 'Annually' },
  { value: '2', label: 'Semi-annually' },
  { value: '4', label: 'Quarterly' },
  { value: '12', label: 'Monthly' },
  { value: '24', label: 'Semi-monthly' },
  { value: '26', label: 'Biweekly' },
  { value: '52', label: 'Weekly' },
  { value: '365', label: 'Daily' },
  { value: 'continuous', label: 'Continuously' },
];

const PAYMENT_SCHEDULE = [
  { value: '12', label: 'Monthly' },
  { value: '26', label: 'Biweekly' },
  { value: '52', label: 'Weekly' },
  { value: '4', label: 'Quarterly' },
  { value: '2', label: 'Semi-annually' },
  { value: '1', label: 'Annually' },
];

/** Converts a nominal annual rate compounded at `compoundingFreq` into the effective periodic rate for `paymentFreq` periods/year. */
function periodicRateFor(annualRatePct, compoundingFreq, paymentFreq) {
  const rate = (Number(annualRatePct) || 0) / 100;
  const effectiveAnnual = compoundingFreq === 'continuous'
    ? Math.exp(rate) - 1
    : Math.pow(1 + rate / Number(compoundingFreq), Number(compoundingFreq)) - 1;
  return Math.pow(1 + effectiveAnnual, 1 / paymentFreq) - 1;
}

function buildAmortizedSchedule({ principal, periodicRate, totalPeriods, payment, paymentsPerYear }) {
  const rows = [];
  let balance = principal;
  const start = new Date();
  for (let period = 1; period <= totalPeriods && balance > 0.01; period++) {
    const interest = balance * periodicRate;
    let principalPaid = payment - interest;
    if (principalPaid > balance) principalPaid = balance;
    balance = Math.max(balance - principalPaid, 0);
    const monthsPerPeriod = 12 / paymentsPerYear;
    const rowDate = new Date(start.getFullYear(), start.getMonth() + Math.round(period * monthsPerPeriod), 1);
    rows.push({
      month: period,
      date: rowDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      payment: interest + principalPaid,
      principal: principalPaid,
      interest,
      balance,
    });
  }
  return rows;
}

const MODES = [
  { value: 'amortized', label: 'Amortized (fixed payments)' },
  { value: 'deferred', label: 'Deferred (lump sum at maturity)' },
  { value: 'bond', label: 'Bond (fixed amount due)' },
];

export default function LoanCalculator({ curSymbol, onResult }) {
  const [mode, setMode] = useState('amortized');
  const [form, setForm] = useState({
    amount: '20000',
    years: '5',
    months: '0',
    rate: '7.5',
    compounding: '12',
    paymentSchedule: '12',
  });
  const [calculating, setCalculating] = useState(false);
  const [result, setResult] = useState(null);
  const [schedule, setSchedule] = useState(null);

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSampleFill = () => {
    const sampleValues = getSampleInputs({ inputs: [
      { id: 'amount', label: 'Loan Amount', type: 'number', placeholder: '20000' },
      { id: 'years', label: 'Term (years)', type: 'number', placeholder: '5' },
      { id: 'months', label: 'Term (months)', type: 'number', placeholder: '0' },
      { id: 'rate', label: 'Interest Rate (% per year)', type: 'number', placeholder: '7.5' },
      { id: 'compounding', label: 'Compounding', type: 'select', placeholder: '12', options: ['1', '2', '4', '12', '24', '26', '52', '365', 'continuous'] },
      { id: 'paymentSchedule', label: 'Payment Schedule', type: 'select', placeholder: '12', options: ['12', '26', '52', '4', '2', '1'] },
    ] });
    setForm(prev => ({
      ...prev,
      amount: sampleValues.amount,
      years: sampleValues.years,
      months: sampleValues.months,
      rate: sampleValues.rate,
      compounding: sampleValues.compounding,
      paymentSchedule: sampleValues.paymentSchedule,
    }));
    calculate();
  };

  const totalYears = (Number(form.years) || 0) + (Number(form.months) || 0) / 12;

  const calculate = () => {
    setCalculating(true);
    setTimeout(() => {
      const amount = Number(form.amount) || 0;

      if (mode === 'amortized') {
        const paymentFreq = Number(form.paymentSchedule);
        const periodicRate = periodicRateFor(form.rate, form.compounding, paymentFreq);
        const totalPeriods = Math.round(totalYears * paymentFreq);
        const payment = periodicRate === 0
          ? amount / totalPeriods
          : (amount * periodicRate * Math.pow(1 + periodicRate, totalPeriods)) / (Math.pow(1 + periodicRate, totalPeriods) - 1);
        const rows = buildAmortizedSchedule({ principal: amount, periodicRate, totalPeriods, payment, paymentsPerYear: paymentFreq });
        const totalInterest = rows.reduce((sum, row) => sum + row.interest, 0);
        const label = PAYMENT_SCHEDULE.find(p => p.value === form.paymentSchedule)?.label || 'Monthly';

        const nextResult = {
          [`${label} Payment`]: fmt(payment, curSymbol),
          'Total of All Payments': fmt(amount + totalInterest, curSymbol),
          'Total Interest': fmt(totalInterest, curSymbol),
          'Number of Payments': String(rows.length),
          breakdown: [
            { name: 'Principal', value: amount },
            { name: 'Interest', value: totalInterest },
          ],
        };
        setResult(nextResult);
        setSchedule(rows);
        onResult?.(form, nextResult);
      } else {
        const periodicRate = periodicRateFor(form.rate, form.compounding, Number(form.compounding === 'continuous' ? 1 : form.compounding));
        const periods = form.compounding === 'continuous' ? totalYears : Math.round(totalYears * Number(form.compounding));
        const growth = form.compounding === 'continuous'
          ? Math.exp((Number(form.rate) / 100) * totalYears)
          : Math.pow(1 + periodicRate, periods);

        if (mode === 'deferred') {
          const dueAmount = amount * growth;
          const interest = dueAmount - amount;
          const nextResult = {
            'Amount Due at Maturity': fmt(dueAmount, curSymbol),
            'Total Interest': fmt(interest, curSymbol),
            'Principal': fmt(amount, curSymbol),
            breakdown: [
              { name: 'Principal', value: amount },
              { name: 'Interest', value: interest },
            ],
          };
          setResult(nextResult);
          setSchedule(null);
          onResult?.(form, nextResult);
        } else {
          const proceedsNow = amount / growth;
          const interest = amount - proceedsNow;
          const nextResult = {
            'Amount Received Now': fmt(proceedsNow, curSymbol),
            'Face Value at Maturity': fmt(amount, curSymbol),
            'Total Interest': fmt(interest, curSymbol),
            breakdown: [
              { name: 'Proceeds Now', value: proceedsNow },
              { name: 'Interest', value: interest },
            ],
          };
          setResult(nextResult);
          setSchedule(null);
          onResult?.(form, nextResult);
        }
      }
      setCalculating(false);
    }, 500);
  };

  const handleContainerEnter = useEnterToAdvance(calculate);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {MODES.map(m => (
          <button
            key={m.value}
            type="button"
            onClick={() => { setMode(m.value); setResult(null); setSchedule(null); }}
            className="pill flex-1 justify-center" data-active={!!(mode === m.value)}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
        <div className="card space-y-4 p-5" onKeyDown={handleContainerEnter}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">
              {mode === 'bond' ? 'Bond Details' : 'Loan Details'}
            </h2>
            <button
              type="button"
              onClick={handleSampleFill}
              className="btn btn-soft btn-sm"
            >
Load example
            </button>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">
              {mode === 'bond' ? 'Amount Due at Maturity' : 'Loan Amount'}
            </label>
            <input type="number" value={form.amount} onChange={e => update('amount', e.target.value)} className="input" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Term (years)</label>
              <input type="number" value={form.years} onChange={e => update('years', e.target.value)} className="input" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Term (months)</label>
              <input type="number" value={form.months} onChange={e => update('months', e.target.value)} className="input" />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Interest rate (% per year)</label>
            <input type="number" step="any" value={form.rate} onChange={e => update('rate', e.target.value)} className="input" />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Compounding</label>
            <select value={form.compounding} onChange={e => update('compounding', e.target.value)} className="input">
              {COMPOUNDING.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>

          {mode === 'amortized' && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Payment schedule</label>
              <select value={form.paymentSchedule} onChange={e => update('paymentSchedule', e.target.value)} className="input">
                {PAYMENT_SCHEDULE.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>
          )}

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
              Enter details and press Calculate
            </div>
          )}
        </div>
      </div>

      {result?.breakdown && <PieChartCard data={result.breakdown} curSymbol={curSymbol} title="Principal vs. Interest" />}
      {schedule && <AmortizationTable rows={schedule} curSymbol={curSymbol} />}
    </div>
  );
}
