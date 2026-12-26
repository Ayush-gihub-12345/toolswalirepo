"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import CreatorTool from "../../shared/more_tools/creator/CreatorTool";
import { CopyButton, Field, Panel, Segmented, Slider, Toggle } from "../../kit.jsx";
import { CHALISA, DUAS, EIGHT, GITA, GITA_CHAPTERS, GODS, GREETINGS, GURUS, KJV, MANTRAS, MOOL, NAMES99, PILGRIM, PUJA, RAKAT, ROSARY, SANSKAR, TIRTHANKARA, VISIT } from "@/lib/qubit/faith-texts.js";
import { FAITH } from "./faith-specs.js";
import "./faith.css";

export default function FaithTool({ id }) { return <CreatorTool key={id} id={id} spec={FAITH[id]} />; }

// Lists to look through: { rows, tag: column for the pills, name, big: large text, lines: [[label, column]], note }
const at = (i) => (r) => r[i];
const LISTS = {
  "hindu-mantras-with-meaning": { rows: MANTRAS, tag: at(0), name: at(1), big: at(2), lines: [["", at(3)], ["Meaning", at(4)], ["When", at(5)]], note: "Say a mantra slowly and clearly. Attention matters more than the count." },
  "hindu-gods-guide": { rows: GODS, name: at(0), lines: [["Stands for", at(1)], ["Rides", at(2)], ["Holds", at(3)], ["Day", at(4)], ["Offering", at(5)]], big: at(6), note: "Names, days and offerings differ by region and family." },
  "bhagavad-gita-chapters-summary": { rows: GITA_CHAPTERS, name: (r) => `${r[0]}. ${r[1]}`, lines: [["Name means", at(2)], ["Verses", at(3)], ["", at(4)]], note: "700 verses in 18 chapters. Many people read one chapter a day." },
  "solah-sanskar-list": { rows: SANSKAR, name: (r) => `${r[0]}. ${r[1]}`, lines: [["", at(2)], ["Time", at(3)]], note: "Lists differ a little between the old books. Few families keep all sixteen today." },
  "hindu-pilgrimage-guide": { rows: PILGRIM, tag: at(0), name: at(1), lines: [["Where", at(2)], ["", at(3)], ["Good time", at(4)]], map: (r) => `${r[1]} temple ${r[2]}`, note: "Himalayan temples close in winter. Check opening dates and registration on the official temple site before you book." },
  "99-names-of-allah": { rows: NAMES99, name: (r) => `${r[0]}. ${r[1]}`, big: at(2), rtl: true, lines: [["", at(3)]], note: "The order follows the well-known list. Meanings can only come close to the Arabic." },
  "daily-duas": { rows: DUAS, tag: at(0), name: at(1), big: at(2), rtl: true, lines: [["", at(3)], ["Meaning", at(4)]], note: "Learn the sound from someone who recites well. English letters are only a help." },
  "salah-rakat-guide": { rows: RAKAT, name: at(0), lines: [["Time", at(5)], ["Sunnah before", at(1)], ["Fard", at(2)], ["Sunnah after", at(3)], ["Witr", at(4)]], note: "The fard units are the same everywhere. Sunnah units are given as in the Hanafi school, and others count some differently." },
  "sikh-gurus-guide": { rows: GURUS, name: (r) => `${r[0]}. ${r[1]}`, lines: [["Lived", at(2)], ["", at(3)]] },
  "mool-mantar-meaning": { rows: MOOL, name: at(1), big: at(0), lines: [["", at(2)]], note: "The Mool Mantar opens the Guru Granth Sahib. Everything after it unfolds these words." },
  "eightfold-path-guide": { rows: EIGHT, tag: at(0), name: at(1), lines: [["", at(2)], ["Try today", at(3)]], note: "The eight are not steps in a row. They support each other like the spokes of a wheel." },
  "24-tirthankaras-list": { rows: TIRTHANKARA, name: (r) => `${r[0]}. ${r[1]}`, lines: [["Symbol", at(2)]], note: "The symbol at the foot of a figure shows which Tirthankara it is. Shvetambara and Digambara lists differ in a few." },
  "religious-greetings-guide": { rows: GREETINGS, tag: at(0), name: at(1), big: (r) => (r[2] === "-" ? "" : r[2]), lines: [["When", at(3)], ["Answer", at(4)]] },
  "place-of-worship-etiquette": { rows: Object.entries(VISIT), name: at(0), list: at(1), note: "When you are not sure, watch what others do, or ask. A visitor who asks is always welcome." },
};
export function Browse({ id }) {
  const s = LISTS[id], tags = s.tag ? [...new Set(s.rows.map(s.tag))] : [], [tag, setTag] = useState("All"), [q, setQ] = useState(""), w = q.trim().toLowerCase(), list = s.rows.filter((r) => (tag === "All" || s.tag(r) === tag) && (!w || r.flat().join(" ").toLowerCase().includes(w)));
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end gap-4">{tags.length > 1 && <Segmented label="Group" value={tag} onChange={setTag} options={["All", ...tags].map((t) => ({ value: t, label: t }))} />}<input className="input max-w-64" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search the list" /></div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((r) => { const big = s.big?.(r); return (
        <li key={s.name(r)} className="card flex flex-col p-5"><h3 className="text-lg font-bold">{s.name(r)}</h3>
          {big && <p className="mt-2 text-xl font-semibold leading-relaxed" dir={s.rtl ? "rtl" : undefined} style={{ color: "var(--tool)" }}>{big}</p>}
          {s.list && <ul className="mt-2 grid list-disc gap-1.5 pl-5 text-sm">{s.list(r).map((x) => <li key={x}>{x}</li>)}</ul>}
          <div className="mt-2 grid gap-1 text-sm">{(s.lines || []).filter(([, f]) => f(r) && f(r) !== "-").map(([l, f]) => <p key={l + f(r)}>{l && <b>{l}: </b>}{f(r)}</p>)}</div>
          <div className="mt-auto flex flex-wrap gap-2 pt-3">{big && <CopyButton text={big} />}{s.map && <a className="btn btn-soft btn-sm" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.map(r))}`} target="_blank" rel="noopener nofollow">Map</a>}</div>
        </li>); })}</ul>
      {!list.length && <p>Nothing found.</p>}{s.note && <p className="text-muted text-sm">{s.note}</p>}
    </div>
  );
}

export function ChalisaReader() {
  const [now, setNow] = useState(-1), [mean, setMean] = useState(true), [z, setZ] = useState(1), [go, setGo] = useState(false), [secs, setSecs] = useState(9), box = useRef(null), num = (i) => (i < 2 || i === 42 ? "॥" : i - 1);
  useEffect(() => { if (!go) return undefined; const t = setTimeout(() => { if (now + 1 >= CHALISA.length) setGo(false); else setNow(now + 1); }, now < 0 ? 300 : secs * 1000); return () => clearTimeout(t); }, [go, now, secs]);
  useEffect(() => { if (go && now >= 0) box.current?.children[now]?.scrollIntoView({ block: "center", behavior: "smooth" }); }, [now, go]);
  return (
    <div className="grid gap-5" style={{ "--z": z }}>
      <div className="card sticky top-16 z-10 grid items-center gap-4 p-4 sm:grid-cols-4"><button type="button" className="btn btn-primary" onClick={() => { if (now + 1 >= CHALISA.length) setNow(-1); setGo(!go); }}>{go ? "Pause" : "Read along"}</button><Field label="Seconds for a verse"><Slider value={secs} onChange={setSecs} min={4} max={20} /></Field><Field label="Text size"><Slider value={z} onChange={setZ} min={0.8} max={1.8} step={0.1} format={(v) => `${Math.round(v * 100)}%`} /></Field><Toggle checked={mean} onChange={setMean}>Meaning in English</Toggle></div>
      <ol ref={box} className="rd">{CHALISA.map(([t, m], i) => <li key={t} data-now={i === now ? 1 : 0} onClick={() => setNow(i)}><i>{num(i)}</i><p className="rd-t" lang="hi">{t}</p>{mean && <p className="rd-m">{m}</p>}</li>)}</ol>
      <p className="text-muted text-sm">By Tulsidas, 16th century. Dohas at the start and end, and forty chaupais between them, which give it its name. Spellings differ a little between printed books. The meanings are our own.</p>
    </div>
  );
}

const BEADS = {
  "mantra-jaap-counter": { n: 108, tone: "#9a3412", list: [["ॐ नमः शिवाय", "Om namah Shivaya"], ["ॐ नमो भगवते वासुदेवाय", "Om namo Bhagavate Vasudevaya"], ["हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे। हरे राम हरे राम राम राम हरे हरे॥", "Hare Krishna, Hare Rama"], ["श्री राम जय राम जय जय राम", "Shri Ram jay Ram"], ["ॐ गं गणपतये नमः", "Om gam Ganapataye namah"], ["ॐ श्रीं महालक्ष्म्यै नमः", "Om shrim Mahalakshmyai namah"], ["ॐ हं हनुमते नमः", "Om ham Hanumate namah"], ["राधे राधे", "Radhe Radhe"]] },
  "navkar-mantra-counter": { n: 108, tone: "#ca8a04", list: [["णमो अरिहंताणं। णमो सिद्धाणं। णमो आयरियाणं। णमो उवज्झायाणं। णमो लोए सव्वसाहूणं॥ एसो पंच णमोक्कारो, सव्वपावप्पणासणो। मंगलाणं च सव्वेसिं, पढमं हवइ मंगलं॥", "I bow to the enlightened, the freed, the leaders, the teachers and all monks and nuns of the world."], ["ॐ ह्रीं नमः", "Om hrim namah"]] },
  "waheguru-simran-counter": { n: 108, tone: "#1d4ed8", list: [["ਵਾਹਿਗੁਰੂ", "Waheguru"], ["ਸਤਿ ਨਾਮੁ ਸ੍ਰੀ ਵਾਹਿਗੁਰੂ", "Satnam Sri Waheguru"], ["ੴ ਸਤਿ ਨਾਮੁ", "Ik Onkar, Sat Naam"]] },
  "buddhist-mala-counter": { n: 108, tone: "#b45309", list: [["ॐ मणिपद्मे हूँ", "Om mani padme hum"], ["बुद्धं शरणं गच्छामि", "Buddham saranam gacchami: I go to the Buddha for refuge"], ["南無阿弥陀仏", "Namu Amida Butsu"], ["南無妙法蓮華経", "Nam Myoho Renge Kyo"], ["", "Count your breaths"]] },
};
function Ring({ n, count, tone, onTap, mid, sub }) {
  return (
    <button type="button" className="bd-ring" style={{ "--bead": tone }} onClick={onTap} aria-label={`Count. Now at ${count} of ${n}`}>
      <svg viewBox="0 0 200 200" aria-hidden="true">{Array.from({ length: n }, (_, i) => { const a = (2 * Math.PI * (i + 0.5)) / n - Math.PI / 2; return <circle key={i} className="bd-bead" data-on={i < count ? 1 : 0} data-now={i === count - 1 ? 1 : 0} cx={(100 + 90 * Math.cos(a)).toFixed(2)} cy={(100 + 90 * Math.sin(a)).toFixed(2)} r={Math.min(7, 250 / n).toFixed(2)} />; })}<circle cx="100" cy="4" r="5" fill={tone} /></svg>
      <span className="bd-mid"><b>{mid}</b><span className="text-sm font-semibold">{sub}</span></span>
    </button>
  );
}
const buzz = (p) => { try { navigator.vibrate?.(p); } catch { /* not on this device */ } };
export function BeadCounter({ id }) {
  const s = BEADS[id], key = `qubit-${id}`, [m, setM] = useState(0), [total, setTotal] = useState(0), [goal, setGoal] = useState("1"), [ready, setReady] = useState(false), rounds = Math.floor(total / s.n), count = total ? ((total - 1) % s.n) + 1 : 0, tap = useRef(null);
  useEffect(() => { try { const x = JSON.parse(localStorage.getItem(key) || "null"); if (Number.isInteger(x?.total) && x.total >= 0) { setTotal(x.total); setM(s.list[x.m] ? x.m : 0); } } catch { /* nothing kept */ } setReady(true); }, [key, s]);
  useEffect(() => { if (ready) try { localStorage.setItem(key, JSON.stringify({ total, m })); } catch { /* not kept */ } }, [total, m, ready, key]);
  tap.current = () => { setTotal(total + 1); buzz((total + 1) % s.n ? 15 : [120, 70, 120]); };
  useEffect(() => { const d = (e) => { if (e.code !== "Space" || /^(BUTTON|SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName)) return; e.preventDefault(); if (!e.repeat) tap.current(); }; window.addEventListener("keydown", d); return () => window.removeEventListener("keydown", d); }, []);
  return (
    <div className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2"><Field label="What you repeat"><select className="input" value={m} onChange={(e) => setM(Number(e.target.value))}>{s.list.map(([, n], i) => <option key={n} value={i}>{n}</option>)}</select></Field><Field label="Rounds you want to do"><input className="input" type="number" min="1" max="1000" value={goal} onChange={(e) => setGoal(e.target.value)} /></Field></div>
      <div className="bd"><p className="bd-text">{s.list[m][0]}</p><Ring n={s.n} count={count} tone={s.tone} onTap={() => tap.current()} mid={count} sub={`of ${s.n}`} /><p aria-live="polite">{rounds} of {Math.max(1, Number(goal) || 1)} rounds, {total.toLocaleString("en-IN")} in all{rounds >= (Number(goal) || 1) ? ". Your goal is reached." : ""}</p><div className="flex gap-2"><button type="button" className="btn btn-soft btn-sm" disabled={!total} onClick={() => setTotal(total - 1)}>Undo one</button><button type="button" className="btn btn-ghost btn-sm" disabled={!total} onClick={() => setTotal(0)}>Start from zero</button></div></div>
      <p className="text-muted text-center text-sm">Tap the ring or press the space bar. The phone shakes at the end of a round, and the count is kept in this browser.</p>
    </div>
  );
}
const ROS = (() => { const p = [["cross"], ["our"], ["hail"], ["hail"], ["hail"], ["glory"]]; for (let d = 0; d < 5; d++) { p.push(["our", d]); for (let i = 0; i < 10; i++) p.push(["hail", d, i + 1]); p.push(["glory", d]); } return [...p, ["queen"]]; })();
export function RosaryGuide() {
  const [set, setSet] = useState("Joyful"), [i, setI] = useState(0), [k, d, n] = ROS[i], [name, text] = ROSARY.prayers[k];
  useEffect(() => setSet(ROSARY.days[new Date().getDay()]), []);
  return (
    <div className="grid gap-5">
      <Segmented label="Mysteries" value={set} onChange={setSet} options={Object.keys(ROSARY.sets).map((x) => ({ value: x, label: x }))} />
      <div className="bd"><p className="bd-text">{d == null ? (i < 6 ? "Opening prayers" : "Closing prayer") : `${d + 1}. ${ROSARY.sets[set][d]}`}</p><Ring n={ROS.length} count={i + 1} tone="#1d4ed8" onTap={() => { setI(Math.min(ROS.length - 1, i + 1)); buzz(15); }} mid={n || (d == null ? "✝" : d + 1)} sub={name} /><p className="max-w-2xl text-center leading-relaxed" aria-live="polite">{text}</p><div className="flex gap-2"><button type="button" className="btn btn-soft" disabled={!i} onClick={() => setI(i - 1)}>Back</button><button type="button" className="btn btn-primary" onClick={() => setI(i + 1 < ROS.length ? i + 1 : 0)}>{i + 1 < ROS.length ? "Next" : "Begin again"}</button></div></div>
      <p className="text-muted text-sm">The mysteries of today are chosen for you: Joyful on Monday and Saturday, Sorrowful on Tuesday and Friday, Glorious on Wednesday and Sunday, Luminous on Thursday.</p>
    </div>
  );
}

const VERSES = { "bhagavad-gita-verse-of-the-day": { list: GITA.map(([r, t, m]) => [`Bhagavad Gita ${r}`, t, m]), note: "The meanings are our own plain words, not a translation word by word." }, "bible-verse-of-the-day": { list: KJV.map(([r, t]) => [r, t, ""]), note: "From the King James Version of 1611." } };
export function VerseOfDay({ id }) {
  const s = VERSES[id], [i, setI] = useState(0), v = s.list[i], n = s.list.length;
  useEffect(() => { const d = new Date(); setI(Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % n); }, [n]);
  const say = [v[1], v[2], v[0]].filter(Boolean).join("\n\n");
  return (
    <div className="grid gap-5">
      <section className="vs" aria-live="polite"><p>{v[1]}</p>{v[2] && <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed">{v[2]}</p>}<p className="mt-4 font-bold">{v[0]}</p></section>
      <div className="flex flex-wrap items-center gap-2"><button type="button" className="btn btn-soft" onClick={() => setI((i + n - 1) % n)}>Before</button><button type="button" className="btn btn-soft" onClick={() => setI((i + 1) % n)}>Next</button><CopyButton text={say} /><a className="btn btn-soft btn-sm" href={`https://wa.me/?text=${encodeURIComponent(say)}`} target="_blank" rel="noopener nofollow">Share on WhatsApp</a></div>
      <details className="card p-4"><summary className="cursor-pointer font-semibold">All {n} verses</summary><ul className="mt-3 grid gap-3">{s.list.map((x, k) => <li key={x[0]}><button type="button" className="text-left" onClick={() => { setI(k); window.scrollTo({ top: 0, behavior: "smooth" }); }}><b>{x[0]}</b><span className="text-muted block text-sm">{x[2] || x[1]}</span></button></li>)}</ul></details>
      <p className="text-muted text-sm">{s.note}</p>
    </div>
  );
}

function strike(ac, f, len, low) { const now = ac.currentTime, out = ac.createGain(); out.gain.value = 0.25; out.connect(ac.destination); [[1, 1, 1], [2.01, 0.5, 0.7], [2.76, 0.3, 0.5], [5.4, 0.12, 0.25]].slice(0, low ? 2 : 4).forEach(([k, g, d]) => { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = f * k; a.gain.setValueAtTime(0, now); a.gain.linearRampToValueAtTime(g, now + (low ? 1.2 : 0.01)); a.gain.exponentialRampToValueAtTime(0.0005, now + len * d); o.connect(a).connect(out); o.start(now); o.stop(now + len); }); }
/** A quiet timer with a bell, and for Om a deep tone with every breath. */
export function BellTimer({ id }) {
  const om = id === "om-chanting-timer", [min, setMin] = useState(om ? 5 : 10), [gap, setGap] = useState(om ? 12 : 0), [left, setLeft] = useState(0), [n, setN] = useState(0), ac = useRef(null), end = useRef(0), nextAt = useRef(0), on = left > 0;
  useEffect(() => { if (!on) return undefined; const t = setInterval(() => { const l = Math.max(0, Math.ceil((end.current - Date.now()) / 1000)); if (gap && Date.now() >= nextAt.current && l > 2) { nextAt.current += gap * (om ? 1000 : 60000); if (om) { strike(ac.current, 136.1, gap * 0.8, true); setN((x) => x + 1); } else strike(ac.current, 528, 5); } if (!l) strike(ac.current, 432, 8); setLeft(l); }, 200); return () => clearInterval(t); }, [on, gap, om]);
  useEffect(() => () => ac.current?.close().catch(() => {}), []);
  const start = () => { ac.current ||= new AudioContext(); ac.current.resume(); end.current = Date.now() + min * 60000; nextAt.current = Date.now() + (om ? 1500 : gap * 60000); setN(0); strike(ac.current, 432, 7); setLeft(min * 60); };
  return (
    <div className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Minutes"><Slider value={min} onChange={(v) => !on && setMin(v)} min={1} max={60} /></Field>{om ? <Field label="Seconds for one Om, breath included"><Slider value={gap} onChange={setGap} min={8} max={25} /></Field> : <Field label="A bell in between (minutes, 0 for none)"><Slider value={gap} onChange={setGap} min={0} max={20} /></Field>}</div>
      <div className="bl" data-on={on ? 1 : 0}><div className="grid justify-items-center gap-2">{om && <span className="bl-om" aria-hidden="true">ॐ</span>}<b role="timer">{Math.floor((on ? left : min * 60) / 60)}:{String((on ? left : 0) % 60).padStart(2, "0")}</b>{om && on && <span>{n} Om</span>}</div></div>
      <div className="flex justify-center gap-2"><button type="button" className="btn btn-primary btn-lg" onClick={on ? () => setLeft(0) : start}>{on ? "Stop" : "Begin"}</button></div>
      <p className="text-muted text-center text-sm">{om ? "Breathe in, then let A, U and M flow into each other as you breathe out. The deep tone gives the pitch." : "Sit upright and comfortable, and follow your breath. When the mind wanders, come back without scolding it."} Leave the screen on, because some phones stop the timer when it goes dark.</p>
    </div>
  );
}

export function PujaList() {
  const names = Object.keys(PUJA), [k, setK] = useState(names[0]), [done, setDone] = useState({}), [own, setOwn] = useState(""), [more, setMore] = useState({}), list = [...PUJA[k].split("; "), ...(more[k] || [])], text = `${k}\n${list.map((x) => `${done[k + x] ? "[x]" : "[ ]"} ${x}`).join("\n")}`;
  return (
    <div className="grid gap-5"><div className="no-print"><Segmented label="Puja" value={k} onChange={setK} options={names.map((n) => ({ value: n, label: n }))} /></div>
      <Panel title={`${k}: ${list.filter((x) => done[k + x]).length} of ${list.length} ready`}><ul className="ck grid sm:grid-cols-2 sm:gap-x-8">{list.map((x) => <li key={x}><label><input type="checkbox" className="mt-0.5 h-5 w-5 accent-[var(--tool)]" checked={!!done[k + x]} onChange={(e) => setDone({ ...done, [k + x]: e.target.checked })} /><span>{x}</span></label></li>)}</ul></Panel>
      <form className="no-print flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); const x = own.trim(); if (x && !list.includes(x)) setMore({ ...more, [k]: [...(more[k] || []), x] }); setOwn(""); }}><input className="input max-w-64" value={own} onChange={(e) => setOwn(e.target.value)} aria-label="Something to add" placeholder="Add something of your own" /><button type="submit" className="btn btn-soft">Add</button><CopyButton text={text} label="Copy the list" /><button type="button" className="btn btn-soft btn-sm" onClick={() => window.print()}>Print</button></form>
      <p className="text-muted text-sm">Common lists. Your priest or family may use other things as well, so show it to them before you shop.</p></div>
  );
}

export function PrayerJournal() {
  const KEY = "qubit-prayer-journal", [list, setList] = useState([]), [ready, setReady] = useState(false), [t, setT] = useState(""), [kind, setKind] = useState("Asking");
  useEffect(() => { try { const l = JSON.parse(localStorage.getItem(KEY) || "[]"); if (Array.isArray(l)) setList(l.filter((x) => typeof x?.t === "string")); } catch { /* nothing kept */ } setReady(true); }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* not kept */ } }, [list, ready]);
  const text = useMemo(() => list.map((x) => `${x.day} ${x.kind}${x.done ? " (answered)" : ""}: ${x.t}`).join("\n"), [list]);
  return (
    <div className="grid gap-5"><form className="card grid gap-4 p-5" onSubmit={(e) => { e.preventDefault(); if (!t.trim()) return; setList([{ id: Date.now(), day: new Date().toLocaleDateString("en-CA"), kind, t: t.trim(), done: false }, ...list]); setT(""); }}><Segmented label="Kind" value={kind} onChange={setKind} options={["Asking", "Thanks", "For others", "Praise", "Sorry"].map((x) => ({ value: x, label: x }))} /><textarea className="input min-h-28" value={t} onChange={(e) => setT(e.target.value)} aria-label="Your prayer" placeholder="Write it in your own words" /><button type="submit" className="btn btn-primary justify-self-start">Keep it</button></form>
      {list.length ? <><ul className="grid gap-3">{list.map((x) => <li key={x.id} className="card p-4"><p className="text-muted text-sm">{x.day}, {x.kind}{x.done ? ", answered" : ""}</p><p className="mt-1 whitespace-pre-wrap">{x.t}</p><div className="mt-2 flex gap-2"><button type="button" className="btn btn-soft btn-sm" onClick={() => setList(list.map((y) => (y.id === x.id ? { ...y, done: !y.done } : y)))}>{x.done ? "Still open" : "Answered"}</button><button type="button" className="btn btn-ghost btn-sm" onClick={() => setList(list.filter((y) => y.id !== x.id))}>Remove</button></div></li>)}</ul><div><CopyButton text={text} label="Copy everything" /></div></> : <p className="text-muted">Nothing written yet.</p>}
      <p className="text-muted text-sm">Your words are kept in this browser. Anyone who uses the same browser can read them, and clearing the browser removes them.</p></div>
  );
}
