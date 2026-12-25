"use client";

// The pictures of the Moon tools: all drawn in SVG, moving by CSS or one animation clock. Nothing is downloaded.
import { useEffect, useId, useRef, useState } from "react";
import { FEATURES, compass } from "@/lib/qubit/moon.js";

const still = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const R = Math.PI / 180;

/** Seconds since the picture appeared. Holds still when the visitor asks for less motion or when paused. */
export function useClock(run = true) {
  const [t, setT] = useState(0), kept = useRef(0);
  useEffect(() => {
    if (!run || still()) return undefined;
    let frame, from = performance.now() - kept.current * 1000;
    const tick = (now) => { kept.current = (now - from) / 1000; setT(kept.current); frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run]);
  return t;
}
/** Glides to a new number instead of jumping. */
export function useGlide(to, ms = 900) {
  const [v, setV] = useState(0), from = useRef(0);
  useEffect(() => {
    if (still()) { from.current = to; setV(to); return undefined; }
    const a = from.current, t0 = performance.now();
    let frame;
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / ms), x = a + (to - a) * (1 - (1 - k) ** 3);
      from.current = x; setV(x);
      if (k < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to, ms]);
  return v;
}

const STARS = Array.from({ length: 90 }, (_, i) => ({ x: (i * 73.13 + (i % 7) * 11) % 100, y: (i * 41.77 + (i % 5) * 17) % 100, r: 0.5 + ((i * 13) % 10) / 9, d: ((i * 29) % 40) / 10 }));
/** The night sky everything sits on. */
export function Sky({ children, label, className = "" }) {
  return (
    <figure className={`qm-sky ${className}`}>
      <div aria-hidden className="qm-stars">
        {STARS.map((s, i) => <i key={i} style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.r * 2, height: s.r * 2, animationDelay: `${s.d}s` }} />)}
        <b className="qm-shoot" />
      </div>
      <div className="qm-stage">{children}</div>
      {label && <figcaption>{label}</figcaption>}
    </figure>
  );
}

// The dark side's edge: half the rim, then an ellipse back that narrows to a line at the quarters.
function litPath(angle, r) {
  const a = ((angle % 360) + 360) % 360, waxing = a <= 180, rx = Math.abs(Math.cos(a * R)) * r, gibbous = a > 90 && a < 270;
  return `M0 ${-r} A${r} ${r} 0 0 ${waxing ? 1 : 0} 0 ${r} A${rx.toFixed(2)} ${r} 0 0 ${gibbous === waxing ? 1 : 0} 0 ${-r}Z`;
}
const CRATERS = Array.from({ length: 46 }, (_, i) => { const a = i * 2.39996, d = Math.sqrt((i + 0.5) / 46) * 94; return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: 1.2 + ((i * 7) % 11) / 2.4 }; });
/** Where a place on the Moon falls on the disc, seen from the Earth with a given libration. */
export function project(lat, lon, libLat = 0, libLon = 0) {
  const p = lat * R, l = (lon - libLon) * R, b = libLat * R;
  return { x: Math.cos(p) * Math.sin(l), y: -(Math.cos(b) * Math.sin(p) - Math.sin(b) * Math.cos(p) * Math.cos(l)), front: Math.sin(b) * Math.sin(p) + Math.cos(b) * Math.cos(p) * Math.cos(l) > 0 };
}

