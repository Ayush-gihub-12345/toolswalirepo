"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Panel, Segmented } from "./kit.jsx";
import { PERCENT_MODES, loanSchedule, num, percent } from "@/lib/qubit/calc.js";

// Percentage and loan calculators. Everything is worked out in this browser.

const fmt = (n, max = 6) =>
  Number.isFinite(n)
    ? Number(n.toPrecision(12)).toLocaleString(undefined, {
        maximumFractionDigits: max,
      })
    : "-";
const money = (n) =>
  Number.isFinite(n)
    ? n.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    : "-";

function NumberInput({ label, value, onChange, hint, suffix }) {
  return (
    <Field label={label} hint={hint}>
      <span className="relative block">
        <input
          className="input w-full tabular-nums"
          style={suffix ? { paddingInlineEnd: "2.5rem" } : undefined}
          inputMode="decimal"
          value={value}
          onChange={(e) =>
            onChange(e.target.value.replace(/[^0-9.,\-eE]/g, ""))
          }
          autoComplete="off"
        />
        {suffix && (
          <span className="text-muted pointer-events-none absolute inset-y-0 end-3 grid place-items-center text-sm font-semibold">
            {suffix}
          </span>
        )}
      </span>
    </Field>
  );
}

const LABELS = {
  of: ["Percent (X)", "Number (Y)", "What is X% of Y?"],
  is: ["Number (X)", "Total (Y)", "X is what percent of Y?"],
  change: ["From (X)", "To (Y)", "Percent change from X to Y"],
  plus: ["Percent (X)", "Number (Y)", "Y plus X%"],
  minus: ["Percent (X)", "Number (Y)", "Y minus X%"],
};

export function PercentageCalculator() {
  const [mode, setMode] = useState("of");
  const [a, setA] = useState("20");
  const [b, setB] = useState("150");
  const r = useMemo(() => percent(mode, num(a), num(b)), [mode, a, b]);
  const [la, lb, question] = LABELS[mode];
  const answer = r ? `${fmt(r.value)}${r.unit}` : "";
  return (
    <div className="grid gap-5">
      <Panel title="What do you want to work out?">
        <Segmented
          label="Kind of percentage"
          value={mode}
          onChange={setMode}
          options={PERCENT_MODES.map((m) => ({ value: m.id, label: m.label }))}
        />
      </Panel>
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberInput
          label={la}
          value={a}
          onChange={setA}
          suffix={
            mode === "of" || mode === "plus" || mode === "minus" ? "%" : ""
          }
        />
        <NumberInput label={lb} value={b} onChange={setB} />
      </div>
      <section className="card p-5" aria-live="polite">
        <p className="text-muted text-xs font-semibold uppercase tracking-wide">
          {question}
        </p>
        {r ? (
          <>
            <p
              className="mt-1 text-5xl font-extrabold tabular-nums"
              style={{ color: "var(--tool)" }}
            >
              {answer}
            </p>
            <p className="text-muted mt-2 text-sm">
              {r.text}
              {r.note && mode === "change" ? ` · ${r.note}` : ""}
            </p>
            <div className="mt-3">
              <CopyButton text={answer} label="Copy" />
            </div>
          </>
        ) : (
          <p className="text-muted mt-2 text-sm">
            {mode === "is"
              ? "Enter a total that is not zero."
              : mode === "change"
                ? "Enter a starting number that is not zero."
                : "Enter both numbers."}
          </p>
        )}
      </section>
    </div>
  );
}

