"use client";

import { useId } from "react";
import { fmt } from "@/lib/qubit/probability.js";

// The small SVG charts used by the distribution and plot calculators. They take plain numbers and draw; they colour
// themselves from the tool colour, and the text follows the page colour so they read in light and dark themes.

export const COLOR = "var(--tool,#7c3aed)";
const W = 560, M = { l: 54, r: 14, t: 14, b: 40 };
export const PALETTE = ["#7c3aed", "#2563eb", "#0d9488", "#d97706", "#dc2626", "#db2777", "#65a30d", "#0891b2", "#9333ea", "#ea580c"];
const tick = (v) => fmt(v, 4);
const TXT = { fill: "currentColor", fillOpacity: 0.72 };

export function niceTicks(lo, hi, count = 5) {
  if (!(hi > lo)) return [lo];
  const raw = (hi - lo) / count, mag = 10 ** Math.floor(Math.log10(raw)), r = raw / mag;
  const step = (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * mag, out = [];
  for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + step * 1e-9 && out.length < 40; v += step) out.push(Number(v.toPrecision(12)));
  return out;
}

function Frame({ x, y, xLabel, yLabel, xTicks, yTicks, h = 300, label, children }) {
  const iw = W - M.l - M.r, ih = h - M.t - M.b;
  const sx = (v) => M.l + ((v - x[0]) / (x[1] - x[0] || 1)) * iw;
  const sy = (v) => M.t + ih - ((v - y[0]) / (y[1] - y[0] || 1)) * ih;
  const xt = xTicks ?? niceTicks(x[0], x[1], 6), yt = yTicks ?? niceTicks(y[0], y[1], 5);
  return (
    <svg viewBox={`0 0 ${W} ${h}`} className="h-auto w-full" role="img" aria-label={label} style={{ fontSize: 11 }}>
      {yt.map((v) => (
        <g key={`y${v}`}>
          <line x1={M.l} x2={W - M.r} y1={sy(v)} y2={sy(v)} stroke="currentColor" strokeOpacity="0.12" />
          <text x={M.l - 6} y={sy(v) + 4} textAnchor="end" {...TXT}>{tick(v)}</text>
        </g>
      ))}
      <line x1={M.l} x2={W - M.r} y1={sy(y[0])} y2={sy(y[0])} stroke="currentColor" strokeOpacity="0.45" />
      {xt.map((v) => (
        <g key={`x${v}`}>
          <line x1={sx(v)} x2={sx(v)} y1={sy(y[0])} y2={sy(y[0]) + 4} stroke="currentColor" strokeOpacity="0.45" />
          <text x={sx(v)} y={sy(y[0]) + 17} textAnchor="middle" {...TXT}>{tick(v)}</text>
        </g>
      ))}
      {xLabel && <text x={M.l + iw / 2} y={h - 6} textAnchor="middle" {...TXT}>{xLabel}</text>}
      {yLabel && <text transform="rotate(-90)" x={-(M.t + ih / 2)} y={13} textAnchor="middle" {...TXT}>{yLabel}</text>}
      {children(sx, sy, { iw, ih })}
    </svg>
  );
}

const path = (pts, sx, sy) => pts.map(([a, b], i) => `${i ? "L" : "M"}${sx(a).toFixed(1)},${sy(b).toFixed(1)}`).join(" ");