function Surface({ libLat, libLon }) {
  return (
    <>
      <circle r="100" fill="#d9d6cc" />
      {FEATURES.filter((f) => f.kind === "sea").map((f) => {
        const p = project(f.lat, f.lon, libLat, libLon), r = Math.min(34, f.km / 34);
        return <ellipse key={f.name} cx={p.x * 100} cy={p.y * 100} rx={r * Math.max(0.35, Math.cos((f.lon - libLon) * R))} ry={r} fill="#8d8c88" opacity=".72" style={{ filter: "blur(3.5px)" }} />;
      })}
      {CRATERS.map((c, i) => <g key={i}><circle cx={c.x} cy={c.y} r={c.r} fill="#9d9a93" opacity=".35" /><circle cx={c.x - c.r * 0.22} cy={c.y - c.r * 0.22} r={c.r * 0.72} fill="#efece3" opacity=".35" /></g>)}
      {FEATURES.filter((f) => ["Tycho", "Copernicus", "Kepler", "Aristarchus"].includes(f.name)).map((f) => {
        const p = project(f.lat, f.lon, libLat, libLon), x = p.x * 100, y = p.y * 100;
        return (
          <g key={f.name} stroke="#fbfaf4" opacity=".55">
            {f.name === "Tycho" && [12, 58, 101, 160, 214, 262, 318].map((a) => <line key={a} x1={x} y1={y} x2={x + Math.cos(a * R) * 62} y2={y + Math.sin(a * R) * 62} strokeWidth=".9" opacity=".35" />)}
            <circle cx={x} cy={y} r="3.2" fill="#fbfaf4" />
          </g>
        );
      })}
    </>
  );
}
/** The Moon with its phase: angle 0 is new, 90 first quarter, 180 full. `south` turns it the way it looks from there. */
export function Disc({ angle = 180, size = 220, libLat = 0, libLon = 0, south = false, shade = null, glow = true, children, label }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={glow ? "qm-glow" : undefined} width={size} height={size} viewBox="-104 -104 208 208" style={{ maxWidth: "100%", height: "auto", "--lit": (1 - Math.cos(angle * R)) / 2 }} role="img" aria-label={label || "The Moon"}>
      <defs>
        <radialGradient id={`${id}l`} cx="35%" cy="32%" r="75%"><stop offset="0" stopColor="#fff" stopOpacity=".28" /><stop offset=".65" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".42" /></radialGradient>
        <clipPath id={`${id}c`}><circle r="100" /></clipPath>
        <clipPath id={`${id}p`}><path d={litPath(angle, 100)} /></clipPath>
      </defs>
      <g transform={south ? "rotate(180)" : undefined}>
        <g clipPath={`url(#${id}c)`}><g opacity=".13"><Surface libLat={libLat} libLon={libLon} /></g></g>
        <g clipPath={`url(#${id}p)`}><g clipPath={`url(#${id}c)`}><Surface libLat={libLat} libLon={libLon} /><circle r="100" fill={`url(#${id}l)`} /></g></g>
        {shade && <circle r="100" fill={shade} style={{ mixBlendMode: "multiply" }} />}
        <circle r="100" fill="none" stroke="#fff" strokeOpacity=".14" />
        {children}
      </g>
    </svg>
  );
}

const earth = (x, y, r, spin = 0) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r * 1.18} fill="#38bdf8" opacity=".18" />
    <circle r={r} fill="#2563eb" />
    <g transform={`rotate(${spin})`} fill="#22c55e" opacity=".85"><ellipse cx={-r * 0.3} cy={-r * 0.25} rx={r * 0.36} ry={r * 0.24} /><ellipse cx={r * 0.25} cy={r * 0.3} rx={r * 0.24} ry={r * 0.38} /><ellipse cx={r * 0.5} cy={-r * 0.45} rx={r * 0.18} ry={r * 0.12} /></g>
    <circle r={r} fill="none" stroke="#bae6fd" strokeOpacity=".5" />
  </g>
);
/** Seen from above the north pole: sunlight from the right, the Moon going round anticlockwise. */
export function Orbit({ angle, size = 280 }) {
  const t = useClock(), x = Math.cos(angle * R) * 105, y = -Math.sin(angle * R) * 105;
  return (
    <svg width={size} height={size} viewBox="-140 -140 280 280" style={{ maxWidth: "100%", height: "auto" }} role="img" aria-label="The Moon going round the Earth">
      {[-90, -54, -18, 18, 54, 90].map((h) => <line key={h} x1="140" x2="112" y1={h} y2={h} stroke="#fbbf24" strokeWidth="2" strokeDasharray="6 5" strokeDashoffset={t * 22} />)}
      <text x="136" y="-112" fill="#fbbf24" fontSize="11" textAnchor="end">Sunlight</text>
      <circle r="105" fill="none" stroke="#fff" strokeOpacity=".22" strokeDasharray="3 6" />
      {earth(0, 0, 26, t * 24)}
      <g transform={`translate(${x} ${y})`}><circle r="15" fill="#4b5563" /><path d="M0 -15 A15 15 0 0 1 0 15Z" fill="#f5f3ea" /></g>
    </svg>
  );
}

