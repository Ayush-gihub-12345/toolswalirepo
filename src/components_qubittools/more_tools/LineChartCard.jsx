import { useState } from "react";
import { CHART, money } from "./chart-colors";
import { sentence } from "./sentence";

const W = 640, H = 260, L = 66, B = 30, T = 12, RIGHT = 12;
const nice = (max) => { const p = 10 ** Math.floor(Math.log10(max || 1)); return [1, 2, 2.5, 5, 10].map((x) => x * p).find((x) => x >= max) || max; };
const short = (n) => new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);

/** Lines over a shared scale. data: [{ x, [key]: number }], series: [{ key, label }]. Point at it to read a value. */
export default function LineChartCard({ data, series, curSymbol, title, xLabel }) {
  const [at, setAt] = useState(null);
  if (!data?.length || !series?.length) return null;
  const values = data.flatMap((d) => series.map((s) => Number(d[s.key]) || 0));
  const low = Math.min(0, ...values), high = Math.max(0, ...values);
  const top = high > 0 ? nice(high) : 0, bottom = low < 0 ? -nice(-low) : 0, span = top - bottom || 1;
  const X = (i) => L + (data.length === 1 ? 0 : (i / (data.length - 1)) * (W - L - RIGHT));
  const Y = (v) => T + ((top - v) / span) * (H - T - B);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => bottom + f * span);
  const every = Math.max(1, Math.ceil(data.length / 8));
  const move = (e) => { const r = e.currentTarget.getBoundingClientRect(); const x = ((e.clientX - r.left) / r.width) * W; setAt(Math.max(0, Math.min(data.length - 1, Math.round(((x - L) / (W - L - RIGHT)) * (data.length - 1))))); };
  const show = at === null ? data.length - 1 : at;
  return (
    <div className="card p-4 sm:p-6">
      {title && <h3 className="mb-3 text-lg font-bold">{title}</h3>}
      <p className="sr-only">{series.map((s) => `${sentence(s.label)} goes from ${money(data[0][s.key], curSymbol)} at ${data[0].x} to ${money(data.at(-1)[s.key], curSymbol)} at ${data.at(-1).x}. `)}</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full touch-pan-y text-muted" aria-hidden="true" onPointerMove={move} onPointerLeave={() => setAt(null)}>
        {ticks.map((v, i) => (
          <g key={i}>
            <line x1={L} x2={W - RIGHT} y1={Y(v)} y2={Y(v)} stroke="var(--line)" />
            <text x={L - 8} y={Y(v) + 4} textAnchor="end" fontSize="12" fill="currentColor">{curSymbol && curSymbol.length < 3 ? curSymbol : ""}{short(v)}</text>
          </g>
        ))}
        {data.map((d, i) => (i % every === 0 ? <text key={i} x={X(i)} y={H - 9} textAnchor="middle" fontSize="12" fill="currentColor">{d.x}</text> : null))}
        {at !== null && <line x1={X(at)} x2={X(at)} y1={T} y2={H - B} stroke="var(--line-strong)" />}
        {series.map((s, i) => <path key={s.key} d={data.map((d, k) => `${k ? "L" : "M"}${X(k).toFixed(1)} ${Y(Number(d[s.key]) || 0).toFixed(1)}`).join("")} fill="none" stroke={CHART[i % CHART.length]} strokeWidth="2.5" strokeLinejoin="round" />)}
        {at !== null && series.map((s, i) => <circle key={s.key} cx={X(at)} cy={Y(Number(data[at][s.key]) || 0)} r="4" fill={CHART[i % CHART.length]} />)}
      </svg>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <li className="text-muted">{xLabel ? `${xLabel} ` : ""}{data[show].x}</li>
        {series.map((s, i) => <li key={s.key} className="flex items-center gap-1.5"><span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: CHART[i % CHART.length] }} /><span className="text-muted">{sentence(s.label)}</span> <span className="font-semibold tabular-nums">{money(data[show][s.key], curSymbol)}</span></li>)}
      </ul>
    </div>
  );
}
