"use client";

import "../horoscope_tools/horoscope.css";
import { useState } from "react";
import Icon from "@/components/Icon";
import { CopyButton, Field, Panel } from "../kit.jsx";
import { MEANINGS, MULANK_TRAITS, PLANETS, mulank } from "@/lib/qubit/numerology.js";
import { CHECKS, DAY_SAYS, GRID_SAYS, LO_SHU, checkNumber, fit, loShu, luckyNumbers, nameVariants, pairScore, personalDay } from "@/lib/qubit/numerology-more.js";

// The newer numerology tools. Names, numbers and birthdays stay in this browser.

const FUN = "Numerology is a belief system, not a science. Use it for fun and reflection, and not to choose a home, a car or a partner.";
const Note = ({ children = FUN }) => <p className="text-muted text-xs leading-relaxed">{children}</p>;
const read = (s) => { const [y, m, d] = String(s).split("-").map(Number); return y >= 1800 && y <= 2200 && m && d ? { y, m, d } : null; };
const Dob = ({ value, onChange, label = "Date of birth", hint }) => <Field label={label} hint={hint}><input type="date" className="input w-full" value={value} min="1800-01-01" max="2200-12-31" onChange={(e) => onChange(e.target.value)} /></Field>;
const Head = ({ icon, children }) => <span className="inline-flex items-center gap-2"><Icon name={icon} size={16} aria-hidden />{children}</span>;
const Need = ({ children }) => <p className="text-muted card p-5 text-sm">{children}</p>;
const Big = ({ n, title, children }) => <section className="card flex flex-wrap items-center gap-5 p-5" aria-live="polite"><span key={n} className="nm-pop">{n}</span><div className="min-w-0 flex-1 basis-56"><h2 className="text-xl font-extrabold">{title}</h2><div className="mt-1 grid gap-1 text-sm">{children}</div></div></section>;

export function NumberCheck({ id }) {
  const c = CHECKS[id], [text, setText] = useState(c.ex), [dob, setDob] = useState(""), r = checkNumber(id, text), b = read(dob), me = b && mulank(b.d), rep = r ? [...new Set(r.digits)].filter((x) => r.digits.filter((q) => q === x).length >= 3) : [];
  return (
    <div className="grid gap-5">
      <Panel title={<Head icon="hash">Your number</Head>}><div className="grid gap-4 sm:grid-cols-2"><Field label={c.label} hint={c.hint}><input className="input w-full" value={text} maxLength={60} inputMode={c.what === "digits" ? "tel" : "text"} autoComplete="off" onChange={(e) => setText(e.target.value)} /></Field><Dob value={dob} onChange={setDob} label="Your date of birth (optional)" hint="To see if the two go together." /></div></Panel>
      {!r ? <Need>{c.what === "name" ? "Type a name with letters from A to Z." : "Type a number."}</Need> : <Big n={r.number} title={MEANINGS[r.number].title}><p>{r.text}</p><p className="text-muted">Total {r.total}{r.total > 9 ? `, added down to ${r.number}` : ""}. Planet: {PLANETS[r.number].en}.</p>{me ? <p><b>With your birth number {me}:</b> {fit(r.number, me)}</p> : null}{rep.length > 0 && <p><b>Repeated digit {rep.join(" and ")}:</b> its theme is stronger. {rep.map((x) => (x ? MULANK_TRAITS[x] : "Zero stands for potential.")).join(" ")}</p>}<div className="mt-2"><CopyButton text={`${c.label} ${text}: ${r.number}. ${r.text}`} /></div></Big>}
      <Note>No number brings bad luck. {FUN}</Note>
    </div>
  );
}

