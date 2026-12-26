import "./palm.css";
import { MOUNT_AT } from "@/lib/qubit/palmistry-more.js";

// A palm drawn with SVG. It is a left palm facing you (thumb on the left); `right` mirrors it. Lines draw themselves, and
// `long`, `short` and `tops` change the shape of the palm and the fingers.
const FINGERS = [["index", 81, 36, 72], ["middle", 120, 37, 44], ["ring", 160, 36, 62], ["little", 199, 31, 110]];
const TILT = { index: -5, middle: -1, ring: 3, little: 8 };
const LETTER = { jupiter: "J", saturn: "S", apollo: "A", mercury: "M", venus: "V", moon: "Mo" };

export const THUMB = { c: [72, 300], to: [46, 232], joint: 0.64 };
// The crease of the thumb's joint, drawn across its curve.
function crease({ c, to, joint: t }) {
  const p = [0, 1].map((k) => (1 - t) ** 2 * [116, 330][k] + 2 * t * (1 - t) * c[k] + t * t * to[k]), v = [0, 1].map((k) => 2 * (1 - t) * (c[k] - [116, 330][k]) + 2 * t * (to[k] - c[k])), n = Math.hypot(...v), a = [-v[1] / n, v[0] / n], f = (x) => x.toFixed(1);
  return `M${f(p[0] + a[0] * 14)} ${f(p[1] + a[1] * 14)}Q${f(p[0] - (v[0] / n) * 5)} ${f(p[1] - (v[1] / n) * 5)} ${f(p[0] - a[0] * 14)} ${f(p[1] - a[1] * 14)}`;
}

export default function Hand({ lines = [], mounts = [], on = [], mark = null, right = false, long = true, short = false, tops = {}, thumb = THUMB, label = "A palm", className = "" }) {
  const sq = long ? 0 : 26, k = (370 - 178 - sq) / 192, flip = right ? "translate(310 0) scale(-1 1)" : undefined, fit = `translate(0 ${(370 * (1 - k)).toFixed(2)}) scale(1 ${k.toFixed(4)})`;
  const shape = (p) => (
    <g {...p}>
      <path d="M90 352L96 412H214L222 352Z" />
      <rect x="78" y={178 + sq} width="155" height={192 - sq} rx="34" />
      <path d="M84 246C80 262 74 272 66 276L96 362L140 330Z" />
      <path d={`M116 330Q${thumb.c[0]} ${thumb.c[1]} ${thumb.to[0]} ${thumb.to[1]}`} fill="none" stroke={p.fill} strokeWidth={p.stroke ? 47 : 42} strokeLinecap="round" />
      {FINGERS.map(([id, x, w, y]) => { const top = (tops[id] ?? y) + sq + (short ? 26 : 0); return <rect key={id} x={x} y={top} width={w} height={214 + sq - top} rx={w / 2} transform={`rotate(${TILT[id]} ${x + w / 2} ${206 + sq})`} />; })}
    </g>
  );
  const word = (x, y, t, p) => <text x={x} y={y} transform={right ? `translate(${2 * x} 0) scale(-1 1)` : undefined} textAnchor="middle" dominantBaseline="central" {...p}>{t}</text>;
  return (
    <svg viewBox="8 26 294 388" className={`ph ${className}`} role="img" aria-label={label}>
      <g transform={flip}>
        {shape({ fill: "#b57a52", stroke: "#b57a52", strokeWidth: 5, strokeLinejoin: "round" })}
        {shape({ fill: "#f7cfae" })}
        <g fill="none" stroke="#c98f66" strokeWidth="1.8" strokeLinecap="round" opacity=".75">
          {FINGERS.flatMap(([id, x, w, y]) => { const top = (tops[id] ?? y) + sq + (short ? 26 : 0), len = 196 + sq - top; return [0.36, 0.68].map((t) => <path key={`${id}${t}`} transform={`rotate(${TILT[id]} ${x + w / 2} ${206 + sq})`} d={`M${x + 7} ${top + len * t}Q${x + w / 2} ${top + len * t + 4} ${x + w - 7} ${top + len * t}`} />); })}
          <path d={crease(thumb)} />
        </g>
        <g transform={fit}>
          <ellipse cx="104" cy="312" rx="30" ry="44" fill="#e79f7a" opacity=".35" /><ellipse cx="208" cy="326" rx="24" ry="42" fill="#e79f7a" opacity=".28" />
          {lines.map((l, i) => <g key={`${l.id}${l.d}${l.dash || ""}`} style={{ "--i": i }}>
            <path d={l.d} className={`ph-line ${l.dash ? "ph-dash" : l.focus ? "ph-solid ph-focus" : "ph-solid"}`} pathLength={l.dash ? undefined : 1} stroke={l.color} strokeWidth={l.w || 4.6} strokeDasharray={l.dash} opacity={l.dim ? 0.28 : 1} />
            {l.extra && <path key={l.extra} d={l.extra} className="ph-line ph-solid" pathLength="1" stroke={l.color} strokeWidth="3.4" />}
          </g>)}
          {mounts.map((m, i) => { const [x, y] = MOUNT_AT[m], hot = on.includes(m); return <g key={m} className="ph-mount" data-on={hot} style={{ "--i": i }}><circle cx={x} cy={y} r="12" fill={hot ? "#be185d" : "#fff"} opacity={hot ? 0.5 : 0} /><circle cx={x} cy={y} r="12" fill={hot ? "#be185d" : "#fff"} stroke="#b57a52" strokeWidth="1.4" />{word(x, y, LETTER[m], { fontSize: 12, fontWeight: 800, fill: hot ? "#fff" : "#6b4a2b" })}</g>; })}
          {mark && <g key={mark.d + mark.at} transform={`translate(${mark.at[0]} ${mark.at[1]}) scale(1.3)`}><path d={mark.d} className="ph-line ph-solid ph-focus" pathLength="1" stroke="#7c2d12" strokeWidth="3" /></g>}
        </g>
      </g>
    </svg>
  );
}
