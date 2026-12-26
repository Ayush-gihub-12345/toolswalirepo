"use client";

// The 20 bench simulators, whose drawings the virtual labs use too. Each says what to set (c), what the meters read (read), what a recorded row holds (row), what to
// plot (plot: axis names and a point) and how the bench looks (scene, drawn in a 600 × 360 box; t is seconds).
import * as L from "@/lib/qubit/vlab.js";

const n2 = (x, d = 2) => (Number.isFinite(x) ? Number(x.toFixed(d)).toString() : "∞");
const sl = (k, label, d, min, max, step, unit = "") => ({ k, label, d, min, max, step, unit });
const pk = (k, label, options, d) => ({ k, label, options: options.map((o) => (Array.isArray(o) ? o : [o, o])), d: d ?? (Array.isArray(options[0]) ? options[0][0] : options[0]) });
const R = Math.PI / 180;

const ink = "#e2e8f0", steel = "#94a3b8", gold = "#fbbf24", cyan = "#22d3ee", rose = "#fb7185", lime = "#4ade80";
const Text = ({ x, y, children, fill = ink, size = 13, anchor = "middle", weight = 600 }) => <text x={x} y={y} fill={fill} fontSize={size} textAnchor={anchor} fontWeight={weight}>{children}</text>;
const Line = ({ a, b, stroke = steel, w = 2, ...rest }) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={stroke} strokeWidth={w} strokeLinecap="round" {...rest} />;
const Table = ({ y = 320 }) => <rect x="20" y={y} width="560" height="12" rx="4" fill="#475569" />;
const Meter = ({ x, y, value, unit, tone = lime, label }) => (
  <g className="sim-meter">
    <rect x={x - 52} y={y - 24} width="104" height="48" rx="8" fill="#020617" stroke={steel} />
    <Text x={x} y={y + 5} fill={tone} size={18} weight={800}>{value} {unit}</Text>
    <Text x={x} y={y - 30} size={11} fill={steel}>{label}</Text>
  </g>
);
/** Dots that run along a path to show a current or a flow. */
const Flow = ({ d, t, speed, tone = gold }) => <path d={d} fill="none" stroke={tone} strokeWidth="4" strokeLinecap="round" strokeDasharray="1 17" strokeDashoffset={-t * speed} />;
const Resistor = ({ x, y, label }) => <g><rect x={x - 34} y={y - 13} width="68" height="26" rx="6" fill="#7c2d12" stroke={gold} /><Text x={x} y={y + 5} size={12}>{label}</Text></g>;
const Cell = ({ x, y, v }) => <g><rect x={x - 26} y={y - 16} width="52" height="32" rx="6" fill="#1e3a8a" stroke={cyan} /><Text x={x} y={y + 5} size={12}>{v} V</Text></g>;
const Flask = ({ x, y, fill, level = 0.55 }) => {
  const top = y - 100 * level;
  return (
    <g>
      <path d={`M${x - 55} ${y}L${x + 55} ${y}L${x + 18} ${y - 85}L${x + 18} ${y - 115}L${x - 18} ${y - 115}L${x - 18} ${y - 85}Z`} fill="rgba(255,255,255,.05)" stroke={ink} strokeWidth="2" />
      <clipPath id={`flask${x}`}><path d={`M${x - 55} ${y}L${x + 55} ${y}L${x + 18} ${y - 85}L${x + 18} ${y - 115}L${x - 18} ${y - 115}L${x - 18} ${y - 85}Z`} /></clipPath>
      <rect x={x - 60} y={top} width="120" height={y - top} fill={fill} opacity=".85" clipPath={`url(#flask${x})`} />
    </g>
  );
};