/** The sky above you: the horizon is the rim, straight up is the middle. */
export function Dome({ alt, az, path = [] }) {
  const at = (a, z) => { const r = ((90 - Math.max(-8, a)) / 90) * 118; return [Math.sin(z * R) * r, -Math.cos(z * R) * r]; };
  const up = path.filter((p) => p.alt > 0);
  const [x, y] = at(alt, az), shown = useGlide(1);
  return (
    <svg width="290" height="290" viewBox="-145 -145 290 290" style={{ maxWidth: "100%", height: "auto" }} role="img" aria-label={`Moon ${Math.round(alt)} degrees up, towards ${compass(az)}`}>
      <circle r="118" fill="#0b1236" stroke="#64748b" />
      {[30, 60].map((h) => <circle key={h} r={((90 - h) / 90) * 118} fill="none" stroke="#fff" strokeOpacity=".12" />)}
      <path d="M-118 0H118M0 -118V118" stroke="#fff" strokeOpacity=".1" />
      {[["N", 0, -130], ["E", 130, 4], ["S", 0, 138], ["W", -130, 4]].map(([n, a, b]) => <text key={n} x={a} y={b} fill="#cbd5e1" fontSize="13" fontWeight="700" textAnchor="middle">{n}</text>)}
      {up.length > 1 && <polyline className="qm-draw" pathLength="1" points={up.map((p) => at(p.alt, p.az).join(",")).join(" ")} fill="none" stroke="#fde68a" strokeWidth="2.5" strokeLinecap="round" />}
      <g transform={`translate(${x * shown} ${y * shown})`} opacity={alt > 0 ? 1 : 0.4}>
        <circle className="qm-ping" r="11" fill="none" stroke="#fde68a" />
        <circle r="9" fill="#f5f3ea" />
      </g>
      {alt <= 0 && <text y="4" fill="#94a3b8" fontSize="12" textAnchor="middle">Below the horizon</text>}
    </svg>
  );
}

/** A compass with a needle for each direction given: [label, azimuth, colour]. */
export function Compass({ marks }) {
  const k = useGlide(1, 1100);
  return (
    <svg width="290" height="290" viewBox="-145 -145 290 290" style={{ maxWidth: "100%", height: "auto" }} role="img" aria-label={marks.map(([l, a]) => `${l} ${Math.round(a)} degrees ${compass(a)}`).join(", ")}>
      <circle r="115" fill="#0b1236" stroke="#64748b" />
      {Array.from({ length: 72 }, (_, i) => <line key={i} transform={`rotate(${i * 5})`} y1="-115" y2={i % 6 ? -110 : -104} stroke="#94a3b8" strokeOpacity=".6" />)}
      {[["N", 0, -130], ["E", 130, 5], ["S", 0, 139], ["W", -130, 5]].map(([n, a, b]) => <text key={n} x={a} y={b} fill="#cbd5e1" fontSize="14" fontWeight="700" textAnchor="middle">{n}</text>)}
      {marks.map(([label, az, tone]) => (
        <g key={label} transform={`rotate(${az * k})`}>
          <line y2="-96" stroke={tone} strokeWidth="3" strokeLinecap="round" />
          <circle cy="-96" r="10" fill={tone} />
          <text y="-92" transform={`rotate(${-az * k} 0 -96)`} fontSize="11" fontWeight="800" textAnchor="middle" fill="#0b1236">{label[0]}</text>
        </g>
      ))}
      <circle r="6" fill="#e2e8f0" />
    </svg>
  );
}

/** A ring that fills to a share of the whole, with words in the middle. */
export function Ring({ share, big, small, size = 200, tone = "#fde68a" }) {
  const v = useGlide(share, 1200);
  return (
    <svg width={size} height={size} viewBox="-60 -60 120 120" style={{ maxWidth: "100%", height: "auto" }} role="img" aria-label={`${big} ${small}`}>
      <circle r="50" fill="none" stroke="#fff" strokeOpacity=".14" strokeWidth="9" />
      <circle r="50" fill="none" stroke={tone} strokeWidth="9" strokeLinecap="round" pathLength="100" strokeDasharray={`${Math.max(0, Math.min(1, v)) * 100} 100`} transform="rotate(-90)" />
      <text y="3" textAnchor="middle" fill="#fff" fontSize="21" fontWeight="800">{big}</text>
      <text y="18" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">{small}</text>
    </svg>
  );
}

