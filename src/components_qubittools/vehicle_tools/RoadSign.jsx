// Road signs and dashboard lights, drawn by hand as SVG.
import { LIGHTS, SIGNS } from "@/lib/qubit/road-signs.js";

const K = "#111827", R = "#d6161e", B = "#1d5fb8", W = "#fff";
const car = (x, y, c) => <g transform={`translate(${x} ${y})`} fill={c}><path d="M0 14 L4 4 H20 L24 14 V22 H0Z" /><rect x="2" y="20" width="5" height="6" /><rect x="17" y="20" width="5" height="6" /><path d="M6 6 H18 L20 13 H4Z" fill={W} opacity=".85" /></g>;
const man = (x, y, s = 1) => <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={K} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"><circle cx="0" cy="-19" r="3" fill={K} /><path d="M0 -11 V4 M0 4 L-7 18 M0 4 L8 17 M0 -8 L-9 0 M0 -8 L9 -2" /></g>;
const bike = (c) => <g fill="none" stroke={c} strokeWidth="4" strokeLinejoin="round"><circle cx="35" cy="60" r="11" /><circle cx="66" cy="60" r="11" /><path d="M35 60 L45 42 H60 L66 60 M45 42 L51 60 H35 M60 42 L51 60 M41 38 H48 M60 42 L58 35 H64" /></g>;
const arrow = (d, c = K, w = 8) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinejoin="miter" />;
const slash = <path d="M22 22 L78 78" stroke={R} strokeWidth="8" />;
const turn = (flip) => <g transform={flip ? "translate(100 0) scale(-1 1)" : undefined}><path d="M62 72 V48 H44" fill="none" stroke={K} strokeWidth="9" /><path d="M46 34 L28 48 L46 62Z" fill={K} /></g>;
const bend = (flip) => <g transform={flip ? "translate(100 0) scale(-1 1)" : undefined}><path d="M46 80 V64 Q46 54 55 51" fill="none" stroke={K} strokeWidth="7" /><path d="M52 41 L68 47 L56 60Z" fill={K} /></g>;