export function LoShuGrid() {
  const [dob, setDob] = useState("1990-03-14"), b = read(dob), g = b && loShu(b.y, b.m, b.d);
  return (
    <div className="grid gap-5">
      <Panel title={<Head icon="calendar">Your birthday</Head>}><Dob value={dob} onChange={setDob} /></Panel>
      {!g ? <Need>Enter a full date.</Need> : <div className="grid gap-5 md:grid-cols-[minmax(0,18rem)_1fr] md:items-start">
        <section className="card p-5"><div key={dob} className="grid grid-cols-3 gap-2" role="img" aria-label={`Lo Shu grid: ${LO_SHU.map((row) => row.map((n) => (g.count[n] ? String(n).repeat(g.count[n]) : "empty")).join(", ")).join("; ")}`}>{LO_SHU.flat().map((n, i) => <span key={n} className="nm-cell" style={{ "--i": i }} data-on={g.count[n] > 0}>{g.count[n] ? String(n).repeat(Math.min(5, g.count[n])) : n}</span>)}</div><p className="text-muted mt-3 text-center text-xs">Birth number {g.mulank}, destiny number {g.bhagyank}. Dashed boxes are empty.</p></section>
        <div className="grid gap-5"><Panel title={<Head icon="activity">Full and empty lines</Head>}><ul className="grid gap-2 text-sm">{g.full.map(([n, , t]) => <li key={n}><b style={{ color: "var(--tool)" }}>{n} is full:</b> {t}.</li>)}{g.empty.map(([n, , t]) => <li key={n}><b>{n} is empty:</b> tradition says to practise {t}.</li>)}{!g.full.length && !g.empty.length && <li>No line is completely full or empty, which is the most common case.</li>}</ul></Panel>
          <Panel title={<Head icon="hash">Number by number</Head>}><ul className="grid gap-2 text-sm">{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <li key={n} className="flex gap-3"><b className="w-10 shrink-0 tabular-nums" style={{ color: g.count[n] ? "var(--tool)" : undefined }}>{n} × {g.count[n]}</b><span>{g.count[n] ? GRID_SAYS[n][0] : `Missing. ${GRID_SAYS[n][1]}`}</span></li>)}</ul></Panel></div>
      </div>}
      <Note>The digits of the date go in the grid without zeros, and the birth number and destiny number are added, as most Indian readers do. {FUN}</Note>
    </div>
  );
}

export function LuckyNumbers() {
  const [dob, setDob] = useState("1990-03-14"), [name, setName] = useState(""), b = read(dob), r = b && luckyNumbers(b.y, b.m, b.d, name);
  return (
    <div className="grid gap-5">
      <Panel title={<Head icon="calendar">Your details</Head>}><div className="grid gap-4 sm:grid-cols-2"><Dob value={dob} onChange={setDob} /><Field label="Name (optional)" hint="Adds the number of your name, with the Chaldean chart."><input className="input w-full" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" /></Field></div></Panel>
      {!r ? <Need>Enter a full date.</Need> : <><section className="card grid gap-4 p-5" aria-live="polite"><h2 className="font-bold">Your lucky numbers</h2><div className="flex flex-wrap gap-3" key={r.main.join()}>{r.main.map((n) => <span key={n} className="nm-pop">{n}</span>)}</div><ul className="grid gap-1 text-sm"><li><b>{r.mulank}</b> from your birth day ({PLANETS[r.mulank].en})</li><li><b>{r.bhagyank}</b> from your full date of birth ({PLANETS[r.bhagyank].en})</li>{r.name && <li><b>{r.name}</b> from your name</li>}</ul></section>
        <Panel title={<Head icon="users">Friends of your numbers</Head>}><p className="text-sm">Friendly numbers: <b>{r.friends.join(", ") || "none besides your own"}</b></p><p className="mt-2 text-sm">Days of the month that match your birth number: <b>{r.days.join(", ")}</b></p></Panel></>}
      <Note>These are for fun and cannot improve the odds in a lottery or a game: every draw is random. {FUN}</Note>
    </div>
  );
}

