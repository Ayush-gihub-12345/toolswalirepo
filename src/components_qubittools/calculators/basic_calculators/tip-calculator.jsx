"use client";

import { useState, useMemo } from "react";

function fmt(n) {
  if (!Number.isFinite(n)) return "-";
  return n.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

const QUICK_TIPS = [5, 10, 15, 18, 20, 25];

export default function TipCalculator() {
  const [bill, setBill] = useState("1000");
  const [tipPct, setTipPct] = useState("15");
  const [people, setPeople] = useState("2");
  const [roundUp, setRoundUp] = useState(false);

  const result = useMemo(() => {
    const b = parseFloat(bill);
    const p = parseFloat(tipPct);
    const n = Math.max(1, parseInt(people, 10) || 1);
    if (!Number.isFinite(b) || !Number.isFinite(p) || b < 0 || p < 0)
      return null;

    const tip = b * (p / 100);
    let total = b + tip;
    if (roundUp) total = Math.ceil(total);
    const perPerson = total / n;
    const tipPerPerson = tip / n;

    return { bill: b, tip, total, perPerson, tipPerPerson, people: n, rate: p };
  }, [bill, tipPct, people, roundUp]);

  return (
    <div className="grid gap-5">
      <div className="card p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="grid gap-2">
            <span className="text-sm font-semibold">Bill amount</span>
            <input
              type="number"
              className="input w-full tabular-nums"
              value={bill}
              onChange={(e) => setBill(e.target.value)}
              inputMode="decimal"
              min="0"
            />
          </label>

          <div className="grid gap-2">
            <label className="grid gap-2">
              <span className="text-sm font-semibold">Tip (%)</span>
              <input
                type="number"
                className="input w-full tabular-nums"
                value={tipPct}
                onChange={(e) => setTipPct(e.target.value)}
                inputMode="decimal"
                min="0"
              />
            </label>
            <div className="flex flex-wrap gap-1">
              {QUICK_TIPS.map((t) => (
                <button
                  key={t}
                  onClick={() => setTipPct(String(t))}
                  className={`rounded-md px-2 py-1 text-xs font-semibold ${
                    parseFloat(tipPct) === t
                      ? "bg-indigo-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
                  }`}
                >
                  {t}%
                </button>
              ))}
            </div>
          </div>

          <label className="grid gap-2">
            <span className="text-sm font-semibold">Split between</span>
            <input
              type="number"
              className="input w-full tabular-nums"
              value={people}
              onChange={(e) => setPeople(e.target.value)}
              inputMode="numeric"
              min="1"
            />
            <span className="text-muted text-xs">people</span>
          </label>
        </div>

        <label className="mt-4 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={roundUp}
            onChange={(e) => setRoundUp(e.target.checked)}
            className="h-4 w-4"
          />
          Round total up to the nearest whole number
        </label>
      </div>

      {!result && (
        <p className="text-muted card p-5 text-sm">
          Enter a bill amount and a tip percentage.
        </p>
      )}

      {result && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="card p-4">
              <p className="text-muted text-xs font-semibold uppercase tracking-wide">
                Tip
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-amber-600">
                {fmt(result.tip)}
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
                Per person
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums">
                {fmt(result.perPerson)}
              </p>
              <p className="text-muted text-xs">({result.people} people)</p>
            </div>
          </div>

          <section className="card p-5" aria-live="polite">
            <p className="text-muted text-sm">
              Bill <span className="font-semibold">{fmt(result.bill)}</span> +
              tip {result.rate}% ={" "}
              <span className="font-semibold">{fmt(result.total)}</span>.
              {result.people > 1 && (
                <>
                  {" "}
                  Each person pays{" "}
                  <span className="font-semibold">
                    {fmt(result.perPerson)}
                  </span>{" "}
                  (including tip of {fmt(result.tipPerPerson)}).
                </>
              )}
            </p>
          </section>
        </>
      )}
    </div>
  );
}