const PIC = {
  "speed-limit": <text x="50" y="62" textAnchor="middle" fontSize="36" fontWeight="800" fill={K} fontFamily="Arial, sans-serif">50</text>,
  "no-overtaking": <>{car(23, 38, R)}{car(53, 38, K)}</>, "no-left-turn": <>{turn(false)}{slash}</>, "no-right-turn": <>{turn(true)}{slash}</>,
  "no-u-turn": <><path d="M62 74 V46 A12 12 0 0 0 38 46 V58" fill="none" stroke={K} strokeWidth="8" /><path d="M26 55 H50 L38 71Z" fill={K} />{slash}</>,
  "no-horn": <><path d="M24 45 H40 Q62 45 72 34 V66 Q62 55 40 55 H24Z" fill={K} /><circle cx="26" cy="50" r="7" fill={K} />{slash}</>, "no-cycles": <g transform="translate(5 3) scale(.9)">{bike(K)}</g>, "no-pedestrians": <>{man(50, 54, 1.25)}{slash}</>, "no-vehicles": null,
  "keep-left": <g transform="rotate(45 50 50)">{arrow("M50 24 V64", W, 10)}<path d="M32 58 H68 L50 82Z" fill={W} /></g>, "ahead-only": <>{arrow("M50 82 V42", W, 11)}<path d="M30 46 H70 L50 18Z" fill={W} /></>,
  roundabout: <g fill="none" stroke={W} strokeWidth="8">{[0, 120, 240].map((a) => <g key={a} transform={`rotate(${a} 50 50)`}><path d="M50 27 A23 23 0 0 1 69 38" /><path d="M62 43 L79 41 L72 26Z" fill={W} stroke="none" /></g>)}</g>, "cycle-track": bike(W),
  "bend-right": bend(false), "bend-left": bend(true), crossroads: <path d="M50 40 V80 M33 61 H67" stroke={K} strokeWidth="8" />, "side-road": <path d="M46 40 V80 M46 62 H64" stroke={K} strokeWidth="8" />,
  "steep-hill": <><path d="M30 52 L72 78 H30Z" fill={K} /><text x="58" y="55" fontSize="13" fontWeight="800" fill={K} textAnchor="middle" fontFamily="Arial, sans-serif">10%</text></>,
  slippery: <><g transform="translate(37 38) scale(1.05)">{car(0, 0, K)}</g><path d="M38 68 q6 4 0 8 t0 6 M60 68 q6 4 0 8 t0 6" fill="none" stroke={K} strokeWidth="3" /></>, hump: <path d="M26 78 H34 Q50 48 66 78 H74 V82 H26Z" fill={K} />, narrow: <path d="M38 80 V66 L45 56 V44 M62 80 V66 L55 56 V44" fill="none" stroke={K} strokeWidth="6" />,
  pedestrians: <>{man(50, 60, 1)}<path d="M30 81 H70" stroke={K} strokeWidth="4" strokeDasharray="7 4" /></>, school: <>{man(41, 64, .85)}{man(59, 66, .75)}</>,
  animals: <path d="M30 60 l5 -6 h24 l5 -6 7 3 -2 6 -5 2 -1 9 v12 h-4 v-11 h-17 v11 h-4 v-12 l-2 -6z" fill={K} />, "road-works": <><path d="M52 81 L62 66 L74 81Z" fill={K} />{man(40, 63, .9)}<path d="M36 58 L62 72" stroke={K} strokeWidth="3.5" /></>,
  signals: <><rect x="42" y="42" width="16" height="39" rx="3" fill={K} /><circle cx="50" cy="49" r="4.5" fill={R} /><circle cx="50" cy="61" r="4.5" fill="#f5b301" /><circle cx="50" cy="73" r="4.5" fill="#16a34a" /></>,
  "level-crossing": <path d="M32 78 V66 H37 V59 H45 V66 H54 V54 H51 V50 H69 V54 H67 V78Z M37 82 a4 4 0 1 0 .1 0 M50 82 a4 4 0 1 0 .1 0 M62 82 a4 4 0 1 0 .1 0" fill={K} transform="translate(0 -3)" />, "falling-rocks": <path d="M34 80 L38 48 L50 58 L54 80Z M60 60 l7 2 -2 7 -7 -1z M64 74 l8 1 -1 6 -8 0z M54 46 l6 1 -1 6 -6 -1z" fill={K} />, danger: <><path d="M46 40 H54 L52 66 H48Z" fill={K} /><circle cx="50" cy="75" r="5" fill={K} /></>,
  parking: <text x="50" y="76" textAnchor="middle" fontSize="70" fontWeight="800" fill={W} fontFamily="Arial, sans-serif">P</text>, hospital: <><rect x="22" y="22" width="56" height="56" fill={W} /><path d="M50 30 V70 M30 50 H70" stroke={R} strokeWidth="14" /></>,
  fuel: <><rect x="22" y="20" width="56" height="60" fill={W} /><path d="M34 74 V32 H54 V74Z M38 37 H50 V46 H38Z M56 44 L64 50 V66 A4 4 0 0 1 58 66 V56 H56" fill={K} fillRule="evenodd" /></>, "no-through": <><path d="M50 86 V40" stroke={W} strokeWidth="14" /><path d="M24 32 H76" stroke={R} strokeWidth="16" /></>,
};
export function RoadSign({ id, hide = false }) {
  const s = SIGNS.find((x) => x.id === id), pic = PIC[id]; let shape;
  if (id === "stop") shape = <><path d="M31 4 H69 L96 31 V69 L69 96 H31 L4 69 V31Z" fill={R} stroke={W} strokeWidth="3" /><text x="50" y="61" textAnchor="middle" fontSize="29" fontWeight="800" fill={W} fontFamily="Arial, sans-serif">STOP</text></>;
  else if (id === "give-way") shape = <path d="M9 16 H91 L50 88Z" fill={W} stroke={R} strokeWidth="11" strokeLinejoin="round" />;
  else if (id === "no-entry") shape = <><circle cx="50" cy="50" r="46" fill={R} /><rect x="18" y="42" width="64" height="16" fill={W} /></>;
  else if (id === "no-parking" || id === "no-stopping") shape = <><circle cx="50" cy="50" r="42" fill={B} stroke={R} strokeWidth="8" /><path d={id === "no-parking" ? "M22 22 L78 78" : "M22 22 L78 78 M78 22 L22 78"} stroke={R} strokeWidth="8" /></>;
  else if (s.kind === "order") shape = <><circle cx="50" cy="50" r="42" fill={W} stroke={R} strokeWidth="9" />{pic}</>;
  else if (s.kind === "must") shape = <><circle cx="50" cy="50" r="46" fill={B} />{pic}</>;
  else if (s.kind === "warn") shape = <><path d="M50 9 L95 88 H5Z" fill={W} stroke={R} strokeWidth="8" strokeLinejoin="round" />{pic}</>;
  else shape = <><rect x="4" y="4" width="92" height="92" rx="8" fill={B} />{pic}</>;
  return <svg viewBox="0 0 100 100" role="img" aria-label={hide ? "A road sign" : `Sign: ${s.name}`} className="block w-full">{shape}</svg>;
}

