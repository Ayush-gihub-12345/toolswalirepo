import React, { useState } from 'react';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { ChevronDown, ChevronUp, Loader2 } from "../icons.jsx";
import { getSampleInputs } from '../lib/sample-data.js';
import AmortizationTable from '../AmortizationTable.jsx';
import PieChartCard from '../PieChartCard.jsx';
import LineChartCard from '../LineChartCard.jsx';
import DataTable from '../DataTable.jsx';
import { sentence } from "../sentence.js";

function fmt(value, curSymbol) {
  const num = Number(value) || 0;
  return `${curSymbol}${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function resolveAmount(field, base) {
  if (!field) return 0;
  const value = Number(field.value) || 0;
  return field.mode === 'percent' ? (base * value) / 100 : value;
}

/** Builds a monthly amortization schedule, applying extra payments and a PMI cutoff at 80% LTV. */
function buildSchedule({ principal, monthlyRate, termMonths, monthlyPI, extra, pmiMonthly, originalPrice, startDate }) {
  const rows = [];
  let balance = principal;
  let totalInterest = 0;
  let totalPmi = 0;
  const safetyCap = termMonths + 12;
  let month = 0;

  while (balance > 0.01 && month < safetyCap) {
    month++;
    const startBalance = balance;
    const interest = startBalance * monthlyRate;
    let principalPortion = monthlyPI - interest;

    let extraThisMonth = 0;
    if (extra.monthly && month >= extra.monthlyStart) extraThisMonth += extra.monthly;
    if (extra.yearly && month >= extra.yearlyStart && (month - extra.yearlyStart) % 12 === 0) extraThisMonth += extra.yearly;
    if (extra.oneTime && month === extra.oneTimeMonth) extraThisMonth += extra.oneTime;

    let principalPaid = principalPortion + extraThisMonth;
    if (principalPaid > startBalance) principalPaid = startBalance;
    balance = Math.max(startBalance - principalPaid, 0);

    const pmiThisMonth = startBalance / originalPrice > 0.8 ? pmiMonthly : 0;

    totalInterest += interest;
    totalPmi += pmiThisMonth;

    const rowDate = new Date(startDate.getFullYear(), startDate.getMonth() + month - 1, 1);
    rows.push({
      month,
      date: rowDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      payment: interest + principalPaid,
      principal: principalPaid,
      interest,
      balance,
    });
  }

  return { rows, totalInterest, totalPmi };
}

const defaultForm = {
  price: '400000',
  downPayment: { mode: 'percent', value: '20' },
  years: '30',
  rate: '6.5',
  propertyTax: { mode: 'percent', value: '1.1' },
  insurance: { mode: 'percent', value: '0.4' },
  pmi: { mode: 'percent', value: '0.5' },
  hoa: '0',
  other: '0',
  extraMonthly: '0',
  extraMonthlyStart: '1',
  extraYearly: '0',
  extraYearlyStart: '12',
  extraOneTime: '0',
  extraOneTimeMonth: '1',
  biweekly: false,
};

function PercentOrAmountField({ label, field, onChange, curSymbol }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="number"
          step="any"
          value={field.value}
          onChange={e => onChange({ ...field, value: e.target.value })}
          className="input"
        />
        <div className="flex flex-wrap gap-2 shrink-0">
          {['percent', 'amount'].map(mode => (
            <button
              key={mode}
              type="button"
              onClick={() => onChange({ ...field, mode })}
              className="pill" data-active={!!(field.mode === mode)}
            >
              {mode === 'percent' ? '%' : curSymbol}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function MortgageCalculator({ curSymbol, onResult }) {
  const [form, setForm] = useState(defaultForm);
  const [showEscrow, setShowEscrow] = useState(false);
  const [showExtra, setShowExtra] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [result, setResult] = useState(null);

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSampleFill = () => {
    const sampleValues = getSampleInputs({ inputs: [
      { id: 'price', label: 'Home Price', type: 'number', placeholder: '400000' },
      { id: 'downPayment', label: 'Down Payment', type: 'percent-or-amount', placeholder: '20' },
      { id: 'years', label: 'Loan Term (years)', type: 'number', placeholder: '30' },
      { id: 'rate', label: 'Interest Rate (%)', type: 'number', placeholder: '6.5' },
      { id: 'propertyTax', label: 'Property Tax (annual)', type: 'percent-or-amount', placeholder: '1.1' },
      { id: 'insurance', label: 'Home Insurance (annual)', type: 'percent-or-amount', placeholder: '0.4' },
      { id: 'pmi', label: 'PMI', type: 'percent-or-amount', placeholder: '0.5' },
      { id: 'hoa', label: 'HOA Fee (monthly)', type: 'number', placeholder: '0' },
      { id: 'other', label: 'Other Costs (monthly)', type: 'number', placeholder: '0' },
      { id: 'extraMonthly', label: 'Extra Monthly Payment', type: 'number', placeholder: '0' },
      { id: 'extraMonthlyStart', label: 'Extra Monthly Start', type: 'number', placeholder: '1' },
      { id: 'extraYearly', label: 'Extra Yearly Payment', type: 'number', placeholder: '0' },
      { id: 'extraYearlyStart', label: 'Extra Yearly Start', type: 'number', placeholder: '12' },
      { id: 'extraOneTime', label: 'Extra One-Time Payment', type: 'number', placeholder: '0' },
      { id: 'extraOneTimeMonth', label: 'Extra One-Time Month', type: 'number', placeholder: '1' },
    ] });
    setForm(prev => ({
      ...prev,
      price: sampleValues.price,
      downPayment: { mode: 'percent', value: sampleValues.downPayment?.value || '20' },
      years: sampleValues.years,
      rate: sampleValues.rate,
      propertyTax: { mode: 'percent', value: sampleValues.propertyTax?.value || '1.1' },
      insurance: { mode: 'percent', value: sampleValues.insurance?.value || '0.4' },
      pmi: { mode: 'percent', value: sampleValues.pmi?.value || '0.5' },
      hoa: sampleValues.hoa,
      other: sampleValues.other,
      extraMonthly: sampleValues.extraMonthly,
      extraMonthlyStart: sampleValues.extraMonthlyStart,
      extraYearly: sampleValues.extraYearly,
      extraYearlyStart: sampleValues.extraYearlyStart,
      extraOneTime: sampleValues.extraOneTime,
      extraOneTimeMonth: sampleValues.extraOneTimeMonth,
    }));
    calculate();
  };

  const calculate = () => {
    setCalculating(true);
    setTimeout(() => {
      const price = Number(form.price) || 0;
      const downPayment = resolveAmount(form.downPayment, price);
      const principal = Math.max(price - downPayment, 0);
      const years = Number(form.years) || 0;
      const rate = Number(form.rate) || 0;
      const monthlyRate = rate / 1200;
      const termMonths = years * 12;

      const monthlyPI = termMonths > 0
        ? (monthlyRate === 0
          ? principal / termMonths
          : (principal * monthlyRate * Math.pow(1 + monthlyRate, termMonths)) / (Math.pow(1 + monthlyRate, termMonths) - 1))
        : 0;

      const propertyTaxMonthly = resolveAmount(form.propertyTax, price) / 12;
      const insuranceMonthly = resolveAmount(form.insurance, price) / 12;
      const pmiMonthly = form.pmi.mode === 'percent' ? (principal * (Number(form.pmi.value) || 0)) / 100 / 12 : (Number(form.pmi.value) || 0);
      const hoaMonthly = Number(form.hoa) || 0;
      const otherMonthly = Number(form.other) || 0;

      const biweeklyExtra = form.biweekly ? monthlyPI / 12 : 0;

      const schedule = buildSchedule({
        principal,
        monthlyRate,
        termMonths,
        monthlyPI,
        extra: {
          monthly: (Number(form.extraMonthly) || 0) + biweeklyExtra,
          monthlyStart: Number(form.extraMonthlyStart) || 1,
          yearly: Number(form.extraYearly) || 0,
          yearlyStart: Number(form.extraYearlyStart) || 12,
          oneTime: Number(form.extraOneTime) || 0,
          oneTimeMonth: Number(form.extraOneTimeMonth) || 1,
        },
        pmiMonthly,
        originalPrice: price || 1,
        startDate: new Date(),
      });

      const escrowMonthly = propertyTaxMonthly + insuranceMonthly + hoaMonthly + otherMonthly;
      const totalMonthlyPayment = monthlyPI + escrowMonthly + (schedule.totalPmi > 0 ? pmiMonthly : 0);

      const breakdown = [
        { name: 'Principal & Interest', value: principal + schedule.totalInterest },
        { name: 'Property Tax', value: propertyTaxMonthly * schedule.rows.length },
        { name: 'Home Insurance', value: insuranceMonthly * schedule.rows.length },
        { name: 'PMI', value: schedule.totalPmi },
        { name: 'HOA & Other', value: (hoaMonthly + otherMonthly) * schedule.rows.length },
      ].filter(item => item.value > 0.01);

      const series = schedule.rows.filter((_, i) => i % Math.max(1, Math.floor(schedule.rows.length / 60)) === 0 || i === schedule.rows.length - 1)
        .map(row => ({ x: row.date, Balance: Math.round(row.balance), 'Cumulative Interest': Math.round(schedule.rows.slice(0, row.month).reduce((sum, r) => sum + r.interest, 0)) }));

      const payoffMonths = schedule.rows.length;
      const payoffDate = schedule.rows[schedule.rows.length - 1]?.date || '—';

      const nextResult = {
        'Monthly Principal & Interest': fmt(monthlyPI, curSymbol),
        'Total Monthly Payment (with escrow)': fmt(totalMonthlyPayment, curSymbol),
        'Loan Amount': fmt(principal, curSymbol),
        'Total Interest Paid': fmt(schedule.totalInterest, curSymbol),
        'Payoff Date': payoffDate,
        'Payoff In': `${payoffMonths} months (${(payoffMonths / 12).toFixed(1)} yrs)`,
        table: {
          columns: [
            { key: 'name', label: 'Cost' },
            { key: 'monthly', label: 'Monthly' },
            { key: 'total', label: 'Total' },
          ],
          rows: [
            { name: 'Mortgage Payment', monthly: fmt(monthlyPI, curSymbol), total: fmt(monthlyPI * payoffMonths, curSymbol) },
            { name: 'Property Tax', monthly: fmt(propertyTaxMonthly, curSymbol), total: fmt(propertyTaxMonthly * payoffMonths, curSymbol) },
            { name: 'Home Insurance', monthly: fmt(insuranceMonthly, curSymbol), total: fmt(insuranceMonthly * payoffMonths, curSymbol) },
            { name: 'PMI', monthly: fmt(pmiMonthly, curSymbol), total: fmt(schedule.totalPmi, curSymbol) },
            { name: 'HOA & Other', monthly: fmt(hoaMonthly + otherMonthly, curSymbol), total: fmt((hoaMonthly + otherMonthly) * payoffMonths, curSymbol) },
          ],
        },
        breakdown,
        series,
        _schedule: schedule.rows,
      };

      setResult(nextResult);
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
            <h2 className="text-lg font-bold">Loan details</h2>
            <button
              type="button"
              onClick={handleSampleFill}
              className="btn btn-soft btn-sm"
            >
Load example
            </button>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Home price</label>
            <input type="number" value={form.price} onChange={e => update('price', e.target.value)} className="input" />
          </div>

          <PercentOrAmountField label="Down payment" field={form.downPayment} onChange={v => update('downPayment', v)} curSymbol={curSymbol} />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Loan term (years)</label>
              <input type="number" value={form.years} onChange={e => update('years', e.target.value)} className="input" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Interest rate (%)</label>
              <input type="number" step="any" value={form.rate} onChange={e => update('rate', e.target.value)} className="input" />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowEscrow(v => !v)}
            className="flex w-full items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-4 py-2.5 text-sm font-medium text-[var(--fg)]"
          >
            Include taxes &amp; costs {showEscrow ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          {showEscrow && (
            <div className="space-y-4 rounded-xl border border-[var(--line)] p-4">
              <PercentOrAmountField label="Property tax (annual)" field={form.propertyTax} onChange={v => update('propertyTax', v)} curSymbol={curSymbol} />
              <PercentOrAmountField label="Home insurance (annual)" field={form.insurance} onChange={v => update('insurance', v)} curSymbol={curSymbol} />
              <PercentOrAmountField label="PMI (% of loan/yr or $/mo)" field={form.pmi} onChange={v => update('pmi', v)} curSymbol={curSymbol} />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">HOA fee (monthly)</label>
                  <input type="number" value={form.hoa} onChange={e => update('hoa', e.target.value)} className="input" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Other costs (monthly)</label>
                  <input type="number" value={form.other} onChange={e => update('other', e.target.value)} className="input" />
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowExtra(v => !v)}
            className="flex w-full items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-4 py-2.5 text-sm font-medium text-[var(--fg)]"
          >
            Extra payments {showExtra ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          {showExtra && (
            <div className="space-y-4 rounded-xl border border-[var(--line)] p-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Extra Monthly ({curSymbol})</label>
                  <input type="number" value={form.extraMonthly} onChange={e => update('extraMonthly', e.target.value)} className="input" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Starting month</label>
                  <input type="number" min="1" value={form.extraMonthlyStart} onChange={e => update('extraMonthlyStart', e.target.value)} className="input" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Extra Yearly ({curSymbol})</label>
                  <input type="number" value={form.extraYearly} onChange={e => update('extraYearly', e.target.value)} className="input" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Starting month</label>
                  <input type="number" min="1" value={form.extraYearlyStart} onChange={e => update('extraYearlyStart', e.target.value)} className="input" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">One-time Extra ({curSymbol})</label>
                  <input type="number" value={form.extraOneTime} onChange={e => update('extraOneTime', e.target.value)} className="input" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">In Month #</label>
                  <input type="number" min="1" value={form.extraOneTimeMonth} onChange={e => update('extraOneTimeMonth', e.target.value)} className="input" />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-[var(--fg)]">
                <input type="checkbox" checked={form.biweekly} onChange={e => update('biweekly', e.target.checked)} className="rounded" />
                Pay biweekly (adds one extra monthly-equivalent payment per year)
              </label>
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
              {Object.entries(result).filter(([key]) => !['table', 'breakdown', 'series', '_schedule'].includes(key)).map(([key, value]) => (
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

      {result && (
        <>
          <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
            <PieChartCard data={result.breakdown} curSymbol={curSymbol} title="Cost breakdown" />
            <LineChartCard data={result.series} series={[{ key: 'Balance', label: 'Balance' }, { key: 'Cumulative Interest', label: 'Cumulative Interest' }]} curSymbol={curSymbol} title="Balance over time" />
          </div>
          <DataTable columns={result.table.columns} rows={result.table.rows} title="Monthly vs. Total cost" />
          <AmortizationTable rows={result._schedule} curSymbol={curSymbol} />
        </>
      )}
    </div>
  );
}
