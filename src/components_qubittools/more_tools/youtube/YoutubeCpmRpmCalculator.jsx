import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const MODES = [
  { key: 'cpm-to-rpm', label: 'CPM → RPM & revenue' },
  { key: 'revenue-to-rpm', label: 'Revenue → RPM & CPM' },
];

const CREATOR_SHARE = 0.55;

const SAMPLE = { mode: 'cpm-to-rpm', views: '100000', cpm: '8', revenue: '', monetizedPct: '55' };

function computeCpmRpm({ mode, views, cpm, revenue, monetizedPct }) {
  const v = Number(views) || 0;
  if (v <= 0) return { error: 'Enter your total view count.' };

  const monetizedRate = (Number(monetizedPct) || 55) / 100;
  const monetizedViews = v * monetizedRate;

  if (mode === 'revenue-to-rpm') {
    const rev = Number(revenue) || 0;
    if (rev <= 0) return { error: 'Enter your total revenue.' };
    const rpm = (rev / v) * 1000;
    const grossRevenue = rev / CREATOR_SHARE;
    const derivedCpm = monetizedViews > 0 ? (grossRevenue / monetizedViews) * 1000 : 0;
    return { mode, views: v, monetizedViews, revenue: rev, rpm, cpm: derivedCpm, grossRevenue, monetizedRate };
  }

  const c = Number(cpm) || 0;
  if (c <= 0) return { error: 'Enter the advertiser CPM.' };
  const grossRevenue = (monetizedViews / 1000) * c;
  const creatorRevenue = grossRevenue * CREATOR_SHARE;
  const rpm = (creatorRevenue / v) * 1000;
  return { mode, views: v, monetizedViews, revenue: creatorRevenue, rpm, cpm: c, grossRevenue, monetizedRate };
}

const money = n => `$${Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function YoutubeCpmRpmCalculator({ onResult, initialInputs, resultActions, curSymbol = '$' }) {
  const [mode, setMode] = useState(initialInputs?.mode || 'cpm-to-rpm');
  const [views, setViews] = useState(initialInputs?.views ?? '');
  const [cpm, setCpm] = useState(initialInputs?.cpm ?? '');
  const [revenue, setRevenue] = useState(initialInputs?.revenue ?? '');
  const [monetizedPct, setMonetizedPct] = useState(initialInputs?.monetizedPct ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ mode, views, cpm, revenue, monetizedPct });
  const handleCalculate = () => calculate(() => computeCpmRpm(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setMode(SAMPLE.mode); setViews(SAMPLE.views); setCpm(SAMPLE.cpm);
    setRevenue(SAMPLE.revenue); setMonetizedPct(SAMPLE.monetizedPct);
    calculate(() => computeCpmRpm(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeCpmRpm({
      mode: initialInputs.mode || 'cpm-to-rpm', views: initialInputs.views ?? '', cpm: initialInputs.cpm ?? '',
      revenue: initialInputs.revenue ?? '', monetizedPct: initialInputs.monetizedPct ?? '',
    }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      RPM: `${curSymbol}${result.rpm.toFixed(2)}`,
      CPM: `${curSymbol}${result.cpm.toFixed(2)}`,
      'Your Revenue': `${curSymbol}${result.revenue.toFixed(2)}`,
      'Gross Ad Revenue': `${curSymbol}${result.grossRevenue.toFixed(2)}`,
    });
  }, [result]);

  const fmt = n => `${curSymbol}${Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Calculate" options={MODES} value={mode} onChange={setMode} />
          <div>
            <label className={labelClass}>Total views</label>
            <input type="number" min="0" value={views} onChange={e => setViews(e.target.value)} placeholder="100000" className={inputClass} />
          </div>
          {mode === 'cpm-to-rpm' ? (
            <div>
              <label className={labelClass}>Advertiser CPM ({curSymbol})</label>
              <input type="number" step="0.01" min="0" value={cpm} onChange={e => setCpm(e.target.value)} placeholder="8" className={inputClass} />
            </div>
          ) : (
            <div>
              <label className={labelClass}>Your Total Revenue ({curSymbol})</label>
              <input type="number" step="0.01" min="0" value={revenue} onChange={e => setRevenue(e.target.value)} placeholder="450" className={inputClass} />
            </div>
          )}
          <div>
            <label className={labelClass}>Monetized views (%)</label>
            <input type="number" min="1" max="100" value={monetizedPct} onChange={e => setMonetizedPct(e.target.value)} placeholder="55" className={inputClass} />
            <p className="mt-1.5 text-xs text-muted">Share of views that actually served an ad. Typically 40-70%.</p>
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-5">
                <div className="flex items-center gap-1.5 mb-1">
                  <p className="text-sm text-muted">RPM</p>
                </div>
                <p className="text-2xl font-bold text-[var(--fg)] tabular-nums">{fmt(result.rpm)}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-5">
                <div className="flex items-center gap-1.5 mb-1">
                  <p className="text-sm text-muted">CPM</p>
                </div>
                <p className="text-2xl font-bold text-[var(--fg)] tabular-nums">{fmt(result.cpm)}</p>
              </div>
            </div>

            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-sm text-muted mb-3">Revenue split (55/45)</p>
              <div className="flex h-3 rounded-full overflow-hidden mb-3">
                <div style={{ width: '55%', background: '#FF0000' }} />
                <div className="bg-[color-mix(in_srgb,var(--muted)_30%,transparent)]" style={{ width: '45%' }} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ background: '#FF0000' }} /> You keep
                  </p>
                  <p className="text-lg font-bold text-[var(--fg)]">{fmt(result.revenue)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[color-mix(in_srgb,var(--muted)_30%,transparent)]" /> YouTube
                  </p>
                  <p className="text-lg font-bold text-[var(--fg)]">{fmt(result.grossRevenue - result.revenue)}</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-[var(--surface-2)] p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted">Total views</span>
                <span className="font-semibold text-[var(--fg)] tabular-nums">{result.views.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted">Monetized views</span>
                <span className="font-semibold text-[var(--fg)] tabular-nums">{Math.round(result.monetizedViews).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted">Gross ad revenue</span>
                <span className="font-semibold text-[var(--fg)] tabular-nums">{fmt(result.grossRevenue)}</span>
              </div>
            </div>

            <p className="text-xs text-muted px-1">
              Estimate only — actual earnings vary with ad density, audience geography, seasonality, and non-ad revenue like memberships.
            </p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your views and CPM or revenue, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
