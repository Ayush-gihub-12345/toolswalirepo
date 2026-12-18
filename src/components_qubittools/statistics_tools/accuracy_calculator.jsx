"use client";

import { useCallback, useMemo, useState } from "react";
import Icon from "@/components/Icon";
import {
  ActionBar,
  CopyButton,
  Dropzone,
  ErrorNote,
  Field,
  Panel,
  ResultCard,
  Segmented,
  useJob,
} from "../kit.jsx";
import {
  MAX_PAIRS,
  parsePairs,
  isClassification,
  classificationReport,
  regressionReport,
  reportToCsv,
  reportToJson,
  fmtPct,
  fmtNum,
} from "@/lib/qubit/stats.js";

// Accuracy and error calculator. Paste or drop a table of actual vs predicted values.
// Everything runs in this browser: nothing is uploaded.

const Note = ({ children }) => <p className="text-muted text-xs">{children}</p>;
const isCsv = (f) =>
  /\.(csv|tsv|txt)$/i.test(f.name) ||
  /text\/(csv|plain|tab)/.test(f.type || "");
const MAX_BYTES = 50 * 1024 * 1024;

const SAMPLE_CLASSIFICATION = `actual,predicted
cat,cat
cat,dog
dog,dog
dog,dog
bird,cat
bird,bird
cat,cat
dog,cat
bird,bird
cat,dog`;

const SAMPLE_REGRESSION = `actual,predicted
10.5,10.2
12.1,11.8
9.8,10.1
14.2,14.0
11.0,11.5
8.7,8.9
13.3,12.9
10.0,10.3
12.8,13.1
9.5,9.2`;

const MODES = [
  { value: "auto", label: "Auto-detect" },
  { value: "classification", label: "Classification" },
  { value: "regression", label: "Regression" },
];

async function readCsvFile(file) {
  if (file.size > MAX_BYTES)
    throw new Error(
      `${file.name} is larger than 50 MB. Cut it into smaller pieces first.`,
    );
  const text = await file.text();
  if (text.length > MAX_PAIRS * 40)
    throw new Error(
      `${file.name} has too much text. The limit is ${MAX_PAIRS} rows.`,
    );
  return text;
}

