"use client";

import { useState, useMemo } from "react";

function fmt(n) {
  if (!Number.isFinite(n)) return "-";
  return n.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function DiscountCalculator() {
  const [price, setPrice] = useState("1000");
  const [discount, setDiscount] = useState("20");
  const [extra, setExtra] = useState("0");

  const result = useMemo(() => {
    const p = parseFloat(price);
    const d1 = parseFloat(discount);
    const d2 = parseFloat(extra) || 0;
    if (
      !Number.isFinite(p) ||
      !Number.isFinite(d1) ||
      p < 0 ||
      d1 < 0 ||
      d1 > 100 ||
      d2 < 0 ||
      d2 > 100
    )
      return null;

    const afterFirst = p * (1 - d1 / 100);
    const final = afterFirst * (1 - d2 / 100);
    const saved = p - final;
    const effective = p > 0 ? (saved / p) * 100 : 0;
    return { original: p, final, saved, effective, afterFirst };
  }, [price, discount, extra]);

  return (
    <div className="grid gap-5">
      <div className="card p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="grid gap-2">
            <span className="text-sm font-semibold">Original price</span>
            <input
              type="number"
              className="input w-full tabular-nums"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              inputMode="decimal"
              min="0"
            />
          </label>
          <label className="grid gap-2">
            <span className="text-sm font-semibold">Discount (%)</span>
            <input
              type="number"
              className="input w-full tabular-nums"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              inputMode="decimal"
              min="0"
              max="100"
            />
          </label>
          <label className="grid gap-2">
            <span className="text-sm font-semibold">Extra discount (%)</span>
            <input
              type="number"
              className="input w-full tabular-nums"
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
              inputMode="decimal"
              min="0"
              max="100"
            />
            <span className="text-muted text-xs">
              Optional — applied after the first
            </span>
          </label>
        </div>
      </div>

      {!result && (
        <p className="text-muted card p-5 text-sm">
          Enter a price and a discount from 0 to 100%.
        </p>
      )}

      {result && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="card p-4">
              <p className="text-muted text-xs font-semibold uppercase tracking-wide">
                You pay
              </p>
              <p
                className="mt-1 text-3xl font-extrabold tabular-nums"
                style={{ color: "var(--tool)" }}
              >
                {fmt(result.final)}
              </p>
            </div>
            <div className="card p-4">
              <p className="text-muted text-xs font-semibold uppercase tracking-wide">
                You save
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-emerald-600">
                {fmt(result.saved)}
              </p>
            </div>
            <div className="card p-4">
              <p className="text-muted text-xs font-semibold uppercase tracking-wide">
                Effective discount
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums">
                {result.effective.toFixed(2)}%
              </p>
            </div>
          </div>

          <section className="card p-5" aria-live="polite">
            <p className="text-muted text-sm">
              Original{" "}
              <span className="font-semibold">{fmt(result.original)}</span>
              {" · "}
              after {parseFloat(discount)}% off{" "}
              <span className="font-semibold">{fmt(result.afterFirst)}</span>
            </p>
            <p className="mt-1 text-sm">
              After the extra {parseFloat(extra) || 0}%:{" "}
              <span className="font-semibold">{fmt(result.final)}</span>
            </p>
            <p className="text-muted mt-2 text-xs">
              Stacked discounts multiply: {parseFloat(discount)}% then{" "}
              {parseFloat(extra) || 0}% is not the same as{" "}
              {parseFloat(discount) + (parseFloat(extra) || 0)}%.
            </p>
          </section>
        </>
      )}
    </div>
  );
}
