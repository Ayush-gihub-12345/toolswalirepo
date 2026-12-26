"use client";

import { COLOR, PALETTE, niceTicks } from "../statistics_tools/dist-plots.jsx";
import { fmt } from "@/lib/qubit/probability.js";

// SVG charts for the simulators. They take plain numbers, colour themselves from the tool colour, and let the text follow
// the page colour, so they read in light and dark themes and can be saved as pictures.

const TXT = { fill: "currentColor", fillOpacity: 0.72 };
const tick = (v) => fmt(v, 4);
const M = { l: 54, r: 14, t: 14, b: 40 };

/**
 * Lines and dots on axes.
 * series: [{ pts: [[x, y]], color?, width?, dash?, name? }]   dots: [{ x, y, r?, color?, label? }]
 * With `equal` one unit is as long across as up (orbits, flights); the height is then worked out from the data.
 */
export function LinePlot({ series = [], dots = [], x, y, xLabel, yLabel, label = "Chart", width = 560, height = 300, equal = false, legend = true, xTicks, yTicks }) {
  const all = series.flatMap((s) => s.pts).concat(dots.map((d) => [d.x, d.y]));
  if (!all.length) return null;
  const lo = (i) => Math.min(...all.map((p) => p[i])), hi = (i) => Math.max(...all.map((p) => p[i]));
  let xr = x || [lo(0), hi(0)], yr = y || [lo(1), hi(1)];
  const pad = (r, f) => (r[1] > r[0] ? [r[0], r[1]] : [r[0] - 1, r[1] + 1]).map((v, i) => v + (i ? f : -f) * ((r[1] > r[0] ? r[1] - r[0] : 2) || 1));
  if (!x) xr = pad(xr, 0.04);
  if (!y) yr = pad(yr, 0.06);
  let W = width, h = height;
  if (equal) {
    const span = Math.max(xr[1] - xr[0], yr[1] - yr[0]);
    const cx = (xr[0] + xr[1]) / 2, cy = (yr[0] + yr[1]) / 2;
    xr = [cx - span / 2, cx + span / 2]; yr = [cy - span / 2, cy + span / 2];
    h = Math.min(W, 460);
  }
  const iw = W - M.l - M.r, ih = h - M.t - M.b;
  const sx = (v) => M.l + ((v - xr[0]) / (xr[1] - xr[0] || 1)) * iw;
  const sy = (v) => M.t + ih - ((v - yr[0]) / (yr[1] - yr[0] || 1)) * ih;
  const xt = xTicks ?? niceTicks(xr[0], xr[1], 6), yt = yTicks ?? niceTicks(yr[0], yr[1], 5);
  const d = (pts) => pts.map(([a, b], i) => `${i ? "L" : "M"}${sx(a).toFixed(1)},${sy(b).toFixed(1)}`).join(" ");
  const named = series.filter((s) => s.name);
  return (
    <svg viewBox={`0 0 ${W} ${h}`} className="h-auto w-full" role="img" aria-label={label} style={{ fontSize: 11 }}>
      {yt.map((v) => (
        <g key={`y${v}`}>
          <line x1={M.l} x2={W - M.r} y1={sy(v)} y2={sy(v)} stroke="currentColor" strokeOpacity="0.12" />
          <text x={M.l - 6} y={sy(v) + 4} textAnchor="end" {...TXT}>{tick(v)}</text>
        </g>
      ))}
      {xt.map((v) => (
        <g key={`x${v}`}>
          <line x1={sx(v)} x2={sx(v)} y1={M.t} y2={M.t + ih} stroke="currentColor" strokeOpacity="0.07" />
          <text x={sx(v)} y={M.t + ih + 16} textAnchor="middle" {...TXT}>{tick(v)}</text>
        </g>
      ))}
      <rect x={M.l} y={M.t} width={iw} height={ih} fill="none" stroke="currentColor" strokeOpacity="0.35" />
      {xLabel && <text x={M.l + iw / 2} y={h - 6} textAnchor="middle" {...TXT}>{xLabel}</text>}
      {yLabel && <text transform="rotate(-90)" x={-(M.t + ih / 2)} y={13} textAnchor="middle" {...TXT}>{yLabel}</text>}
      <clipPath id={`clip-${label.replace(/\W/g, "")}`}><rect x={M.l} y={M.t} width={iw} height={ih} /></clipPath>
      <g clipPath={`url(#clip-${label.replace(/\W/g, "")})`}>
        {series.map((s, i) => <path key={i} d={d(s.pts)} fill="none" stroke={s.color || PALETTE[i % PALETTE.length]} strokeWidth={s.width ?? 2} strokeDasharray={s.dash} strokeLinejoin="round" strokeLinecap="round" strokeOpacity={s.opacity ?? 1} />)}
        {dots.map((p, i) => <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={p.r ?? 4} fill={p.color || COLOR} />)}
      </g>
      {dots.filter((p) => p.label).map((p, i) => <text key={i} x={Math.min(sx(p.x) + 7, W - M.r - 4)} y={sy(p.y) - 7} {...TXT}>{p.label}</text>)}
      {legend && named.map((s, i) => (
        <g key={i} transform={`translate(${M.l + 10 + i * 118}, ${M.t + 12})`}>
          <line x1="0" x2="16" y1="-3" y2="-3" stroke={s.color || PALETTE[series.indexOf(s) % PALETTE.length]} strokeWidth="3" strokeDasharray={s.dash} />
          <text x="21" y="1" {...TXT}>{s.name}</text>
        </g>
      ))}
    </svg>
  );
}

