import { useEffect, useMemo, useState } from "react";
import { ChevronDown } from "./icons.jsx";
import { loadFormula } from "./registry";
import { inCurrency, runFormula, sampleInputs, typedInputs } from "./formula";
import Loading from "./Loading";
import { sentence } from "./sentence";
import DataTable from "./DataTable.jsx";
import PieChartCard from "./PieChartCard.jsx";
import LineChartCard from "./LineChartCard.jsx";
import ResultActions from "./ResultActions";
import Result from "../../Result.jsx";
import OlderWorking from "../calc/OlderWorking.jsx";

const field = "input";
const quiet = "btn btn-soft btn-sm";
const RICH = new Set(["table", "series", "breakdown"]);
const filled = (v) => String(v ?? "").trim() !== "";

/** The fields, with the answer under them. The answer follows as you type. */
export default function FormulaTool({ id, symbol }) {
  const [def, setDef] = useState(null);
  const [failed, setFailed] = useState(false);
  const [values, setValues] = useState({});
  useEffect(() => {
    let on = true;
    loadFormula(id).then((d) => {
      if (!on) return;
      setDef(d);
      // Number and list tools open with an example worked out; text tools open empty.
      setValues(d.inputs.every((i) => i.type === "number" || i.type === "select") ? sampleInputs(d.inputs) : Object.fromEntries(d.inputs.filter((i) => i.type === "select").map((i) => [i.id, i.options?.[0] || ""])));
    }).catch(() => on && setFailed(true));
    return () => { on = false; };
  }, [id]);
  const shown = useMemo(() => (def?.inputs || []).filter((i) => !i.showWhen || values[i.showWhen.id] === i.showWhen.value), [def, values]);
  const missing = shown.filter((i) => i.required && !filled(values[i.id]));
  const result = useMemo(() => (def && !missing.length ? runFormula(def, values) : null), [def, values]); // eslint-disable-line react-hooks/exhaustive-deps
  const inputs = useMemo(() => (def?.inputs || []).map((i) => ({ k: i.id, l: i.label, u: i.suffix })), [def]);
  const typed = useMemo(() => (def ? typedInputs(def.inputs, values) : {}), [def, values]);
  if (failed) return <p className="text-sm text-[#dc2626]">The tool could not be loaded. Check your connection and reload the page.</p>;
  if (!def) return <Loading />;

  const set = (key, v) => setValues((o) => ({ ...o, [key]: v }));
  const suffix = (s) => (s === "$" ? symbol : s);
  const entries = Object.entries(result || {}).filter(([k]) => !RICH.has(k));
  const error = result?.Error && entries.length === 1 ? result.Error : "";
  const long = (v) => /\n/.test(String(v)) || String(v).length > 60;
  const lead = entries.findIndex(([, v]) => !long(v) && String(v).length <= 28);
  const text = Object.fromEntries(entries.map(([k, v]) => [k, inCurrency(v, symbol)]));

  return (
    <div className="qt-flow">
      <section aria-label="Your values" className="card qt-ask">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <h2 className="me-auto text-lg font-bold">Your details</h2>
          <button type="button" className={quiet} onClick={() => setValues(sampleInputs(def.inputs))}>Load example</button>
          <button type="button" className={quiet} onClick={() => setValues({})} disabled={!Object.values(values).some(filled)}>Clear</button>
        </div>
        <div className="qt-fields">
          {shown.map((i) => {
            const fid = `${id}-${i.id}`;
            const hint = i.note ? `${fid}-note` : undefined;
            return (
              <div key={i.id}>
                <label htmlFor={fid} className="mb-1.5 block text-sm font-semibold">{i.label}{!i.required && !/optional/i.test(i.label) && <span className="ms-1.5 font-normal text-muted">(optional)</span>}</label>
                {i.type === "textarea" ? (
                  <textarea id={fid} aria-describedby={hint} rows={6} value={values[i.id] || ""} onChange={(e) => set(i.id, e.target.value)} placeholder={i.placeholder} className={`${field} min-h-40 resize-y`} />
                ) : i.type === "select" ? (
                  <span className="relative block">
                    <select id={fid} aria-describedby={hint} value={values[i.id] || ""} onChange={(e) => set(i.id, e.target.value)} className={`${field} appearance-none pe-10`}>
                      <option value="">Choose one</option>
                      {(i.options || []).map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                    <ChevronDown aria-hidden className="pointer-events-none absolute end-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  </span>
                ) : (
                  <span className="relative block">
                    <input id={fid} aria-describedby={hint} type={i.type === "number" ? "number" : "text"} step={i.type === "number" ? "any" : undefined} inputMode={i.type === "number" ? "decimal" : undefined} value={values[i.id] ?? ""} onChange={(e) => set(i.id, e.target.value)} placeholder={i.placeholder ? `e.g. ${i.placeholder}` : undefined} className={`${field} ${i.suffix ? "pe-20" : ""}`} />
                    {i.suffix && <span className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-sm text-muted">{suffix(i.suffix)}</span>}
                  </span>
                )}
                {i.note && <p id={hint} className="mt-1.5 text-xs leading-relaxed text-muted">{i.note}</p>}
              </div>
            );
          })}
        </div>
      </section>

      <Result actions={result && !error && !missing.length && <ResultActions result={text} name={id} />}>
        {missing.length > 0 ? <p className="text-sm text-muted">Fill in {missing.map((i) => i.label.replace(/\s*\([^)]*\)\s*$/, "").toLowerCase()).join(", ")} to see the answer.</p>
          : error ? <p className="text-sm font-semibold text-[#dc2626]">{error}</p>
            : result && (
              <div className="qt-sheet">
                {lead >= 0 && <div className="qt-lead"><p>{sentence(entries[lead][0])}</p><p className="text-4xl text-[var(--tool)]">{text[entries[lead][0]]}</p></div>}
                <dl className="qt-facts">
                  {entries.filter((_, k) => k !== lead).map(([k, v]) => (long(v) ? (
                    <div key={k} className="qt-fact qt-long"><dt>{sentence(k)}</dt><dd>{text[k]}</dd></div>
                  ) : (
                    <div key={k} className="qt-fact"><dt>{sentence(k)}</dt><dd>{text[k]}</dd></div>
                  )))}
                </dl>
                {result.series && <LineChartCard data={result.series} series={def.output?.chartSeries || Object.keys(result.series[0] || {}).filter((k) => k !== "x").map((k) => ({ key: k, label: k }))} curSymbol={symbol} />}
                {result.breakdown && <PieChartCard data={result.breakdown} curSymbol={symbol} />}
                {result.table && <DataTable columns={result.table.columns.map((c) => ({ ...c, label: sentence(c.label) }))} rows={result.table.rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, inCurrency(v, symbol)])))} />}
              </div>
            )}
      </Result>
      {result && !error && !missing.length && <OlderWorking id={id} inputs={inputs} values={typed} results={JSON.stringify(result)} />}
    </div>
  );
}
