import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { milesPerWeek: '150', kwhPerMonth: '900', flightsPerYear: '2' };

function computeCarbon({ milesPerWeek, kwhPerMonth, flightsPerYear }) {
  const m = Number(milesPerWeek || 0), k = Number(kwhPerMonth || 0), f = Number(flightsPerYear || 0);
  if (!milesPerWeek && !kwhPerMonth && !flightsPerYear) return { error: 'Enter at least one of driving, electricity, or flights.' };
  const annualCarKg = m * 52 * 0.404;
  const annualElectricityKg = k * 12 * 0.42;
  const annualFlightsKg = f * 500;
  const totalTonnes = (annualCarKg + annualElectricityKg + annualFlightsKg) / 1000;
  return { annualCarKg, annualElectricityKg, annualFlightsKg, totalTonnes };
}

export default function CarbonFootprintCalculator({ onResult, initialInputs, resultActions }) {
  const [milesPerWeek, setMilesPerWeek] = useState(initialInputs?.milesPerWeek ?? '');
  const [kwhPerMonth, setKwhPerMonth] = useState(initialInputs?.kwhPerMonth ?? '');
  const [flightsPerYear, setFlightsPerYear] = useState(initialInputs?.flightsPerYear ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ milesPerWeek, kwhPerMonth, flightsPerYear });
  const handleCalculate = () => calculate(() => computeCarbon(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setMilesPerWeek(SAMPLE.milesPerWeek); setKwhPerMonth(SAMPLE.kwhPerMonth); setFlightsPerYear(SAMPLE.flightsPerYear);
    calculate(() => computeCarbon(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeCarbon({ milesPerWeek: initialInputs.milesPerWeek ?? '', kwhPerMonth: initialInputs.kwhPerMonth ?? '', flightsPerYear: initialInputs.flightsPerYear ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Total (tons CO2/yr)': result.totalTonnes.toFixed(2) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Car miles per week</label>
            <input type="number" value={milesPerWeek} onChange={e => setMilesPerWeek(e.target.value)} placeholder="150" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Electricity (kWh/month)</label>
            <input type="number" value={kwhPerMonth} onChange={e => setKwhPerMonth(e.target.value)} placeholder="900" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Round-trip flights per year</label>
            <input type="number" value={flightsPerYear} onChange={e => setFlightsPerYear(e.target.value)} placeholder="2" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Estimated annual footprint</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.totalTonnes.toFixed(2)} <span className="text-base font-normal text-muted">t CO2</span></p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Driving</p>
                <p className="text-sm font-bold text-[var(--fg)] tabular-nums">{(result.annualCarKg / 1000).toFixed(2)} t</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Electricity</p>
                <p className="text-sm font-bold text-[var(--fg)] tabular-nums">{(result.annualElectricityKg / 1000).toFixed(2)} t</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Flights</p>
                <p className="text-sm font-bold text-[var(--fg)] tabular-nums">{(result.annualFlightsKg / 1000).toFixed(2)} t</p>
              </div>
            </div>
            <p className="text-xs text-muted px-1">These are rough population-average estimates, not a precise personal carbon accounting.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your usage details, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
