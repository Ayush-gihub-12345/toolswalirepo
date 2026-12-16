"use client";

import { useState, useMemo } from "react";

function fmt(n) {
  if (!Number.isFinite(n)) return "-";
  return n.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

const UNITS = [
  { value: "years", label: "Years", factor: 1 },
  { value: "months", label: "Months", factor: 1 / 12 },
  { value: "days", label: "Days", factor: 1 / 365 },
];

export default function SimpleInterest() {
  const [principal, setPrincipal] = useState("100000");
  const [rate, setRate] = useState("8");
  const [time, setTime] = useState("5");
  const [unit, setUnit] = useState("years");

  const result = useMemo(() => {
    const p = parseFloat(principal);
    const r = parseFloat(rate);
    const t = parseFloat(time);
    if (
      !Number.isFinite(p) ||
      !Number.isFinite(r) ||
      !Number.isFinite(t) ||
      p < 0 ||
      r < 0 ||
      t < 0
    )
      return null;

    const u = UNITS.find((x) => x.value === unit) || UNITS[0];
    const years = t * u.factor;
    const interest = (p * r * years) / 100;
    const total = p + interest;
    return {
      principal: p,
      rate: r,
      years,
      interest,
      total,
      unitLabel: u.label.toLowerCase(),
    };
  }, [principal, rate, time, unit]);

  return (
    <div className="grid gap-5">
      <div className="card p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="grid gap-2">
            <span className="text-sm font-semibold">Principal</span>
            <input
              type="number"
              className="input w-full tabular-nums"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
              inputMode="decimal"
              min="0"
            />
          </label>
          <label className="grid gap-2">
            <span className="text-sm font-semibold">Rate (% per year)</span>
            <input
              type="number"
              className="input w-full tabular-nums"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              inputMode="decimal"
              min="0"
            />
          </label>
          <label className="grid gap-2">
            <span className="text-sm font-semibold">Time</span>
            <input
              type="number"
              className="input w-full tabular-nums"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              inputMode="decimal"
              min="0"
            />
          </label>
          <label className="grid gap-2">
            <span className="text-sm font-semibold">Unit</span>
            <select
              className="input w-full"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
            >
              {UNITS.map((u) => (
                <option key={u.value} value={u.value}>
                  {u.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {!result && (
        <p className="text-muted card p-5 text-sm">
          Enter a positive principal, rate and time.
        </p>
      )}

      {result && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="card p-4">
              <p className="text-muted text-xs font-semibold uppercase tracking-wide">
                Interest
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-amber-600">
                {fmt(result.interest)}
              </p>
            </div>
            <div className="card p-4">
              <p className="text-muted text-xs font-semibold uppercase tracking-wide">
                Total
              </p>
              <p
                className="mt-1 text-3xl font-extrabold tabular-nums"
                style={{ color: "var(--tool)" }}
              >
                {fmt(result.total)}
              </p>
            </div>
            <div className="card p-4">
              <p className="text-muted text-xs font-semibold uppercase tracking-wide">
                Time in years
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums">
                {result.years.toFixed(2)}
              </p>
            </div>
          </div>

          <section className="card p-5" aria-live="polite">
            <p className="text-muted text-sm">
              Simple interest ={" "}
              <span className="font-semibold">P × R × T ÷ 100</span>
            </p>
            <p className="mt-1 text-sm">
              {fmt(result.principal)} × {result.rate}% ×{" "}
              {result.years.toFixed(2)} years ={" "}
              <span className="font-semibold">{fmt(result.interest)}</span>
            </p>
            <p className="text-muted mt-2 text-xs">
              Simple interest is calculated only on the original principal — it
              does not compound.
            </p>
          </section>
        </>
      )}
    </div>
  );
}
