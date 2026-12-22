import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { SplitBar } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { distance: '10', hours: '0', minutes: '52', seconds: '30' };

function toSeconds(str) {
  const parts = String(str).split(':').map(Number);
  return parts.reduce((acc, v) => acc * 60 + v, 0);
}

function computePace({ distance, hours, minutes, seconds }) {
  const dist = Number(distance) || 0;
  const totalSec = (Number(hours) || 0) * 3600 + (Number(minutes) || 0) * 60 + (Number(seconds) || 0);
  if (dist <= 0 || totalSec <= 0) return { error: 'Enter distance and time.' };
  const secPerKm = totalSec / dist;
  const fmtPace = (s) => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
  const proj = (d) => {
    const t = secPerKm * d;
    const hh = Math.floor(t / 3600);
    const mm = Math.floor((t % 3600) / 60);
    const ss = Math.round(t % 60);
    return (hh > 0 ? hh + ':' : '') + String(mm).padStart(hh > 0 ? 2 : 1, '0') + ':' + String(ss).padStart(2, '0');
  };
  return { paceKm: fmtPace(secPerKm), paceMile: fmtPace(secPerKm * 1.609344), speed: (dist / (totalSec / 3600)).toFixed(2), p5k: proj(5), p10k: proj(10), half: proj(21.0975), full: proj(42.195) };
}

export default function PaceCalculator({ onResult, initialInputs, resultActions }) {
  const [distance, setDistance] = useState(initialInputs?.distance ?? '');
  const [hours, setHours] = useState(initialInputs?.hours ?? '');
  const [minutes, setMinutes] = useState(initialInputs?.minutes ?? '');
  const [seconds, setSeconds] = useState(initialInputs?.seconds ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ distance, hours, minutes, seconds });
  const handleCalculate = () => calculate(() => computePace(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setDistance(SAMPLE.distance); setHours(SAMPLE.hours); setMinutes(SAMPLE.minutes); setSeconds(SAMPLE.seconds);
    calculate(() => computePace(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computePace({ distance: initialInputs.distance ?? '', hours: initialInputs.hours ?? '', minutes: initialInputs.minutes ?? '', seconds: initialInputs.seconds ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Pace per KM': `${result.paceKm} /km`,
      'Pace per Mile': `${result.paceMile} /mi`,
      'Speed': `${result.speed} km/h`,
      '5K Projection': result.p5k,
      '10K Projection': result.p10k,
      'Half Marathon': result.half,
      'Marathon': result.full,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Distance (km)</label>
            <input type="number" value={distance} onChange={e => setDistance(e.target.value)} placeholder="10" className={inputClass} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>Hours</label>
              <input type="number" value={hours} onChange={e => setHours(e.target.value)} placeholder="0" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Minutes</label>
              <input type="number" value={minutes} onChange={e => setMinutes(e.target.value)} placeholder="52" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Seconds</label>
              <input type="number" value={seconds} onChange={e => setSeconds(e.target.value)} placeholder="30" className={inputClass} />
            </div>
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
              <p className="mb-1 text-sm text-muted">Pace per KM</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.paceKm} <span className="text-base font-normal text-muted">/km</span></p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Pace per mile</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.paceMile} /mi</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Speed</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.speed} km/h</p>
              </div>
            </div>
            <div className="space-y-2">
              {[
                ['5K Projection', result.p5k],
                ['10K Projection', result.p10k],
                ['Half Marathon', result.half],
                ['Marathon', result.full],
              ].map(([label, val]) => (
                <div key={label} className="rounded-xl bg-[var(--surface-2)] p-4 flex items-center justify-between">
                  <p className="text-xs text-muted">{label}</p>
                  <p className="text-sm font-bold text-[var(--fg)]">{val}</p>
                </div>
              ))}
            </div>
            <SplitBar
              title="Race time projections (minutes)"
              unit=" min"
              segments={[
                { label: '5K', value: toSeconds(result.p5k) / 60, color: '#3b82f6' },
                { label: '10K', value: toSeconds(result.p10k) / 60, color: '#10b981' },
                { label: 'Half', value: toSeconds(result.half) / 60, color: '#f59e0b' },
                { label: 'Full', value: toSeconds(result.full) / 60, color: '#ef4444' },
              ]}
            />
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your details, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
