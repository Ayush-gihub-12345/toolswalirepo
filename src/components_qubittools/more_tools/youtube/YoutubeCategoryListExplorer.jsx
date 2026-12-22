import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { callWorkerBackend } from '../lib/worker-backend.js';

const COUNTRIES = [
  { key: 'US', label: 'United States' }, { key: 'GB', label: 'United Kingdom' },
  { key: 'CA', label: 'Canada' }, { key: 'AU', label: 'Australia' },
  { key: 'IN', label: 'India' }, { key: 'DE', label: 'Germany' },
  { key: 'FR', label: 'France' }, { key: 'JP', label: 'Japan' },
  { key: 'BR', label: 'Brazil' }, { key: 'KR', label: 'South Korea' },
];

const SAMPLE = { region: 'US' };

async function computeCategories({ region }) {
  const { ok, status, data } = await callWorkerBackend('youtube-category-list-explorer', 'default', { region: region || 'US' });
  if (!ok) {
    const message = data?.error?.message || data?.error;
    return { error: message || `Request failed with status ${status}.` };
  }

  const items = Array.isArray(data?.items) ? data.items : [];
  const assignable = items.filter(item => item?.snippet?.assignable);
  if (assignable.length === 0) return { error: 'No assignable categories found for that region.' };

  return {
    region,
    categories: assignable
      .map(item => ({ id: item.id, name: item.snippet?.title || 'Unknown' }))
      .sort((a, b) => Number(a.id) - Number(b.id)),
  };
}

export default function YoutubeCategoryListExplorer({ onResult, initialInputs, resultActions }) {
  const [region, setRegion] = useState(initialInputs?.region || 'US');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ region });
  const handleCalculate = () => calculate(() => computeCategories(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setRegion(SAMPLE.region);
    calculate(() => computeCategories(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeCategories({ region: initialInputs.region || 'US' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      Region: result.region,
      Categories: result.categories.map(c => `${c.name} (${c.id})`).join(', '),
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Country" options={COUNTRIES} value={region} onChange={setRegion} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-2">
            <p className="text-xs text-muted px-1 mb-2">{result.categories.length} assignable categories for {COUNTRIES.find(c => c.key === result.region)?.label || result.region}</p>
            {result.categories.map(cat => (
              <div key={cat.id} className="rounded-lg bg-[var(--surface-2)] px-4 py-2.5 flex items-center justify-between">
                <span className="text-sm text-[var(--fg)]">{cat.name}</span>
                <span className="text-xs font-mono text-muted bg-[var(--surface)] border border-[var(--line)] rounded-full px-2 py-0.5">ID {cat.id}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Choose a country, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