/** A curve of fn from `from` to `to`, with shaded ranges [{from, to}] and dashed vertical marks [{x, label}]. */
export function CurvePlot({ fn, from, to, shades = [], marks = [], xLabel = "x", yLabel = "Density", label = "Curve", n = 240 }) {
  const id = useId();
  const pts = Array.from({ length: n + 1 }, (_, i) => { const x = from + ((to - from) * i) / n, y = fn(x); return [x, Number.isFinite(y) ? y : 0]; });
  const ys = pts.map((p) => p[1]).sort((a, b) => a - b);
  const top = ys[ys.length - 1], cap = ys[Math.floor(ys.length * 0.97)] * 2.2;
  const ymax = (top > cap && cap > 0 ? cap : top) * 1.1 || 1;
  return (
    <Frame x={[from, to]} y={[0, ymax]} xLabel={xLabel} yLabel={yLabel} label={label}>
      {(sx, sy, { iw, ih }) => (
        <>
          <clipPath id={id}><rect x={M.l} y={M.t} width={iw} height={ih} /></clipPath>
          <g clipPath={`url(#${id})`}>
            {shades.map((s, i) => {
              const a = Math.max(from, s.from), b = Math.min(to, s.to);
              if (!(b > a)) return null;
              const part = Array.from({ length: 81 }, (_, k) => { const x = a + ((b - a) * k) / 80, y = fn(x); return [x, Number.isFinite(y) ? y : 0]; });
              return <path key={i} d={`M${sx(a)},${sy(0)} ${part.map(([p, q]) => `L${sx(p).toFixed(1)},${sy(q).toFixed(1)}`).join(" ")} L${sx(b)},${sy(0)} Z`} fill={COLOR} fillOpacity="0.32" />;
            })}
            <path d={path(pts, sx, sy)} fill="none" stroke={COLOR} strokeWidth="2.2" strokeLinejoin="round" />
          </g>
          {marks.filter((m) => m.x >= from && m.x <= to).map((m, i) => (
            <g key={i}>
              <line x1={sx(m.x)} x2={sx(m.x)} y1={M.t} y2={sy(0)} stroke="currentColor" strokeOpacity="0.5" strokeDasharray="4 3" />
              {m.label && <text x={sx(m.x) + 4} y={M.t + 11 + i * 12} {...TXT}>{m.label}</text>}
            </g>
          ))}
        </>
      )}
    </Frame>
  );
}

/** Bars for a list of counts or chances: items [{label, y, hl}]. `hl` bars are drawn in full colour, the rest softer. */
export function BarsPlot({ items, xLabel = "k", yLabel = "Chance", label = "Bar chart", percent = false }) {
  const n = items.length, ymax = Math.max(...items.map((i) => i.y)) * 1.12 || 1, every = Math.ceil(n / 14);
  return (
    <Frame x={[0, n]} y={[0, ymax]} xTicks={[]} xLabel={xLabel} yLabel={yLabel} label={label}>
      {(sx, sy) => (
        <>
          {items.map((it, i) => {
            const bw = Math.max(1, (sx(1) - sx(0)) * 0.78), x = sx(i) + ((sx(1) - sx(0)) - bw) / 2;
            return (
              <g key={i}>
                <rect x={x} y={sy(it.y)} width={bw} height={Math.max(0, sy(0) - sy(it.y))} fill={COLOR} fillOpacity={it.hl === false ? 0.28 : 0.9} rx={Math.min(3, bw / 4)} />
                {i % every === 0 && <text x={x + bw / 2} y={sy(0) + 16} textAnchor="middle" {...TXT}>{it.label}</text>}
              </g>
            );
          })}
        </>
      )}
    </Frame>
  );
}

/** Two bars side by side for each label (observed against expected). */
export function GroupBars({ labels, a, b, aName, bName, yLabel = "Share", xLabel, label = "Grouped bar chart" }) {
  const n = labels.length, ymax = Math.max(...a, ...b) * 1.2 || 1;
  return (
    <Frame x={[0, n]} y={[0, ymax]} xTicks={[]} xLabel={xLabel} yLabel={yLabel} label={label}>
      {(sx, sy) => {
        const slot = sx(1) - sx(0), bw = slot * 0.36;
        return (
          <>
            {labels.map((l, i) => (
              <g key={i}>
                <rect x={sx(i) + slot * 0.1} y={sy(a[i])} width={bw} height={Math.max(0, sy(0) - sy(a[i]))} fill={COLOR} fillOpacity="0.9" rx="2" />
                <rect x={sx(i) + slot * 0.1 + bw} y={sy(b[i])} width={bw} height={Math.max(0, sy(0) - sy(b[i]))} fill="#f59e0b" fillOpacity="0.9" rx="2" />
                <text x={sx(i) + slot / 2} y={sy(0) + 16} textAnchor="middle" {...TXT}>{l}</text>
              </g>
            ))}
            <rect x={W - 150} y={M.t} width="10" height="10" fill={COLOR} /><text x={W - 135} y={M.t + 9} {...TXT}>{aName}</text>
            <rect x={W - 150} y={M.t + 16} width="10" height="10" fill="#f59e0b" /><text x={W - 135} y={M.t + 25} {...TXT}>{bName}</text>
          </>
        );
      }}
    </Frame>
  );
}