export const LABS = {
  "simple-pendulum-simulator": {
    aim: "Find how the time period of a pendulum depends on its length, and measure g.",
    theory: "T = 2π √(L / g), for small swings. Mass does not change the period.",
    c: [sl("L", "Length", 1, 0.2, 2, 0.05, " m"), sl("a", "Swing angle", 10, 3, 45, 1, "°"), sl("m", "Bob mass", 100, 20, 500, 10, " g"), pk("g", "Place", [["9.81", "Earth"], ["1.62", "Moon"], ["3.72", "Mars"], ["24.79", "Jupiter"]])],
    read: (v) => { const T = L.pendulumPeriod(v.L, +v.g, v.a); return [["Time period", n2(T, 3), "s"], ["20 swings", n2(20 * T), "s"], ["g from T", n2((4 * Math.PI ** 2 * v.L) / T ** 2), "m/s²"]]; },
    row: (v) => [["L (m)", v.L], ["T (s)", n2(L.pendulumPeriod(v.L, +v.g, v.a), 3)], ["T² (s²)", n2(L.pendulumPeriod(v.L, +v.g, v.a) ** 2, 3)]],
    plot: ["Length (m)", "T² (s²)", (v) => [v.L, L.pendulumPeriod(v.L, +v.g, v.a) ** 2]],
    scene: (v, t) => {
      const T = L.pendulumPeriod(v.L, +v.g, v.a), th = v.a * R * Math.cos((2 * Math.PI * t) / T), len = 70 + v.L * 110, x = 300 + Math.sin(th) * len, y = 30 + Math.cos(th) * len;
      return <><rect x="240" y="18" width="120" height="12" rx="3" fill="#475569" /><Line a={[300, 30]} b={[300, 340]} stroke="#334155" strokeDasharray="5 6" /><Line a={[300, 30]} b={[x, y]} stroke={ink} /><circle cx={x} cy={y} r={9 + v.m / 45} fill={gold} /><Meter x={90} y={80} value={n2(t % 100, 1)} unit="s" label="Stopwatch" /><Meter x={510} y={80} value={Math.floor(t / T)} unit="" label="Swings counted" /></>;
    },
  },
  "hookes-law-simulator": {
    aim: "Load a spring and show that its stretch is proportional to the force.",
    theory: "F = k x. The slope of force against stretch is the spring constant.",
    c: [sl("m", "Hanging mass", 200, 0, 1000, 50, " g"), sl("k", "Spring stiffness", 25, 10, 80, 5, " N/m")],
    read: (v) => [["Force", n2((v.m / 1000) * L.g), "N"], ["Stretch", n2(L.springStretch(v.m, v.k) * 100), "cm"], ["Stored energy", n2(0.5 * v.k * L.springStretch(v.m, v.k) ** 2, 3), "J"]],
    row: (v) => [["Mass (g)", v.m], ["Force (N)", n2((v.m / 1000) * L.g)], ["Stretch (cm)", n2(L.springStretch(v.m, v.k) * 100)]],
    plot: ["Stretch (cm)", "Force (N)", (v) => [L.springStretch(v.m, v.k) * 100, (v.m / 1000) * L.g]],
    scene: (v, t) => {
      const x = Math.min(170, L.springStretch(v.m, v.k) * 300), end = 110 + x + Math.sin(t * Math.sqrt(v.k / (v.m / 1000 + 0.05))) * 6 * Math.exp(-(t % 6)), coils = Array.from({ length: 21 }, (_, i) => `${i === 0 || i === 20 ? 270 : i % 2 ? 250 : 290},${30 + ((end - 30) * i) / 20}`).join(" ");
      return <><rect x="200" y="18" width="140" height="12" rx="3" fill="#475569" /><polyline points={coils} fill="none" stroke={cyan} strokeWidth="3" /><rect x="240" y={end} width="60" height={18 + v.m / 25} rx="6" fill={gold} /><Text x={270} y={end + 16} fill="#0f172a">{v.m} g</Text><rect x="360" y="30" width="34" height="300" fill="#fef3c7" />{Array.from({ length: 29 }, (_, i) => <line key={i} x1="360" x2={i % 5 ? 368 : 376} y1={40 + i * 10} y2={40 + i * 10} stroke="#0f172a" />)}<Line a={[300, end]} b={[360, end]} stroke={rose} strokeDasharray="5 4" /></>;
    },
  },
  "inclined-plane-simulator": {
    aim: "Find the angle at which a block starts to slide, and how fast it speeds up.",
    theory: "It slides when tan θ > μ. Then a = g (sin θ − μ cos θ).",
    c: [sl("a", "Ramp angle", 30, 0, 60, 1, "°"), sl("mu", "Friction μ", 0.3, 0, 1, 0.05), sl("m", "Block mass", 2, 0.5, 10, 0.5, " kg")],
    read: (v) => { const s = L.incline(v.m, v.a, v.mu); return [["Down the ramp", n2(s.along), "N"], ["Friction", n2(s.friction), "N"], ["Acceleration", n2(s.accel), "m/s²"], ["Block", s.slips ? "Slides" : "Stays", ""]]; },
    row: (v) => [["Angle (°)", v.a], ["μ", v.mu], ["a (m/s²)", n2(L.incline(v.m, v.a, v.mu).accel)]],
    plot: ["Angle (°)", "Acceleration (m/s²)", (v) => [v.a, L.incline(v.m, v.a, v.mu).accel]],
    scene: (v, t) => {
      const s = L.incline(v.m, v.a, v.mu), len = 400, top = [80 + 0, 320 - len * Math.sin(v.a * R) * 0.75], run = s.slips ? Math.min(len - 90, 0.5 * s.accel * 40 * (t % 3) ** 2) : 0;
      const end = [80 + len * Math.cos(v.a * R), 320], ang = Math.atan2(end[1] - top[1], end[0] - top[0]) / R;
      return <><Table /><path d={`M80 320L${top[0]} ${top[1]}L${end[0]} ${end[1]}Z`} fill="#334155" stroke={steel} /><g transform={`translate(${top[0]} ${top[1]}) rotate(${ang})`}><rect x={20 + run} y="-44" width="64" height="44" rx="6" fill={gold} /><Text x={52 + run} y={-18} fill="#0f172a">{v.m} kg</Text></g><Text x={end[0] - 50} y={312} fill={cyan}>θ = {v.a}°</Text></>;
    },
  },
  "falling-ball-simulator": {
    aim: "Drop a ball and measure the acceleration due to gravity.",
    theory: "h = ½ g t², so g = 2h / t². Air resistance is ignored.",
    c: [sl("h", "Drop height", 5, 0.5, 20, 0.5, " m"), pk("g", "Place", [["9.81", "Earth"], ["1.62", "Moon"], ["3.72", "Mars"], ["24.79", "Jupiter"]])],
    read: (v) => { const t = L.fallTime(v.h, +v.g); return [["Fall time", n2(t, 3), "s"], ["Speed at floor", n2(+v.g * t), "m/s"], ["g = 2h / t²", n2((2 * v.h) / t ** 2), "m/s²"]]; },
    row: (v) => [["h (m)", v.h], ["t (s)", n2(L.fallTime(v.h, +v.g), 3)], ["t² (s²)", n2(L.fallTime(v.h, +v.g) ** 2, 3)]],
    plot: ["t² (s²)", "Height (m)", (v) => [L.fallTime(v.h, +v.g) ** 2, v.h]],
    scene: (v, t) => {
      const T = L.fallTime(v.h, +v.g), now = Math.min(T, t % (T + 1.2)), top = 300 - (v.h / 20) * 260, y = top + (300 - top) * (now / T) ** 2;
      return <><Table y={314} /><Line a={[200, 30]} b={[200, 314]} /><rect x="200" y={top - 14} width="80" height="8" fill="#475569" /><circle cx="300" cy={y} r="14" fill={rose} />{[0.25, 0.5, 0.75, 1].map((k) => now >= T * k && <circle key={k} cx="340" cy={top + (300 - top) * k * k} r="5" fill={steel} />)}<Text x={160} y={(top + 314) / 2} fill={cyan}>{v.h} m</Text><Meter x={480} y={90} value={n2(now)} unit="s" label="Timer" /></>;
    },
  },
  "lever-balance-simulator": {
    aim: "Balance a beam and verify the principle of moments.",
    theory: "The beam is level when m₁ d₁ = m₂ d₂.",
    c: [sl("m1", "Left mass", 200, 50, 500, 10, " g"), sl("d1", "Left distance", 30, 5, 50, 1, " cm"), sl("m2", "Right mass", 150, 50, 500, 10, " g"), sl("d2", "Right distance", 40, 5, 50, 1, " cm")],
    read: (v) => { const b = L.balance(v.m1, v.d1, v.m2, v.d2); return [["Left moment", b.left, "g·cm"], ["Right moment", b.right, "g·cm"], ["Beam", b.level ? "Level" : b.turn > 0 ? "Tips right" : "Tips left", ""]]; },
    row: (v) => [["m₁d₁", v.m1 * v.d1], ["m₂", v.m2], ["d₂ (cm)", v.d2], ["m₂d₂", v.m2 * v.d2]],
    plot: ["Right distance (cm)", "Right mass (g)", (v) => [v.d2, v.m2]],
    scene: (v) => {
      const tilt = L.clamp(L.balance(v.m1, v.d1, v.m2, v.d2).turn / 500, -14, 14);
      const weight = (x, m, tone) => <g><Line a={[x, 200]} b={[x, 232]} stroke={ink} /><rect x={x - 26} y="232" width="52" height={16 + m / 12} rx="5" fill={tone} /><Text x={x} y={248} fill="#0f172a">{m} g</Text></g>;
      return <><Table /><path d="M300 204L265 320H335Z" fill="#475569" /><g style={{ transform: `rotate(${tilt}deg)`, transformOrigin: "300px 200px", transition: "transform .6s cubic-bezier(.3,1.5,.5,1)" }}><rect x="40" y="192" width="520" height="12" rx="4" fill="#d97706" />{Array.from({ length: 11 }, (_, i) => <line key={i} x1={50 + i * 50} x2={50 + i * 50} y1="192" y2="204" stroke="#451a03" />)}{weight(300 - v.d1 * 5, v.m1, cyan)}{weight(300 + v.d2 * 5, v.m2, lime)}</g></>;
    },
  },
  "convex-lens-simulator": {
    aim: "Move an object in front of a convex lens and find the image.",
    theory: "1/f = 1/v + 1/u (distances taken as positive for a real object and image). Magnification = −v/u.",
    c: [sl("f", "Focal length", 15, 8, 25, 1, " cm"), sl("u", "Object distance", 30, 5, 60, 1, " cm")],
    read: (v) => { const r = L.lens(v.f, v.u); return [["Image distance", n2(r.v, 1), "cm"], ["Magnification", n2(r.m), "×"], ["Image", r.kind, ""]]; },
    row: (v) => [["u (cm)", v.u], ["v (cm)", n2(L.lens(v.f, v.u).v, 1)], ["m", n2(L.lens(v.f, v.u).m)]],
    plot: ["1/u (1/cm)", "1/v (1/cm)", (v) => [1 / v.u, 1 / L.lens(v.f, v.u).v]],
    scene: (v) => {
      const k = 4.6, mid = 180, r = L.lens(v.f, v.u), ox = 300 - v.u * k, h = 45, shown = Number.isFinite(r.v), ix = shown ? 300 + r.v * k : 600, ih = shown ? r.m * h : 0, tip = [ox, mid - h];
      const through = (from) => { const dx = 600 - 300, slope = shown ? (mid - ih - from[1]) / (ix - 300) : (mid - tip[1]) / (300 - ox); return [600, from[1] + slope * dx]; };
      const arrow = (x, len, tone, dash) => <g stroke={tone} strokeWidth="4" strokeDasharray={dash}><line x1={x} y1={mid} x2={x} y2={mid - len} /><circle cx={x} cy={mid - len} r="5" fill={tone} stroke="none" /></g>;
      return <><Line a={[0, mid]} b={[600, mid]} stroke="#475569" /><ellipse cx="300" cy={mid} rx="14" ry="110" fill="rgba(34,211,238,.25)" stroke={cyan} />{[-2, -1, 1, 2].map((i) => <g key={i}><circle cx={300 + i * v.f * k} cy={mid} r="4" fill={gold} /><Text x={300 + i * v.f * k} y={mid + 18} size={11} fill={gold}>{Math.abs(i) === 1 ? "F" : "2F"}</Text></g>)}<g stroke={gold} strokeWidth="1.6" fill="none"><polyline points={`${tip} 300,${tip[1]} ${through([300, tip[1]])}`} /><polyline points={`${tip} 300,${mid} ${through([300, mid])}`} />{shown && r.v < 0 && <><line x1="300" y1={tip[1]} x2={ix} y2={mid - ih} strokeDasharray="5 5" /><line x1="300" y1={mid} x2={ix} y2={mid - ih} strokeDasharray="5 5" /></>}</g>{arrow(ox, h, lime)}{shown && Math.abs(ih) < 400 && arrow(ix, ih, rose, r.v < 0 ? "6 4" : undefined)}<Text x={ox} y={mid + 34} fill={lime}>Object</Text></>;
    },
  },
  "refraction-snells-law-simulator": {
    aim: "Shine a ray into another material and verify Snell's law.",
    theory: "n₁ sin i = n₂ sin r. Past the critical angle all the light is reflected.",
    c: [sl("i", "Angle of incidence", 40, 0, 89, 1, "°"), pk("n1", "From", [["1", "Air (1.00)"], ["1.33", "Water (1.33)"], ["1.5", "Glass (1.50)"], ["2.42", "Diamond (2.42)"]]), pk("n2", "Into", [["1", "Air (1.00)"], ["1.33", "Water (1.33)"], ["1.5", "Glass (1.50)"], ["2.42", "Diamond (2.42)"]], "1.5")],
    read: (v) => { const s = L.refract(v.i, +v.n1, +v.n2); return [["Angle of refraction", s.angle == null ? "Total reflection" : n2(s.angle), s.angle == null ? "" : "°"], ["Critical angle", s.critical == null ? "None" : n2(s.critical), s.critical == null ? "" : "°"], ["sin i / sin r", s.angle ? n2(Math.sin(v.i * R) / Math.sin(s.angle * R), 3) : "–", ""]]; },
    row: (v) => { const s = L.refract(v.i, +v.n1, +v.n2); return [["i (°)", v.i], ["r (°)", s.angle == null ? "TIR" : n2(s.angle)], ["sin i", n2(Math.sin(v.i * R), 3)]]; },
    plot: ["sin r", "sin i", (v) => { const s = L.refract(v.i, +v.n1, +v.n2); return s.angle == null ? null : [Math.sin(s.angle * R), Math.sin(v.i * R)]; }],
    scene: (v, t) => {
      const s = L.refract(v.i, +v.n1, +v.n2), at = (a, len, down, dir) => [300 + dir * Math.sin(a * R) * len, 180 + (down ? 1 : -1) * Math.cos(a * R) * len];
      const inn = at(v.i, 190, false, -1), refl = at(v.i, 170, false, 1), out = s.angle == null ? null : at(s.angle, 170, true, 1);
      return <><rect x="0" y="0" width="600" height="180" fill="#38bdf8" opacity={(+v.n1 - 1) * 0.3} /><rect x="0" y="180" width="600" height="180" fill="#38bdf8" opacity={0.05 + (+v.n2 - 1) * 0.3} /><Line a={[0, 180]} b={[600, 180]} /><Line a={[300, 10]} b={[300, 350]} strokeDasharray="6 6" /><Line a={inn} b={[300, 180]} stroke={rose} w={4} /><Flow d={`M${inn}L300 180`} t={t} speed={60} tone="#fff" /><Line a={[300, 180]} b={refl} stroke={rose} w={out ? 2 : 4} opacity={out ? 0.35 : 1} />{out && <Line a={[300, 180]} b={out} stroke={gold} w={4} />}<Text x={250} y={150} fill={rose}>i</Text>{out && <Text x={340} y={230} fill={gold}>r</Text>}</>;
    },
  },
  "prism-dispersion-simulator": {
    aim: "Pass light through a prism, find the deviation and see the spectrum.",
    theory: "δ = i + e − A. Violet light bends more than red.",
    c: [sl("i", "Angle of incidence", 48, 30, 80, 1, "°"), sl("A", "Prism angle", 60, 30, 70, 1, "°"), sl("n", "Glass index", 1.52, 1.4, 1.8, 0.01)],
    read: (v) => { const p = L.prism(v.i, v.A, v.n); return [["First refraction", n2(p.r1), "°"], ["Emergence", p.e == null ? "Trapped" : n2(p.e), p.e == null ? "" : "°"], ["Deviation", p.deviation == null ? "–" : n2(p.deviation), p.deviation == null ? "" : "°"]]; },
    row: (v) => [["i (°)", v.i], ["e (°)", n2(L.prism(v.i, v.A, v.n).e ?? NaN)], ["δ (°)", n2(L.prism(v.i, v.A, v.n).deviation ?? NaN)]],
    plot: ["Incidence (°)", "Deviation (°)", (v) => { const d = L.prism(v.i, v.A, v.n).deviation; return d == null ? null : [v.i, d]; }],
    scene: (v) => {
      const half = (v.A / 2) * R, h = 200, base = Math.tan(half) * h, p = L.prism(v.i, v.A, v.n), inP = [300 - base / 2, 200], outP = [300 + base / 2, 200];
      const colours = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#3b82f6", "#6366f1", "#a855f7"];
      return <><path d={`M300 70L${300 - base} 270H${300 + base}Z`} fill="rgba(186,230,253,.14)" stroke={cyan} strokeWidth="2" /><Line a={[40, 200 + (v.i - 48) * 3]} b={inP} stroke="#fff" w={4} /><Line a={inP} b={outP} stroke="#fff" w={3} />{p.e != null && colours.map((c, k) => <Line key={c} a={outP} b={[580, 200 + (p.deviation - 30) * 2 + k * 14]} stroke={c} w={4} />)}<Text x={300} y={300}>A = {v.A}°</Text></>;
    },
  },
  "resonance-tube-simulator": {
    aim: "Change the air column until it sings, and find the speed of sound.",
    theory: "First resonance when the length is a quarter of the wavelength. v = f λ.",
    c: [sl("f", "Tuning fork", 512, 256, 1024, 32, " Hz"), sl("len", "Air column", 16, 5, 100, 0.5, " cm"), sl("T", "Air temperature", 25, 0, 45, 1, " °C")],
    read: (v) => { const r = L.resonance(v.f, v.len, v.T); return [["Loudness", n2(r.loud * 100, 0), "%"], ["4 × length × f", n2(0.04 * v.len * v.f, 1), "m/s"], ["Heard", r.loud > 0.7 ? "Resonance!" : "Faint", ""]]; },
    row: (v) => [["f (Hz)", v.f], ["Length (cm)", v.len], ["Loudness (%)", n2(L.resonance(v.f, v.len, v.T).loud * 100, 0)]],
    plot: ["Length (cm)", "Loudness (%)", (v) => [v.len, L.resonance(v.f, v.len, v.T).loud * 100]],
    scene: (v, t) => {
      const r = L.resonance(v.f, v.len, v.T), top = 70, bottom = top + v.len * 2.5;
      return <><rect x="260" y={top} width="80" height="270" fill="rgba(255,255,255,.04)" stroke={ink} /><rect x="260" y={bottom} width="80" height={top + 270 - bottom} fill="#0ea5e9" opacity=".6" /><g transform={`translate(${Math.sin(t * 60) * 1.5} 0)`} stroke={steel} strokeWidth="7" fill="none"><path d="M284 20V52Q300 66 316 52V20M300 62V70" /></g>{[1, 2, 3].map((i) => <ellipse key={i} cx="300" cy="62" rx={50 * ((t * 1.2 + i / 3) % 1) + 20} ry={14 * ((t * 1.2 + i / 3) % 1) + 6} fill="none" stroke={gold} opacity={r.loud * (1 - ((t * 1.2 + i / 3) % 1))} strokeWidth="3" />)}<Text x={420} y={(top + bottom) / 2} fill={cyan}>{v.len} cm of air</Text><Meter x={120} y={180} value={n2(r.loud * 100, 0)} unit="%" tone={r.loud > 0.7 ? lime : gold} label="Loudness" /></>;
    },
  },
  "ohms-law-simulator": {
    aim: "Change the voltage and record the current through a resistor.",
    theory: "V = I R. The graph of V against I is a straight line with slope R.",
    c: [sl("V", "Supply voltage", 6, 0, 12, 0.5, " V"), sl("R", "Resistance", 10, 2, 100, 1, " Ω")],
    read: (v) => [["Ammeter", n2(L.ohm(v.V, v.R), 3), "A"], ["Voltmeter", n2(v.V), "V"], ["Power", n2(v.V ** 2 / v.R), "W"]],
    row: (v) => [["V (volt)", v.V], ["I (amp)", n2(L.ohm(v.V, v.R), 3)], ["V / I (Ω)", v.V ? v.R : "–"]],
    plot: ["Current (A)", "Voltage (V)", (v) => [L.ohm(v.V, v.R), v.V]],
    scene: (v, t) => {
      const i = L.ohm(v.V, v.R), loop = "M100 260V90H500V260Z";
      return <><path d={loop} fill="none" stroke={steel} strokeWidth="4" /><Flow d={loop} t={t} speed={Math.min(220, i * 90)} /><Cell x={100} y={175} v={v.V} /><Resistor x={300} y={90} label={v.hidden ? "R = ?" : `${v.R} Ω`} /><Meter x={300} y={260} value={n2(i, 3)} unit="A" label="Ammeter" /><Meter x={500} y={175} value={v.V} unit="V" tone={cyan} label="Voltmeter" /></>;
    },
  },
  "series-parallel-circuit-simulator": {
    aim: "Compare two resistors joined in series and in parallel.",
    theory: "Series: R = R₁ + R₂, same current. Parallel: 1/R = 1/R₁ + 1/R₂, same voltage.",
    c: [pk("mode", "Connection", [["series", "Series"], ["parallel", "Parallel"]]), sl("V", "Voltage", 9, 1, 12, 0.5, " V"), sl("r1", "R₁", 10, 2, 100, 1, " Ω"), sl("r2", "R₂", 20, 2, 100, 1, " Ω")],
    read: (v) => { const s = L.network(v.V, v.r1, v.r2, v.mode); return [["Total resistance", n2(s.total), "Ω"], ["Main current", n2(s.current, 3), "A"], ["I₁ / I₂", `${n2(s.i1)} / ${n2(s.i2)}`, "A"], ["V₁ / V₂", `${n2(s.v1)} / ${n2(s.v2)}`, "V"]]; },
    row: (v) => [["Mode", v.mode], ["R (Ω)", n2(L.network(v.V, v.r1, v.r2, v.mode).total)], ["I (A)", n2(L.network(v.V, v.r1, v.r2, v.mode).current, 3)]],
    plot: ["Total resistance (Ω)", "Current (A)", (v) => { const s = L.network(v.V, v.r1, v.r2, v.mode); return [s.total, s.current]; }],
    scene: (v, t) => {
      const s = L.network(v.V, v.r1, v.r2, v.mode), sp = (i) => Math.min(220, i * 110), series = v.mode === "series";
      const paths = series ? [["M100 260V100H500V260Z", s.current]] : [["M100 180V260H500V180", s.current], ["M100 180V80H500V180", s.i1], ["M100 180H500", s.i2]];
      return <>{paths.map(([d, i]) => <g key={d}><path d={d} fill="none" stroke={steel} strokeWidth="4" /><Flow d={d} t={t} speed={sp(i)} /></g>)}<Resistor x={series ? 220 : 300} y={series ? 100 : 80} label={`${v.r1} Ω`} /><Resistor x={series ? 380 : 300} y={series ? 100 : 180} label={`${v.r2} Ω`} /><Cell x={300} y={260} v={v.V} /></>;
    },
  },
  "wheatstone-bridge-simulator": {
    aim: "Balance the bridge and work out an unknown resistance.",
    theory: "At balance no current flows through the galvanometer and P/Q = R/S.",
    c: [sl("P", "Arm P", 100, 10, 1000, 10, " Ω"), sl("Q", "Arm Q", 100, 10, 1000, 10, " Ω"), sl("Rk", "Known R", 40, 1, 200, 1, " Ω"), pk("S", "Unknown coil", [["47", "Coil A"], ["68", "Coil B"], ["120", "Coil C"]])],
    read: (v) => { const b = L.bridge(v.P, v.Q, v.Rk, +v.S); return [["Galvanometer", n2(b.diff * 1000, 0), "mV"], ["Bridge", b.balanced ? "Balanced" : "Not balanced", ""], ["S = R × Q / P", b.balanced ? n2(b.unknown) : "Balance first", b.balanced ? "Ω" : ""]]; },
    row: (v) => [["R (Ω)", v.Rk], ["Q / P", n2(v.Q / v.P)], ["Reading (mV)", n2(L.bridge(v.P, v.Q, v.Rk, +v.S).diff * 1000, 0)]],
    plot: ["Known R (Ω)", "Galvanometer (mV)", (v) => [v.Rk, L.bridge(v.P, v.Q, v.Rk, +v.S).diff * 1000]],
    scene: (v) => {
      const b = L.bridge(v.P, v.Q, v.Rk, +v.S), needle = L.clamp(b.diff * 40, -60, 60);
      return <><path d="M300 40L460 180L300 320L140 180Z" fill="none" stroke={steel} strokeWidth="4" /><Resistor x={220} y={110} label={`P ${v.P}`} /><Resistor x={220} y={250} label={`Q ${v.Q}`} /><Resistor x={380} y={110} label={`R ${v.Rk}`} /><Resistor x={380} y={250} label="S = ?" /><Line a={[140, 180]} b={[460, 180]} /><circle cx="300" cy="180" r="42" fill="#020617" stroke={b.balanced ? lime : gold} strokeWidth="3" /><line x1="300" y1="196" x2="300" y2="150" stroke={rose} strokeWidth="3" style={{ transform: `rotate(${needle}deg)`, transformOrigin: "300px 196px", transition: "transform .5s" }} /><Text x={300} y={214} size={11}>G</Text></>;
    },
  },
  "rc-circuit-simulator": {
    aim: "Charge and discharge a capacitor and measure its time constant.",
    theory: "τ = R C. After one τ a charging capacitor reaches 63% of the supply.",
    c: [pk("mode", "Switch", [["charge", "Charge"], ["discharge", "Discharge"]]), sl("V", "Voltage", 9, 1, 12, 0.5, " V"), sl("R", "Resistance", 10, 1, 100, 1, " kΩ"), sl("C", "Capacitance", 470, 100, 2200, 10, " µF"), sl("t", "Time after switching", 4, 0, 60, 0.5, " s")],
    read: (v) => { const s = L.rc(v.V, v.R, v.C, v.t, v.mode); return [["Time constant τ", n2(s.tau), "s"], ["Capacitor voltage", n2(s.vc), "V"], ["Current", n2(s.current, 3), "mA"]]; },
    row: (v) => [["t (s)", v.t], ["Vc (V)", n2(L.rc(v.V, v.R, v.C, v.t, v.mode).vc)], ["I (mA)", n2(L.rc(v.V, v.R, v.C, v.t, v.mode).current, 3)]],
    plot: ["Time (s)", "Capacitor voltage (V)", (v) => [v.t, L.rc(v.V, v.R, v.C, v.t, v.mode).vc]],
    scene: (v, t) => {
      const s = L.rc(v.V, v.R, v.C, v.t, v.mode), fill = s.vc / v.V, loop = "M100 260V90H500V260Z";
      return <><path d={loop} fill="none" stroke={steel} strokeWidth="4" /><Flow d={loop} t={t} speed={(v.mode === "charge" ? 1 : -1) * s.current * 150} /><Cell x={100} y={175} v={v.mode === "charge" ? v.V : 0} /><Resistor x={300} y={90} label={`${v.R} kΩ`} /><rect x="455" y="130" width="90" height="90" fill="#0f172a" /><rect x="455" y="145" width="90" height="10" fill={cyan} /><rect x="455" y="195" width="90" height="10" fill={cyan} />{Array.from({ length: Math.round(fill * 7) }, (_, i) => <g key={i}><Text x={462 + i * 13} y={140} fill={rose} size={16}>+</Text><Text x={462 + i * 13} y={222} fill={cyan} size={16}>−</Text></g>)}<Meter x={300} y={220} value={n2(s.vc)} unit="V" label="Across capacitor" /></>;
    },
  },
  "acid-base-titration-simulator": {
    aim: "Run sodium hydroxide into hydrochloric acid and find the end point.",
    theory: "At the end point moles of base equal moles of acid: M₁V₁ = M₂V₂.",
    c: [sl("added", "Base added from burette", 0, 0, 50, 0.1, " mL"), sl("acid", "Acid strength", 0.1, 0.05, 0.2, 0.01, " M"), sl("base", "Base strength", 0.1, 0.05, 0.2, 0.01, " M"), pk("ind", "Indicator", [["phenolphthalein", "Phenolphthalein"], ["universal", "Universal"], ["methyl orange", "Methyl orange"], ["litmus", "Litmus"]])],
    read: (v) => { const s = L.titration(v.acid, 25, v.base, v.added); return [["pH", n2(s.ph), ""], ["Acid in flask", "25", "mL"], ["Flask", s.ph < 6.9 ? "Acidic" : s.ph > 7.1 ? "Basic" : "Neutral", ""]]; },
    row: (v) => [["Base (mL)", v.added], ["pH", n2(L.titration(v.acid, 25, v.base, v.added).ph)]],
    plot: ["Base added (mL)", "pH", (v) => [v.added, L.titration(v.acid, 25, v.base, v.added).ph]],
    scene: (v, t) => {
      const s = L.titration(v.acid, 25, v.base, v.added), left = 1 - v.added / 50;
      return <><Table y={336} /><Line a={[160, 20]} b={[160, 336]} w={6} /><Line a={[160, 60]} b={[290, 60]} /><rect x="286" y="20" width="28" height="190" fill="rgba(255,255,255,.06)" stroke={ink} /><rect x="287" y={21 + 188 * (1 - left)} width="26" height={188 * left} fill="#38bdf8" opacity=".6" /><path d="M294 210H306L302 232H298Z" fill={ink} />{v.added > 0 && v.added < 50 && <circle cx="300" cy={234 + ((t * 90) % 40)} r="4" fill="#7dd3fc" />}<Flask x={300} y={336} fill={L.indicatorColor(v.ind, s.ph)} level={0.3 + v.added / 200} /><Meter x={470} y={130} value={n2(s.ph)} unit="" label="pH meter" /></>;
    },
  },
  "ph-indicator-simulator": {
    aim: "Test everyday liquids with different indicators.",
    theory: "pH below 7 is acidic, 7 is neutral, above 7 is basic. Each step is ten times.",
    c: [pk("s", "Liquid", [["1.5", "Stomach acid"], ["2.3", "Lemon juice"], ["2.9", "Vinegar"], ["5", "Black coffee"], ["6.6", "Milk"], ["7", "Pure water"], ["8.3", "Baking soda"], ["10.5", "Soap water"], ["12.5", "Bleach"]]), pk("ind", "Indicator", [["universal", "Universal"], ["litmus", "Litmus"], ["phenolphthalein", "Phenolphthalein"], ["methyl orange", "Methyl orange"]])],
    read: (v) => [["pH", v.s, ""], ["Nature", +v.s < 7 ? "Acid" : +v.s > 7 ? "Base" : "Neutral", ""], ["H⁺ ions", (10 ** -v.s).toExponential(1), "mol/L"]],
    row: (v) => [["pH", v.s], ["Indicator", v.ind], ["Nature", +v.s < 7 ? "Acid" : +v.s > 7 ? "Base" : "Neutral"]],
    scene: (v, t) => (
      <><Table />{[0, 1].map((i) => <g key={i}><rect x={180 + i * 170} y="120" width="70" height="200" rx="34" fill="rgba(255,255,255,.05)" stroke={ink} strokeWidth="2" /><rect x={182 + i * 170} y="200" width="66" height="118" rx="32" fill={i ? L.indicatorColor(v.ind, +v.s) : "rgba(186,230,253,.25)"} style={{ transition: "fill .8s" }} /></g>)}<circle cx="385" cy={70 + ((t * 80) % 120)} r="6" fill={L.indicatorColor(v.ind, +v.s)} /><path d="M376 20H394L388 60H382Z" fill={steel} /><Text x={215} y={345}>Before</Text><Text x={385} y={345}>With indicator</Text>{Array.from({ length: 15 }, (_, i) => <rect key={i} x={60 + i * 32} y="40" width="0" height="0" />)}</>
    ),
  },
  "gas-laws-simulator": {
    aim: "Squeeze and heat a gas, and watch its pressure.",
    theory: "P V = n R T. At fixed temperature P × V stays the same (Boyle's law).",
    c: [sl("V", "Volume", 10, 2, 20, 0.5, " L"), sl("T", "Temperature", 27, -100, 300, 5, " °C"), sl("n", "Gas amount", 1, 0.2, 2, 0.1, " mol")],
    read: (v) => { const p = L.pressure(v.n, v.T, v.V); return [["Pressure", n2(p, 1), "kPa"], ["P × V", n2(p * v.V, 0), "kPa·L"], ["P / T", n2(p / (v.T + 273.15), 3), "kPa/K"]]; },
    row: (v) => [["V (L)", v.V], ["T (K)", n2(v.T + 273.15, 0)], ["P (kPa)", n2(L.pressure(v.n, v.T, v.V), 1)]],
    plot: ["1 / Volume (1/L)", "Pressure (kPa)", (v) => [1 / v.V, L.pressure(v.n, v.T, v.V)]],
    scene: (v, t) => {
      const top = 300 - v.V * 12, speed = Math.sqrt((v.T + 273.15) / 300), bounce = (x, span) => Math.abs((((x % (2 * span)) + 2 * span) % (2 * span)) - span);
      return <><rect x="200" y="40" width="160" height="265" fill="rgba(255,255,255,.04)" stroke={ink} strokeWidth="3" /><rect x="200" y={top - 14} width="160" height="14" fill={steel} /><rect x="272" y="20" width="16" height={top - 34} fill={steel} />{Array.from({ length: Math.round(v.n * 25) }, (_, i) => <circle key={i} cx={208 + bounce(i * 47 + t * speed * (60 + (i % 7) * 12), 144)} cy={top + 8 + bounce(i * 31 + t * speed * (50 + (i % 5) * 15), Math.max(1, 292 - top))} r="4" fill={v.T > 150 ? rose : v.T < 0 ? cyan : gold} />)}<Meter x={470} y={170} value={n2(L.pressure(v.n, v.T, v.V), 0)} unit="kPa" label="Pressure gauge" /></>;
    },
  },
  "flame-test-simulator": {
    aim: "Hold a salt in the flame and name the metal from the colour.",
    theory: "Heat lifts electrons to higher levels. Falling back, they give out light of set colours.",
    c: [pk("salt", "Salt on the loop", [["#facc15|Sodium|Golden yellow|589", "Sample A"], ["#c084fc|Potassium|Lilac|766", "Sample B"], ["#ef4444|Lithium|Crimson|671", "Sample C"], ["#22d3ee|Copper|Blue-green|510", "Sample D"], ["#f97316|Calcium|Brick red|622", "Sample E"], ["#84cc16|Barium|Apple green|554", "Sample F"]])],
    read: (v) => { const [, metal, colour, nm] = v.salt.split("|"); return [["Flame colour", colour, ""], ["Strong line", nm, "nm"], ["Metal", metal, ""]]; },
    row: (v) => { const [, metal, colour] = v.salt.split("|"); return [["Colour", colour], ["Metal", metal]]; },
    scene: (v, t) => {
      const tone = v.salt.split("|")[0], w = Math.sin(t * 13) * 6 + Math.sin(t * 7.3) * 4;
      return <><Table /><rect x="280" y="240" width="40" height="80" fill={steel} /><rect x="250" y="310" width="100" height="12" fill="#475569" /><path d={`M278 240Q250 180 ${300 + w} ${70 + w}Q350 180 322 240Z`} fill={tone} opacity=".85" style={{ filter: `drop-shadow(0 0 22px ${tone})`, transition: "fill .7s" }} /><path d={`M290 240Q280 210 ${300 + w / 2} 170Q320 210 310 240Z`} fill="#60a5fa" opacity=".8" /><Line a={[120, 150]} b={[288, 186]} w={4} /><circle cx="292" cy="187" r="7" fill="none" stroke={ink} strokeWidth="3" /></>;
    },
  },
  "microscope-simulator": {
    aim: "Focus a microscope on a slide and count the magnification.",
    theory: "Total magnification = eyepiece × objective.",
    c: [pk("slide", "Slide", [["onion", "Onion skin"], ["cheek", "Cheek cells"], ["yeast", "Yeast"], ["blood", "Blood smear"]]), pk("obj", "Objective", [["4", "4×"], ["10", "10×"], ["40", "40×"]], "10"), pk("eye", "Eyepiece", [["10", "10×"], ["15", "15×"]]), sl("focus", "Focus knob", 35, 0, 100, 1)],
    read: (v) => [["Magnification", L.magnify(+v.eye, +v.obj), "×"], ["Field width", n2(180 / (+v.eye * +v.obj / 10), 2), "mm ÷ 10"], ["Focus", Math.abs(v.focus - 60) <= 3 ? "Sharp" : v.focus < 60 ? "Turn up" : "Turn down", ""]],
    row: (v) => [["Slide", v.slide], ["Magnification", `${+v.eye * +v.obj}×`]],
    scene: (v, t) => {
      const z = { 4: 0.6, 10: 1, 40: 2.6 }[v.obj], blur = Math.abs(v.focus - 60) / 6, at = (i, k) => ((i * k) % 320) - 160;
      const cells = v.slide === "onion" ? Array.from({ length: 54 }, (_, i) => <g key={i} transform={`translate(${(i % 6) * 74 - 225 + (Math.floor(i / 6) % 2) * 34} ${Math.floor(i / 6) * 38 - 165})`}><rect width="72" height="36" rx="5" fill="#fbcfe8" stroke="#9d174d" strokeWidth="2.5" /><circle cx={20 + (i % 4) * 9} cy="18" r="6" fill="#831843" /></g>)
        : Array.from({ length: v.slide === "blood" ? 90 : 34 }, (_, i) => {
          const x = at(i, 97) + Math.sin(t + i) * 2, y = at(i, 61) + Math.cos(t * 0.8 + i) * 2;
          return v.slide === "blood" ? <g key={i}><circle cx={x} cy={y} r="14" fill="#ef4444" opacity=".85" /><circle cx={x} cy={y} r="5" fill="#fca5a5" />{i % 29 === 0 && <circle cx={x + 20} cy={y} r="19" fill="#a78bfa" />}</g>
            : v.slide === "yeast" ? <g key={i}><ellipse cx={x} cy={y} rx="13" ry="17" fill="#fde68a" stroke="#a16207" strokeWidth="2" />{i % 3 === 0 && <circle cx={x + 13} cy={y - 14} r="7" fill="#fde68a" stroke="#a16207" />}</g>
              : <g key={i}><path d={`M${x - 24} ${y}Q${x - 10} ${y - 28} ${x + 20} ${y - 14}Q${x + 32} ${y + 18} ${x} ${y + 22}Q${x - 26} ${y + 20} ${x - 24} ${y}Z`} fill="#bfdbfe" stroke="#1d4ed8" /><circle cx={x} cy={y} r="6" fill="#1e3a8a" /></g>;
        });
      return <><clipPath id="scope"><circle cx="300" cy="180" r="165" /></clipPath><circle cx="300" cy="180" r="165" fill="#fefce8" /><g clipPath="url(#scope)"><g transform={`translate(300 180) scale(${z})`} style={{ filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>{cells}</g></g><circle cx="300" cy="180" r="170" fill="none" stroke="#1e293b" strokeWidth="14" /></>;
    },
  },
  "photosynthesis-simulator": {
    aim: "Count the oxygen bubbles from a water plant under different conditions.",
    theory: "Light, carbon dioxide and temperature can each limit the rate.",
    c: [sl("d", "Lamp distance", 20, 5, 60, 1, " cm"), sl("co2", "Sodium bicarbonate", 0.1, 0, 0.5, 0.01, " %"), sl("T", "Water temperature", 25, 5, 50, 1, " °C")],
    read: (v) => { const r = L.photosynthesis(v.d, v.co2, v.T); return [["Bubbles per minute", n2(r, 0), ""], ["Light (1/d²)", n2(10000 / v.d ** 2, 1), ""], ["Oxygen in 5 min", n2(r * 5 * 0.04, 1), "mL"]]; },
    row: (v) => [["Distance (cm)", v.d], ["CO₂ (%)", v.co2], ["Bubbles/min", n2(L.photosynthesis(v.d, v.co2, v.T), 0)]],
    plot: ["Lamp distance (cm)", "Bubbles per minute", (v) => [v.d, L.photosynthesis(v.d, v.co2, v.T)]],
    scene: (v, t) => {
      const r = L.photosynthesis(v.d, v.co2, v.T), lamp = 250 - v.d * 3.6;
      return <><Table /><rect x="300" y="90" width="170" height="230" rx="10" fill="#0ea5e9" opacity=".22" stroke={ink} />{[0, 1, 2].map((s) => <g key={s} stroke="#16a34a" strokeWidth="5" fill="#22c55e"><path d={`M${350 + s * 34} 318Q${338 + s * 34} 250 ${352 + s * 34} 190`} fill="none" />{[0, 1, 2, 3].map((k) => <ellipse key={k} cx={347 + s * 34 + (k % 2 ? 12 : -12)} cy={292 - k * 28} rx="14" ry="6" />)}</g>)}{Array.from({ length: Math.ceil(r / 4) }, (_, i) => <circle key={i} cx={352 + (i % 3) * 34 + Math.sin(t * 4 + i) * 4} cy={190 - ((t * 45 + i * 29) % 95)} r="4" fill="none" stroke="#e0f2fe" strokeWidth="1.6" />)}<circle cx={lamp} cy="200" r="26" fill={gold} style={{ filter: `drop-shadow(0 0 ${10 + 500 / v.d}px ${gold})` }} /><Line a={[lamp, 226]} b={[lamp, 320]} w={6} /><Text x={(lamp + 300) / 2} y={345}>{v.d} cm</Text></>;
    },
  },
  "osmosis-simulator": {
    aim: "Leave potato strips in sugar solution and see whether they gain or lose mass.",
    theory: "Water moves across the cell membrane towards the stronger solution.",
    c: [sl("M", "Sugar solution", 0.6, 0, 1, 0.05, " M"), sl("t", "Time soaked", 30, 0, 120, 5, " min")],
    read: (v) => { const c = L.osmosis(v.M, v.t); return [["Mass now", n2(5 * (1 + c / 100)), "g"], ["Change", n2(c, 1), "%"], ["Water moves", Math.abs(v.M - 0.3) < 0.03 ? "No net movement" : v.M < 0.3 ? "Into the potato" : "Out of the potato", ""]]; },
    row: (v) => [["Sugar (M)", v.M], ["Time (min)", v.t], ["Change (%)", n2(L.osmosis(v.M, v.t), 1)]],
    plot: ["Sugar solution (M)", "Mass change (%)", (v) => [v.M, L.osmosis(v.M, v.t)]],
    scene: (v, t) => {
      const c = L.osmosis(v.M, v.t), dir = v.M < 0.3 ? 1 : -1;
      return <><Table /><rect x="190" y="90" width="220" height="230" rx="12" fill="#38bdf8" opacity={0.15 + v.M * 0.3} stroke={ink} /><rect x={300 - 25 * (1 + c / 60)} y={210 - 75 * (1 + c / 80)} width={50 * (1 + c / 60)} height={150 * (1 + c / 80)} rx="10" fill="#fde68a" stroke="#a16207" style={{ transition: "all .5s" }} />{Math.abs(v.M - 0.3) >= 0.03 && Array.from({ length: 12 }, (_, i) => { const k = (t * 0.5 + i / 12) % 1, side = i % 2 ? 1 : -1, far = dir > 0 ? 100 - k * 70 : 30 + k * 70; return <circle key={i} cx={300 + side * far} cy={140 + (i % 6) * 28} r="5" fill={cyan} />; })}<Meter x={500} y={180} value={n2(5 * (1 + c / 100))} unit="g" label="Balance" /></>;
    },
  },
};
