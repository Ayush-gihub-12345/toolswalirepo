"use client";

import { useMemo, useState } from "react";
import Icon from "@/components/Icon";
import {
  CopyButton,
  ErrorNote,
  Field,
  Panel,
  ResultCard,
  Segmented,
} from "../../kit.jsx";
import {
  bayesBinary,
  bayesMulti,
  bayesToCsv,
  bayesToJson,
  fmtPct,
  fmtNum,
} from "@/lib/qubit/stats.js";

// Bayes' theorem calculator. Two modes: a binary A/¬A question, or many hypotheses.
// Everything runs in this browser: nothing is uploaded.

const Note = ({ children }) => <p className="text-muted text-xs">{children}</p>;
const MODES = [
  { value: "binary", label: "Two outcomes" },
  { value: "multi", label: "Many hypotheses" },
];

const SAMPLES = [
  {
    label: "Medical test (5% prevalence)",
    values: { prior: 5, sensitivity: 95, fpr: 10 },
  },
  {
    label: "Rare condition (1%)",
    values: { prior: 1, sensitivity: 99, fpr: 5 },
  },
  {
    label: "Spam filter (40% spam)",
    values: { prior: 40, sensitivity: 90, fpr: 2 },
  },
];

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const fmtRatio = (x) =>
  x === Infinity ? "∞" : Number.isFinite(x) ? fmtNum(x, 3) : "–";

