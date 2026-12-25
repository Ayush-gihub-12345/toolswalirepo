"use client";

// The instruments a student reads: a needle on a dial, a pointer on a ruler, or a digital display.
const R = Math.PI / 180;
const clean = (x) => Number(x.toFixed(4));

function Dial({ value, min, max, step, unit, label }) {
  const angle = (x) => -120 + ((x - min) / (max - min)) * 240, at = (x, r) => [Math.sin(angle(x) * R) * r, -Math.cos(angle(x) * R) * r];
  const count = Math.round((max - min) / step), every = [5, 10, 4, 2].find((n) => count % n === 0 && count / n >= 4 && count / n <= 12) || 5;
  return (
    <svg viewBox="-125 -125 250 250" role="img" aria-label={`${label}: a dial marked from ${min} to ${max} ${unit}`}>
      <circle r="118" fill="#f8fafc" stroke="#475569" strokeWidth="6" />
      {Array.from({ length: count + 1 }, (_, i) => {
        const x = min + i * step, major = i % every === 0, a = at(x, 100), b = at(x, major ? 84 : 92);
        return <g key={i}><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#0f172a" strokeWidth={major ? 2 : 1} />{major && <text x={at(x, 70)[0]} y={at(x, 70)[1] + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">{clean(x)}</text>}</g>;
      })}
      <g className="vx-needle" style={{ "--a": `${angle(value)}deg` }}><line y2="-96" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" /></g>
      <circle r="7" fill="#0f172a" />
      <text y="45" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">{unit}</text>
      <text y="62" textAnchor="middle" fontSize="9" fill="#475569">small mark = {clean(step)}</text>
    </svg>
  );
}

function Scale({ value, step, unit, label }) {
  const first = Math.max(0, Math.floor(value / step) - 17), px = 12;
  return (
    <svg viewBox="0 0 360 110" role="img" aria-label={`${label}: a ruler with a pointer, in ${unit}`}>
      <rect y="30" width="360" height="62" rx="6" fill="#fef3c7" />
      {Array.from({ length: 30 }, (_, i) => {
        const n = first + i, x = 12 + i * px, major = n % 10 === 0, mid = n % 5 === 0;
        return <g key={n}><line x1={x} x2={x} y1="30" y2={major ? 62 : mid ? 54 : 46} stroke="#0f172a" strokeWidth={major ? 2 : 1} />{mid && <text x={x} y="78" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">{clean(n * step)}</text>}</g>;
      })}
      <g className="vx-pointer" style={{ translate: `${12 + (value / step - first) * px}px 0` }}><path d="M0 34L-8 8H8Z" fill="#dc2626" /><line y1="30" y2="92" stroke="#dc2626" strokeWidth="1.5" /></g>
      <text x="180" y="106" textAnchor="middle" fontSize="11" fill="currentColor">{unit} · small mark = {clean(step)}</text>
    </svg>
  );
}

export default function Instrument({ read }) {
  return (
    <figure className="vx-instrument">
      <figcaption>{read.label}</figcaption>
      {read.kind === "dial" ? <Dial {...read} /> : read.kind === "scale" ? <Scale {...read} /> : <p className="vx-digits">{read.value.toFixed(Math.max(0, Math.ceil(-Math.log10(read.step))))} <span>{read.unit}</span></p>}
    </figure>
  );
}