export function PersonalDay() {
  const now = new Date(), two = (n) => String(n).padStart(2, "0"), [dob, setDob] = useState("1990-03-14"), [on, setOn] = useState(`${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`), b = read(dob), o = read(on), r = b && o && personalDay(b.m, b.d, o.y, o.m, o.d);
  const week = r ? Array.from({ length: 7 }, (_, i) => { const t = new Date(Date.UTC(o.y, o.m - 1, o.d + i)); return [t.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }), personalDay(b.m, b.d, t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()).day]; }) : [];
  return (
    <div className="grid gap-5">
      <Panel title={<Head icon="calendar">Dates</Head>}><div className="grid gap-4 sm:grid-cols-2"><Dob value={dob} onChange={setDob} /><Dob value={on} onChange={setOn} label="Day to look at" /></div></Panel>
      {!r ? <Need>Enter both dates.</Need> : <><Big n={r.day} title="Your number for the day"><p>{DAY_SAYS[r.day - 1]}</p><p className="text-muted">Personal year {r.year}, personal month {r.month}.</p></Big><Panel title={<Head icon="list">The next seven days</Head>}><ul className="grid gap-2 text-sm">{week.map(([l, n], i) => <li key={l} className="hs-in flex gap-3" style={{ "--i": i }}><b className="w-24 shrink-0">{l}</b><b style={{ color: "var(--tool)" }}>{n}</b><span>{DAY_SAYS[n - 1]}</span></li>)}</ul></Panel></>}
      <Note>Personal day = personal month + the day, added down to one digit. {FUN}</Note>
    </div>
  );
}

export function NumberMatch() {
  const [a, setA] = useState("1990-03-14"), [b, setB] = useState("1992-07-28"), x = read(a), y = read(b), r = x && y && pairScore(x, y), say = (p) => (p >= 95 ? "friends, easy together" : p >= 85 ? "the same number, much in common" : p >= 60 ? "neutral, it is up to you" : "different speeds, needs patience");
  return (
    <div className="grid gap-5">
      <Panel title={<Head icon="heart">Two birthdays</Head>}><div className="grid gap-4 sm:grid-cols-2"><Dob value={a} onChange={setA} label="First person" /><Dob value={b} onChange={setB} label="Second person" /></div></Panel>
      {!r ? <Need>Enter both dates.</Need> : <Big n={`${r.score}%`} title={r.score >= 85 ? "A natural match" : r.score >= 65 ? "A good match with some work" : "Opposites who can learn from each other"}><p><b>Life path {r.life[0]} and {r.life[1]}:</b> {say(r.life[2])}.</p><p><b>Birth number {r.birth[0]} and {r.birth[1]}:</b> {say(r.birth[2])}.</p></Big>}
      <Note>The score is our own: life path counts 60% and birth number 40%. {FUN}</Note>
    </div>
  );
}

export function LuckyName() {
  const [name, setName] = useState("Asha Verma"), [dob, setDob] = useState("1990-03-14"), b = read(dob), l = b && luckyNumbers(b.y, b.m, b.d), wanted = l ? [...new Set([...l.main, ...l.friends])] : [], r = l && name.trim() ? nameVariants(name, wanted) : null, ok = r?.now && wanted.includes(r.now.number), good = r ? r.list.filter((x) => x.good).slice(0, 12) : [];
  return (
    <div className="grid gap-5">
      <Panel title={<Head icon="user">Name and birthday</Head>}><div className="grid gap-4 sm:grid-cols-2"><Field label="Name" hint="Letters from A to Z, with the Chaldean chart."><input className="input w-full" value={name} maxLength={50} autoComplete="off" onChange={(e) => setName(e.target.value)} /></Field><Dob value={dob} onChange={setDob} /></div></Panel>
      {!l ? <Need>Enter a full date.</Need> : !r?.now ? <Need>Type a name with letters from A to Z.</Need> : <><Big n={r.now.number} title={ok ? "This name fits your birthday" : "This name is neutral for your birthday"}><p>Total {r.now.total}, so the name number is {r.now.number}. Planet: {PLANETS[r.now.number].en}.</p><p className="text-muted">Numbers that fit you: {wanted.sort((x, y) => x - y).join(", ")}. Birth number {l.mulank}, destiny number {l.bhagyank}.</p></Big>
        <Panel title={<Head icon="sparkles">Spellings that fit</Head>}>{good.length ? <ul className="grid gap-2 sm:grid-cols-2">{good.map((x) => <li key={x.name} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--line)] px-3 py-2 text-sm"><b>{x.name}</b><span className="text-muted tabular-nums">{x.total} = {x.number}</span></li>)}</ul> : <p className="text-sm">No small change of the first name gives a better number.</p>}<p className="text-muted mt-3 text-xs">Changed by one doubled, added or swapped letter in the first name.</p></Panel></>}
      <Note>A name on your papers is a legal matter. A new spelling on them costs time and money, and no number makes a name lucky or unlucky. {FUN}</Note>
    </div>
  );
}