/** Bars that grow in: [label, value, text]. A log scale keeps a walker and a rocket on one picture. */
export function Bars({ rows, log = false }) {
  const top = Math.max(...rows.map((r) => r[1])), size = (v) => (log ? Math.log10(v + 1) / Math.log10(top + 1) : v / top);
  return (
    <div className="qm-bars">
      {rows.map(([label, value, text], i) => (
        <div key={label}>
          <span>{label}</span>
          <i><b style={{ width: `${Math.max(1.5, size(value) * 100)}%`, animationDelay: `${i * 90}ms` }} /></i>
          <em>{text}</em>
        </div>
      ))}
    </div>
  );
}

/** The Earth and the Moon at true size and true distance, with a pulse of light crossing between them. */
export function Scale({ km, ship }) {
  const t = useClock(), W = 600, px = (W - 40) / (km + 6371 + 1737), er = 6371 * px, mr = 1737 * px, x0 = 20 + er, x1 = x0 + km * px;
  const sec = km / 299792, k = (t % (sec * 2)) / sec, at = k > 1 ? 2 - k : k;
  return (
    <svg width="100%" viewBox={`0 0 ${W} 110`} style={{ minWidth: 0 }} role="img" aria-label="Earth and Moon to scale">
      <line x1={x0} x2={x1} y1="50" y2="50" stroke="#fff" strokeOpacity=".25" strokeDasharray="4 6" />
      {earth(x0, 50, er, t * 30)}
      <circle cx={x1} cy="50" r={mr} fill="#e7e5dc" />
      <circle cx={x0 + (x1 - x0) * at} cy="50" r="3" fill="#fde047" />
      {ship != null && <text x={x0 + (x1 - x0) * ((t * ship) % 1)} y="44" fontSize="16" textAnchor="middle">🚀</text>}
      <text x={x0} y="90" fill="#cbd5e1" fontSize="12" textAnchor="middle">Earth</text>
      <text x={x1} y="90" fill="#cbd5e1" fontSize="12" textAnchor="middle">Moon</text>
      <text x={W / 2} y="104" fill="#fde68a" fontSize="12" textAnchor="middle">{Math.round(km).toLocaleString("en-US")} km · light takes {sec.toFixed(2)} s</text>
    </svg>
  );
}

/** Two astronauts jumping side by side with the same legs: one on the Earth, one on the Moon, in real time. */
export function Jumpers({ earthM, earthAir, moonM, moonAir }) {
  const t = useClock(), px = Math.min(70, 150 / moonM);
  const y = (h, air) => { const k = (t % (air + 0.6)) / air; return k >= 1 ? 0 : 4 * h * k * (1 - k) * px; };
  return (
    <svg width="100%" viewBox="0 0 400 230" style={{ maxWidth: 440 }} role="img" aria-label="A jump on the Earth and on the Moon">
      {[["Earth", 100, earthM, earthAir, "#22c55e"], ["Moon", 300, moonM, moonAir, "#cbd5e1"]].map(([name, x, h, air, ground]) => (
        <g key={name}>
          <line x1={x - 60} x2={x + 60} y1={200 - h * px} y2={200 - h * px} stroke="#fde68a" strokeDasharray="4 5" opacity=".6" />
          <rect x={x - 70} y="200" width="140" height="6" rx="3" fill={ground} />
          <text x={x} y={195 - y(h, air)} fontSize="38" textAnchor="middle">🧑‍🚀</text>
          <text x={x} y="223" fill="#e2e8f0" fontSize="13" textAnchor="middle">{name}: {h.toFixed(2)} m, {air.toFixed(1)} s</text>
        </g>
      ))}
    </svg>
  );
}

