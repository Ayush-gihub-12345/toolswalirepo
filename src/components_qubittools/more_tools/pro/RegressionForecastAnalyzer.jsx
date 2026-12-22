import React, { useEffect, useState } from 'react';
import { Blank } from "../icons.jsx";
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { PRO_ACCENT, inputClass, labelClass, textareaClass, StatCard, EmptyPanel } from './shared.jsx';

const DEGREE_OPTIONS = [
  { key: 'linear', label: 'Linear (y = mx + b)' },
  { key: 'quadratic', label: 'Quadratic (y = ax² + bx + c)' },
];

const SAMPLE = {
  points: '1,4.8\n2,7.1\n3,9.4\n4,11.9\n5,14.2\n6,16.5\n7,19.1\n8,21.3',
  degree: 'linear',
  forecastSteps: '3',
};

function parsePoints(raw) {
  const lines = String(raw || '').split('\n').map(l => l.trim()).filter(Boolean);
  const points = [];
  const skipped = [];
  for (const line of lines) {
    const parts = line.split(',').map(p => p.trim());
    if (parts.length !== 2) { skipped.push(line); continue; }
    const x = Number(parts[0]);
    const y = Number(parts[1]);
    if (!isFinite(x) || !isFinite(y)) { skipped.push(line); continue; }
    points.push({ x, y });
  }
  return { points, skipped };
}

/** Solve a 3x3 linear system via Gaussian elimination with partial pivoting. */
function solve3x3(A, b) {
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < 3; col++) {
    let maxRow = col;
    for (let r = col + 1; r < 3; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[maxRow][col])) maxRow = r;
    }
    if (Math.abs(M[maxRow][col]) < 1e-10) return null;
    [M[col], M[maxRow]] = [M[maxRow], M[col]];
    for (let r = 0; r < 3; r++) {
      if (r === col) continue;
      const factor = M[r][col] / M[col][col];
      for (let c = col; c < 4; c++) M[r][c] -= factor * M[col][c];
    }
  }
  return [M[0][3] / M[0][0], M[1][3] / M[1][1], M[2][3] / M[2][2]];
}

function fitLinear(points) {
  const n = points.length;
  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
  for (const { x, y } of points) { sumX += x; sumY += y; sumXY += x * y; sumX2 += x * x; }
  const denom = n * sumX2 - sumX * sumX;
  if (Math.abs(denom) < 1e-10) return null;
  const m = (n * sumXY - sumX * sumY) / denom;
  const b = (sumY - m * sumX) / n;
  return { predict: x => m * x + b, coeffs: { m, b }, equation: `y = ${m.toFixed(4)}x + ${b.toFixed(4)}`, df: n - 2 };
}

function fitQuadratic(points) {
  const n = points.length;
  let Sx0 = n, Sx1 = 0, Sx2 = 0, Sx3 = 0, Sx4 = 0, Sy = 0, Sxy = 0, Sx2y = 0;
  for (const { x, y } of points) {
    const x2 = x * x, x3 = x2 * x, x4 = x3 * x;
    Sx1 += x; Sx2 += x2; Sx3 += x3; Sx4 += x4;
    Sy += y; Sxy += x * y; Sx2y += x2 * y;
  }
  const solved = solve3x3(
    [[Sx4, Sx3, Sx2], [Sx3, Sx2, Sx1], [Sx2, Sx1, Sx0]],
    [Sx2y, Sxy, Sy],
  );
  if (!solved) return null;
  const [a, b, c] = solved;
  return {
    predict: x => a * x * x + b * x + c,
    coeffs: { a, b, c },
    equation: `y = ${a.toFixed(4)}x² + ${b.toFixed(4)}x + ${c.toFixed(4)}`,
    df: n - 3,
  };
}

