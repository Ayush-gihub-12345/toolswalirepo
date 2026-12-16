"use client";

import { useState, useMemo } from "react";

/* ------------------------------------------------------------------ */
/*  Conversion tables — factor to base unit                            */
/* ------------------------------------------------------------------ */
const GROUPS = {
  Length: {
    base: "m",
    units: {
      "Millimeter (mm)": 0.001,
      "Centimeter (cm)": 0.01,
      "Meter (m)": 1,
      "Kilometer (km)": 1000,
      "Inch (in)": 0.0254,
      "Foot (ft)": 0.3048,
      "Yard (yd)": 0.9144,
      "Mile (mi)": 1609.344,
      "Nautical mile (nmi)": 1852,
    },
  },
  Weight: {
    base: "kg",
    units: {
      "Milligram (mg)": 0.000001,
      "Gram (g)": 0.001,
      "Kilogram (kg)": 1,
      "Metric ton (t)": 1000,
      "Ounce (oz)": 0.0283495,
      "Pound (lb)": 0.453592,
      "Stone (st)": 6.35029,
    },
  },
  Temperature: {
    base: "C",
    special: true,
    units: {
      "Celsius (°C)": "C",
      "Fahrenheit (°F)": "F",
      "Kelvin (K)": "K",
    },
  },
  Area: {
    base: "m²",
    units: {
      "Square millimeter (mm²)": 0.000001,
      "Square centimeter (cm²)": 0.0001,
      "Square meter (m²)": 1,
      "Square kilometer (km²)": 1000000,
      "Square inch (in²)": 0.00064516,
      "Square foot (ft²)": 0.092903,
      "Square yard (yd²)": 0.836127,
      Acre: 4046.86,
      "Hectare (ha)": 10000,
    },
  },
  Volume: {
    base: "L",
    units: {
      "Milliliter (mL)": 0.001,
      "Liter (L)": 1,
      "Cubic meter (m³)": 1000,
      "Teaspoon (tsp)": 0.00492892,
      "Tablespoon (tbsp)": 0.0147868,
      "Fluid ounce (fl oz)": 0.0295735,
      Cup: 0.236588,
      "Pint (pt)": 0.473176,
      "Quart (qt)": 0.946353,
      "Gallon (gal)": 3.78541,
    },
  },
  Speed: {
    base: "m/s",
    units: {
      "Meter/second (m/s)": 1,
      "Kilometer/hour (km/h)": 0.277778,
      "Mile/hour (mph)": 0.44704,
      "Knot (kn)": 0.514444,
      "Foot/second (ft/s)": 0.3048,
    },
  },
  Time: {
    base: "s",
    units: {
      "Millisecond (ms)": 0.001,
      "Second (s)": 1,
      "Minute (min)": 60,
      "Hour (h)": 3600,
      "Day (d)": 86400,
      "Week (wk)": 604800,
      "Month (30d)": 2592000,
      "Year (365d)": 31536000,
    },
  },
  Data: {
    base: "B",
    units: {
      "Bit (b)": 0.125,
      "Byte (B)": 1,
      "Kilobyte (KB)": 1024,
      "Megabyte (MB)": 1048576,
      "Gigabyte (GB)": 1073741824,
      "Terabyte (TB)": 1099511627776,
    },
  },
};

/* ------------------------------------------------------------------ */
/*  Convert temperature between C / F / K                              */
/* ------------------------------------------------------------------ */
function convertTemp(value, from, to) {
  let c;
  if (from === "C") c = value;
  else if (from === "F") c = ((value - 32) * 5) / 9;
  else c = value - 273.15;

  if (to === "C") return c;
  if (to === "F") return (c * 9) / 5 + 32;
  return c + 273.15;
}

/* ------------------------------------------------------------------ */
/*  Format a number nicely                                             */
/* ------------------------------------------------------------------ */
function fmt(n) {
  if (!Number.isFinite(n)) return "-";
  if (n === 0) return "0";
  const abs = Math.abs(n);
  if (abs >= 1e12 || abs < 1e-6) return n.toExponential(6);
  const rounded = Math.round(n * 1e10) / 1e10;
  return rounded.toLocaleString(undefined, { maximumFractionDigits: 10 });
}

/* ------------------------------------------------------------------ */
/*  Component                                                           */
/* ------------------------------------------------------------------ */
export default function UnitConverter() {
  const [group, setGroup] = useState("Length");
  const [fromUnit, setFromUnit] = useState("Meter (m)");
  const [toUnit, setToUnit] = useState("Foot (ft)");
  const [value, setValue] = useState("1");

  const config = GROUPS[group];
  const units = Object.keys(config.units);

  const handleGroup = (g) => {
    setGroup(g);
    const list = Object.keys(GROUPS[g].units);
    setFromUnit(list[0]);
    setToUnit(list[1] || list[0]);
  };

  const result = useMemo(() => {
    const v = parseFloat(value);
    if (!Number.isFinite(v)) return null;
    if (config.special) {
      return convertTemp(v, config.units[fromUnit], config.units[toUnit]);
    }
    const fromFactor = config.units[fromUnit];
    const toFactor = config.units[toUnit];
    return (v * fromFactor) / toFactor;
  }, [value, fromUnit, toUnit, config]);

  const swap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  return (
    <div className="grid gap-5">
      <div className="card p-5">
        <label className="grid gap-2">
          <span className="text-sm font-semibold">Type of measurement</span>
          <select
            className="input w-full"
            value={group}
            onChange={(e) => handleGroup(e.target.value)}
          >
            {Object.keys(GROUPS).map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
        <div className="card p-4">
          <label className="grid gap-2">
            <span className="text-muted text-xs font-semibold uppercase tracking-wide">
              From
            </span>
            <select
              className="input w-full"
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
            >
              {units.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </label>
          <input
            type="number"
            className="input mt-3 w-full text-lg tabular-nums"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            inputMode="decimal"
            placeholder="0"
          />
        </div>

        <button
          onClick={swap}
          className="rounded-full bg-gray-200 px-3 py-2 text-sm font-semibold hover:bg-gray-300 dark:bg-gray-700 dark:text-white self-center sm:self-end"
          title="Swap"
        >
          ⇄
        </button>

        <div className="card p-4">
          <label className="grid gap-2">
            <span className="text-muted text-xs font-semibold uppercase tracking-wide">
              To
            </span>
            <select
              className="input w-full"
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
            >
              {units.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </label>
          <div
            className="mt-3 truncate text-lg font-bold tabular-nums"
            style={{ color: "var(--tool)" }}
          >
            {result !== null ? fmt(result) : "-"}
          </div>
        </div>
      </div>

      {result !== null && (
        <section className="card p-5 text-center" aria-live="polite">
          <p className="text-muted text-sm">
            {fmt(parseFloat(value))} {fromUnit} =
          </p>
          <p
            className="mt-1 text-3xl font-extrabold tabular-nums"
            style={{ color: "var(--tool)" }}
          >
            {fmt(result)} {toUnit}
          </p>
        </section>
      )}
    </div>
  );
}