/** The Moon sliding through the Earth's shadow. kind is penumbral, partial or total. */
export function LunarShadow({ kind }) {
  const t = useClock(), k = still() ? 0.5 : (t % 9) / 9, x = -170 + 340 * k, off = kind === "total" ? 0 : kind === "partial" ? 42 : 80;
  const deep = Math.max(0, 1 - Math.hypot(x, off) / 62);
  return (
    <svg width="100%" viewBox="-200 -110 400 220" style={{ maxWidth: 520 }} role="img" aria-label={`A ${kind} lunar eclipse`}>
      <circle r="100" fill="#1f2937" opacity=".55" />
      <circle r="58" fill="#030712" opacity=".85" />
      <g transform={`translate(${x} ${off})`}><circle r="26" fill="#e7e5dc" /></g>
      <clipPath id="qm-umbra"><circle r="58" /></clipPath>
      <g clipPath="url(#qm-umbra)"><circle cx={x} cy={off} r="26" fill="#b4472f" opacity={0.55 + 0.45 * deep} /></g>
      <text y="-92" fill="#94a3b8" fontSize="11" textAnchor="middle">Outer shadow (penumbra)</text>
      <text y="-42" fill="#e2e8f0" fontSize="11" textAnchor="middle">Dark shadow (umbra)</text>
    </svg>
  );
}
/** The Moon crossing the Sun. `cover` is the share of the Sun hidden at the middle. */
export function SolarCover({ cover, ring }) {
  const t = useClock(), k = still() ? 0.5 : (t % 8) / 8, x = -130 + 260 * k, off = (1 - Math.min(1, cover)) * 80, r = ring ? 45 : 51;
  return (
    <svg width="100%" viewBox="-160 -90 320 180" style={{ maxWidth: 400 }} role="img" aria-label="A solar eclipse">
      <circle r="62" fill="#f59e0b" opacity=".16" className="qm-ping" />
      <circle r="50" fill="#fbbf24" />
      <circle cx={x} cy={off} r={r} fill="#070b1f" stroke="#64748b" strokeWidth=".6" />
    </svg>
  );
}

/** A crater cut through, with the Sun rising and setting over it so its shadow shrinks and grows. */
export function CraterShadow({ sun, depth, width }) {
  const d = Math.min(95, (depth / width) * 360), w = 360, rad = Math.max(0.5, sun) * R, reach = Math.min(w, d / Math.tan(rad));
  return (
    <svg width="100%" viewBox="0 0 500 250" style={{ maxWidth: 560 }} role="img" aria-label={`Sun ${Math.round(sun)} degrees above a crater`}>
      <path d={`M0 130H70V${130 + d}H430V130H500V250H0Z`} fill="#a8a29e" />
      <path d={`M70 130L${70 + reach} ${130 + d}H70Z`} fill="#0b1026" opacity=".86" />
      <line x1="70" y1="130" x2={70 + reach} y2={130 + d} stroke="#fde047" strokeDasharray="5 5" />
      <line x1="70" y1="130" x2={70 - 100 * Math.cos(rad)} y2={130 - 100 * Math.sin(rad)} stroke="#fde047" strokeDasharray="5 5" />
      <circle cx={Math.max(16, 70 - 115 * Math.cos(rad))} cy={130 - 115 * Math.sin(rad)} r="13" fill="#fde047" className="qm-glow" />
    </svg>
  );
}

/** A rock streaking in, the flash, and the ring it leaves. */
export function Impact({ run }) {
  return (
    <svg key={run} width="100%" viewBox="0 0 420 220" style={{ maxWidth: 480 }} role="img" aria-label="A meteor hitting the Moon">
      <path d="M-20 190Q210 150 440 190V240H-20Z" fill="#a8a29e" />
      <g className="qm-meteor"><line x1="-20" y1="-20" x2="0" y2="0" stroke="#fdba74" strokeWidth="6" strokeLinecap="round" /><line x1="-70" y1="-70" x2="-20" y2="-20" stroke="#f97316" strokeOpacity=".45" strokeWidth="3" /><circle r="7" fill="#fff7ed" /></g>
      <circle className="qm-flash" cx="260" cy="172" r="34" fill="#fef3c7" />
      <ellipse className="qm-crater" cx="260" cy="174" rx="52" ry="12" fill="#57534e" stroke="#e7e5e4" strokeWidth="3" />
      {[[-60, -55], [-25, -80], [20, -72], [55, -48], [-85, -28], [80, -22]].map(([x, y], i) => <circle key={i} className="qm-debris" cx="260" cy="172" r="4" fill="#d6d3d1" style={{ "--x": `${x}px`, "--y": `${y}px` }} />)}
    </svg>
  );
}

/** A camera frame or eyepiece with the Moon at its true share of it. */
export function Frame({ share, ratio = 1.5, round = false, angle }) {
  const h = 200, w = round ? h : h * ratio, size = share * w;
  return (
    <div className="qm-frame" style={{ width: w, aspectRatio: `${w} / ${h}`, borderRadius: round ? "50%" : 10 }}>
      <div style={{ width: `${size / w * 100}%`, aspectRatio: "1" }}><Disc angle={angle} size={400} /></div>
      {!round && <><span /><span /></>}
    </div>
  );
}
