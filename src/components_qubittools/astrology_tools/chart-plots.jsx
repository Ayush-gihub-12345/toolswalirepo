// Pictures for the chart tools: a chart wheel, North and South Indian kundlis and the Matrix of Destiny star.
import { GLYPH, norm, dms, signOf, SIGN_NAMES } from "@/lib/qubit/ephem.js";

const FE = "\uFE0E", SIGN_GLYPH = "♈♉♊♋♌♍♎♏♐♑♒♓", INK = { Fire: "#dc2626", Earth: "#15803d", Air: "#b45309", Water: "#1d4ed8" }, ELS = ["Fire", "Earth", "Air", "Water"], LINE = { soft: "#2563eb", hard: "#dc2626", mix: "#64748b" };
// Push labels that would overlap apart, keeping their order round the circle.
function spread(points, min) {
  const l = points.map((p) => ({ ...p, at: norm(p.lon) })).sort((a, b) => a.at - b.at);
  for (let k = 0; k < 60; k++) for (let i = 0; i < l.length && l.length > 1; i++) { const a = l[i], b = l[(i + 1) % l.length], g = norm(b.at - a.at); if (g < min || g > 360 - min) { const d = g > 180 ? g - 360 : g, m = (min - d) / 2; a.at = norm(a.at - m / 2); b.at = norm(b.at + m / 2); } }
  return l;
}
export function Wheel({ points, cusps, aspects = [], outer }) {
  const turn = cusps ? cusps[0] : 0, xy = (x, r) => { const a = ((180 + (x - turn)) * Math.PI) / 180; return [+(200 + r * Math.cos(a)).toFixed(2), +(200 - r * Math.sin(a)).toFixed(2)]; };
  const R = outer ? 158 : 190, r1 = R - 26, r2 = r1 - 50, find = Object.fromEntries(points.map((p) => [p.name, p.lon])), seg = (x, a, b, props) => { const [p, q] = [xy(x, a), xy(x, b)]; return <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} {...props} />; };
  const body = (l, tick, dir, lab, size) => spread(l, size).map((p) => { const [x, y] = xy(p.at, lab); return <g key={p.name}>{seg(p.lon, tick, tick + dir * 6, { stroke: "currentColor", strokeWidth: 1.2 })}<text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={/^[A-Z]/.test(GLYPH[p.name]) ? 11 : 17} fontWeight="600" fill="currentColor">{GLYPH[p.name]}{FE}{p.back ? <tspan fontSize="8">R</tspan> : null}</text></g>; });
  return (
    <svg viewBox="0 0 400 400" className="mx-auto block h-auto w-full max-w-[460px]" role="img" aria-label={`Chart wheel: ${points.map((p) => `${p.name} ${dms(p.lon)} ${SIGN_NAMES[signOf(p.lon)]}`).join(", ")}`}>
      {[R, r1, r2].map((r) => <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="currentColor" strokeOpacity="0.45" />)}
      {Array.from({ length: 12 }, (_, i) => { const [x, y] = xy(i * 30 + 15, R - 13); return <g key={i}>{seg(i * 30, r1, R, { stroke: "currentColor", strokeOpacity: 0.45 })}<text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize="15" fill={INK[ELS[i % 4]]}>{SIGN_GLYPH[i]}{FE}</text></g>; })}
      {cusps?.map((c, i) => { const [x, y] = xy(c + norm(cusps[(i + 1) % 12] - c) / 2, r2 - 9); return <g key={i}>{seg(c, 0, r1, { stroke: "currentColor", strokeOpacity: i % 3 ? 0.18 : 0.7, strokeWidth: i % 3 ? 1 : 1.6 })}<text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize="9" fill="currentColor" opacity="0.6">{i + 1}</text></g>; })}
      {aspects.filter((a) => a.angle && find[a.a] != null && find[a.b] != null).map((a) => { const p = xy(find[a.a], r2 - 18), q = xy(find[a.b], r2 - 18); return <line key={`${a.a}${a.b}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={LINE[a.kind]} strokeWidth="1" strokeOpacity={a.off < 3 ? 0.85 : 0.4} />; })}
      {body(points, r1, -1, r1 - 22, 12)}
      {outer && body(outer, R, 1, R + 22, 10)}
    </svg>
  );
}
// North Indian: houses stay put and the sign number moves. South Indian: signs stay put.
const NORTH = [[150, 72], [75, 30], [30, 75], [75, 150], [30, 225], [75, 270], [150, 228], [225, 270], [270, 225], [225, 150], [270, 75], [225, 30]], NUM = [[150, 126], [75, 58], [60, 75], [127, 150], [60, 225], [75, 243], [150, 176], [225, 243], [240, 225], [175, 150], [240, 75], [225, 58]];
const SOUTH = [[1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0]], SHORT = ["Mes", "Vri", "Mit", "Kar", "Sim", "Kan", "Tul", "Vrs", "Dha", "Mak", "Kum", "Mee"];
const rows = (l, n) => l.reduce((o, x, i) => { if (i % n === 0) o.push([]); o.at(-1).push(x); return o; }, []);
const Names = ({ list, x, y, n }) => { const l = rows(list, n); return l.map((r, i) => <text key={i} x={x} y={y + (i - (l.length - 1) / 2) * 13} textAnchor="middle" dominantBaseline="central" fontSize="11.5" fontWeight="600" fill="currentColor">{r.join(" ")}</text>); };
export function Kundli({ style, first, signs }) {
  const north = style !== "south", line = { stroke: "currentColor", strokeOpacity: 0.6, fill: "none", strokeWidth: 1.3 };
  return (
    <svg viewBox="-2 -2 304 304" className="mx-auto block h-auto w-full max-w-[420px]" role="img" aria-label={`Kundli: ${signs.map((l, i) => (l.length ? `${SHORT[i]} ${l.join(" ")}` : "")).filter(Boolean).join(", ")}`}>
      <rect x="0" y="0" width="300" height="300" {...line} />
      {north ? (<>
        <path d="M0 0L300 300M300 0L0 300M150 0L300 150L150 300L0 150Z" {...line} />
        {NORTH.map(([x, y], h) => { const s = (first + h) % 12, big = h % 3 === 0; return <g key={h}><Names list={signs[s]} x={x} y={y} n={big ? 3 : 2} /><text x={NUM[h][0]} y={NUM[h][1]} textAnchor="middle" dominantBaseline="central" fontSize="9" fill="currentColor" opacity="0.6">{s + 1}</text></g>; })}
      </>) : (<>
        <path d="M75 0V300M225 0V300M0 75H300M0 225H300M150 0V75M150 225V300M0 150H75M225 150H300" {...line} />
        {SOUTH.map(([c, r], s) => <g key={s}>{s === first && <path d={`M${c * 75} ${r * 75 + 18}L${c * 75 + 18} ${r * 75}`} {...line} />}<text x={c * 75 + 71} y={r * 75 + 10} textAnchor="end" fontSize="8.5" fill="currentColor" opacity="0.6">{SHORT[s]}</text><Names list={signs[s]} x={c * 75 + 37} y={r * 75 + 42} n={2} /></g>)}
      </>)}
    </svg>
  );
}
export function Star({ m }) {
  const c = 160, r = 130, k = r * Math.SQRT1_2, P = { A: [c - r, c], B: [c, c - r], C: [c + r, c], D: [c, c + r], F: [c - k, c - k], G: [c + k, c - k], H: [c + k, c + k], I: [c - k, c + k] };
  const dot = (n, [x, y], size = 17, fill = "var(--card,#fff)") => <g key={`${x}-${y}`}><circle cx={x} cy={y} r={size} fill={fill} stroke="currentColor" strokeWidth="1.4" /><text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={size > 14 ? 14 : 11} fontWeight="700" fill={fill.includes("tool") ? "#fff" : "currentColor"}>{n}</text></g>;
  const path = (l) => `M${[...l].map((q) => P[q].map((v) => v.toFixed(1)).join(" ")).join("L")}Z`, line = { fill: "none", stroke: "currentColor", strokeOpacity: 0.45 };
  return (
    <svg viewBox="0 0 320 330" className="mx-auto block h-auto w-full max-w-[420px]" role="img" aria-label={`Matrix star. Day ${m.A}, month ${m.B}, year ${m.C}, task ${m.D}, centre ${m.E}, tail ${m.tail.join(" ")}`}>
      <path d={path("ABCD")} {...line} /><path d={path("FGHI")} {...line} /><path d={`M${c - r} ${c}H${c + r}M${c} ${c - r}V${c + r}M${c - k} ${c - k}L${c + k} ${c + k}M${c + k} ${c - k}L${c - k} ${c + k}`} {...line} />
      {["A", "B", "C", "D", "F", "G", "H", "I"].map((q) => dot(m[q], P[q]))}
      {dot(m.E, [c, c], 22, "var(--tool,#7c3aed)")}
      {dot(m.tail[1], [c, c + 95], 12)}{dot(m.tail[0], [c, c + 64], 12)}{dot(m.moneyLine[1], [c + 95, c], 12)}{dot(m.moneyLine[0], [c + 64, c], 12)}
      {dot(m.balance, [c + 32, c + 32], 11)}
    </svg>
  );
}