/** A histogram from bin edges and counts, with an optional curve laid over it. */
export function HistPlot({ edges, counts, overlay, xLabel = "Value", yLabel = "Frequency", label = "Histogram" }) {
  const x = [edges[0], edges[edges.length - 1]], top = Math.max(...counts, ...(overlay ? overlay.ys : [0])) * 1.12 || 1;
  const ticks = counts.length <= 12 ? edges : undefined;
  return (
    <Frame x={x} y={[0, top]} xTicks={ticks} xLabel={xLabel} yLabel={yLabel} label={label}>
      {(sx, sy, { iw, ih }) => (
        <>
          {counts.map((c, i) => <rect key={i} x={sx(edges[i])} y={sy(c)} width={Math.max(0.5, sx(edges[i + 1]) - sx(edges[i]))} height={Math.max(0, sy(0) - sy(c))} fill={COLOR} fillOpacity="0.75" stroke="var(--card,#fff)" strokeWidth="1" />)}
          {overlay && (
            <>
              <clipPath id="hist-clip"><rect x={M.l} y={M.t} width={iw} height={ih} /></clipPath>
              <path clipPath="url(#hist-clip)" d={path(overlay.xs.map((v, i) => [v, overlay.ys[i]]), sx, sy)} fill="none" stroke="#f59e0b" strokeWidth="2.2" />
            </>
          )}
        </>
      )}
    </Frame>
  );
}

/** Frequency polygon: dots at class midpoints joined by lines, closed at zero on both ends. */
export function PolygonPlot({ edges, mids, freqs, xLabel = "Value", yLabel = "Frequency", bars = false, label = "Frequency polygon" }) {
  const w = edges[1] - edges[0];
  const pts = [[mids[0] - w, 0], ...mids.map((m, i) => [m, freqs[i]]), [mids[mids.length - 1] + w, 0]];
  const top = Math.max(...freqs) * 1.12 || 1;
  return (
    <Frame x={[pts[0][0], pts[pts.length - 1][0]]} y={[0, top]} xLabel={xLabel} yLabel={yLabel} label={label}>
      {(sx, sy) => (
        <>
          {bars && freqs.map((c, i) => <rect key={i} x={sx(edges[i])} y={sy(c)} width={Math.max(0.5, sx(edges[i + 1]) - sx(edges[i]))} height={Math.max(0, sy(0) - sy(c))} fill={COLOR} fillOpacity="0.14" />)}
          <path d={path(pts, sx, sy)} fill="none" stroke={COLOR} strokeWidth="2.2" strokeLinejoin="round" />
          {pts.map(([a, b], i) => <circle key={i} cx={sx(a)} cy={sy(b)} r="3.5" fill={COLOR} />)}
        </>
      )}
    </Frame>
  );
}