/** Dots of two colours inside a square, with the quarter circle drawn over (for the pi darts). */
export function DartBoard({ points }) {
  const S = 360, m = 10, q = S - 2 * m;
  return (
    <svg viewBox={`0 0 ${S} ${S}`} className="mx-auto h-auto w-full max-w-[360px]" role="img" aria-label="Darts thrown at a square with a quarter circle in it">
      <rect x={m} y={m} width={q} height={q} fill="none" stroke="currentColor" strokeOpacity="0.45" />
      {points.map(([px, py, hit], i) => <circle key={i} cx={m + px * q} cy={m + q - py * q} r="1.6" fill={hit ? "#16a34a" : "#dc2626"} fillOpacity="0.8" />)}
      <path d={`M${m},${m + q} A${q},${q} 0 0 0 ${m + q},${m}`} fill="none" stroke="currentColor" strokeOpacity="0.85" strokeWidth="1.5" />
    </svg>
  );
}

/** Rectangles along a time line: [{ id, start, end }] coloured by id, with a time scale. */
export function Gantt({ chart, label = "Schedule chart" }) {
  const ids = [...new Set(chart.map((c) => c.id).filter((i) => i !== "idle"))];
  const end = chart[chart.length - 1].end, W = 560, ml = 8, mr = 8, h = 96;
  const sx = (t) => ml + (t / end) * (W - ml - mr);
  const step = Math.max(1, Math.ceil(end / 20));
  const col = (id) => (id === "idle" ? "#94a3b8" : PALETTE[ids.indexOf(id) % PALETTE.length]);
  const ticks = [];
  for (let t = 0; t <= end; t += step) ticks.push(t);
  if (ticks[ticks.length - 1] !== end) ticks.push(end);
  return (
    <svg viewBox={`0 0 ${W} ${h}`} className="h-auto w-full" role="img" aria-label={label} style={{ fontSize: 11 }}>
      {chart.map((c, i) => (
        <g key={i}>
          <rect x={sx(c.start)} y="12" width={Math.max(1, sx(c.end) - sx(c.start))} height="44" fill={col(c.id)} fillOpacity={c.id === "idle" ? 0.35 : 0.9} stroke="var(--card,#fff)" strokeWidth="1.5" rx="3" />
          {sx(c.end) - sx(c.start) > 16 && <text x={(sx(c.start) + sx(c.end)) / 2} y="39" textAnchor="middle" fill={c.id === "idle" ? "currentColor" : "#fff"} fontWeight="700">{c.id === "idle" ? "idle" : c.id}</text>}
        </g>
      ))}
      {ticks.map((t) => (
        <g key={t}>
          <line x1={sx(t)} x2={sx(t)} y1="56" y2="62" stroke="currentColor" strokeOpacity="0.5" />
          <text x={sx(t)} y="76" textAnchor="middle" {...TXT}>{t}</text>
        </g>
      ))}
    </svg>
  );
}