export function AccuracyCalculator() {
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [mode, setMode] = useState("auto"); // auto | classification | regression
  const [actualIdx, setActualIdx] = useState(null);
  const [predictedIdx, setPredictedIdx] = useState(null);
  const [result, setResult] = useState(null); // { kind, report, summary }
  const [exported, setExported] = useState(null); // { blob, name, extra }
  const { busy, error, setError, run } = useJob();

  const parsed = useMemo(() => {
    if (!text.trim()) return { data: null, error: null };
    try {
      return { data: parsePairs(text), error: null };
    } catch (e) {
      return { data: null, error: String(e.message || e) };
    }
  }, [text]);

  const columns = parsed.data ? parsed.data.header : [];
  const autoActual = columns.findIndex((h) =>
    /actual|true|real|ground|label|class|target|observed|expected/i.test(h),
  );
  const autoPredicted = columns.findIndex((h) =>
    /pred|guess|model|output|estimate|score|yhat|hat/i.test(h),
  );
  const aIdx =
    actualIdx != null && actualIdx < columns.length
      ? actualIdx
      : autoActual >= 0
        ? autoActual
        : 0;
  const pIdxDefault = autoPredicted >= 0 ? autoPredicted : aIdx === 0 ? 1 : 0;
  const pIdxRaw =
    predictedIdx != null && predictedIdx < columns.length
      ? predictedIdx
      : pIdxDefault;
  const pIdx =
    pIdxRaw === aIdx && columns.length > 1 ? (aIdx === 0 ? 1 : 0) : pIdxRaw;

  const pairs = useMemo(() => {
    if (!parsed.data) return null;
    return parsed.data.pairs.map((row) => [row[aIdx] ?? "", row[pIdx] ?? ""]);
  }, [parsed.data, aIdx, pIdx]);

  const autoKind = useMemo(() => {
    if (!pairs || !pairs.length) return null;
    return isClassification(
      pairs.map((p) => p[0]),
      pairs.map((p) => p[1]),
    )
      ? "classification"
      : "regression";
  }, [pairs]);

  const kind = mode === "auto" ? autoKind : mode;

  const load = useCallback(
    async (files) => {
      setResult(null);
      setExported(null);
      const file = files[0];
      const content = await run(() => readCsvFile(file));
      if (content == null) return;
      setText(content);
      setFileName(file.name);
      setActualIdx(null);
      setPredictedIdx(null);
    },
    [run],
  );

  const compute = () =>
    run(async () => {
      if (!pairs || !pairs.length)
        throw new Error(
          "Add some data first: paste a table or drop a CSV file.",
        );
      setExported(null);
      if (kind === "classification") {
        const report = classificationReport(pairs);
        setResult({
          kind: "classification",
          report,
          summary: `Accuracy ${fmtPct(report.accuracy)} · ${report.correct} of ${report.total} correct`,
        });
      } else {
        const report = regressionReport(pairs);
        setResult({
          kind: "regression",
          report,
          summary: `MAE ${fmtNum(report.mae, 3)} · RMSE ${fmtNum(report.rmse, 3)} · R² ${fmtNum(report.r2, 4)}`,
        });
      }
    });

  const download = (format) =>
    run(async () => {
      if (!result) throw new Error("Calculate a report first.");
      const body =
        format === "csv"
          ? reportToCsv(result.report, result.kind)
          : reportToJson(result.report, result.kind);
      const mime = format === "csv" ? "text/csv" : "application/json";
      setExported({
        blob: new Blob([body], { type: mime }),
        name: `accuracy-report.${format}`,
        extra: result.summary,
      });
    });

  const loadSample = (sample) => {
    setText(sample);
    setFileName("");
    setActualIdx(null);
    setPredictedIdx(null);
    setResult(null);
    setExported(null);
    setError("");
  };

  return (
    <div className="grid gap-4">
      <Dropzone
        accept=".csv,.tsv,.txt,text/csv,text/plain"
        filter={isCsv}
        onFiles={load}
        icon="table"
        title={
          text
            ? "Drop another CSV or text file"
            : "Drop a CSV or text file here"
        }
        hint="Two columns: the real value and the predicted value. It stays on this device."
        compact={!!text}
      />

      <Panel title="Data">
        <div className="grid gap-4">
          <Field
            label="Or paste a table"
            hint="One row per sample. The first line can be a header, like 'actual,predicted'. Comma, tab or semicolon separated."
          >
            <textarea
              className="input font-mono text-xs"
              rows={8}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setResult(null);
                setExported(null);
              }}
              placeholder={SAMPLE_CLASSIFICATION}
              aria-label="Table of actual and predicted values"
              spellCheck={false}
            />
          </Field>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="pill"
              onClick={() => loadSample(SAMPLE_CLASSIFICATION)}
            >
              Classification sample
            </button>
            <button
              type="button"
              className="pill"
              onClick={() => loadSample(SAMPLE_REGRESSION)}
            >
              Regression sample
            </button>
            {text && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setText("");
                  setFileName("");
                  setActualIdx(null);
                  setPredictedIdx(null);
                  setResult(null);
                  setExported(null);
                }}
              >
                Clear
              </button>
            )}
          </div>
          {fileName && (
            <p className="text-muted text-xs">
              Loaded from <strong>{fileName}</strong>
            </p>
          )}
          {parsed.error && <ErrorNote>{parsed.error}</ErrorNote>}
        </div>
      </Panel>

      {parsed.data && columns.length >= 2 && (
        <Panel title="Columns">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Actual column">
              <select
                className="input"
                value={aIdx}
                onChange={(e) => {
                  setActualIdx(Number(e.target.value));
                  setResult(null);
                  setExported(null);
                }}
                aria-label="Actual column"
              >
                {columns.map((c, i) => (
                  <option key={i} value={i}>
                    {c || `Column ${i + 1}`}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Predicted column">
              <select
                className="input"
                value={pIdx}
                onChange={(e) => {
                  setPredictedIdx(Number(e.target.value));
                  setResult(null);
                  setExported(null);
                }}
                aria-label="Predicted column"
              >
                {columns.map((c, i) => (
                  <option key={i} value={i}>
                    {c || `Column ${i + 1}`}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <p className="text-muted mt-2 text-xs">
            {parsed.data.pairs.length} rows read. Selected: actual ={" "}
            <strong>{columns[aIdx] || `Column ${aIdx + 1}`}</strong>, predicted
            = <strong>{columns[pIdx] || `Column ${pIdx + 1}`}</strong>.
          </p>
        </Panel>
      )}

      <Panel title="Type of data">
        <div className="grid gap-4">
          <Field
            label="What to compute"
            hint={
              mode === "auto"
                ? autoKind
                  ? `Auto-detected: ${autoKind === "classification" ? "labels (classification)" : "numbers (regression)"}.`
                  : "Add data to detect automatically."
                : undefined
            }
          >
            <Segmented
              label="Analysis type"
              value={mode}
              onChange={(v) => {
                setMode(v);
                setResult(null);
                setExported(null);
              }}
              options={MODES}
            />
          </Field>
          {pairs && pairs.length > 0 && (
            <Note>
              {pairs.length} samples ready
              {kind
                ? ` · will run ${kind === "classification" ? "classification" : "regression"} metrics`
                : ""}
              .
            </Note>
          )}
        </div>
      </Panel>

      <Panel title="Compute">
        <div className="grid gap-4">
          <ActionBar
            onClick={compute}
            busy={busy}
            disabled={!pairs || !pairs.length || !kind}
          >
            {kind === "classification"
              ? "Calculate accuracy"
              : kind === "regression"
                ? "Calculate error metrics"
                : "Calculate"}
          </ActionBar>
          <ErrorNote>{error}</ErrorNote>
        </div>
      </Panel>

      {result?.kind === "classification" && (
        <>
          <Panel title="Accuracy">
            <div className="grid gap-4">
              <div className="text-center" role="status" aria-live="polite">
                <p
                  className="text-6xl font-extrabold tabular-nums"
                  style={{
                    color:
                      result.report.accuracy >= 0.9
                        ? "#16a34a"
                        : result.report.accuracy >= 0.7
                          ? "#f59e0b"
                          : undefined,
                  }}
                >
                  {fmtPct(result.report.accuracy)}
                </p>
                <p className="text-muted text-sm">
                  {result.report.correct} of {result.report.total} samples
                  correct · {result.report.errors} wrong
                </p>
              </div>
              <dl className="grid gap-2 sm:grid-cols-3">
                <div className="card p-3">
                  <dt className="text-muted text-xs">Macro precision</dt>
                  <dd className="text-lg font-bold tabular-nums">
                    {fmtNum(result.report.macro.precision, 3)}
                  </dd>
                </div>
                <div className="card p-3">
                  <dt className="text-muted text-xs">Macro recall</dt>
                  <dd className="text-lg font-bold tabular-nums">
                    {fmtNum(result.report.macro.recall, 3)}
                  </dd>
                </div>
                <div className="card p-3">
                  <dt className="text-muted text-xs">Macro F1</dt>
                  <dd className="text-lg font-bold tabular-nums">
                    {fmtNum(result.report.macro.f1, 3)}
                  </dd>
                </div>
              </dl>
            </div>
          </Panel>

          <Panel title="Per class">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left">
                    <th className="py-1 pr-3 font-semibold">Label</th>
                    <th className="py-1 pr-3 text-right font-semibold">
                      Support
                    </th>
                    <th className="py-1 pr-3 text-right font-semibold">
                      Predicted
                    </th>
                    <th className="py-1 pr-3 text-right font-semibold">
                      Precision
                    </th>
                    <th className="py-1 pr-3 text-right font-semibold">
                      Recall
                    </th>
                    <th className="py-1 text-right font-semibold">F1</th>
                  </tr>
                </thead>
                <tbody>
                  {result.report.perClass.map((c) => (
                    <tr
                      key={c.label}
                      className="border-t border-[var(--line)] tabular-nums"
                    >
                      <td className="py-1 pr-3 font-semibold">{c.label}</td>
                      <td className="py-1 pr-3 text-right">{c.support}</td>
                      <td className="py-1 pr-3 text-right">{c.predicted}</td>
                      <td className="py-1 pr-3 text-right">
                        {fmtNum(c.precision, 3)}
                      </td>
                      <td className="py-1 pr-3 text-right">
                        {fmtNum(c.recall, 3)}
                      </td>
                      <td className="py-1 text-right">{fmtNum(c.f1, 3)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Note>
              Support is how many times the label really appears. Precision is
              how often a predicted label was right. Recall is how many of the
              real labels were found. F1 balances the two.
            </Note>
          </Panel>

          {result.report.labels.length <= 20 && (
            <Panel title="Confusion matrix">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr>
                      <th className="py-1 pr-3 text-left font-semibold">
                        Actual ↓ / Predicted →
                      </th>
                      {result.report.labels.map((l) => (
                        <th
                          key={l}
                          className="px-2 py-1 text-right font-semibold"
                        >
                          {l}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.report.labels.map((label, i) => (
                      <tr
                        key={label}
                        className="border-t border-[var(--line)] tabular-nums"
                      >
                        <td className="py-1 pr-3 font-semibold">{label}</td>
                        {result.report.matrix[i].map((v, j) => (
                          <td
                            key={j}
                            className="px-2 py-1 text-right"
                            style={
                              i === j
                                ? { fontWeight: 700, color: "var(--tool)" }
                                : undefined
                            }
                          >
                            {v}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Note>
                The diagonal (highlighted) is correct. Off-diagonal cells show
                which classes get confused.
              </Note>
            </Panel>
          )}
        </>
      )}

      {result?.kind === "regression" && (
        <Panel title="Error metrics">
          <div className="grid gap-4">
            <div className="text-center" role="status" aria-live="polite">
              <p className="text-6xl font-extrabold tabular-nums">
                {fmtNum(result.report.r2, 4)}
              </p>
              <p className="text-muted text-sm">
                R² · {result.report.n} samples · correlation{" "}
                {fmtNum(result.report.corr, 3)}
              </p>
            </div>
            <dl className="grid gap-2 sm:grid-cols-2">
              <div className="card p-3">
                <dt className="text-muted text-xs">
                  Mean absolute error (MAE)
                </dt>
                <dd className="text-lg font-bold tabular-nums">
                  {fmtNum(result.report.mae, 4)}
                </dd>
              </div>
              <div className="card p-3">
                <dt className="text-muted text-xs">
                  Root mean squared error (RMSE)
                </dt>
                <dd className="text-lg font-bold tabular-nums">
                  {fmtNum(result.report.rmse, 4)}
                </dd>
              </div>
              <div className="card p-3">
                <dt className="text-muted text-xs">
                  Mean error (predicted − actual)
                </dt>
                <dd className="text-lg font-bold tabular-nums">
                  {fmtNum(result.report.bias, 4)}
                </dd>
              </div>
              <div className="card p-3">
                <dt className="text-muted text-xs">Largest absolute error</dt>
                <dd className="text-lg font-bold tabular-nums">
                  {fmtNum(result.report.maxErr, 4)}
                </dd>
              </div>
              <div className="card p-3">
                <dt className="text-muted text-xs">Mean actual</dt>
                <dd className="text-lg font-bold tabular-nums">
                  {fmtNum(result.report.meanY, 4)}
                </dd>
              </div>
              <div className="card p-3">
                <dt className="text-muted text-xs">Mean predicted</dt>
                <dd className="text-lg font-bold tabular-nums">
                  {fmtNum(result.report.meanP, 4)}
                </dd>
              </div>
            </dl>
            <Note>
              R² is 1 for a perfect fit and can go below 0 when predictions are
              worse than just guessing the mean. MAE and RMSE are in the same
              units as your data. Mean error shows a systematic bias.
            </Note>
          </div>
        </Panel>
      )}

      {result && (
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
              <CopyButton text={result.summary} label="Copy summary" />
            </div>
            {exported && (
              <ResultCard
                title="Your report is ready"
                files={[exported]}
                onReset={() => setExported(null)}
              />
            )}
          </div>
        </Panel>
      )}
    </div>
  );
}