// 2x2 count table, out of a fixed base, showing the base-rate fallacy in numbers.
function BaseRateTable({ counts, base }) {
  const n = (x) => Math.round(x).toLocaleString();
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left">
            <th className="py-1 pr-3 font-semibold">Out of {n(base)} people</th>
            <th className="py-1 pr-3 text-right font-semibold">Evidence (B)</th>
            <th className="py-1 pr-3 text-right font-semibold">
              No evidence (¬B)
            </th>
            <th className="py-1 text-right font-semibold">Total</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          <tr className="border-t border-[var(--line)]">
            <td className="py-1 pr-3 font-semibold">A</td>
            <td className="py-1 pr-3 text-right">{n(counts.truePos)}</td>
            <td className="py-1 pr-3 text-right">{n(counts.falseNeg)}</td>
            <td className="py-1 text-right">{n(counts.haveA)}</td>
          </tr>
          <tr className="border-t border-[var(--line)]">
            <td className="py-1 pr-3 font-semibold">¬A</td>
            <td className="py-1 pr-3 text-right">{n(counts.falsePos)}</td>
            <td className="py-1 pr-3 text-right">{n(counts.trueNeg)}</td>
            <td className="py-1 text-right">{n(counts.notA)}</td>
          </tr>
          <tr className="border-t border-[var(--line)] font-semibold">
            <td className="py-1 pr-3">Total</td>
            <td className="py-1 pr-3 text-right">{n(counts.testPos)}</td>
            <td className="py-1 pr-3 text-right">{n(counts.testNeg)}</td>
            <td className="py-1 text-right">{n(base)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

/** What was typed, from 0 to 100; an emptied box stays empty. */
const typed = (v) => (v === "" ? "" : clamp(Number(v) || 0, 0, 100));

export function BayesTheoremCalculator() {
  const [mode, setMode] = useState("binary");
  const [prior, setPrior] = useState(5);
  const [sensitivity, setSensitivity] = useState(95);
  const [fpr, setFpr] = useState(10);
  const [hypotheses, setHypotheses] = useState([
    { name: "H1", prior: 50, likelihood: 80 },
    { name: "H2", prior: 30, likelihood: 50 },
    { name: "H3", prior: 20, likelihood: 20 },
  ]);
  const [exported, setExported] = useState(null);

  const binary = useMemo(() => {
    try {
      return {
        ok: true,
        data: bayesBinary(prior / 100, sensitivity / 100, fpr / 100),
      };
    } catch (e) {
      return { ok: false, error: String(e.message || e) };
    }
  }, [prior, sensitivity, fpr]);

  const multi = useMemo(() => {
    try {
      const hs = hypotheses.map((h) => ({
        name: h.name,
        prior: (Number(h.prior) || 0) / 100,
        likelihood: (Number(h.likelihood) || 0) / 100,
      }));
      return { ok: true, data: bayesMulti(hs) };
    } catch (e) {
      return { ok: false, error: String(e.message || e) };
    }
  }, [hypotheses]);

  const updateHyp = (i, key, val) => {
    setHypotheses((list) =>
      list.map((h, k) => (k === i ? { ...h, [key]: val } : h)),
    );
    setExported(null);
  };
  const addHyp = () => {
    setHypotheses((list) => [
      ...list,
      { name: `H${list.length + 1}`, prior: 0, likelihood: 50 },
    ]);
    setExported(null);
  };
  const removeHyp = (i) => {
    setHypotheses((list) => list.filter((_, k) => k !== i));
    setExported(null);
  };

  const loadSample = (sample) => {
    setPrior(sample.values.prior);
    setSensitivity(sample.values.sensitivity);
    setFpr(sample.values.fpr);
    setExported(null);
  };

  const download = (format) => {
    try {
      const payload =
        mode === "binary"
          ? binary.ok
            ? binary.data
            : null
          : multi.ok
            ? multi.data
            : null;
      if (!payload)
        throw new Error("Nothing to download yet: fix the inputs first.");
      const body =
        format === "csv"
          ? bayesToCsv(payload, mode)
          : bayesToJson(payload, mode);
      const mime = format === "csv" ? "text/csv" : "application/json";
      setExported({
        blob: new Blob([body], { type: mime }),
        name: `bayes-${mode}.${format}`,
        extra:
          mode === "binary"
            ? `P(A|B) = ${fmtPct(payload.posterior)} · Bayes factor ${fmtRatio(payload.bayesFactor)}`
            : `${payload.hypotheses.length} hypotheses · P(E) = ${fmtNum(payload.totalEvidence, 4)}`,
      });
    } catch (e) {
      setExported({ error: String(e.message || e) });
    }
  };

  const summary = (() => {
    if (mode === "binary" && binary.ok) {
      const d = binary.data;
      return `Prior P(A)=${fmtPct(d.prior)}, P(B|A)=${fmtPct(d.sensitivity)}, P(B|¬A)=${fmtPct(d.fpr)} → P(A|B)=${fmtPct(d.posterior)} (Bayes factor ${fmtRatio(d.bayesFactor)})`;
    }
    if (mode === "multi" && multi.ok) {
      const d = multi.data;
      return `${d.hypotheses.length} hypotheses, P(E)=${fmtNum(d.totalEvidence, 4)}: ${d.hypotheses.map((h) => `${h.name} ${fmtPct(h.posterior)}`).join(", ")}`;
    }
    return "";
  })();

  const canDownload = mode === "binary" ? binary.ok : multi.ok;

  return (
    <div className="grid gap-4">
      <Panel title="Mode">
        <Field label="What are you updating?">
          <Segmented
            label="Bayes mode"
            value={mode}
            onChange={(v) => {
              setMode(v);
              setExported(null);
            }}
            options={MODES}
          />
        </Field>
      </Panel>

      {mode === "binary" && (
        <>
          <Panel title="Inputs">
            <div className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <Field
                  label="Prior P(A)"
                  hint="Base rate: how common A is before seeing the evidence."
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      className="input w-24"
                      min={0}
                      max={100}
                      step={0.01}
                      value={prior}
                      onChange={(e) => {
                        setPrior(typed(e.target.value));
                        setExported(null);
                      }}
                      aria-label="Prior probability of A in percent"
                    />
                    <span className="text-muted text-sm">%</span>
                  </div>
                </Field>
                <Field
                  label="P(B|A) — sensitivity"
                  hint="How often the evidence appears when A is true (true positive rate)."
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      className="input w-24"
                      min={0}
                      max={100}
                      step={0.01}
                      value={sensitivity}
                      onChange={(e) => {
                        setSensitivity(
                          typed(e.target.value),
                        );
                        setExported(null);
                      }}
                      aria-label="Sensitivity, P(B given A), in percent"
                    />
                    <span className="text-muted text-sm">%</span>
                  </div>
                </Field>
                <Field
                  label="P(B|¬A) — false positive rate"
                  hint="How often the evidence appears when A is false."
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      className="input w-24"
                      min={0}
                      max={100}
                      step={0.01}
                      value={fpr}
                      onChange={(e) => {
                        setFpr(typed(e.target.value));
                        setExported(null);
                      }}
                      aria-label="False positive rate, P(B given not A), in percent"
                    />
                    <span className="text-muted text-sm">%</span>
                  </div>
                </Field>
              </div>
              <div className="flex flex-wrap gap-2">
                {SAMPLES.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    className="pill"
                    onClick={() => loadSample(s)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </Panel>

          <ErrorNote>{binary.ok ? "" : binary.error}</ErrorNote>

          {binary.ok &&
            (() => {
              const d = binary.data;
              const pct = (x) => `${fmtNum(x * 100, 2)}%`;
              const isBaseRateTrap = d.prior < 0.2 && d.posterior < 0.5;
              return (
                <>
                  <Panel title="Answer" out>
                    <div className="grid gap-4">
                      <div
                        className="text-center"
                        role="status"
                        aria-live="polite"
                      >
                        <p className="text-6xl font-extrabold tabular-nums">
                          {fmtPct(d.posterior)}
                        </p>
                        <p className="text-muted text-sm">
                          P(A | B) — the chance that A is true given the
                          evidence
                        </p>
                      </div>
                      <div className="overflow-x-auto">
                        <pre className="card p-4 text-xs leading-relaxed font-mono">
                          {`P(A | B) = P(B | A) × P(A) / P(B)

         = ${fmtNum(d.sensitivity, 4)} × ${fmtNum(d.prior, 4)} / P(B)

P(B)     = P(B | A) × P(A) + P(B | ¬A) × P(¬A)
         = ${fmtNum(d.sensitivity, 4)} × ${fmtNum(d.prior, 4)} + ${fmtNum(d.fpr, 4)} × ${fmtNum(d.priorNot, 4)}
         = ${fmtNum(d.pEvidence, 4)}

P(A | B) = ${fmtNum(d.sensitivity * d.prior, 4)} / ${fmtNum(d.pEvidence, 4)} = ${fmtNum(d.posterior, 4)}`}
                        </pre>
                      </div>
                    </div>
                  </Panel>

                  <Panel title="Related probabilities">
                    <dl className="grid gap-2 sm:grid-cols-3">
                      <div className="card p-3">
                        <dt className="text-muted text-xs">
                          P(B) — evidence probability
                        </dt>
                        <dd className="text-lg font-bold tabular-nums">
                          {fmtPct(d.pEvidence)}
                        </dd>
                      </div>
                      <div className="card p-3">
                        <dt className="text-muted text-xs">
                          P(¬A | B) — complement
                        </dt>
                        <dd className="text-lg font-bold tabular-nums">
                          {fmtPct(d.posteriorNot)}
                        </dd>
                      </div>
                      <div className="card p-3">
                        <dt className="text-muted text-xs">
                          P(A | ¬B) — A given no evidence
                        </dt>
                        <dd className="text-lg font-bold tabular-nums">
                          {fmtPct(d.pA_given_notB)}
                        </dd>
                      </div>
                      <div className="card p-3">
                        <dt className="text-muted text-xs">
                          P(¬B | A) — false negative rate
                        </dt>
                        <dd className="text-lg font-bold tabular-nums">
                          {fmtPct(1 - d.sensitivity)}
                        </dd>
                      </div>
                      <div className="card p-3">
                        <dt className="text-muted text-xs">
                          P(¬B | ¬A) — specificity
                        </dt>
                        <dd className="text-lg font-bold tabular-nums">
                          {fmtPct(d.specificity)}
                        </dd>
                      </div>
                      <div className="card p-3">
                        <dt className="text-muted text-xs">
                          Bayes factor P(B|A) / P(B|¬A)
                        </dt>
                        <dd className="text-lg font-bold tabular-nums">
                          {fmtRatio(d.bayesFactor)}
                        </dd>
                      </div>
                    </dl>
                  </Panel>

                  <Panel title="Odds form">
                    <div className="grid gap-3 text-sm">
                      <p className="text-muted">
                        The same calculation, in odds instead of probabilities.
                        This is often easier to reason about: prior odds × how
                        much the evidence shifts the odds = posterior odds.
                      </p>
                      <dl className="grid gap-2 sm:grid-cols-3">
                        <div className="card p-3">
                          <dt className="text-muted text-xs">
                            Prior odds P(A) / P(¬A)
                          </dt>
                          <dd className="text-lg font-bold tabular-nums">
                            {fmtRatio(d.priorOdds)}
                          </dd>
                        </div>
                        <div className="card p-3">
                          <dt className="text-muted text-xs">
                            × Bayes factor (evidence strength)
                          </dt>
                          <dd className="text-lg font-bold tabular-nums">
                            {fmtRatio(d.bayesFactor)}
                          </dd>
                        </div>
                        <div className="card p-3">
                          <dt className="text-muted text-xs">
                            = Posterior odds
                          </dt>
                          <dd className="text-lg font-bold tabular-nums">
                            {fmtRatio(d.posteriorOdds)}
                          </dd>
                        </div>
                      </dl>
                      <Note>
                        Posterior odds → probability: P(A|B) = odds / (1 + odds)
                        = {fmtPct(d.posterior)}.
                      </Note>
                    </div>
                  </Panel>

                  <Panel title={`Out of ${d.base.toLocaleString()} people`} out>
                    <BaseRateTable counts={d.counts} base={d.base} />
                    <Note>
                      Rounded to whole people. The highlighted count of true
                      positives divided by all test positives (
                      {Math.round(d.counts.truePos).toLocaleString()} /{" "}
                      {Math.round(d.counts.testPos).toLocaleString()}) is P(A|B)
                      = {fmtPct(d.posterior)}.
                    </Note>
                  </Panel>

                  {isBaseRateTrap && (
                    <Panel title="Watch out">
                      <p className="text-sm">
                        Even though the evidence is{" "}
                        <strong>{fmtPct(d.sensitivity)}</strong> reliable when A
                        is present, the base rate is low (
                        <strong>{fmtPct(d.prior)}</strong>). Most positive
                        results here come from people who do not have A — this
                        is the <strong>base-rate fallacy</strong>. Raising the
                        prior or the test specificity changes the answer a lot.
                      </p>
                    </Panel>
                  )}

                  <Panel title="Download the report">
                    <div className="grid gap-4">
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          className="btn btn-soft btn-sm"
                          onClick={() => download("csv")}
                        >
                          <Icon name="download" size={15} /> CSV report
                        </button>
                        <button
                          type="button"
                          className="btn btn-soft btn-sm"
                          onClick={() => download("json")}
                        >
                          <Icon name="download" size={15} /> JSON report
                        </button>
                        <CopyButton text={summary} label="Copy summary" />
                      </div>
                      {exported && exported.error && (
                        <ErrorNote>{exported.error}</ErrorNote>
                      )}
                      {exported && exported.blob && (
                        <ResultCard
                          title="Your report is ready"
                          files={[exported]}
                          onReset={() => setExported(null)}
                        />
                      )}
                    </div>
                  </Panel>
                </>
              );
            })()}
        </>
      )}

      {mode === "multi" && (
        <>
          <Panel title="Hypotheses">
            <div className="grid gap-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left">
                      <th className="py-2 pr-3 font-semibold">Hypothesis</th>
                      <th className="py-2 pr-3 font-semibold">Prior P(H) %</th>
                      <th className="py-2 pr-3 font-semibold">P(E | H) %</th>
                      <th className="py-2 font-semibold" />
                    </tr>
                  </thead>
                  <tbody>
                    {hypotheses.map((h, i) => (
                      <tr key={i} className="border-t border-[var(--line)]">
                        <td className="py-2 pr-2">
                          <input
                            type="text"
                            className="input w-full"
                            value={h.name}
                            onChange={(e) =>
                              updateHyp(i, "name", e.target.value)
                            }
                            aria-label={`Name of hypothesis ${i + 1}`}
                          />
                        </td>
                        <td className="py-2 pr-2">
                          <input
                            type="number"
                            className="input w-24"
                            min={0}
                            max={100}
                            step={0.01}
                            value={h.prior}
                            onChange={(e) =>
                              updateHyp(
                                i,
                                "prior",
                                typed(e.target.value),
                              )
                            }
                            aria-label={`Prior for hypothesis ${i + 1}, percent`}
                          />
                        </td>
                        <td className="py-2 pr-2">
                          <input
                            type="number"
                            className="input w-24"
                            min={0}
                            max={100}
                            step={0.01}
                            value={h.likelihood}
                            onChange={(e) =>
                              updateHyp(
                                i,
                                "likelihood",
                                typed(e.target.value),
                              )
                            }
                            aria-label={`Likelihood for hypothesis ${i + 1}, percent`}
                          />
                        </td>
                        <td className="py-2">
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => removeHyp(i)}
                            disabled={hypotheses.length <= 2}
                            aria-label={`Remove ${h.name || `hypothesis ${i + 1}`}`}
                          >
                            <Icon name="x" size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={addHyp}
                >
                  <Icon name="plus" size={14} /> Add hypothesis
                </button>
              </div>
              <Note>
                Priors should sum to 100%. P(E|H) is how likely the evidence
                would be under each hypothesis.
              </Note>
            </div>
          </Panel>

          <ErrorNote>{multi.ok ? "" : multi.error}</ErrorNote>

          {multi.ok &&
            (() => {
              const d = multi.data;
              return (
                <>
                  {!d.priorsBalanced && (
                    <Panel title="Priors do not sum to 100%">
                      <p className="text-sm">
                        The priors add up to{" "}
                        <strong>{fmtNum(d.priorSum * 100, 2)}%</strong>. The
                        relative posteriors below are still correct, but P(E) is
                        only meaningful when the priors form a proper
                        distribution. Adjust the priors so they sum to 100%.
                      </p>
                    </Panel>
                  )}

                  <Panel title="Answer" out>
                    <div className="grid gap-4">
                      <dl className="grid gap-2 sm:grid-cols-2">
                        <div className="card p-3">
                          <dt className="text-muted text-xs">
                            P(E) — total evidence probability
                          </dt>
                          <dd className="text-lg font-bold tabular-nums">
                            {fmtPct(d.totalEvidence)}
                          </dd>
                        </div>
                        <div className="card p-3">
                          <dt className="text-muted text-xs">
                            Most likely hypothesis
                          </dt>
                          <dd className="text-lg font-bold">
                            {(() => {
                              const best = d.hypotheses.reduce((a, b) =>
                                b.posterior > a.posterior ? b : a,
                              );
                              return `${best.name} · ${fmtPct(best.posterior)}`;
                            })()}
                          </dd>
                        </div>
                      </dl>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="text-left">
                              <th className="py-1 pr-3 font-semibold">
                                Hypothesis
                              </th>
                              <th className="py-1 pr-3 text-right font-semibold">
                                Prior
                              </th>
                              <th className="py-1 pr-3 text-right font-semibold">
                                P(E | H)
                              </th>
                              <th className="py-1 pr-3 text-right font-semibold">
                                Joint P(E ∩ H)
                              </th>
                              <th className="py-1 text-right font-semibold">
                                Posterior P(H | E)
                              </th>
                            </tr>
                          </thead>
                          <tbody className="tabular-nums">
                            {d.hypotheses.map((h, i) => {
                              const best = d.hypotheses.reduce((a, b) =>
                                b.posterior > a.posterior ? b : a,
                              );
                              const isBest = h.posterior === best.posterior;
                              return (
                                <tr
                                  key={i}
                                  className="border-t border-[var(--line)]"
                                  style={
                                    isBest ? { fontWeight: 600 } : undefined
                                  }
                                >
                                  <td className="py-1 pr-3 font-semibold">
                                    {h.name || `H${i + 1}`}
                                  </td>
                                  <td className="py-1 pr-3 text-right">
                                    {fmtPct(h.prior)}
                                  </td>
                                  <td className="py-1 pr-3 text-right">
                                    {fmtPct(h.likelihood)}
                                  </td>
                                  <td className="py-1 pr-3 text-right">
                                    {fmtNum(h.joint, 4)}
                                  </td>
                                  <td
                                    className="py-1 text-right"
                                    style={{
                                      color: isBest ? "var(--tool)" : undefined,
                                    }}
                                  >
                                    {fmtPct(h.posterior)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                      <div className="overflow-x-auto">
                        <pre className="card p-4 text-xs leading-relaxed font-mono">
                          {`P(H | E) = P(E | H) × P(H) / P(E)

P(E)    = Σ P(E | Hᵢ) × P(Hᵢ)
        = ${d.hypotheses.map((h, i) => `${fmtNum(h.joint, 4)}${i < d.hypotheses.length - 1 ? " + " : ""}`).join("")}
        = ${fmtNum(d.totalEvidence, 4)}`}
                        </pre>
                      </div>
                    </div>
                  </Panel>

                  <Panel title="Download the report">
                    <div className="grid gap-4">
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          className="btn btn-soft btn-sm"
                          onClick={() => download("csv")}
                        >
                          <Icon name="download" size={15} /> CSV report
                        </button>
                        <button
                          type="button"
                          className="btn btn-soft btn-sm"
                          onClick={() => download("json")}
                        >
                          <Icon name="download" size={15} /> JSON report
                        </button>
                        <CopyButton text={summary} label="Copy summary" />
                      </div>
                      {exported && exported.error && (
                        <ErrorNote>{exported.error}</ErrorNote>
                      )}
                      {exported && exported.blob && (
                        <ResultCard
                          title="Your report is ready"
                          files={[exported]}
                          onReset={() => setExported(null)}
                        />
                      )}
                    </div>
                  </Panel>
                </>
              );
            })()}
        </>
      )}

      <Note>
        All inputs are treated as probabilities between 0 and 100 percent.
      </Note>
    </div>
  );
}