const L = { fill: "none", stroke: "currentColor", strokeWidth: 3.4, strokeLinejoin: "round", strokeLinecap: "round" }, F = { fill: "currentColor" };
const beam = (dip) => <><path {...L} d="M30 14 H34 A18 18 0 0 1 34 50 H30Z" transform="translate(4 0)" />{[18, 27, 36, 45].map((y) => <path key={y} {...L} d={`M26 ${y} L8 ${y + (dip ? 5 : 0)}`} />)}</>;
const ring = <><circle cx="32" cy="32" r="16" {...L} /><path {...L} d="M12 16 A25 25 0 0 0 12 48 M52 16 A25 25 0 0 1 52 48" /></>;
const LAMP = {
  oil: <><path {...L} d="M10 28 H20 L26 24 H38 L42 30 L56 24 L46 44 H20 V36 H14Z M26 24 V18 M22 18 H30" /><path {...F} d="M56 34 q5 7 0 9 q-5 -2 0 -9" /></>, temp: <><path {...L} d="M32 8 V36 M32 14 H40 M32 22 H40" /><circle cx="32" cy="42" r="6" {...F} /><path {...L} d="M8 46 q6 -5 12 0 M44 46 q6 -5 12 0 M8 56 q6 -5 12 0 t12 0 t12 0 t12 0" /></>,
  battery: <><rect x="8" y="20" width="48" height="30" {...L} /><path {...L} d="M14 20 V14 H22 V20 M42 20 V14 H50 V20 M16 34 H24 M40 34 H48 M44 30 V38" /></>, brake: <>{ring}<path {...L} strokeWidth="4.5" d="M32 23 V34" /><circle cx="32" cy="41" r="2.7" {...F} /></>,
  airbag: <><circle cx="26" cy="13" r="6" {...F} /><path {...L} strokeWidth="5" d="M20 24 L26 44 H42 L48 56" /><circle cx="46" cy="28" r="9" {...L} /></>, belt: <><circle cx="32" cy="12" r="7" {...F} /><path {...L} strokeWidth="5" d="M20 56 V30 Q20 24 28 24 H36 Q44 24 44 30 V56" /><path {...L} d="M42 26 L20 50" /></>,
  door: <><path {...L} d="M24 8 H40 L44 22 V52 H20 V22Z M22 24 H42 M20 30 L6 40 M44 30 L58 40" /></>, steering: <><circle cx="26" cy="32" r="18" {...L} /><circle cx="26" cy="32" r="4" {...F} /><path {...L} d="M9 28 H22 M30 28 H43 M26 36 V50" /><path {...L} strokeWidth="5" d="M55 18 V36" /><circle cx="55" cy="46" r="3" {...F} /></>,
  engine: <path {...L} d="M18 22 H26 V16 H20 M26 16 H38 M32 16 V22 M26 22 H40 L46 28 H50 V24 H56 V46 H50 V42 H46 V50 H26 L20 44 H14 V50 H8 V28 H14 V34 H18Z" />, abs: <>{ring}<text x="32" y="37" textAnchor="middle" fontSize="13" fontWeight="800" fill="currentColor" fontFamily="Arial, sans-serif">ABS</text></>,
  esp: <><path {...L} d="M18 24 L22 12 H42 L46 24 V34 H18Z M22 24 H42" /><path {...L} d="M20 40 q8 5 0 9 t0 9 M40 40 q8 5 0 9 t0 9" /></>, tyre: <><path {...L} d="M16 10 Q6 30 16 48 H48 Q58 30 48 10 M16 48 V54 M24 48 V54 M32 48 V54 M40 48 V54 M48 48 V54" /><path {...L} strokeWidth="5" d="M32 14 V30" /><circle cx="32" cy="39" r="3" {...F} /></>,
  fuel: <path {...L} d="M12 54 V12 H36 V54Z M18 18 H30 V28 H18Z M36 32 H42 V46 A4 4 0 0 0 50 46 V24 L42 16" />, glow: <path {...L} d="M4 40 H12 Q26 40 22 28 Q18 20 14 28 Q12 40 32 40 Q50 40 48 28 Q44 20 40 28 Q38 40 52 40 H60" />, dpf: <><path {...L} d="M4 32 H12 L18 20 H46 L52 32 H60 M12 32 L18 44 H46 L52 32" />{[[26, 28], [32, 34], [38, 28], [26, 38], [38, 38]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.2" {...F} />)}</>,
  washer: <path {...L} d="M8 34 Q32 14 56 34 L48 54 H16Z M32 42 V12 M32 12 q-8 -6 -12 2 M32 12 q8 -6 12 2 M32 12 V6" />, key: <><circle cx="18" cy="32" r="10" {...L} /><path {...L} d="M28 32 H56 V42 M46 32 V40" /></>, rearfog: <><path {...L} d="M30 14 H26 A18 18 0 0 0 26 50 H30Z" />{[20, 32, 44].map((y) => <path key={y} {...L} d={`M36 ${y} H58`} />)}<path {...L} d="M46 12 q5 5 0 10 t0 10 t0 10 t0 10" /></>,
  highbeam: beam(false), lowbeam: beam(true), indicator: <path {...F} d="M28 14 V24 H8 V40 H28 V50 L6 32Z M36 14 V24 H56 V40 H36 V50 L58 32Z" transform="translate(0 0)" />, cruise: <><path {...L} d="M10 46 A24 24 0 1 1 54 46 M32 40 L44 26" /><circle cx="32" cy="42" r="4" {...F} /><path {...F} d="M50 6 l2 10 -9 -4z" /></>,
};
const GLOW = { red: "#ff3b30", amber: "#ffb000", green: "#30d158", blue: "#4aa3ff" };
export function DashLight({ id, on = true }) {
  const l = LIGHTS.find((x) => x.id === id);
  return <svg viewBox="0 0 64 64" role="img" aria-label={`${l.name} light`} className="block w-full" style={{ color: on ? GLOW[l.tone] : "#3f3f46", filter: on ? `drop-shadow(0 0 6px ${GLOW[l.tone]}99)` : "none", transition: "color .2s" }}>{id === "indicator" ? <><path {...F} d="M24 18 V26 H38 V38 H24 V46 L6 32Z" transform="translate(-2 0)" /><path {...F} d="M40 18 V26 H36 V38 H40 V46 L58 32Z" transform="translate(2 0)" /></> : LAMP[id]}</svg>;
}
