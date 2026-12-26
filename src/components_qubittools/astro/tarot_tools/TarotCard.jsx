import "./tarot.css";

// One tarot card, drawn with CSS and small SVG shapes. The pictures are our own simple symbols, not a copy of any
// printed deck. `up` turns it face up with a 3D flip; a reversed card is drawn upside down.

const line = { fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" };
const star = (cx, cy, r, n = 5, k = 0.42) => `M${Array.from({ length: n * 2 }, (_, i) => { const q = i % 2 ? r * k : r, a = (Math.PI * i) / n - Math.PI / 2; return `${(cx + q * Math.cos(a)).toFixed(1)} ${(cy + q * Math.sin(a)).toFixed(1)}`; }).join("L")}Z`;
const rays = (cx, cy, a, b, n) => Array.from({ length: n }, (_, i) => { const t = (2 * Math.PI * i) / n; return `M${(cx + a * Math.cos(t)).toFixed(1)} ${(cy + a * Math.sin(t)).toFixed(1)}L${(cx + b * Math.cos(t)).toFixed(1)} ${(cy + b * Math.sin(t)).toFixed(1)}`; }).join("");
const F = "currentColor", heart = "M50 84C18 62 14 44 24 34S46 32 50 44C54 32 66 24 76 34S82 62 50 84Z";

// The suit signs, each about 20 units tall around 0,0.
const SIGN = {
  wands: <><path d="M-1.6 10L-1 -9L2.4 -9L1.6 10Z" fill={F} /><path d="M1 -3C6 -4 7 -8 6 -9C2 -9 1 -6 1 -3M0 3C-5 2 -6 -2 -5 -3C-1 -3 0 0 0 3" fill="#4d7c0f" /></>,
  cups: <><path d="M-7 -9H7C7 -1 4 2 1.2 3V7H5V10H-5V7H-1.2V3C-4 2 -7 -1 -7 -9Z" fill={F} /><path d="M-4.6 -6.6H4.6" stroke="#fff" strokeWidth="1.4" opacity=".7" /></>,
  swords: <><path d="M0 -11L2 -8V4H-2V-8Z" fill={F} /><path d="M-6 4H6V6.4H-6ZM-1.3 6.4H1.3V10H-1.3Z" fill="#b7791f" /></>,
  pentacles: <><circle r="9" fill="#e8b93e" stroke={F} strokeWidth="1.6" /><path d={star(0, 0, 6.4)} fill={F} /></>,
};
const PIPS = { 2: [[50, 28], [50, 78]], 3: [[50, 22], [28, 74], [72, 74]], 4: [[30, 28], [70, 28], [30, 78], [70, 78]], 5: [[28, 24], [72, 24], [50, 53], [28, 82], [72, 82]], 6: [[30, 20], [70, 20], [30, 52], [70, 52], [30, 84], [70, 84]], 7: [[30, 20], [70, 20], [50, 37], [30, 54], [70, 54], [30, 86], [70, 86]], 8: [[30, 18], [70, 18], [30, 41], [70, 41], [30, 64], [70, 64], [30, 87], [70, 87]], 9: [[28, 18], [72, 18], [28, 41], [72, 41], [50, 53], [28, 64], [72, 64], [28, 87], [72, 87]], 10: [[28, 17], [72, 17], [50, 29], [28, 41], [72, 41], [28, 64], [72, 64], [50, 76], [28, 88], [72, 88]] };
const HAT = {
  11: <path d="M34 34C36 20 64 18 68 32L74 36H32Z" fill={F} />, // page: a soft cap
  12: <><path d="M34 44C32 16 68 16 66 44H58V34H42V44Z" fill={F} /><path d="M50 20C52 8 66 6 74 14C64 12 56 16 54 22" fill="#dc2626" /></>, // knight: a helmet with a plume
  13: <><path d="M36 32L33 18L42 25L50 14L58 25L67 18L64 32Z" fill="#e0a92e" /><path d="M35 34C28 50 30 62 34 66H40C36 52 38 42 40 36M65 34C72 50 70 62 66 66H60C64 52 62 42 60 36" fill={F} /></>, // queen: a crown and long hair
  14: <><path d="M34 32V16L42 24L50 12L58 24L66 16V32Z" fill="#e0a92e" /><path d="M39 46C40 66 60 66 61 46C56 54 44 54 39 46Z" fill={F} /></>, // king: a crown and a beard
};
const MAJOR = [
  <><path {...line} d="M14 84H60L66 98" /><circle cx="42" cy="34" r="8" fill={F} /><path d="M34 46H50L54 70H30Z" fill={F} /><path {...line} d="M36 70L30 84M48 70L54 84M50 50L68 30" /><circle cx="70" cy="26" r="7" fill="#e879a0" /><path {...line} strokeWidth="2" d={rays(84, 14, 4, 9, 8)} /></>,
  <><path {...line} strokeWidth="4" d="M50 22C38 6 22 14 30 24S50 22 50 22S62 34 72 24S62 6 50 22" /><path {...line} strokeWidth="5" d="M50 38V70" /><path {...line} d="M18 76H82M26 76V94M74 76V94" />{[["wands", 27], ["cups", 43], ["swords", 58], ["pentacles", 74]].map(([s, x]) => <g key={s} transform={`translate(${x} 64) scale(.72)`}>{SIGN[s]}</g>)}</>,
  <><path d="M16 14H28V92H16ZM72 14H84V92H72Z" fill={F} opacity=".8" /><path d="M50 18A15 15 0 1 0 50 48A19 19 0 0 1 50 18" fill={F} transform="rotate(-90 50 33)" /><path {...line} d="M36 60H64V84H36ZM42 68H58M42 76H58" /></>,
  <><path d={heart} fill="#e879a0" transform="translate(0 6)" /><path {...line} d="M50 60V80M42 70H58" stroke="#fff" /><circle cx="50" cy="48" r="8" {...line} stroke="#fff" />{[20, 35, 50, 65, 80].map((x, i) => <path key={x} d={star(x, 18 - (i % 2 ? 0 : -4), 6)} fill={F} />)}</>,
  <><path d="M28 34L24 12L38 22L50 8L62 22L76 12L72 34Z" fill={F} /><path {...line} strokeWidth="5" d="M30 92V46H70V92M30 68H70" /><circle cx="50" cy="56" r="5" fill="#dc2626" /></>,
  <><path {...line} strokeWidth="4" d="M50 10V92M38 24H62M32 38H68M26 52H74" /><path {...line} d="M24 92L42 72M76 92L58 72" /><circle cx="24" cy="92" r="4" fill={F} /><circle cx="76" cy="92" r="4" fill={F} /></>,
  <><path d={heart} fill="#e11d48" transform="translate(-14 8) scale(.8)" /><path d={heart} fill="#f9a8d4" transform="translate(30 22) scale(.72)" /><path {...line} strokeWidth="2.4" d={rays(50, 14, 8, 14, 10)} /><circle cx="50" cy="14" r="6" fill={F} /></>,
  <><path d="M22 34H78L72 64H28Z" fill={F} /><path {...line} d="M26 34V16H74V34M16 16H84" /><circle cx="32" cy="78" r="13" {...line} /><circle cx="68" cy="78" r="13" {...line} /><path {...line} strokeWidth="2" d={rays(32, 78, 2, 12, 6) + rays(68, 78, 2, 12, 6)} /><path d={star(50, 49, 10)} fill="#6d28d9" /></>,
  <><path {...line} strokeWidth="4" d="M50 16C40 4 26 10 32 18S50 16 50 16S60 28 68 18S60 4 50 16" />{Array.from({ length: 10 }, (_, i) => <path key={i} d="M50 36L58 18L64 38Z" fill="#f59e0b" transform={`rotate(${i * 36} 50 62)`} />)}<circle cx="50" cy="62" r="20" fill={F} /><path d="M42 58H46M54 58H58M50 64V68M44 72Q50 77 56 72" stroke="#5b3fa8" strokeWidth="2.6" fill="none" strokeLinecap="round" /></>,
  <><path {...line} d="M50 14V24M36 34L50 24L64 34" /><path d="M36 36H64L68 76H32Z" {...line} /><path d={star(50, 56, 15, 6, 0.55)} fill="#fbbf24" /><path {...line} d="M30 82H70" /><path {...line} strokeWidth="2" d={rays(50, 56, 26, 36, 12)} opacity=".6" /></>,
  <><circle cx="50" cy="52" r="38" {...line} strokeWidth="4" /><circle cx="50" cy="52" r="25" {...line} /><circle cx="50" cy="52" r="7" fill={F} /><path {...line} d={rays(50, 52, 8, 38, 8)} />{[0, 90, 180, 270].map((r) => <path key={r} d={star(50, 14, 7, 4, 0.35)} fill="#fbbf24" transform={`rotate(${r} 50 52)`} />)}</>,
  <><path {...line} strokeWidth="4" d="M50 12V88M34 90H66M18 28H82" /><path {...line} strokeWidth="2.4" d="M18 28L8 56M18 28L30 56M82 28L70 56M82 28L92 56" /><path d="M5 56H33C31 68 7 68 5 56ZM67 56H95C93 68 69 68 67 56Z" fill={F} /><circle cx="50" cy="14" r="5" fill="#fbbf24" /></>,
  <><path {...line} strokeWidth="5" d="M14 12H86M22 12V90M78 12V90" /><path {...line} d="M50 12V34M50 60L36 44M50 60V34" /><path d="M42 56H58L61 74H39Z" fill={F} /><circle cx="50" cy="83" r="8" fill={F} /><circle cx="50" cy="83" r="14" {...line} strokeWidth="1.6" stroke="#fbbf24" /></>,
  <><path {...line} strokeWidth="5" d="M30 94L62 14" /><path d="M62 14C40 8 22 20 14 40C30 26 46 24 60 28Z" fill={F} /><path d="M66 94V74" {...line} />{Array.from({ length: 5 }, (_, i) => <ellipse key={i} cx="66" cy="56" rx="6" ry="10" fill="#fda4af" transform={`rotate(${i * 72} 66 64)`} />)}<circle cx="66" cy="64" r="5" fill="#fbbf24" /></>,
  <><g transform="translate(26 34) rotate(35) scale(1.5)">{SIGN.cups}</g><g transform="translate(74 74) scale(1.5)">{SIGN.cups}</g><path d="M38 40C56 40 60 48 66 60" fill="none" stroke="#7dd3fc" strokeWidth="5" strokeLinecap="round" /><path {...line} strokeWidth="2" d={rays(76, 18, 7, 13, 10)} /><circle cx="76" cy="18" r="5" fill="#fbbf24" /></>,
  <><path d="M26 34C14 26 16 12 20 8C22 20 32 22 38 24H62C68 22 78 20 80 8C84 12 86 26 74 34C76 56 62 66 50 70C38 66 24 56 26 34Z" fill={F} /><path d="M36 40L45 44M64 40L55 44M42 56Q50 52 58 56" stroke="#7f1d1d" strokeWidth="3.4" strokeLinecap="round" fill="none" /><path {...line} d="M30 78C36 74 42 82 48 78S60 82 66 78" /><circle cx="24" cy="86" r="8" {...line} /><circle cx="76" cy="86" r="8" {...line} /></>,
  <><path d="M34 40H66L70 94H30Z" fill={F} /><path d="M30 40V28H38V34H46V28H54V34H62V28H70V40Z" fill={F} transform="rotate(-14 50 34) translate(-4 -8)" /><path d="M88 4L62 30H74L52 54L60 36H50L70 4Z" fill="#fbbf24" /><path d="M46 60H54V72H46Z" fill="#dc2626" /><circle cx="18" cy="56" r="3" fill="#fb923c" /><circle cx="84" cy="66" r="3" fill="#fb923c" /><circle cx="22" cy="78" r="2.4" fill="#fb923c" /></>,
  <><path d={star(50, 36, 28, 8, 0.45)} fill="#fbbf24" />{[[18, 16], [82, 16], [14, 50], [86, 50], [30, 66], [70, 66]].map(([x, y]) => <path key={x} d={star(x, y, 7, 8, 0.45)} fill={F} />)}<path {...line} stroke="#7dd3fc" d="M16 82C26 76 34 88 44 82S62 88 72 82S82 86 86 82M22 92C32 86 42 97 52 91S70 96 78 92" /></>,
  <><path d="M62 10A28 28 0 1 0 74 56A23 23 0 0 1 62 10" fill={F} /><path d="M10 98V72H14V77H19V72H24V77H29V72H33V98ZM67 98V72H71V77H76V72H81V77H86V72H90V98Z" fill={F} /><path {...line} strokeWidth="2.4" stroke="#7dd3fc" d="M38 94C46 86 42 82 50 74" /><circle cx="80" cy="18" r="2.4" fill="#fbbf24" /><circle cx="16" cy="28" r="2.4" fill="#fbbf24" /></>,
  <>{Array.from({ length: 12 }, (_, i) => <path key={i} d={i % 2 ? "M46 22L50 4L54 22Z" : "M47 22Q42 12 50 4Q56 12 53 22Z"} fill="#fbbf24" transform={`rotate(${i * 30} 50 48)`} />)}<circle cx="50" cy="48" r="23" fill={F} /><path d="M42 44V46M58 44V46M41 54Q50 62 59 54" stroke="#b45309" strokeWidth="3.4" strokeLinecap="round" fill="none" /></>,
  <><path d="M18 26L62 40V48L18 62Z" fill={F} /><path d="M62 38H84V50H62Z" fill="#fbbf24" /><path {...line} strokeWidth="2.6" d="M10 30L4 26M8 44H2M10 58L4 62" /><path {...line} d="M24 94V82M50 94V78M76 94V82" /><circle cx="24" cy="76" r="5" fill={F} /><circle cx="50" cy="72" r="5" fill={F} /><circle cx="76" cy="76" r="5" fill={F} /></>,
  <><ellipse cx="50" cy="52" rx="30" ry="42" {...line} strokeWidth="6" strokeDasharray="9 6" stroke="#84cc16" /><circle cx="50" cy="52" r="17" fill="#38bdf8" /><path d="M38 46C44 40 48 48 54 44S62 50 58 56S46 54 42 60S36 54 38 46" fill="#4ade80" />{[[12, 10], [88, 10], [12, 94], [88, 94]].map(([x, y]) => <path key={`${x}${y}`} d={star(x, y, 7, 4, 0.4)} fill={F} />)}</>,
];
function Art({ card }) {
  if (card.arcana === "major") return MAJOR[card.number];
  const s = SIGN[card.suit], n = card.number;
  if (n === 1) return <><path d={rays(50, 52, 34, 44, 16)} stroke="currentColor" strokeOpacity=".45" strokeWidth="2.4" strokeLinecap="round" /><g transform="translate(50 52) scale(3)">{s}</g></>;
  if (n <= 10) { const k = n < 4 ? 1.7 : n < 7 ? 1.35 : 1.05; return PIPS[n].map(([x, y]) => <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${k})`}>{s}</g>); }
  return <><circle cx="50" cy="42" r="14" fill="#f3cfa5" /><path d="M22 98C22 72 36 62 50 62S78 72 78 98Z" fill={F} /><path d="M44 42H46M54 42H56" stroke="#3b2a14" strokeWidth="2.6" strokeLinecap="round" />{HAT[n]}<g transform="translate(80 58) scale(1.35)">{s}</g></>;
}
const Back = () => <span className="tc-back" aria-hidden="true"><svg viewBox="0 0 100 100"><g><path d={star(50, 50, 46, 8, 0.5)} fill="none" stroke="currentColor" strokeWidth="2.4" /><path d={rays(50, 50, 24, 44, 16)} stroke="currentColor" strokeWidth="1.4" /></g><path d="M58 32A20 20 0 1 0 58 68A16 16 0 1 1 58 32" fill="currentColor" /></svg></span>;

export default function TarotCard({ card, reversed = false, up = true, size = "md", className = "", style }) {
  return (
    <span className={`tc tc-${size} ${className}`} style={style} data-suit={card?.suit || "major"} data-up={up} data-rev={reversed} role="img" aria-label={up && card ? `${card.name}${reversed ? ", reversed" : ""}` : "A tarot card, face down"}>
      <span className="tc-in">
        <Back />
        {card && <span className="tc-face" aria-hidden="true"><span className="tc-num">{card.numeral}</span><span className="tc-art"><svg viewBox="0 0 100 104"><Art card={card} /></svg></span><span className="tc-name">{card.name}</span></span>}
      </span>
    </span>
  );
}
/** Cards held in a hand. */
export const TarotFan = ({ cards, size = "sm" }) => <div className="tc-fan" style={{ "--mid": (cards.length - 1) / 2 }}>{cards.map((c, i) => <TarotCard key={c.id} card={c} size={size} style={{ "--i": i }} />)}</div>;