export function EmiCalculator() {
  const [amount, setAmount] = useState("500000");
  const [rate, setRate] = useState("8.5");
  const [tenure, setTenure] = useState("20");
  const [unit, setUnit] = useState("years");
  const months = Math.round(num(tenure) * (unit === "years" ? 12 : 1));
  const principal = num(amount);
  const annual = num(rate);
  const plan = useMemo(
    () =>
      months > 0 &&
      months <= 600 &&
      principal > 0 &&
      annual >= 0 &&
      annual <= 100
        ? loanSchedule(principal, annual, months)
        : null,
    [principal, annual, months],
  );
  const share = plan ? (plan.totalInterest / plan.totalPayment) * 100 : 0;
  const summary = plan
    ? `Loan ${money(principal)} at ${annual}% for ${months} months\nEMI: ${money(plan.emi)}\nTotal interest: ${money(plan.totalInterest)}\nTotal payment: ${money(plan.totalPayment)}`
    : "";
  return (
    <div className="grid gap-5">
      <Panel title="Loan details">
        <div className="grid gap-4 sm:grid-cols-3">
          <NumberInput
            label="Loan amount"
            value={amount}
            onChange={setAmount}
          />
          <NumberInput
            label="Interest rate (per year)"
            value={rate}
            onChange={setRate}
            suffix="%"
          />
          <div className="grid gap-2">
            <NumberInput
              label="Loan term"
              value={tenure}
              onChange={setTenure}
            />
            <Segmented
              label="Term unit"
              value={unit}
              onChange={setUnit}
              options={[
                { value: "years", label: "Years" },
                { value: "months", label: "Months" },
              ]}
            />
          </div>
        </div>
      </Panel>
      {!plan ? (
        <p className="text-muted card p-5 text-sm">
          Enter an amount, a rate from 0 to 100% and a term of up to 50 years.
        </p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="card p-4">
              <p className="text-muted text-xs font-semibold uppercase tracking-wide">
                Monthly EMI
              </p>
              <p
                className="mt-1 text-3xl font-extrabold tabular-nums"
                style={{ color: "var(--tool)" }}
              >
                {money(plan.emi)}
              </p>
            </div>
            <div className="card p-4">
              <p className="text-muted text-xs font-semibold uppercase tracking-wide">
                Total interest
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums">
                {money(plan.totalInterest)}
              </p>
            </div>
            <div className="card p-4">
              <p className="text-muted text-xs font-semibold uppercase tracking-wide">
                Total payment
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums">
                {money(plan.totalPayment)}
              </p>
            </div>
          </div>
          <section className="card p-5">
            <div
              className="flex h-4 w-full overflow-hidden rounded-full"
              role="img"
              aria-label={`${share.toFixed(0)} percent of what you pay is interest`}
            >
              <div
                style={{ width: `${100 - share}%`, background: "var(--tool)" }}
              />
              <div style={{ width: `${share}%`, background: "#f59e0b" }} />
            </div>
            <p className="mt-2 flex flex-wrap gap-x-5 text-sm">
              <span>
                <span aria-hidden style={{ color: "var(--tool)" }}>
                  ●
                </span>{" "}
                Principal {(100 - share).toFixed(1)}%
              </span>
              <span>
                <span aria-hidden style={{ color: "#f59e0b" }}>
                  ●
                </span>{" "}
                Interest {share.toFixed(1)}%
              </span>
            </p>
          </section>
          <Panel title="Year by year">
            <div className="overflow-x-auto">
              <table className="w-full text-sm tabular-nums">
                <thead>
                  <tr className="text-muted text-left text-xs uppercase">
                    <th className="py-1 pe-3">Year</th>
                    <th className="pe-3 text-right">Principal paid</th>
                    <th className="pe-3 text-right">Interest paid</th>
                    <th className="text-right">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {plan.years.map((y) => (
                    <tr
                      key={y.year}
                      className="border-t border-[var(--border)]"
                    >
                      <td className="py-1 pe-3">{y.year}</td>
                      <td className="pe-3 text-right">{money(y.principal)}</td>
                      <td className="pe-3 text-right">{money(y.interest)}</td>
                      <td className="text-right">{money(y.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <details className="mt-3">
              <summary className="cursor-pointer text-sm font-semibold">
                Month by month
              </summary>
              <div className="mt-2 max-h-80 overflow-auto">
                <table className="w-full text-sm tabular-nums">
                  <thead>
                    <tr className="text-muted text-left text-xs uppercase">
                      <th className="py-1 pe-3">Month</th>
                      <th className="pe-3 text-right">Principal</th>
                      <th className="pe-3 text-right">Interest</th>
                      <th className="text-right">Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {plan.rows.map((x) => (
                      <tr key={x.n} className="border-t border-[var(--border)]">
                        <td className="py-1 pe-3">{x.n}</td>
                        <td className="pe-3 text-right">
                          {money(x.principal)}
                        </td>
                        <td className="pe-3 text-right">{money(x.interest)}</td>
                        <td className="text-right">{money(x.balance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </Panel>
          <div className="flex flex-wrap items-center gap-3">
            <CopyButton text={summary} label="Copy summary" />
            <p className="text-muted text-sm">
              Reducing-balance loan, interest worked out each month. Your bank's
              figure can differ a little (fees, rounding, dates).
            </p>
          </div>
        </>
      )}
    </div>
  );
}

export { default as ScientificCalculator } from "./calculators/scientific_calculator/scientific_calculator.jsx";
export { default as BasicCalculator } from "./calculators/basic_calculators/basic-calculator.jsx";
export { default as AgeCalculator } from "./calculators/basic_calculators/age-calculator.jsx";
export { default as UnitConverter } from "./calculators/basic_calculators/unit-converter.jsx";
export { default as BmiCalculator } from "./calculators/basic_calculators/bmi-calculator.jsx";
export { default as DiscountCalculator } from "./calculators/basic_calculators/discount-calculator.jsx";
export { default as TipCalculator } from "./calculators/basic_calculators/tip-calculator.jsx";
export { default as SimpleInterest } from "./calculators/basic_calculators/simple-interest.jsx";
