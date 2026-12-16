"use client";

import { useState, useMemo } from "react";

const CATEGORIES = [
  {
    max: 18.5,
    label: "Underweight",
    color: "#3b82f6",
    advice: "Below the healthy range.",
  },
  {
    max: 25,
    label: "Normal weight",
    color: "#16a34a",
    advice: "In the healthy range.",
  },
  {
    max: 30,
    label: "Overweight",
    color: "#f59e0b",
    advice: "Above the healthy range.",
  },
  {
    max: Infinity,
    label: "Obese",
    color: "#dc2626",
    advice: "Well above the healthy range.",
  },
];

function categoryFor(bmi) {
  return (
    CATEGORIES.find((c) => bmi < c.max) || CATEGORIES[CATEGORIES.length - 1]
  );
}

export default function BmiCalculator() {
  const [unit, setUnit] = useState("metric");
  const [weight, setWeight] = useState("70");
  const [height, setHeight] = useState("175");
  const [heightFt, setHeightFt] = useState("5");
  const [heightIn, setHeightIn] = useState("9");

  const result = useMemo(() => {
    let kg, m;
    if (unit === "metric") {
      kg = parseFloat(weight);
      const cm = parseFloat(height);
      if (!Number.isFinite(kg) || !Number.isFinite(cm) || kg <= 0 || cm <= 0)
        return null;
      m = cm / 100;
    } else {
      kg = parseFloat(weight) * 0.453592;
      const ft = parseFloat(heightFt) || 0;
      const inch = parseFloat(heightIn) || 0;
      const totalIn = ft * 12 + inch;
      if (!Number.isFinite(kg) || kg <= 0 || totalIn <= 0) return null;
      m = totalIn * 0.0254;
    }
    const bmi = kg / (m * m);
    const cat = categoryFor(bmi);
    const healthyMin = 18.5 * m * m;
    const healthyMax = 24.9 * m * m;
    return { bmi, cat, healthyMin, healthyMax, kg, m };
  }, [unit, weight, height, heightFt, heightIn]);

  const displayWeight = (kg) =>
    unit === "metric"
      ? `${kg.toFixed(1)} kg`
      : `${(kg / 0.453592).toFixed(1)} lb`;

  return (
    <div className="grid gap-5">
      <div className="card p-5">
        <div className="mb-4 flex gap-2">
          <button
            onClick={() => setUnit("metric")}
            className={`rounded-md px-3 py-1.5 text-sm font-semibold ${
              unit === "metric"
                ? "bg-indigo-600 text-white"
                : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200"
            }`}
          >
            Metric (kg / cm)
          </button>
          <button
            onClick={() => setUnit("imperial")}
            className={`rounded-md px-3 py-1.5 text-sm font-semibold ${
              unit === "imperial"
                ? "bg-indigo-600 text-white"
                : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200"
            }`}
          >
            Imperial (lb / ft)
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2">
            <span className="text-sm font-semibold">
              Weight ({unit === "metric" ? "kg" : "lb"})
            </span>
            <input
              type="number"
              className="input w-full tabular-nums"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              inputMode="decimal"
            />
          </label>

          {unit === "metric" ? (
            <label className="grid gap-2">
              <span className="text-sm font-semibold">Height (cm)</span>
              <input
                type="number"
                className="input w-full tabular-nums"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                inputMode="decimal"
              />
            </label>
          ) : (
            <div className="grid gap-2">
              <span className="text-sm font-semibold">Height</span>
              <div className="flex gap-2">
                <label className="flex-1">
                  <input
                    type="number"
                    className="input w-full tabular-nums"
                    value={heightFt}
                    onChange={(e) => setHeightFt(e.target.value)}
                    inputMode="numeric"
                    placeholder="ft"
                  />
                </label>
                <label className="flex-1">
                  <input
                    type="number"
                    className="input w-full tabular-nums"
                    value={heightIn}
                    onChange={(e) => setHeightIn(e.target.value)}
                    inputMode="numeric"
                    placeholder="in"
                  />
                </label>
              </div>
              <span className="text-muted text-xs">feet / inches</span>
            </div>
          )}
        </div>
      </div>

      {!result && (
        <p className="text-muted card p-5 text-sm">
          Enter a positive weight and height to see the BMI.
        </p>
      )}

      {result && (
        <>
          <section className="card p-5 text-center" aria-live="polite">
            <p className="text-muted text-xs font-semibold uppercase tracking-wide">
              Your BMI
            </p>
            <p
              className="mt-1 text-5xl font-extrabold tabular-nums"
              style={{ color: result.cat.color }}
            >
              {result.bmi.toFixed(1)}
            </p>
            <p
              className="mt-2 text-lg font-semibold"
              style={{ color: result.cat.color }}
            >
              {result.cat.label}
            </p>
            <p className="text-muted mt-1 text-sm">{result.cat.advice}</p>
          </section>

          <section className="card p-5">
            <p className="text-muted text-xs font-semibold uppercase tracking-wide">
              Healthy weight for your height
            </p>
            <p className="mt-1 text-xl font-bold tabular-nums">
              {displayWeight(result.healthyMin)} –{" "}
              {displayWeight(result.healthyMax)}
            </p>
            <p className="text-muted mt-1 text-sm">BMI between 18.5 and 24.9</p>
          </section>

          <section className="card p-5">
            <p className="text-muted mb-2 text-xs font-semibold uppercase tracking-wide">
              BMI scale
            </p>
            <div className="flex h-3 w-full overflow-hidden rounded-full">
              {CATEGORIES.map((c, i) => (
                <div
                  key={c.label}
                  style={{
                    flex: 1,
                    background: c.color,
                    opacity: c.label === result.cat.label ? 1 : 0.35,
                  }}
                />
              ))}
            </div>
            <div className="mt-1 flex justify-between text-xs text-gray-500">
              <span>15</span>
              <span>18.5</span>
              <span>25</span>
              <span>30</span>
              <span>40+</span>
            </div>
          </section>

          <p className="text-muted text-xs">
            BMI is a rough guide and does not account for muscle, body fat or
            build. Talk to a doctor for a full picture.
          </p>
        </>
      )}
    </div>
  );
}