function runRegression({ points: rawPoints, degree, forecastSteps }) {
  const { points, skipped } = parsePoints(rawPoints);
  const minPoints = degree === 'quadratic' ? 4 : 3;
  if (points.length < minPoints) {
    return { error: `Enter at least ${minPoints} valid "x,y" data points (one per line).` };
  }

  const model = degree === 'quadratic' ? fitQuadratic(points) : fitLinear(points);
  if (!model || model.df <= 0) return { error: 'Could not fit a model to this data — check for duplicate or degenerate x values.' };

  const meanY = points.reduce((s, p) => s + p.y, 0) / points.length;
  let ssTot = 0, ssRes = 0;
  for (const { x, y } of points) {
    const pred = model.predict(x);
    ssTot += (y - meanY) ** 2;
    ssRes += (y - pred) ** 2;
  }
  const r2 = ssTot > 0 ? 1 - ssRes / ssTot : 1;
  const se = Math.sqrt(Math.max(0, ssRes) / model.df);
  const margin = 1.96 * se; // normal approximation, not exact Student's t

  const xs = points.map(p => p.x).sort((a, b) => a - b);
  const minX = xs[0], maxX = xs[xs.length - 1];
  const step = points.length > 1 ? (maxX - minX) / (points.length - 1) || 1 : 1;
  const steps = Math.max(0, Math.min(50, Math.round(Number(forecastSteps) || 0)));
  const forecast = [];
  for (let k = 1; k <= steps; k++) {
    const x = maxX + step * k;
    const y = model.predict(x);
    forecast.push({ x, y, low: y - margin, high: y + margin });
  }

  return {
    n: points.length, skipped, equation: model.equation, r2, se, margin, forecast, degree,
  };
}

export default function RegressionForecastAnalyzer({ onResult, initialInputs, resultActions }) {
  const [points, setPoints] = useState(initialInputs?.points ?? '');
  const [degree, setDegree] = useState(initialInputs?.degree || 'linear');
  const [forecastSteps, setForecastSteps] = useState(initialInputs?.forecastSteps ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ points, degree, forecastSteps });
  const handleCalculate = () => calculate(() => runRegression(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setPoints(SAMPLE.points); setDegree(SAMPLE.degree); setForecastSteps(SAMPLE.forecastSteps);
    calculate(() => runRegression(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => runRegression({ points: initialInputs.points ?? '', degree: initialInputs.degree || 'linear', forecastSteps: initialInputs.forecastSteps ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      Equation: result.equation,
      'R² (fit quality)': result.r2.toFixed(4),
      'Standard Error': result.se.toFixed(3),
      'Data Points Used': String(result.n),
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Data Points (one "x,y" pair per line)</label>
            <textarea value={points} onChange={e => setPoints(e.target.value)} placeholder={'1,4.8\n2,7.1\n3,9.4'} className={textareaClass} />
          </div>
          <OptionDropdown label="Model" options={DEGREE_OPTIONS} value={degree} onChange={setDegree} />
          <div>
            <label className={labelClass}>Forecast steps beyond last x</label>
            <input type="number" min="0" max="50" value={forecastSteps} onChange={e => setForecastSteps(e.target.value)} placeholder="3" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Fitted equation</p>
              <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.equation}</p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <StatCard icon={Blank} label="R² (fit quality)" value={result.r2.toFixed(3)} tone={result.r2 > 0.8 ? '#10B981' : result.r2 > 0.5 ? '#F59E0B' : '#EF4444'} />
              <StatCard icon={Blank} label="Standard error" value={result.se.toFixed(2)} tone={PRO_ACCENT} />
              <StatCard icon={Blank} label="Data points" value={String(result.n)} tone={PRO_ACCENT} />
            </div>

            {result.skipped.length > 0 && (
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-3 text-xs text-amber-700 dark:text-amber-400">
                Skipped {result.skipped.length} unparseable line{result.skipped.length === 1 ? '' : 's'}: {result.skipped.slice(0, 3).join(' · ')}{result.skipped.length > 3 ? '…' : ''}
              </div>
            )}

            {result.forecast.length > 0 && (
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-sm text-muted mb-3">Forecast (± 95% interval, normal approx.)</p>
                <div className="space-y-1.5">
                  {result.forecast.map((f, i) => (
                    <div key={i} className="flex items-center justify-between text-xs">
                      <span className="text-muted">x = {f.x.toFixed(2)}</span>
                      <span className="tabular-nums text-[var(--fg)]">
                        {f.y.toFixed(2)} <span className="text-muted">({f.low.toFixed(2)} – {f.high.toFixed(2)})</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <p className="text-xs text-muted px-1">
              Fitted by ordinary least squares{result.degree === 'quadratic' ? ' (normal equations solved via Gaussian elimination)' : ''}.
              R² of 1.0 is a perfect fit; the interval uses a normal approximation (z = 1.96), not exact Student's t critical values.
            </p>
          </div>
        ) : (
          <EmptyPanel icon={Blank} message={result?.error || 'Paste your data points, then click Calculate.'} />
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