/** The head of a disk moving between cylinders: one row per stop, going down. */
export function DiskPath({ path, cylinders }) {
  const W = 560, ml = 20, mr = 20, rowH = 26, h = 34 + (path.length - 1) * rowH + 24;
  const sx = (c) => ml + (c / (cylinders - 1)) * (W - ml - mr), sy = (i) => 30 + i * rowH;
  return (
    <svg viewBox={`0 0 ${W} ${h}`} className="h-auto w-full" role="img" aria-label="Path of the disk head across the cylinders" style={{ fontSize: 11 }}>
      <line x1={ml} x2={W - mr} y1="18" y2="18" stroke="currentColor" strokeOpacity="0.4" />
      {[0, cylinders - 1].map((c) => <text key={c} x={sx(c)} y="12" textAnchor={c ? "end" : "start"} {...TXT}>{c}</text>)}
      <path d={path.map((c, i) => `${i ? "L" : "M"}${sx(c)},${sy(i)}`).join(" ")} fill="none" stroke={COLOR} strokeWidth="2" strokeLinejoin="round" />
      {path.map((c, i) => (
        <g key={i}>
          <circle cx={sx(c)} cy={sy(i)} r="4" fill={i === 0 ? "#f59e0b" : COLOR} />
          <text x={Math.min(Math.max(sx(c), 14), W - 14)} y={sy(i) - 7} textAnchor="middle" {...TXT}>{c}</text>
        </g>
      ))}
    </svg>
  );
}

/** Two bodies on a line with arrows for their speeds: "before" and "after" a collision. */
export function CollisionPicture({ m1, v1, m2, v2, u1, u2 }) {
  const W = 560, rows = [["Before", v1, v2], ["After", u1, u2]];
  const vmax = Math.max(1e-9, ...rows.flatMap(([, a, b]) => [Math.abs(a), Math.abs(b)]));
  const size = (m) => 26 + 30 * Math.cbrt(m / Math.max(m1, m2));
  const arrow = (cx, v, y) => {
    const len = (Math.abs(v) / vmax) * 90, dir = Math.sign(v);
    if (len < 1) return <text x={cx} y={y} textAnchor="middle" {...TXT}>at rest</text>;
    const x2 = cx + dir * len;
    return (
      <g stroke="#f59e0b" strokeWidth="3" fill="#f59e0b">
        <line x1={cx} x2={x2} y1={y} y2={y} />
        <path d={`M${x2},${y} l${-dir * 9},-6 l0,12 z`} stroke="none" />
        <text x={(cx + x2) / 2} y={y - 9} textAnchor="middle" stroke="none" {...TXT}>{fmt(v, 4)} m/s</text>
      </g>
    );
  };
  return (
    <svg viewBox={`0 0 ${W} 250`} className="h-auto w-full" role="img" aria-label="The two bodies before and after the collision" style={{ fontSize: 11 }}>
      {rows.map(([name, a, b], r) => {
        const y = 100 + r * 120, s1 = size(m1), s2 = size(m2);
        return (
          <g key={name}>
            <text x="8" y={y - 62} fontWeight="700" fill="currentColor">{name}</text>
            <line x1="8" x2={W - 8} y1={y} y2={y} stroke="currentColor" strokeOpacity="0.3" />
            <rect x={150 - s1 / 2} y={y - s1} width={s1} height={s1} rx="4" fill={PALETTE[0]} fillOpacity="0.9" />
            <text x="150" y={y - s1 / 2 + 4} textAnchor="middle" fill="#fff" fontWeight="700">{fmt(m1, 4)} kg</text>
            <rect x={410 - s2 / 2} y={y - s2} width={s2} height={s2} rx="4" fill={PALETTE[1]} fillOpacity="0.9" />
            <text x="410" y={y - s2 / 2 + 4} textAnchor="middle" fill="#fff" fontWeight="700">{fmt(m2, 4)} kg</text>
            {arrow(150, a, y - s1 - 16)}
            {arrow(410, b, y - s2 - 16)}
          </g>
        );
      })}
    </svg>
  );
}
