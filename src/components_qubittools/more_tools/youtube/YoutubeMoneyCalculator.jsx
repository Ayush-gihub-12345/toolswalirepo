import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const NICHES = [
  { key: 'Finance', label: 'Finance', cpm: [12, 25] },
  { key: 'Tech', label: 'Tech', cpm: [6, 14] },
  { key: 'Gaming', label: 'Gaming', cpm: [3, 7] },
  { key: 'Vlog/Lifestyle', label: 'Vlog/Lifestyle', cpm: [2, 5] },
  { key: 'Education', label: 'Education', cpm: [4, 9] },
  { key: 'Entertainment', label: 'Entertainment', cpm: [3, 6] },
  { key: 'Beauty/Fashion', label: 'Beauty/Fashion', cpm: [4, 10] },
  { key: 'Cooking', label: 'Cooking', cpm: [3, 7] },
];

const TIERS = [
  { key: 'tier1', label: 'Tier 1 (US/UK/CA/AU)', multiplier: 1 },
  { key: 'tier2', label: 'Tier 2 (EU/Other)', multiplier: 0.5 },
  { key: 'tier3', label: 'Tier 3 (Emerging markets)', multiplier: 0.25 },
];

const MONETIZED_FACTOR = 0.55;

const SAMPLE = { monthlyViews: '500000', niche: 'Tech', tier: 'tier1', customCpm: '' };

function computeMoney({ monthlyViews, niche, tier, customCpm }) {
  const views = Number(monthlyViews);
  if (!monthlyViews || !isFinite(views) || views <= 0) return { error: 'Enter a valid number of monthly views.' };
  const nicheDef = NICHES.find(n => n.key === niche) || NICHES[0];
  const tierDef = TIERS.find(t => t.key === tier) || TIERS[0];

  let cpmLow, cpmHigh;
  const custom = Number(customCpm);
  if (customCpm && isFinite(custom) && custom > 0) {
    cpmLow = custom * 0.8;
    cpmHigh = custom * 1.2;
  } else {
    cpmLow = nicheDef.cpm[0] * tierDef.multiplier;
    cpmHigh = nicheDef.cpm[1] * tierDef.multiplier;
  }

  const monetizedViews = views * MONETIZED_FACTOR;
  const revenueLow = (monetizedViews / 1000) * cpmLow;
  const revenueHigh = (monetizedViews / 1000) * cpmHigh;
  const rpmLow = (revenueLow / views) * 1000;
  const rpmHigh = (revenueHigh / views) * 1000;

  return {
    monthlyLow: revenueLow,
    monthlyHigh: revenueHigh,
    yearlyLow: revenueLow * 12,
    yearlyHigh: revenueHigh * 12,
    rpmLow,
    rpmHigh,
    niche: nicheDef.label,
    tier: tierDef.label,
  };
}

function fmtUsd(n) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
}

export default function YoutubeMoneyCalculator({ onResult, initialInputs, resultActions }) {
  const [monthlyViews, setMonthlyViews] = useState(initialInputs?.monthlyViews ?? '');
  const [niche, setNiche] = useState(initialInputs?.niche || 'Tech');
  const [tier, setTier] = useState(initialInputs?.tier || 'tier1');
  const [customCpm, setCustomCpm] = useState(initialInputs?.customCpm ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ monthlyViews, niche, tier, customCpm });
  const handleCalculate = () => calculate(() => computeMoney(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setMonthlyViews(SAMPLE.monthlyViews);
    setNiche(SAMPLE.niche);
    setTier(SAMPLE.tier);
    setCustomCpm(SAMPLE.customCpm);
    calculate(() => computeMoney(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeMoney({
      monthlyViews: initialInputs.monthlyViews ?? '',
      niche: initialInputs.niche || 'Tech',
      tier: initialInputs.tier || 'tier1',
      customCpm: initialInputs.customCpm ?? '',
    }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Monthly Revenue': `${fmtUsd(result.monthlyLow)} – ${fmtUsd(result.monthlyHigh)}`,
      'Yearly Revenue': `${fmtUsd(result.yearlyLow)} – ${fmtUsd(result.yearlyHigh)}`,
      'Effective RPM': `${result.rpmLow.toFixed(2)} – ${result.rpmHigh.toFixed(2)}`,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Average monthly views</label>
            <input type="number" min="0" value={monthlyViews} onChange={e => setMonthlyViews(e.target.value)} placeholder="500000" className={inputClass} />
          </div>
          <OptionDropdown label="Niche" options={NICHES.map(n => ({ key: n.key, label: n.label }))} value={niche} onChange={setNiche} />
          <OptionDropdown label="Audience country tier" options={TIERS.map(t => ({ key: t.key, label: t.label }))} value={tier} onChange={setTier} />
          <div>
            <label className={labelClass}>Custom CPM Override (optional, USD)</label>
            <input type="number" min="0" value={customCpm} onChange={e => setCustomCpm(e.target.value)} placeholder="e.g. 8" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5 text-center">
              <div className="flex items-center justify-center gap-2 mb-1">
                <p className="text-sm text-muted">Estimated monthly revenue</p>
              </div>
              <p className="text-2xl font-bold text-[var(--fg)] tabular-nums">{fmtUsd(result.monthlyLow)} – {fmtUsd(result.monthlyHigh)}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-sm text-muted mb-1">Yearly estimate</p>
                <p className="text-sm font-bold text-[var(--fg)]">{fmtUsd(result.yearlyLow)} – {fmtUsd(result.yearlyHigh)}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-sm text-muted mb-1">Effective RPM</p>
                <p className="text-sm font-bold text-[var(--fg)]">${result.rpmLow.toFixed(2)} – ${result.rpmHigh.toFixed(2)}</p>
              </div>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-2">Low → High Estimate</p>
              <div className="h-2.5 rounded-full bg-[var(--surface-2)] overflow-hidden relative">
                <div className="h-full rounded-full" style={{ width: '100%', background: 'linear-gradient(90deg, rgba(255,0,0,0.25), rgba(255,0,0,0.9))' }} />
              </div>
              <div className="flex justify-between text-xs text-muted mt-1">
                <span>{fmtUsd(result.monthlyLow)}</span>
                <span>{fmtUsd(result.monthlyHigh)}</span>
              </div>
            </div>
            <p className="text-xs text-muted px-1">Illustrative industry-average estimate only, not a guarantee — actual AdSense RPM varies enormously by audience, ad density, seasonality, and channel monetization settings.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your monthly views and niche, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
