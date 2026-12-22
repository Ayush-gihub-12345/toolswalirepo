import React, { useEffect, useState } from 'react';
import { Blank } from "../icons.jsx";
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { inputClass, labelClass, StatCard, EmptyPanel, BarRow, money } from './shared.jsx';

const SIM_OPTIONS = [
  { key: '500', label: '500 simulations (fast)' },
  { key: '1000', label: '1,000 simulations' },
  { key: '2000', label: '2,000 simulations' },
  { key: '5000', label: '5,000 simulations (slower, most precise)' },
];

const SAMPLE = {
  startingBalance: '20000',
  monthlyContribution: '500',
  yearsToRetirement: '25',
  expectedReturn: '7',
  volatility: '15',
  retirementYears: '30',
  annualWithdrawal: '40000',
  simulations: '1000',
};

/** Standard normal random variate via the Box-Muller transform. */
function randNormal() {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** Nearest-rank percentile of a pre-sorted ascending array. */
function percentileOf(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.round((p / 100) * (sorted.length - 1))));
  return sorted[idx];
}

function runSimulation({ startingBalance, monthlyContribution, yearsToRetirement, expectedReturn, volatility, retirementYears, annualWithdrawal, simulations }) {
  const start = Number(startingBalance) || 0;
  const contrib = Number(monthlyContribution) || 0;
  const years = Number(yearsToRetirement) || 0;
  const meanAnnual = Number(expectedReturn) || 0;
  const volAnnual = Number(volatility) || 0;
  const retireYears = Number(retirementYears) || 0;
  const withdrawal = Number(annualWithdrawal) || 0;
  const n = Number(simulations) || 1000;

  if (start < 0 || contrib < 0 || years <= 0 || volAnnual < 0) {
    return { error: 'Enter a valid starting balance, contribution, years to retirement, and volatility.' };
  }
  if (retireYears <= 0) return { error: 'Enter how many years the money needs to last in retirement.' };

  const months = Math.round(years * 12);
  const monthlyMean = meanAnnual / 100 / 12;
  const monthlyStd = (volAnnual / 100) / Math.sqrt(12);
  const annualMean = meanAnnual / 100;
  const annualStd = volAnnual / 100;

  const atRetirement = [];
  const atEnd = [];
  let successCount = 0;

  for (let s = 0; s < n; s++) {
    let balance = start;
    for (let m = 0; m < months; m++) {
      const r = monthlyMean + monthlyStd * randNormal();
      balance = balance * (1 + r) + contrib;
    }
    atRetirement.push(Math.max(0, balance));

    let depleted = false;
    for (let y = 0; y < retireYears; y++) {
      const r = annualMean + annualStd * randNormal();
      balance = balance * (1 + r) - withdrawal;
      if (balance <= 0) { depleted = true; balance = 0; break; }
    }
    atEnd.push(Math.max(0, balance));
    if (!depleted) successCount++;
  }

  atRetirement.sort((a, b) => a - b);
  atEnd.sort((a, b) => a - b);

  const pct = (arr, p) => percentileOf(arr, p);
  const maxBucketVal = atRetirement[atRetirement.length - 1] || 1;
  const bucketCount = 8;
  const buckets = Array.from({ length: bucketCount }, () => 0);
  atRetirement.forEach(v => {
    const idx = Math.min(bucketCount - 1, Math.floor((v / (maxBucketVal || 1)) * bucketCount));
    buckets[idx]++;
  });

  return {
    simulations: n,
    successRate: (successCount / n) * 100,
    retirement: {
      p10: pct(atRetirement, 10), p25: pct(atRetirement, 25), p50: pct(atRetirement, 50),
      p75: pct(atRetirement, 75), p90: pct(atRetirement, 90),
    },
    end: {
      p10: pct(atEnd, 10), p25: pct(atEnd, 25), p50: pct(atEnd, 50),
      p75: pct(atEnd, 75), p90: pct(atEnd, 90),
    },
    buckets,
    maxBucketVal,
    totalContributed: start + contrib * months,
  };
}

