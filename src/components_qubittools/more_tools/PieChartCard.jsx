import { CHART, money } from "./chart-colors";
import { sentence } from "./sentence";

/** A ring chart with its shares written out. data: [{ name, value }] */
export default function PieChartCard({ data, curSymbol, title }) {
  const items = data.map((d) => ({ name: d.name, value: Math.max(0, Number(d.value) || 0) }));
  const total = items.reduce((s, d) => s + d.value, 0);
  if (!total) return null;
  const R = 40, C = 2 * Math.PI * R;
  let before = 0;
  return (
    <div className="card p-4 sm:p-6" role="group" aria-label={title || "Breakdown"}>
      {title && <h3 className="mb-3 text-lg font-bold">{title}</h3>}
      <div className="flex flex-col items-center gap-5 sm:flex-row">
        <svg viewBox="0 0 100 100" className="h-40 w-40 shrink-0 -rotate-90" aria-hidden="true">
          {items.map((d, i) => {
            const len = (d.value / total) * C;
            const arc = <circle key={i} cx="50" cy="50" r={R} fill="none" stroke={CHART[i % CHART.length]} strokeWidth="16" strokeDasharray={`${Math.max(0, len - (items.length > 1 ? 0.8 : 0))} ${C}`} strokeDashoffset={-before} />;
            before += len;
            return arc;
          })}
        </svg>
        <ul className="grid w-full min-w-0 gap-2 text-sm">
          {items.map((d, i) => (
            <li key={i} className="flex items-center gap-2">
              <span aria-hidden className="h-3 w-3 shrink-0 rounded-lg" style={{ background: CHART[i % CHART.length] }} />
              <span className="min-w-0 flex-1 text-muted">{sentence(d.name)}</span>
              <span className="font-semibold tabular-nums">{money(d.value, curSymbol, 2)}</span>
              <span className="w-11 text-end tabular-nums text-muted">{((d.value / total) * 100).toFixed(0)}%</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
