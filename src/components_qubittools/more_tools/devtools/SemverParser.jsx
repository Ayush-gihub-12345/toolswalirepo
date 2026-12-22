import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass } from '../ui/field-styles.js';

const SAMPLE = { version: '2.14.3-beta.1+build.5' };

const SEMVER_RE = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z-.]+))?(?:\+([0-9A-Za-z-.]+))?$/;

function computeSemver({ version }) {
  const v = version.trim();
  if (!v) return { error: 'Enter a version string.' };
  const match = v.match(SEMVER_RE);
  if (!match) return { error: 'That is not a valid semantic version (expected MAJOR.MINOR.PATCH, e.g. 1.2.3).' };
  const [, major, minor, patch, prerelease, build] = match;
  return { major, minor, patch, prerelease: prerelease || null, build: build || null, isPrerelease: !!prerelease };
}

export default function SemverParser({ onResult, initialInputs, resultActions }) {
  const [version, setVersion] = useState(initialInputs?.version ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeSemver({ version }));
  const handleEnter = e => { if (e.key === 'Enter') handleCalculate(); };
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setVersion(SAMPLE.version);
    calculate(() => computeSemver(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeSemver({ version: initialInputs.version ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ version }, { Major: result.major, Minor: result.minor, Patch: result.patch, Prerelease: result.prerelease || 'None', Build: result.build || 'None' });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <input type="text" value={version} onChange={e => setVersion(e.target.value)} onKeyDown={handleEnter} placeholder="2.14.3-beta.1+build.5" className={`${inputClass} font-mono`} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Major</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.major}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Minor</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.minor}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Patch</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.patch}</p>
              </div>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="mb-1 text-sm text-muted">Prerelease / build</p>
              <p className="text-sm text-[var(--fg)] tabular-nums">Prerelease: {result.prerelease || 'none'}</p>
              <p className="text-sm text-[var(--fg)] tabular-nums">Build: {result.build || 'none'}</p>
              {result.isPrerelease && <p className="text-xs text-amber-500 mt-1">This is a pre-release version.</p>}
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a version, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