export default function MonteCarloRetirementSimulator({ onResult, initialInputs, resultActions, curSymbol = '$' }) {
  const [startingBalance, setStartingBalance] = useState(initialInputs?.startingBalance ?? '');
  const [monthlyContribution, setMonthlyContribution] = useState(initialInputs?.monthlyContribution ?? '');
  const [yearsToRetirement, setYearsToRetirement] = useState(initialInputs?.yearsToRetirement ?? '');
  const [expectedReturn, setExpectedReturn] = useState(initialInputs?.expectedReturn ?? '');
  const [volatility, setVolatility] = useState(initialInputs?.volatility ?? '');
  const [retirementYears, setRetirementYears] = useState(initialInputs?.retirementYears ?? '');
  const [annualWithdrawal, setAnnualWithdrawal] = useState(initialInputs?.annualWithdrawal ?? '');
  const [simulations, setSimulations] = useState(initialInputs?.simulations || '1000');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ startingBalance, monthlyContribution, yearsToRetirement, expectedReturn, volatility, retirementYears, annualWithdrawal, simulations });
  const handleCalculate = () => calculate(() => runSimulation(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setStartingBalance(SAMPLE.startingBalance); setMonthlyContribution(SAMPLE.monthlyContribution);
    setYearsToRetirement(SAMPLE.yearsToRetirement); setExpectedReturn(SAMPLE.expectedReturn);
    setVolatility(SAMPLE.volatility); setRetirementYears(SAMPLE.retirementYears);
    setAnnualWithdrawal(SAMPLE.annualWithdrawal); setSimulations(SAMPLE.simulations);
    calculate(() => runSimulation(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => runSimulation({
      startingBalance: initialInputs.startingBalance ?? '', monthlyContribution: initialInputs.monthlyContribution ?? '',
      yearsToRetirement: initialInputs.yearsToRetirement ?? '', expectedReturn: initialInputs.expectedReturn ?? '',
      volatility: initialInputs.volatility ?? '', retirementYears: initialInputs.retirementYears ?? '',
      annualWithdrawal: initialInputs.annualWithdrawal ?? '', simulations: initialInputs.simulations || '1000',
    }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Success Rate': `${result.successRate.toFixed(1)}%`,
      'Median Balance at Retirement': `${curSymbol}${money(result.retirement.p50)}`,
      'Median Balance at End of Retirement': `${curSymbol}${money(result.end.p50)}`,
      Simulations: String(result.simulations),
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Starting Balance ({curSymbol})</label>
              <input type="number" min="0" value={startingBalance} onChange={e => setStartingBalance(e.target.value)} placeholder="20000" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Monthly Contribution ({curSymbol})</label>
              <input type="number" min="0" value={monthlyContribution} onChange={e => setMonthlyContribution(e.target.value)} placeholder="500" className={inputClass} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Years until retirement</label>
              <input type="number" min="1" value={yearsToRetirement} onChange={e => setYearsToRetirement(e.target.value)} placeholder="25" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Years money must last</label>
              <input type="number" min="1" value={retirementYears} onChange={e => setRetirementYears(e.target.value)} placeholder="30" className={inputClass} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Expected annual return (%)</label>
              <input type="number" step="0.1" value={expectedReturn} onChange={e => setExpectedReturn(e.target.value)} placeholder="7" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Annual volatility / std dev (%)</label>
              <input type="number" step="0.1" min="0" value={volatility} onChange={e => setVolatility(e.target.value)} placeholder="15" className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Annual Withdrawal in Retirement ({curSymbol})</label>
            <input type="number" min="0" value={annualWithdrawal} onChange={e => setAnnualWithdrawal(e.target.value)} placeholder="40000" className={inputClass} />
          </div>
          <OptionDropdown label="Simulation paths" options={SIM_OPTIONS} value={simulations} onChange={setSimulations} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className={`rounded-xl p-5 text-center ${result.successRate >= 80 ? 'bg-emerald-500/10 border border-emerald-500/30' : result.successRate >= 50 ? 'bg-amber-500/10 border border-amber-500/30' : 'bg-red-500/10 border border-red-500/30'}`}>
              {result.successRate >= 80 ? (
                null
              ) : (
                null
              )}
              <p className="text-3xl font-extrabold text-[var(--tool)] tabular-nums">{result.successRate.toFixed(1)}%</p>
              <p className="text-xs text-muted mt-0.5">Success rate across {result.simulations.toLocaleString()} simulated paths</p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <StatCard icon={Blank} label="10th %ile at Retirement" value={`${curSymbol}${money(result.retirement.p10)}`} tone="#EF4444" />
              <StatCard icon={Blank} label="Median at retirement" value={`${curSymbol}${money(result.retirement.p50)}`} />
              <StatCard icon={Blank} label="90th %ile at Retirement" value={`${curSymbol}${money(result.retirement.p90)}`} tone="#10B981" />
            </div>

            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-sm text-muted mb-3">Distribution of balance at retirement</p>
              <div className="space-y-1.5">
                {result.buckets.map((count, i) => (
                  <BarRow
                    key={i}
                    label={`${curSymbol}${money((result.maxBucketVal / result.buckets.length) * i / 1000, 0)}K+`}
                    value={count}
                    max={Math.max(...result.buckets)}
                  />
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-sm text-muted mb-3">Balance after full retirement period</p>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div><p className="text-sm font-bold text-[var(--fg)]">{curSymbol}{money(result.end.p10)}</p><p className="text-xs text-muted">10th %ile</p></div>
                <div><p className="text-sm font-bold text-[var(--fg)]">{curSymbol}{money(result.end.p50)}</p><p className="text-xs text-muted">Median</p></div>
                <div><p className="text-sm font-bold text-[var(--fg)]">{curSymbol}{money(result.end.p90)}</p><p className="text-xs text-muted">90th %ile</p></div>
              </div>
            </div>

            <p className="text-xs text-muted px-1">
              Each of the {result.simulations.toLocaleString()} paths draws a random monthly (accumulation) or annual (retirement)
              return from a normal distribution built from your expected return and volatility, via the Box-Muller transform.
              Not a guarantee — real markets aren't perfectly normal, and this ignores taxes, fees, and inflation.
            </p>
          </div>
        ) : (
          <EmptyPanel icon={Blank} message={result?.error || 'Enter your savings plan, then click Calculate to run the simulation.'} />
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
