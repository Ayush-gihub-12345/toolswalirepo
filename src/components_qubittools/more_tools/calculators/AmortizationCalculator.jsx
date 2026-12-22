import React, { useState } from 'react';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { Loader2 } from "../icons.jsx";
import { getSampleInputs } from '../lib/sample-data.js';
import AmortizationTable from '../AmortizationTable.jsx';
import LineChartCard from '../LineChartCard.jsx';
import { sentence } from "../sentence.js";

function fmt(value, curSymbol) {
  const num = Number(value) || 0;
  return `${curSymbol}${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function buildSchedule({ principal, monthlyRate, termMonths, payment, extraMonthly, extraStart }) {
  const rows = [];
  let balance = principal;
  const start = new Date();
  const safetyCap = termMonths + 12;

  for (let month = 1; month <= safetyCap && balance > 0.01; month++) {
    const interest = balance * monthlyRate;
    let principalPaid = payment - interest;
    if (extraMonthly && month >= extraStart) principalPaid += extraMonthly;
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
  return rows;
}

export default function AmortizationCalculator({ curSymbol, onResult }) {
  const [form, setForm] = useState({
    principal: '250000',
    rate: '6.5',
    years: '30',
    extraMonthly: '0',
    extraStart: '1',
  });
  const [calculating, setCalculating] = useState(false);
  const [result, setResult] = useState(null);
  const [schedule, setSchedule] = useState(null);
  const [series, setSeries] = useState(null);

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSampleFill = () => {
    const sampleValues = getSampleInputs({ inputs: [
      { id: 'principal', label: 'Principal', type: 'number', placeholder: '250000' },
      { id: 'rate', label: 'Interest Rate (%/yr)', type: 'number', placeholder: '6.5' },
      { id: 'years', label: 'Term (years)', type: 'number', placeholder: '30' },
      { id: 'extraMonthly', label: 'Extra Monthly Payment', type: 'number', placeholder: '0' },
      { id: 'extraStart', label: 'Starting Month', type: 'number', placeholder: '1' },
    ] });
    setForm(prev => ({
      ...prev,
      principal: sampleValues.principal,
      rate: sampleValues.rate,
      years: sampleValues.years,
      extraMonthly: sampleValues.extraMonthly,
      extraStart: sampleValues.extraStart,
    }));
    calculate();
  };

  const calculate = () => {
    setCalculating(true);
    setTimeout(() => {
      const principal = Number(form.principal) || 0;
      const rate = Number(form.rate) || 0;
      const years = Number(form.years) || 0;
      const monthlyRate = rate / 1200;
      const termMonths = years * 12;
      const payment = termMonths > 0
        ? (monthlyRate === 0 ? principal / termMonths : (principal * monthlyRate * Math.pow(1 + monthlyRate, termMonths)) / (Math.pow(1 + monthlyRate, termMonths) - 1))
        : 0;

      const rows = buildSchedule({
        principal,
        monthlyRate,
        termMonths,
        payment,
        extraMonthly: Number(form.extraMonthly) || 0,
        extraStart: Number(form.extraStart) || 1,
      });

      const totalInterest = rows.reduce((sum, row) => sum + row.interest, 0);
      const step = Math.max(1, Math.floor(rows.length / 40));
      const series = rows.filter((_, i) => i % step === 0 || i === rows.length - 1).map(row => ({ x: row.date, Balance: Math.round(row.balance) }));

      const nextResult = {
        'Monthly Payment': fmt(payment, curSymbol),
        'Total Interest Paid': fmt(totalInterest, curSymbol),
        'Total Cost': fmt(principal + totalInterest, curSymbol),
        'Payoff Time': `${rows.length} months (${(rows.length / 12).toFixed(1)} yrs)`,
      };

      setResult(nextResult);
      setSchedule(rows);
      setSeries(series);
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
            <h2 className="text-lg font-bold">Schedule details</h2>
            <button
              type="button"
              onClick={handleSampleFill}
              className="btn btn-soft btn-sm"
            >
Load example
            </button>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Principal</label>
            <input type="number" value={form.principal} onChange={e => update('principal', e.target.value)} className="input" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Interest rate (%/yr)</label>
              <input type="number" step="any" value={form.rate} onChange={e => update('rate', e.target.value)} className="input" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Term (years)</label>
              <input type="number" value={form.years} onChange={e => update('years', e.target.value)} className="input" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Extra monthly payment</label>
              <input type="number" value={form.extraMonthly} onChange={e => update('extraMonthly', e.target.value)} className="input" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Starting month</label>
              <input type="number" min="1" value={form.extraStart} onChange={e => update('extraStart', e.target.value)} className="input" />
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
              {Object.entries(result).map(([key, value]) => (
                <div key={key} className="flex items-baseline justify-between gap-4 border-b border-[var(--line)] py-2.5 last:border-0">
                  <span className="text-sm text-muted">{sentence(key)}</span>
                  <span className="text-end text-sm font-bold tabular-nums">{value}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-muted text-sm">
              Enter loan details and press Calculate
            </div>
          )}
        </div>
      </div>

      {series && <LineChartCard data={series} series={[{ key: 'Balance', label: 'Balance' }]} curSymbol={curSymbol} title="Balance over time" />}
      {schedule && <AmortizationTable rows={schedule} curSymbol={curSymbol} />}
    </div>
  );
}
