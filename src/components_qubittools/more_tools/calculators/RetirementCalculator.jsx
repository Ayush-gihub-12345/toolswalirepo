import React, { useState } from 'react';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { Loader2 } from "../icons.jsx";
import { getSampleInputs } from '../lib/sample-data.js';
import LineChartCard from '../LineChartCard.jsx';
import { sentence } from "../sentence.js";

function fmt(value, curSymbol) {
  const num = Number(value) || 0;
  return `${curSymbol}${num.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

function futureValue(pv, monthlyContribution, monthlyRate, months) {
  const growth = Math.pow(1 + monthlyRate, months);
  const fvPv = pv * growth;
  const fvContrib = monthlyRate === 0 ? monthlyContribution * months : monthlyContribution * ((growth - 1) / monthlyRate);
  return fvPv + fvContrib;
}

function growthSeries(pv, monthlyContribution, monthlyRate, months, labelPrefix = 'Yr') {
  const series = [];
  const step = Math.max(1, Math.round(months / 40));
  let balance = pv;
  for (let m = 0; m <= months; m++) {
    if (m > 0) balance = balance * (1 + monthlyRate) + monthlyContribution;
    if (m % step === 0 || m === months) {
      series.push({ x: `${labelPrefix} ${(m / 12).toFixed(1)}`, Balance: Math.round(balance) });
    }
  }
  return series;
}

function pmtForFutureValue(targetFv, pv, monthlyRate, months) {
  const growth = Math.pow(1 + monthlyRate, months);
  const fvPv = pv * growth;
  const remaining = targetFv - fvPv;
  if (remaining <= 0) return 0;
  return monthlyRate === 0 ? remaining / months : remaining / ((growth - 1) / monthlyRate);
}

function pvOfAnnuity(payment, monthlyRate, months) {
  if (monthlyRate === 0) return payment * months;
  return payment * (1 - Math.pow(1 + monthlyRate, -months)) / monthlyRate;
}

function depletionSeries(startBalance, monthlyWithdrawal, monthlyRate, maxMonths = 1200) {
  const series = [];
  let balance = startBalance;
  let month = 0;
  const step = 6;
  series.push({ x: 'Yr 0', Balance: Math.round(balance) });
  while (balance > 0 && month < maxMonths) {
    month++;
    balance = balance * (1 + monthlyRate) - monthlyWithdrawal;
    if (month % step === 0 || balance <= 0) {
      series.push({ x: `Yr ${(month / 12).toFixed(1)}`, Balance: Math.max(Math.round(balance), 0) });
    }
  }
  return { series, monthsLasted: balance <= 0 ? month : null };
}

const MODES = [
  { value: 'need', label: 'How Much Do I Need?' },
  { value: 'save', label: 'How Do I Save Enough?' },
  { value: 'withdraw', label: 'How Much Can I Withdraw?' },
  { value: 'last', label: 'How Long Will It Last?' },
];

const defaultForm = {
  currentAge: '35',
  retireAge: '65',
  lifeExpectancy: '90',
  currentIncome: '80000',
  incomeNeededPct: '80',
  investReturn: '7',
  inflation: '3',
  otherMonthlyIncome: '1500',
  currentSavings: '50000',
  monthlyContribution: '500',
  targetAmount: '1500000',
  totalSavings: '800000',
  monthlyWithdrawal: '4000',
};

export default function RetirementCalculator({ curSymbol, onResult }) {
  const [mode, setMode] = useState('need');
  const [form, setForm] = useState(defaultForm);
  const [calculating, setCalculating] = useState(false);
  const [result, setResult] = useState(null);
  const [series, setSeries] = useState(null);

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSampleFill = () => {
    const sampleValues = getSampleInputs({ inputs: [
      { id: 'currentAge', label: 'Current Age', type: 'number', placeholder: '35' },
      { id: 'retireAge', label: 'Retirement Age', type: 'number', placeholder: '65' },
      { id: 'lifeExpectancy', label: 'Life Expectancy', type: 'number', placeholder: '90' },
      { id: 'currentIncome', label: 'Current Annual Income', type: 'number', placeholder: '80000' },
      { id: 'incomeNeededPct', label: 'Income Needed After Retirement (% of current)', type: 'number', placeholder: '80' },
      { id: 'investReturn', label: 'Investment Return (%/yr)', type: 'number', placeholder: '7' },
      { id: 'inflation', label: 'Inflation Rate (%/yr)', type: 'number', placeholder: '3' },
      { id: 'otherMonthlyIncome', label: 'Other Monthly Income After Retirement', type: 'number', placeholder: '1500' },
      { id: 'currentSavings', label: 'Current Retirement Savings', type: 'number', placeholder: '50000' },
      { id: 'monthlyContribution', label: 'Monthly Contribution', type: 'number', placeholder: '500' },
      { id: 'targetAmount', label: 'Amount Needed at Retirement', type: 'number', placeholder: '1500000' },
      { id: 'totalSavings', label: 'Total Savings', type: 'number', placeholder: '800000' },
      { id: 'monthlyWithdrawal', label: 'Planned Monthly Withdrawal', type: 'number', placeholder: '4000' },
    ] });
    setForm(prev => ({
      ...prev,
      currentAge: sampleValues.currentAge,
      retireAge: sampleValues.retireAge,
      lifeExpectancy: sampleValues.lifeExpectancy,
      currentIncome: sampleValues.currentIncome,
      incomeNeededPct: sampleValues.incomeNeededPct,
      investReturn: sampleValues.investReturn,
      inflation: sampleValues.inflation,
      otherMonthlyIncome: sampleValues.otherMonthlyIncome,
      currentSavings: sampleValues.currentSavings,
      monthlyContribution: sampleValues.monthlyContribution,
      targetAmount: sampleValues.targetAmount,
      totalSavings: sampleValues.totalSavings,
      monthlyWithdrawal: sampleValues.monthlyWithdrawal,
    }));
    calculate();
  };

  const calculate = () => {
    setCalculating(true);
    setTimeout(() => {
      const investReturn = (Number(form.investReturn) || 0) / 100;
      const inflation = (Number(form.inflation) || 0) / 100;
      const monthlyReturn = investReturn / 12;

      if (mode === 'need') {
        const currentAge = Number(form.currentAge) || 0;
        const retireAge = Number(form.retireAge) || 0;
        const lifeExpectancy = Number(form.lifeExpectancy) || 0;
        const yearsToRetire = Math.max(retireAge - currentAge, 0);
        const retirementYears = Math.max(lifeExpectancy - retireAge, 1);
        const currentIncome = Number(form.currentIncome) || 0;
        const incomeNeededAnnual = currentIncome * ((Number(form.incomeNeededPct) || 0) / 100);
        const otherAnnual = (Number(form.otherMonthlyIncome) || 0) * 12;
        const realRate = ((1 + investReturn) / (1 + inflation)) - 1;
        const realMonthlyRate = realRate / 12;
        const netAnnualNeed = Math.max(incomeNeededAnnual - otherAnnual, 0);
        const nestEggNeeded = pvOfAnnuity(netAnnualNeed / 12, realMonthlyRate, retirementYears * 12);

        const currentSavings = Number(form.currentSavings) || 0;
        const monthlyContribution = Number(form.monthlyContribution) || 0;
        const projectedSavings = futureValue(currentSavings, monthlyContribution, monthlyReturn, yearsToRetire * 12);
        const gap = nestEggNeeded - projectedSavings;

        const nextResult = {
          'Nest Egg Needed at Retirement': fmt(nestEggNeeded, curSymbol),
          'Projected Savings at Retirement': fmt(projectedSavings, curSymbol),
          [gap > 0 ? 'Shortfall' : 'Surplus']: fmt(Math.abs(gap), curSymbol),
          'Years Until Retirement': String(yearsToRetire),
        };
        setResult(nextResult);
        setSeries(growthSeries(currentSavings, monthlyContribution, monthlyReturn, yearsToRetire * 12));
        onResult?.(form, nextResult);
      } else if (mode === 'save') {
        const currentAge = Number(form.currentAge) || 0;
        const retireAge = Number(form.retireAge) || 0;
        const months = Math.max(retireAge - currentAge, 0) * 12;
        const target = Number(form.targetAmount) || 0;
        const currentSavings = Number(form.currentSavings) || 0;
        const requiredMonthly = pmtForFutureValue(target, currentSavings, monthlyReturn, months);

        const nextResult = {
          'Required Monthly Savings': fmt(requiredMonthly, curSymbol),
          'Required Annual Savings': fmt(requiredMonthly * 12, curSymbol),
          'Target Amount': fmt(target, curSymbol),
          'Months to Save': String(months),
        };
        setResult(nextResult);
        setSeries(growthSeries(currentSavings, requiredMonthly, monthlyReturn, months));
        onResult?.(form, nextResult);
      } else if (mode === 'withdraw') {
        const retireAge = Number(form.retireAge) || 0;
        const lifeExpectancy = Number(form.lifeExpectancy) || 0;
        const retirementMonths = Math.max(lifeExpectancy - retireAge, 1) * 12;
        const currentSavings = Number(form.currentSavings) || 0;
        const realRate = ((1 + investReturn) / (1 + inflation)) - 1;
        const realMonthlyRate = realRate / 12;
        const sustainableMonthly = realMonthlyRate === 0
          ? currentSavings / retirementMonths
          : (currentSavings * realMonthlyRate) / (1 - Math.pow(1 + realMonthlyRate, -retirementMonths));

        const nextResult = {
          'Sustainable Monthly Withdrawal': fmt(sustainableMonthly, curSymbol),
          'Sustainable Annual Withdrawal': fmt(sustainableMonthly * 12, curSymbol),
          'Retirement Savings': fmt(currentSavings, curSymbol),
          'Retirement Length': `${retirementMonths / 12} years`,
        };
        setResult(nextResult);
        setSeries(depletionSeries(currentSavings, sustainableMonthly, realMonthlyRate).series);
        onResult?.(form, nextResult);
      } else {
        const totalSavings = Number(form.totalSavings) || 0;
        const monthlyWithdrawal = Number(form.monthlyWithdrawal) || 0;
        const { series: depletion, monthsLasted } = depletionSeries(totalSavings, monthlyWithdrawal, monthlyReturn);

        const nextResult = {
          'Money Lasts': monthsLasted ? `${Math.floor(monthsLasted / 12)} years, ${monthsLasted % 12} months` : 'Indefinitely (growth outpaces withdrawals)',
          'Starting Balance': fmt(totalSavings, curSymbol),
          'Monthly Withdrawal': fmt(monthlyWithdrawal, curSymbol),
        };
        setResult(nextResult);
        setSeries(depletion);
        onResult?.(form, nextResult);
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
            onClick={() => { setMode(m.value); setResult(null); setSeries(null); }}
            className="pill flex-1 justify-center" data-active={!!(mode === m.value)}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
        <div className="card space-y-4 p-5" onKeyDown={handleContainerEnter}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Details</h2>
            <button
              type="button"
              onClick={handleSampleFill}
              className="btn btn-soft btn-sm"
            >
Load example
            </button>
          </div>

          {mode === 'need' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Current age" value={form.currentAge} onChange={v => update('currentAge', v)} />
                <Field label="Retirement age" value={form.retireAge} onChange={v => update('retireAge', v)} />
              </div>
              <Field label="Life expectancy" value={form.lifeExpectancy} onChange={v => update('lifeExpectancy', v)} />
              <Field label="Current annual income" value={form.currentIncome} onChange={v => update('currentIncome', v)} />
              <Field label="Income needed after retirement (% of current)" value={form.incomeNeededPct} onChange={v => update('incomeNeededPct', v)} />
              <div className="grid grid-cols-2 gap-4">
                <Field label="Investment return (%/yr)" value={form.investReturn} onChange={v => update('investReturn', v)} />
                <Field label="Inflation rate (%/yr)" value={form.inflation} onChange={v => update('inflation', v)} />
              </div>
              <Field label="Other monthly income after retirement" value={form.otherMonthlyIncome} onChange={v => update('otherMonthlyIncome', v)} />
              <div className="grid grid-cols-2 gap-4">
                <Field label="Current retirement savings" value={form.currentSavings} onChange={v => update('currentSavings', v)} />
                <Field label="Monthly contribution" value={form.monthlyContribution} onChange={v => update('monthlyContribution', v)} />
              </div>
            </>
          )}

          {mode === 'save' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Current age" value={form.currentAge} onChange={v => update('currentAge', v)} />
                <Field label="Retirement age" value={form.retireAge} onChange={v => update('retireAge', v)} />
              </div>
              <Field label="Amount needed at retirement" value={form.targetAmount} onChange={v => update('targetAmount', v)} />
              <Field label="Current retirement savings" value={form.currentSavings} onChange={v => update('currentSavings', v)} />
              <Field label="Investment return (%/yr)" value={form.investReturn} onChange={v => update('investReturn', v)} />
            </>
          )}

          {mode === 'withdraw' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Retirement age" value={form.retireAge} onChange={v => update('retireAge', v)} />
                <Field label="Life expectancy" value={form.lifeExpectancy} onChange={v => update('lifeExpectancy', v)} />
              </div>
              <Field label="Retirement savings" value={form.currentSavings} onChange={v => update('currentSavings', v)} />
              <div className="grid grid-cols-2 gap-4">
                <Field label="Investment return (%/yr)" value={form.investReturn} onChange={v => update('investReturn', v)} />
                <Field label="Inflation rate (%/yr)" value={form.inflation} onChange={v => update('inflation', v)} />
              </div>
            </>
          )}

          {mode === 'last' && (
            <>
              <Field label="Total savings" value={form.totalSavings} onChange={v => update('totalSavings', v)} />
              <Field label="Planned monthly withdrawal" value={form.monthlyWithdrawal} onChange={v => update('monthlyWithdrawal', v)} />
              <Field label="Investment return (%/yr)" value={form.investReturn} onChange={v => update('investReturn', v)} />
            </>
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
              {Object.entries(result).map(([key, value]) => (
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

      {series && (
        <LineChartCard
          data={series}
          series={[{ key: 'Balance', label: 'Balance' }]}
          curSymbol={curSymbol}
          title={mode === 'need' || mode === 'save' ? 'Savings Growth' : 'Balance Over Retirement'}
        />
      )}
    </div>
  );
}

function Field({ label, value, onChange }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">{label}</label>
      <input
        type="number"
        step="any"
        value={value}
        onChange={e => onChange(e.target.value)}
        className="input"
      />
    </div>
  );
}