/** A horizontal box plot from boxStats. */
export function BoxPlotChart({ s, label = "Box plot" }) {
  const all = [s.min, s.max], pad = (s.max - s.min || 1) * 0.06, lo = all[0] - pad, hi = all[1] + pad;
  return (
    <Frame x={[lo, hi]} y={[0, 1]} yTicks={[]} h={170} xLabel="Value" label={label}>
      {(sx, sy) => {
        const y1 = sy(0.7), y2 = sy(0.3), ym = sy(0.5);
        return (
          <>
            <line x1={sx(s.whiskerLow)} x2={sx(s.q1)} y1={ym} y2={ym} stroke="currentColor" strokeWidth="2" />
            <line x1={sx(s.q3)} x2={sx(s.whiskerHigh)} y1={ym} y2={ym} stroke="currentColor" strokeWidth="2" />
            <line x1={sx(s.whiskerLow)} x2={sx(s.whiskerLow)} y1={sy(0.6)} y2={sy(0.4)} stroke="currentColor" strokeWidth="2" />
            <line x1={sx(s.whiskerHigh)} x2={sx(s.whiskerHigh)} y1={sy(0.6)} y2={sy(0.4)} stroke="currentColor" strokeWidth="2" />
            <rect x={sx(s.q1)} y={y1} width={Math.max(1, sx(s.q3) - sx(s.q1))} height={y2 - y1} fill={COLOR} fillOpacity="0.3" stroke={COLOR} strokeWidth="2" />
            <line x1={sx(s.median)} x2={sx(s.median)} y1={y1} y2={y2} stroke={COLOR} strokeWidth="3.5" />
            <circle cx={sx(s.mean)} cy={ym} r="3.5" fill="#f59e0b" stroke="var(--card,#fff)" />
            {s.outliers.slice(0, 200).map((o, i) => <circle key={i} cx={sx(o)} cy={ym} r="3.5" fill="none" stroke="#dc2626" strokeWidth="2" />)}
          </>
        );
      }}
    </Frame>
  );
}

/** A dot plot: one dot for each value, stacked over the number line. */
export function DotPlotChart({ values, label = "Dot plot" }) {
  const counts = new Map();
  for (const v of values) counts.set(v, (counts.get(v) || 0) + 1);
  const keys = [...counts.keys()].sort((a, b) => a - b), tallest = Math.max(...counts.values());
  const lo = keys[0], hi = keys[keys.length - 1], pad = (hi - lo || 1) * 0.08, h = 260;
  const ih = h - M.t - M.b, iw = W - M.l - M.r;
  const r = Math.max(2, Math.min(9, ih / tallest / 2 - 0.5, (iw / Math.max(keys.length, 1)) / 2 - 0.5));
  return (
    <Frame x={[lo - pad, hi + pad]} y={[0, 1]} yTicks={[]} xTicks={keys.length <= 14 ? keys : undefined} h={h} xLabel="Value" label={label}>
      {(sx, sy) => keys.map((k) => Array.from({ length: counts.get(k) }, (_, i) => <circle key={`${k}-${i}`} cx={sx(k)} cy={sy(0) - r - 2 - i * (r * 2 + 1)} r={r} fill={COLOR} fillOpacity="0.85" />))}
    </Frame>
  );
}

/** A pie chart from pieSlices, with a key. */
export function PieChart({ slices, label = "Pie chart" }) {
  const R = 130, C = 150, rad = (d) => ((d - 90) * Math.PI) / 180;
  const pt = (d, r = R) => [C + r * Math.cos(rad(d)), C + r * Math.sin(rad(d))];
  return (
    <div className="grid gap-3">
      <svg viewBox="0 0 300 300" className="mx-auto h-auto w-full max-w-[320px]" role="img" aria-label={label} style={{ fontSize: 12 }}>
        {slices.filter((s) => s.share > 0).map((s, i) => {
          const col = PALETTE[slices.indexOf(s) % PALETTE.length];
          if (s.share >= 0.9999) return <circle key={i} cx={C} cy={C} r={R} fill={col} />;
          const [x1, y1] = pt(s.start), [x2, y2] = pt(s.start + s.deg), [tx, ty] = pt(s.start + s.deg / 2, R * 0.66);
          return (
            <g key={i}>
              <path d={`M${C},${C} L${x1.toFixed(2)},${y1.toFixed(2)} A${R},${R} 0 ${s.deg > 180 ? 1 : 0} 1 ${x2.toFixed(2)},${y2.toFixed(2)} Z`} fill={col} stroke="var(--card,#fff)" strokeWidth="2" />
              {s.share >= 0.06 && <text x={tx} y={ty + 4} textAnchor="middle" fill="#fff" fontWeight="700">{fmt(s.share * 100, 3)}%</text>}
            </g>
          );
        })}
      </svg>
      <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
        {slices.map((s, i) => <li key={i} className="flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: PALETTE[i % PALETTE.length] }} />{s.label}</li>)}
      </ul>
    </div>
  );
}
