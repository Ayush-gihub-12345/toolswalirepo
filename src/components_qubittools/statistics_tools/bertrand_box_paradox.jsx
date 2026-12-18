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
} from "../kit.jsx";
import {
  bertrandReport,
  simulateBertrand,
  bertrandToCsv,
  bertrandToJson,
  fmtPct,
  fmtNum,
} from "@/lib/qubit/stats.js";

// Bertrand's Box Paradox: pick a box at random, draw a coin, see its type.
// Given the type, what is the probability the other coin(s) in that box match?
// Classic answer for GG / GS / SS is 2/3, not 1/2. Everything runs in this browser.

const Note = ({ children }) => <p className="text-muted text-xs">{children}</p>;

const CLASSIC = [
  { name: "Box A", gold: 2, silver: 0 },
  { name: "Box B", gold: 1, silver: 1 },
  { name: "Box C", gold: 0, silver: 2 },
];

const COIN_TYPES = [
  { value: "gold", label: "Gold" },
  { value: "silver", label: "Silver" },
];

const clampInt = (v, lo = 0, hi = 20) => {
  const n = Math.round(Number(v) || 0);
  return Math.min(hi, Math.max(lo, n));
};

export function BertrandBoxParadox() {
  const [boxes, setBoxes] = useState(CLASSIC);
  const [drawnType, setDrawnType] = useState("gold");
  const [sim, setSim] = useState(null);
  const [exported, setExported] = useState(null);

  const report = useMemo(() => {
    try {
      return { ok: true, data: bertrandReport(boxes, drawnType) };
    } catch (e) {
      return { ok: false, error: String(e.message || e) };
    }
  }, [boxes, drawnType]);

  const updateBox = (i, key, val) => {
    setBoxes((list) =>
      list.map((b, k) =>
        k === i ? { ...b, [key]: key === "name" ? val : clampInt(val) } : b,
      ),
    );
    setSim(null);
    setExported(null);
  };
  const addBox = () => {
    setBoxes((list) => [
      ...list,
      {
        name: `Box ${String.fromCharCode(65 + list.length)}`,
        gold: 1,
        silver: 1,
      },
    ]);
    setSim(null);
    setExported(null);
  };
  const removeBox = (i) => {
    setBoxes((list) => list.filter((_, k) => k !== i));
    setSim(null);
    setExported(null);
  };
  const loadClassic = () => {
    setBoxes(CLASSIC);
    setDrawnType("gold");
    setSim(null);
    setExported(null);
  };

  const runSim = () => {
    if (!report.ok) return;
    setSim(simulateBertrand(boxes, drawnType, 100000));
  };

  const d = report.ok ? report.data : null;
  const drawnLabel = drawnType === "gold" ? "gold" : "silver";

  const isClassic =
    boxes.length === 3 &&
    boxes.some((b) => Number(b.gold) === 2 && Number(b.silver) === 0) &&
    boxes.some((b) => Number(b.gold) === 1 && Number(b.silver) === 1) &&
    boxes.some((b) => Number(b.gold) === 0 && Number(b.silver) === 2);

  const summary = d
    ? `P(all remaining coins are ${drawnLabel} | drew ${drawnLabel}) = ${fmtPct(d.posteriorQualify)} · P(drew ${drawnLabel}) = ${fmtPct(d.totalDrawProb)}`
    : "";

  const download = (format) => {
    if (!d) return;
    try {
      const body =
        format === "csv" ? bertrandToCsv(d, boxes) : bertrandToJson(d, boxes);
      const mime = format === "csv" ? "text/csv" : "application/json";
      setExported({
        blob: new Blob([body], { type: mime }),
        name: `bertrand-${drawnType}.${format}`,
        extra: summary,
      });
    } catch (e) {
      setExported({ error: String(e.message || e) });
    }
  };

  return (
    <div className="grid gap-4">
      <Panel title="Boxes">
        <div className="grid gap-4">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left">
                  <th className="py-2 pr-3 font-semibold">Box</th>
                  <th className="py-2 pr-3 font-semibold">Gold coins</th>
                  <th className="py-2 pr-3 font-semibold">Silver coins</th>
                  <th className="py-2 font-semibold" />
                </tr>
              </thead>
              <tbody>
                {boxes.map((b, i) => (
                  <tr key={i} className="border-t border-[var(--line)]">
                    <td className="py-2 pr-2">
                      <input
                        type="text"
                        className="input w-full"
                        value={b.name}
                        onChange={(e) => updateBox(i, "name", e.target.value)}
                        aria-label={`Name of box ${i + 1}`}
                      />
                    </td>
                    <td className="py-2 pr-2">
                      <input
                        type="number"
                        className="input w-20"
                        min={0}
                        max={20}
                        value={b.gold}
                        onChange={(e) => updateBox(i, "gold", e.target.value)}
                        aria-label={`Gold coins in box ${i + 1}`}
                      />
                    </td>
                    <td className="py-2 pr-2">
                      <input
                        type="number"
                        className="input w-20"
                        min={0}
                        max={20}
                        value={b.silver}
                        onChange={(e) => updateBox(i, "silver", e.target.value)}
                        aria-label={`Silver coins in box ${i + 1}`}
                      />
                    </td>
                    <td className="py-2">
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => removeBox(i)}
                        disabled={boxes.length <= 1}
                        aria-label={`Remove ${b.name || `box ${i + 1}`}`}
                      >
                        <Icon name="x" size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={addBox}
            >
              <Icon name="plus" size={14} /> Add box
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={loadClassic}
            >
              Load classic 3 boxes
            </button>
          </div>
          <Note>
            The classic puzzle has three boxes: gold-gold, gold-silver, and
            silver-silver. You pick a box at random, then draw one coin at
            random.
          </Note>
        </div>
      </Panel>

      <Panel title="What did you draw?">
        <div className="grid gap-4">
          <Field label="The coin you drew was">
            <Segmented
              label="Drawn coin type"
              value={drawnType}
              onChange={(v) => {
                setDrawnType(v);
                setSim(null);
                setExported(null);
              }}
              options={COIN_TYPES}
            />
          </Field>
          <Note>
            Given you drew a <strong>{drawnLabel}</strong> coin, what is the
            probability that{" "}
            <strong>
              every remaining coin in that box is also {drawnLabel}
            </strong>
            ?
            {boxes.every((b) => Number(b.gold) + Number(b.silver) === 2) && (
              <>
                {" "}
                In the two-coin case, that is simply the probability the{" "}
                <strong>other coin</strong> matches.
              </>
            )}
          </Note>
        </div>
      </Panel>

      <ErrorNote>{report.ok ? "" : report.error}</ErrorNote>

      {d && (
        <>
          <Panel title="Answer">
            <div className="grid gap-4">
              <div className="text-center" role="status" aria-live="polite">
                <p className="text-6xl font-extrabold tabular-nums">
                  {fmtPct(d.posteriorQualify)}
                </p>
                <p className="text-muted text-sm">
                  P(all remaining coins are {drawnLabel} | drew {drawnLabel})
                </p>
              </div>
              <div className="overflow-x-auto">
                <pre className="card p-4 text-xs leading-relaxed font-mono">
                  {`P(box | drew ${drawnLabel}) = P(drew ${drawnLabel} | box) × P(box) / P(drew ${drawnLabel})

P(drew ${drawnLabel}) = Σ P(drew ${drawnLabel} | box) × P(box)
${d.perBox.map((b) => `  ${b.name}: ${fmtNum(b.drawProb, 4)} × ${fmtNum(1 / boxes.length, 4)} = ${fmtNum(b.priorWeight, 4)}`).join("\n")}
  = ${fmtNum(d.totalDrawProb, 4)}

P(all remaining ${drawnLabel} | drew ${drawnLabel}) = ${fmtNum(d.posteriorQualify, 4)}`}
                </pre>
              </div>
            </div>
          </Panel>

          <Panel title="Per-box posterior">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left">
                    <th className="py-1 pr-3 font-semibold">Box</th>
                    <th className="py-1 pr-3 font-semibold">Contents</th>
                    <th className="py-1 pr-3 text-right font-semibold">
                      P(drew {drawnLabel} | box)
                    </th>
                    <th className="py-1 pr-3 text-right font-semibold">
                      P(box | drew {drawnLabel})
                    </th>
                    <th className="py-1 text-right font-semibold">
                      Remaining all {drawnLabel}?
                    </th>
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  {d.perBox.map((b, i) => (
                    <tr
                      key={i}
                      className="border-t border-[var(--line)]"
                      style={b.qualifies ? { fontWeight: 600 } : undefined}
                    >
                      <td className="py-1 pr-3 font-semibold">{b.name}</td>
                      <td className="py-1 pr-3">
                        {b.gold} G · {b.silver} S
                      </td>
                      <td className="py-1 pr-3 text-right">
                        {fmtNum(b.drawProb, 4)}
                      </td>
                      <td className="py-1 pr-3 text-right">
                        {fmtPct(b.posterior)}
                      </td>
                      <td
                        className="py-1 text-right"
                        style={{
                          color: b.qualifies ? "#16a34a" : "var(--muted)",
                        }}
                      >
                        {b.qualifies ? "Yes" : "No"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Note>
              P(box | drew {drawnLabel}) is the probability you are holding each
              box after seeing the {drawnLabel} coin. The answer is the sum of
              the posteriors of the boxes where the remaining coins are all{" "}
              {drawnLabel}.
            </Note>
          </Panel>

          {d.equalSize && (
            <Panel title="Counting argument">
              <div className="grid gap-3 text-sm">
                <p>
                  Because every box holds the same number of coins (
                  {d.coinCount} each), every individual coin is equally likely
                  to be the one you drew. So you can just count the {drawnLabel}{" "}
                  coins.
                </p>
                <dl className="grid gap-2 sm:grid-cols-3">
                  <div className="card p-3">
                    <dt className="text-muted text-xs">
                      Total {drawnLabel} coins
                    </dt>
                    <dd className="text-lg font-bold tabular-nums">
                      {d.totalDrawnCoins}
                    </dd>
                  </div>
                  <div className="card p-3">
                    <dt className="text-muted text-xs">
                      {drawnLabel} coins in boxes where the rest match
                    </dt>
                    <dd className="text-lg font-bold tabular-nums">
                      {d.goodDrawnCoins}
                    </dd>
                  </div>
                  <div className="card p-3">
                    <dt className="text-muted text-xs">Ratio = answer</dt>
                    <dd className="text-lg font-bold tabular-nums">
                      {fmtPct(d.posteriorQualify)}
                    </dd>
                  </div>
                </dl>
                {isClassic && drawnType === "gold" && (
                  <Note>
                    This is why the answer is <strong>2/3</strong> and not 1/2.
                    Of the three gold coins, two are in the all-gold box.
                  </Note>
                )}
              </div>
            </Panel>
          )}

          {!d.equalSize && (
            <Panel title="Unequal box sizes">
              <p className="text-sm">
                The boxes do not all hold the same number of coins, so the
                simple counting argument does not apply. A coin in a larger box
                is less likely to be drawn, so each {drawnLabel} coin is not
                equally likely. Use the Bayes calculation above.
              </p>
            </Panel>
          )}

          <Panel title="Run a simulation">
            <div className="grid gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" className="btn btn-soft" onClick={runSim}>
                  <Icon name="play" size={15} /> Run 100,000 trials
                </button>
                {sim && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setSim(null)}
                  >
                    Clear
                  </button>
                )}
              </div>
              {sim && (
                <div className="grid gap-3">
                  <dl className="grid gap-2 sm:grid-cols-4">
                    <div className="card p-3">
                      <dt className="text-muted text-xs">Trials run</dt>
                      <dd className="text-lg font-bold tabular-nums">
                        {sim.trials.toLocaleString()}
                      </dd>
                    </div>
                    <div className="card p-3">
                      <dt className="text-muted text-xs">Drew {drawnLabel}</dt>
                      <dd className="text-lg font-bold tabular-nums">
                        {sim.drawn.toLocaleString()}
                      </dd>
                    </div>
                    <div className="card p-3">
                      <dt className="text-muted text-xs">
                        Remaining all {drawnLabel}
                      </dt>
                      <dd className="text-lg font-bold tabular-nums">
                        {sim.qualify.toLocaleString()}
                      </dd>
                    </div>
                    <div className="card p-3">
                      <dt className="text-muted text-xs">Empirical ratio</dt>
                      <dd className="text-lg font-bold tabular-nums">
                        {sim.estimate != null ? fmtPct(sim.estimate) : "–"}
                      </dd>
                    </div>
                  </dl>
                  <p className="text-muted text-sm">
                    Theoretical: {fmtPct(d.posteriorQualify)}
                    {sim.estimate != null && (
                      <>
                        {" "}
                        · Difference:{" "}
                        {fmtNum(
                          (sim.estimate - d.posteriorQualify) * 100,
                          2,
                        )}{" "}
                        percentage points
                      </>
                    )}
                  </p>
                </div>
              )}
              <Note>
                The simulation picks a box uniformly, then picks a coin
                uniformly from that box. Trials where the drawn coin is not{" "}
                {drawnLabel} are discarded, since we are conditioning on drawing{" "}
                {drawnLabel}.
              </Note>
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
      )}

      <Note>
        This is Bertrand's Box Paradox. Seeing a coin of one type makes the box
        with two of that type twice as likely as the mixed box, not equally
        likely. Everything runs in this browser.
      </Note>
    </div>
  );
}
