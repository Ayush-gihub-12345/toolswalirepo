// Small moving pictures for the answer loader, one for each kind of sum. They take the tool's colour (currentColor).
// The movements (al-…) are in app/qubittools.css; --d is how long a part waits before it starts.
const d = (s) => ({ "--d": `${s}s` });
const Gear = ({ x, y, r, back }) => (
  <g transform={`translate(${x} ${y})`}><g className={back ? "al-spin al-back" : "al-spin"}>
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M0 ${-r}v-5`} strokeWidth="6" strokeLinecap="butt" transform={`rotate(${i * 45})`} />)}
    <circle r={r} className="al-soft" /><circle r={r / 3} />
  </g></g>
);

export const SCENES = {
  sums: <>{["M18 32h16M26 24v16", "M46 32h16", "M75 26l12 12M87 26l-12 12", "M102 32h16M110 23v.1M110 41v.1"].map((p, i) => <path key={p} d={p} strokeWidth="5" className="al-bob" style={d(i * 0.15)} />)}</>,
  coins: <>{[0, 1, 2, 3].map((i) => <g key={i} className="al-drop" style={d(i * 0.22)}><path className="al-soft" d={`M46 ${50 - i * 9}v6c0 3 8 5 18 5s18-2 18-5v-6`} /><ellipse className="al-soft" cx="64" cy={50 - i * 9} rx="18" ry="5" /></g>)}</>,
  heart: <path className="al-draw" pathLength="100" strokeWidth="4" d="M8 34h30l6-9 7 9h5l7-24 10 42 7-18h40" />,
  scale: <><path d="M64 10v44M48 56h32" /><g className="al-tilt" style={{ transformOrigin: "64px 16px" }}><path d="M30 16h68" /><path className="al-soft" d="M30 16l-11 20h22zM98 16l-11 20h22z" /></g></>,
  flask: <><path className="al-soft" d="M56 8h16M59 8v16L42 52c-1 3 0 5 3 5h38c3 0 4-2 3-5L69 24V8" /><path d="M50 42h28" />{[[58, 50], [66, 46], [71, 51]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r="2.6" fill="currentColor" stroke="none" className="al-rise" style={d(i * 0.4)} />)}</>,
  ruler: <><rect className="al-soft" x="16" y="26" width="96" height="22" rx="3" />{Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${24 + i * 8} 26v${i % 5 ? 6 : 11}`} />)}<path className="al-slide" d="M20 12v10m-4-5 4 5 4-5" strokeWidth="4" /></>,
  wave: <g className="al-flow"><path strokeWidth="4" d="M-32 32q8-26 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0" /></g>,
  bolt: <><path className="al-draw" pathLength="100" d="M8 32h30M90 32h30" /><path className="al-soft al-flash" d="M70 6 48 36h14l-5 22 23-31H66z" /></>,
  bricks: <>{[[34, 44], [55, 44], [76, 44], [44, 31], [65, 31], [55, 18]].map(([x, y], i) => <rect key={i} className="al-soft al-drop" style={d(i * 0.2)} x={x} y={y} width="19" height="11" rx="1.5" />)}</>,
  gears: <><Gear x={48} y={30} r={14} /><Gear x={82} y={38} r={9} back /></>,
  plane: <><g className="al-fly"><path className="al-soft" d="M34 33l52-3c8 0 12 2 12 4s-4 4-12 4H42zM36 33l-8-12h7l12 12M58 32 48 12h7l19 19M58 38l-9 16h7l18-16" /></g>{[14, 52].map((y, i) => <path key={y} className="al-rush" style={d(i * 0.5)} d={`M100 ${y}h18`} />)}</>,
  boat: <><g className="al-sway" style={{ transformOrigin: "64px 46px" }}><path className="al-soft" d="M40 40h50l-8 12H48zM66 8v32M66 12l18 22H66zM62 16 48 34h14z" /></g><g className="al-flow"><path d="M-32 56q8-6 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0" /></g></>,
  leaf: <><path className="al-draw al-once" pathLength="100" strokeWidth="4" d="M64 58V20" /><path className="al-soft al-sprout" style={{ transformOrigin: "64px 42px", ...d(0.3) }} d="M64 42C44 44 38 34 38 24c14 0 26 4 26 18z" /><path className="al-soft al-sprout" style={{ transformOrigin: "64px 32px", ...d(0.6) }} d="M64 32c0-14 10-22 26-22 0 14-8 24-26 22z" /><path d="M44 58h40" /></>,
  pot: <><path className="al-soft" d="M40 32h48v18c0 5-3 8-8 8H48c-5 0-8-3-8-8z" /><path d="M32 38h8M88 38h8" /><path className="al-lid" style={{ transformOrigin: "88px 28px" }} d="M38 28h52M64 28v-5" />{[52, 64, 76].map((x, i) => <path key={x} className="al-rise" style={d(i * 0.35)} d={`M${x} 18q-4-4 0-7t0-7`} />)}</>,
  paw: <>{[[22, 44, -8], [46, 22, 8], [70, 44, -8], [94, 22, 8]].map(([x, y, r], i) => <g key={x} transform={`translate(${x} ${y}) rotate(${90 + r}) scale(.8)`}><g className="al-step" style={d(i * 0.25)} fill="currentColor" stroke="none"><ellipse cx="0" cy="5" rx="8" ry="6.5" /><circle cx="-10" cy="-3" r="3.4" /><circle cx="-4" cy="-9" r="3.6" /><circle cx="4" cy="-9" r="3.6" /><circle cx="10" cy="-3" r="3.4" /></g></g>)}</>,
  wheel: <><g transform="translate(64 32)"><g className="al-spin"><circle r="21" strokeWidth="6" className="al-soft" /><circle r="5" />{[0, 72, 144, 216, 288].map((a) => <path key={a} d="M0-5v-12" transform={`rotate(${a})`} />)}</g></g>{[20, 32, 44].map((y, i) => <path key={y} className="al-rush" style={d(i * 0.3)} d={`M96 ${y}h20`} />)}<path d="M20 57h88" /></>,
  run: <g className="al-lift"><path strokeWidth="5" d="M40 32h48" /><rect className="al-soft" x="30" y="16" width="9" height="32" rx="3" /><rect className="al-soft" x="89" y="16" width="9" height="32" rx="3" /><path strokeWidth="5" d="M24 25v14M104 25v14" /></g>,
  orbit: <><circle className="al-soft" cx="64" cy="32" r="9" /><circle cx="64" cy="32" r="19" strokeWidth="1.5" strokeDasharray="3 5" /><circle cx="64" cy="32" r="28" strokeWidth="1.5" strokeDasharray="3 5" /><g transform="translate(64 32)"><g className="al-spin"><circle cx="19" r="4" fill="currentColor" stroke="none" /></g><g className="al-spin al-slow"><circle cx="-28" r="5" fill="currentColor" stroke="none" /></g></g></>,
  rain: <><path className="al-soft" d="M46 38a11 11 0 0 1 0-22 16 16 0 0 1 31-2 12 12 0 0 1 4 24z" />{[50, 62, 74].map((x, i) => <path key={x} className="al-fall" style={d(i * 0.3)} d={`M${x} 44l-3 7`} />)}</>,
  clock: <g transform="translate(64 32)"><circle r="25" className="al-soft" />{[0, 90, 180, 270].map((a) => <path key={a} d="M0-21v3" transform={`rotate(${a})`} />)}<path className="al-spin" d="M0 0v-16" /><path className="al-spin al-slow" d="M0 0v-10" strokeWidth="4" /></g>,
  thermo: <><path className="al-soft" d="M58 12a6 6 0 0 1 12 0v26a11 11 0 1 1-12 0z" /><circle cx="64" cy="47" r="6" fill="currentColor" stroke="none" /><path className="al-grow" d="M64 46V16" strokeWidth="5" style={{ transformOrigin: "64px 46px" }} /><path d="M80 16h7M80 25h5M80 34h7" /></>,
  drop: <><path className="al-soft al-drip" d="M64 8c8 10 12 15 12 21a12 12 0 0 1-24 0c0-6 4-11 12-21z" />{[0, 1].map((i) => <ellipse key={i} className="al-ring" style={{ transformOrigin: "64px 54px", ...d(0.35 + i * 0.35) }} cx="64" cy="54" rx="28" ry="5" />)}</>,
  dice: <><g className="al-roll"><rect className="al-soft" x="34" y="20" width="26" height="26" rx="5" />{[[41, 27], [53, 39], [47, 33]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.4" fill="currentColor" stroke="none" />)}</g><g className="al-roll" style={d(0.2)}><rect className="al-soft" x="68" y="20" width="26" height="26" rx="5" />{[[75, 27], [87, 39], [87, 27], [75, 39]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.4" fill="currentColor" stroke="none" />)}</g></>,
  chart: <><path d="M28 56h72" />{[18, 30, 24, 42].map((h, i) => <rect key={i} className="al-soft al-grow" style={{ transformOrigin: "50% 100%", transformBox: "fill-box", ...d(i * 0.18) }} x={35 + i * 16} y={56 - h} width="10" height={h} rx="2" />)}</>,
  love: <><path className="al-soft al-beat" d="M64 54C44 40 40 32 40 24a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 8-4 16-24 30z" /></>,
};
