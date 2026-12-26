"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CopyButton, ErrorNote, Field, Panel, Segmented, Toggle } from "../../kit.jsx";
import { CODES, layout } from "@/lib/qubit/keyboards.js";
import { CODE_TEXTS, EXAMS, FINGER_NAMES, LESSONS, TEXTS, TYPING_LANGS, fingerOf, markText, plainKey, speedOf, wordRow } from "@/lib/qubit/typing.js";
import "./keyboard.css";

const one = (n) => (Math.round(n * 10) / 10).toLocaleString("en-US");
const Stats = ({ list }) => <div className="ty-stats" aria-live="off">{list.map(([v, l]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}</div>;
const clockOf = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
/** Seconds since `from`, looked at ten times a second; `stop` ends it. */
function useSince(from, limit, onEnd) {
  const [t, setT] = useState(0), end = useRef(onEnd); end.current = onEnd;
  useEffect(() => { if (!from) { setT(0); return undefined; } const id = setInterval(() => { const s = (Date.now() - from) / 1000; if (limit && s >= limit) { setT(limit); clearInterval(id); end.current?.(); } else setT(s); }, 100); return () => clearInterval(id); }, [from, limit]);
  return t;
}
const plain = { spellCheck: false, autoCapitalize: "none", autoCorrect: "off", autoComplete: "off" };

/** A test of common words in one language. */
export function LanguageTyping({ id }) {
  const [lang, setLang] = useState(id === "multilingual-typing-test" ? "spanish" : id.replace(/-typing-test$/, "")), L = TYPING_LANGS[lang];
  const [secs, setSecs] = useState("60"), [words, setWords] = useState([]), [done, setDone] = useState([]), [now, setNow] = useState(""), [from, setFrom] = useState(0), [over, setOver] = useState(false), box = useRef(null), row = useRef(null);
  const reset = () => { setWords(wordRow(L.words, 200)); setDone([]); setNow(""); setFrom(0); setOver(false); if (row.current) row.current.scrollTop = 0; };
  useEffect(reset, [lang, secs]); // eslint-disable-line react-hooks/exhaustive-deps
  const t = useSince(over ? 0 : from, Number(secs), () => setOver(true)), last = useRef(0); if (!over) last.current = t;
  const spent = over ? Number(secs) : t, at = done.length, good = done.filter((d, i) => d === words[i]), chars = good.reduce((n, w) => n + [...w.normalize("NFC")].length + 1, 0), wpm = spent > 1 ? chars / 5 / (spent / 60) : 0;
  useEffect(() => { const el = row.current?.children[at]; if (el && row.current) row.current.scrollTop = el.offsetTop - row.current.offsetTop - 16; }, [at]);
  const type = (e) => { if (over) return; const v = e.target.value; if (!from && v.trim()) setFrom(Date.now()); if (/\s$/.test(v)) { if (v.trim()) { setDone([...done, v.trim().normalize("NFC")]); if (at > words.length - 20) setWords((w) => [...w, ...wordRow(L.words, 100)]); } setNow(""); } else setNow(v); };
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end gap-4">
        {id === "multilingual-typing-test" && <Field label="Language"><select className="input" value={lang} onChange={(e) => setLang(e.target.value)}>{Object.values(TYPING_LANGS).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></Field>}
        <Segmented label="Time" value={secs} onChange={setSecs} options={[["30", "30 s"], ["60", "1 min"], ["120", "2 min"], ["300", "5 min"]].map(([value, label]) => ({ value, label }))} />
      </div>
      <div className="ty-bar"><i style={{ width: `${(100 * spent) / Number(secs)}%` }} /></div>
      <div ref={row} className="ty-words" dir={L.rtl ? "rtl" : "ltr"} aria-label={`Words to type: ${words.slice(at, at + 8).join(" ")}`}>{words.map((w, i) => <span key={i} data-s={i < at ? (done[i] === w ? "ok" : "bad") : i === at ? (w.normalize("NFC").startsWith(now.normalize("NFC")) || !now ? "now" : "slip") : ""}>{w}</span>)}</div>
      <input ref={box} className="input w-full text-xl" dir={L.rtl ? "rtl" : "ltr"} value={now} onChange={type} disabled={over} aria-label="Type the marked word, then press space" placeholder={from ? "" : "Start typing here. The clock starts with your first letter."} {...plain} onPaste={(e) => e.preventDefault()} />
      <Stats list={[[one(wpm), "words per minute"], [`${at ? Math.round((100 * good.length) / at) : 100}%`, "words right"], [at - good.length, "words wrong"], [clockOf(Math.max(0, Number(secs) - spent)), "time left"]]} />
      {over && <Panel title="Your result" out><p className="text-lg font-bold">{one(wpm)} words per minute in {L.name}, {good.length} of {at} words right.</p>{done.some((d, i) => d !== words[i]) && <p className="text-muted mt-2 text-sm">Practise these: {[...new Set(words.slice(0, at).filter((w, i) => done[i] !== w))].slice(0, 12).join(", ")}</p>}</Panel>}
      <div className="flex flex-wrap items-center gap-3"><button type="button" className="btn btn-primary" onClick={() => { reset(); setTimeout(() => box.current?.focus(), 0); }}>New words</button>{L.board && <a className="qt-link text-sm" href={`/${L.board}-keyboard`}>No {L.name} keys? See the {L.name} keyboard</a>}</div>
    </div>
  );
}

/** A long text, typed without help, and marked the way typing examinations do. */
export function ExamTyping() {
  const [pick, setPick] = useState("35"), [, , key, mins, goal] = EXAMS.find((e) => e[0] === pick), [own, setOwn] = useState(""), [text, setText] = useState(""), [from, setFrom] = useState(0), [end, setEnd] = useState(0), [fix, setFix] = useState(true);
  const base = own.trim() || TEXTS[key].text, need = useMemo(() => { let t = base; while (t.length < mins * goal * 7) t += `\n\n${base}`; return t; }, [base, mins, goal]);
  const t = useSince(end ? 0 : from, mins * 60, () => setEnd(mins * 60)), spent = end || t, r = useMemo(() => (end ? markText(need, text) : null), [end]), chars = [...text].length, s = speedOf(chars, r?.errors || 0, spent / 60); // eslint-disable-line react-hooks/exhaustive-deps
  const again = () => { setText(""); setFrom(0); setEnd(0); };
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Test"><select className="input" value={pick} onChange={(e) => { setPick(e.target.value); again(); }}>{EXAMS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field><div className="self-end"><Toggle checked={fix} onChange={setFix}>Backspace is allowed</Toggle></div></div>
      <div className="max-h-56 select-none overflow-auto whitespace-pre-wrap rounded-2xl bg-[var(--surface-2)] p-4 text-lg leading-loose" tabIndex={0} aria-label="Text to type">{need}</div>
      <div className="ty-bar"><i style={{ width: `${(100 * spent) / (mins * 60)}%` }} /></div>
      <textarea className="input min-h-48 w-full resize-y text-lg leading-loose" value={text} disabled={!!end} aria-label="Type the text above" placeholder="Start typing. The clock starts with your first letter." {...plain} onPaste={(e) => e.preventDefault()} onKeyDown={(e) => { if (!fix && (e.key === "Backspace" || e.key === "Delete")) e.preventDefault(); }} onChange={(e) => { if (!from) setFrom(Date.now()); setText(e.target.value); }} />
      <Stats list={[[clockOf(mins * 60 - spent), "time left"], [one(spent > 2 ? s.gross : 0), "gross wpm"], [chars, "keys so far"], [Math.round(spent > 2 ? s.kdph : 0).toLocaleString("en-US"), "keys per hour"]]} />
      <div className="flex flex-wrap gap-2">{!end && from > 0 && <button type="button" className="btn btn-primary" onClick={() => setEnd(Math.max(1, t))}>Finish and mark it</button>}<button type="button" className="btn btn-ghost" onClick={again}>Start again</button></div>
      {r && (
        <Panel title="Marked">
          <p className="text-lg font-bold">{s.net >= goal ? `Enough for ${goal} words per minute` : `Below ${goal} words per minute`}: {one(s.net)} net, {one(s.gross)} gross.</p>
          <div className="mt-3"><Stats list={[[r.full, "full mistakes"], [r.half, "half mistakes"], [`${one(r.words ? (100 * r.errors) / r.words : 0)}%`, "mistakes per word"], [Math.round(s.kdph).toLocaleString("en-US"), "keys per hour"]]} /></div>
          {r.marks.length > 0 && <ul className="mt-4 grid gap-1 text-sm">{r.marks.slice(0, 25).map(([k, a, b], i) => <li key={i}><b>{k === "half" ? "Capital or sign" : k[0].toUpperCase() + k.slice(1)}:</b> {a && <span>{a}</span>}{a && b ? " → " : ""}{b && <span className="text-[#dc2626]">{b}</span>}</li>)}</ul>}
          <p className="text-muted mt-3 text-sm">A word that is wrong, missing or added is a full mistake. A wrong capital or sign is half a mistake. Every five keys count as a word. Rules differ by examination, so check your notice for the speed and the share of mistakes it allows.</p>
        </Panel>
      )}
      <details className="card p-4"><summary className="cursor-pointer font-semibold">Use your own text</summary><textarea className="input mt-3 min-h-32 w-full" value={own} onChange={(e) => { setOwn(e.target.value); again(); }} aria-label="Your own text to type" placeholder="Paste a passage in any language" /></details>
    </div>
  );
}

const BOARD = layout("polish"); // the plain English letters
function LineBoard({ next }) {
  const k = plainKey(next || ""), up = next && next !== k;
  return <div className="kb" aria-hidden="true">{BOARD.low.map((row, r) => <div key={r} className="kb-row">{r === 3 && <span className="kb-key kb-wide" data-next={up ? 1 : 0}>Shift</span>}{row.map((c, i) => <span key={i} className="kb-key" data-next={c === k ? 1 : 0}>{c}</span>)}{r === 3 && <span className="kb-key kb-wide" data-next={up ? 1 : 0}>Shift</span>}</div>)}<div className="kb-row"><span className="kb-key kb-space" data-next={next === " " ? 1 : 0}>space</span></div></div>;
}
/** One line at a time, letter by letter. `lines` are typed one after the other. */
function LineTyper({ lines, board, onDone }) {
  const [n, setN] = useState(0), [typed, setTyped] = useState(""), [miss, setMiss] = useState(0), [from, setFrom] = useState(0), [sum, setSum] = useState(null), box = useRef(null), chars = useRef(0);
  useEffect(() => { setN(0); setTyped(""); setMiss(0); setFrom(0); setSum(null); chars.current = 0; }, [lines]);
  const line = lines[n] || "", t = useSince(sum ? 0 : from);
  const change = (e) => {
    const v = e.target.value.slice(0, line.length); if (!from && v) setFrom(Date.now());
    if (v.length > typed.length && v.at(-1) !== line[v.length - 1]) setMiss((m) => m + 1);
    if (v.length === line.length && v === line) { chars.current += line.length; if (n + 1 < lines.length) { setN(n + 1); setTyped(""); return; } const s = (Date.now() - (from || Date.now())) / 1000, got = { wpm: chars.current / 5 / (Math.max(s, 1) / 60), acc: Math.max(0, 100 - (100 * miss) / chars.current), secs: s }; setSum(got); onDone?.(got); }
    setTyped(v);
  };
  const next = line[typed.length], f = next ? fingerOf(next) : -1, all = chars.current + typed.length;
  return (
    <div className="grid gap-4">
      <div className="ty-line" onClick={() => box.current?.focus()}>{[...line].map((c, i) => <i key={i} data-s={i < typed.length ? (typed[i] === c ? "ok" : "bad") : i === typed.length ? "now" : ""}>{c}</i>)}</div>
      <input ref={box} className="input w-full font-mono text-lg" value={typed} onChange={change} disabled={!!sum} aria-label="Type the line above" {...plain} onPaste={(e) => e.preventDefault()} placeholder="Type the line here" />
      {board && <><LineBoard next={next} /><p className="text-center text-sm font-semibold" aria-live="polite">{next ? `${next === " " ? "Space" : next}: ${f === 8 ? "either thumb" : FINGER_NAMES[f] || ""}` : typed ? "Fix the red letters to go on" : ""}</p></>}
      <Stats list={[[`${Math.min(n + 1, lines.length)}/${lines.length}`, "line"], [one(sum ? sum.wpm : t > 2 ? all / 5 / (t / 60) : 0), "words per minute"], [`${Math.round(sum ? sum.acc : all ? Math.max(0, 100 - (100 * miss) / Math.max(all, miss)) : 100)}%`, "right first time"], [miss, "slips"]]} />
      {sum && <Panel title="Done" out><p className="text-lg font-bold">{one(sum.wpm)} words per minute, {Math.round(sum.acc)}% right first time.</p></Panel>}
    </div>
  );
}
export function TypingLessons() {
  const [i, setI] = useState(0), [round, setRound] = useState(0), [stars, setStars] = useState({}), lines = useMemo(() => { const w = LESSONS[i][2].split(" "); return [w.slice(0, 8).join(" "), [...w].reverse().slice(0, 9).join(" "), w.filter((_, k) => k % 2 === 0).join(" ")]; }, [i, round]);
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap gap-2">{LESSONS.map(([name], k) => <button key={name} type="button" className="pill" data-active={k === i} onClick={() => setI(k)}>{k + 1}. {name}{stars[k] ? ` ${"★".repeat(stars[k])}` : ""}</button>)}</div>
      <LineTyper lines={lines} board onDone={(s) => setStars((o) => ({ ...o, [i]: Math.max(o[i] || 0, s.acc >= 97 ? 3 : s.acc >= 92 ? 2 : 1) }))} />
      <div className="flex flex-wrap gap-2"><button type="button" className="btn btn-soft" onClick={() => setRound(round + 1)}>Again</button>{i + 1 < LESSONS.length && <button type="button" className="btn btn-primary" onClick={() => setI(i + 1)}>Next lesson</button>}</div>
    </div>
  );
}
export function CodeTyping() {
  const [k, setK] = useState("JavaScript"), [round, setRound] = useState(0), lines = useMemo(() => { const l = [...CODE_TEXTS[k]]; return round % 2 ? l.reverse() : l; }, [k, round]);
  return <div className="grid gap-5"><Segmented label="Language" value={k} onChange={setK} options={Object.keys(CODE_TEXTS).map((v) => ({ value: v, label: v }))} /><LineTyper lines={lines} board={false} /><button type="button" className="btn btn-soft justify-self-start" onClick={() => setRound(round + 1)}>Start again</button></div>;
}
export function NumpadTyping() {
  const [kind, setKind] = useState("int"), [round, setRound] = useState(0), [lines, setLines] = useState(["7 4 1 8 5 2"]);
  useEffect(() => { const r = (n) => Math.floor(Math.random() * n), one = { int: () => String(r(90000) + 100), dec: () => (r(900000) / 100).toFixed(2), sum: () => `${r(900) + 10}${"+-*/"[r(4)]}${r(90) + 2}` }[kind]; setLines(Array.from({ length: 6 }, () => Array.from({ length: 5 }, one).join(" "))); }, [kind, round]);
  return <div className="grid gap-5"><Segmented label="Kind" value={kind} onChange={setKind} options={[["int", "Whole numbers"], ["dec", "Amounts"], ["sum", "Sums"]].map(([value, label]) => ({ value, label }))} /><LineTyper lines={lines} board={false} /><div className="flex flex-wrap items-center gap-3"><button type="button" className="btn btn-soft" onClick={() => setRound(round + 1)}>New numbers</button><p className="text-muted text-sm">Rest your middle finger on the 5: it has a small bump. Words per minute × 300 gives keys per hour.</p></div></div>;
}

export function TypingGame() {
  const [level, setLevel] = useState("1"), [on, setOn] = useState(false), [list, setList] = useState([]), [score, setScore] = useState(0), [lives, setLives] = useState(5), [now, setNow] = useState(""), [best, setBest] = useState(0), box = useRef(null), id = useRef(0), pool = useMemo(() => TEXTS.english.text.toLowerCase().match(/[a-z]{3,10}/g), []);
  useEffect(() => {
    if (!on) return undefined; let prev = performance.now(), next = 0;
    const tick = setInterval(() => { const t = performance.now(), dt = (t - prev) / 1000; prev = t; next -= dt;
      setList((l) => { const v = l.map((w) => ({ ...w, y: w.y + dt * w.v })); const fell = v.filter((w) => w.y >= 100); if (fell.length) setLives((x) => Math.max(0, x - fell.length)); const keep = v.filter((w) => w.y < 100); if (next <= 0) { next = 2.4 - 0.35 * Number(level); let w = pool[Math.floor(Math.random() * pool.length)]; if (!keep.some((k) => k.w === w)) keep.push({ id: ++id.current, w, x: 4 + Math.random() * 70, y: 0, v: 5 + 3 * Number(level) + Math.random() * 3 }); } return keep; }); }, 40);
    return () => clearInterval(tick);
  }, [on, level, pool]);
  useEffect(() => { if (on && lives <= 0) { setOn(false); setBest((b) => Math.max(b, score)); } }, [lives, on, score]);
  const start = () => { setList([]); setScore(0); setLives(5); setNow(""); setOn(true); setTimeout(() => box.current?.focus(), 0); };
  const type = (e) => { const v = e.target.value.trim().toLowerCase(), hit = list.filter((w) => w.w === v).sort((a, b) => b.y - a.y)[0]; if (hit) { setList((l) => l.filter((w) => w.id !== hit.id)); setScore((s) => s + hit.w.length); setNow(""); } else setNow(v); };
  return (
    <div className="grid gap-4">
      <Segmented label="Speed" value={level} onChange={setLevel} options={[["1", "Slow"], ["2", "Quicker"], ["3", "Fast"], ["4", "Very fast"]].map(([value, label]) => ({ value, label }))} />
      <div className="ty-sky">{on ? list.map((w) => <b key={w.id} style={{ left: `${w.x}%`, top: `${w.y}%` }}>{w.w.startsWith(now) && now ? <><em>{now}</em>{w.w.slice(now.length)}</> : w.w}</b>) : <p>{lives <= 0 ? <span>Game over: {score} points{best ? `, best ${Math.max(best, score)}` : ""}</span> : <span>Type each word before it lands</span>}<button type="button" className="btn btn-primary" onClick={start}>{lives <= 0 ? "Play again" : "Start"}</button></p>}</div>
      <input ref={box} className="input w-full text-xl" value={now} onChange={type} disabled={!on} aria-label="Type a falling word" placeholder="Type a word you see" {...plain} />
      <Stats list={[[score, "points"], ["♥".repeat(Math.max(0, lives)) || "0", "lives"], [best, "best today"]]} />
    </div>
  );
}

const FULL = [
  "Escape F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 PrintScreen ScrollLock Pause", ["Backquote", ...CODES[0].slice(1), "Backspace Insert Home PageUp"].join(" "), `Tab ${CODES[1].join(" ")} Delete End PageDown`, `CapsLock ${CODES[2].join(" ")} Enter`, `ShiftLeft ${CODES[3].join(" ")} ShiftRight ArrowUp`, "ControlLeft MetaLeft AltLeft Space AltRight MetaRight ContextMenu ControlRight ArrowLeft ArrowDown ArrowRight",
  "NumLock NumpadDivide NumpadMultiply NumpadSubtract Numpad7 Numpad8 Numpad9 NumpadAdd Numpad4 Numpad5 Numpad6 Numpad1 Numpad2 Numpad3 Numpad0 NumpadDecimal NumpadEnter",
].map((r) => r.split(" "));
const CAP = { Escape: "Esc", PrintScreen: "PrtSc", ScrollLock: "ScrLk", Backquote: "`", Minus: "-", Equal: "=", Backspace: "⌫", Insert: "Ins", PageUp: "PgUp", PageDown: "PgDn", Delete: "Del", BracketLeft: "[", BracketRight: "]", Backslash: "\\", CapsLock: "Caps", Semicolon: ";", Quote: "'", Comma: ",", Period: ".", Slash: "/", ShiftLeft: "Shift", ShiftRight: "Shift", ControlLeft: "Ctrl", ControlRight: "Ctrl", MetaLeft: "Win", MetaRight: "Win", AltLeft: "Alt", AltRight: "Alt", ContextMenu: "Menu", ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", NumLock: "Num", NumpadDivide: "/", NumpadMultiply: "*", NumpadSubtract: "-", NumpadAdd: "+", NumpadDecimal: ".", NumpadEnter: "↵" };
const cap = (c) => CAP[c] || c.replace(/^(Key|Digit|Numpad)/, "");
export function KeyTester() {
  const [seen, setSeen] = useState(() => new Set()), [down, setDown] = useState(() => new Set()), [most, setMost] = useState(0), [stuck, setStuck] = useState({}), held = useRef(new Set()), all = FULL.flat();
  useEffect(() => {
    const d = (e) => { if (e.code === "Tab" || e.code === "Space" || /^(F\d|Arrow|Quote|Slash|Alt|Backspace)/.test(e.code)) e.preventDefault(); if (e.repeat) return; held.current.add(e.code); setDown(new Set(held.current)); setMost((m) => Math.max(m, held.current.size)); setSeen((s) => new Set(s).add(e.code)); setStuck((o) => ({ ...o, [e.code]: (o[e.code] || 0) + 1 })); };
    const u = (e) => { held.current.delete(e.code); if (e.code === "PrintScreen") setSeen((s) => new Set(s).add(e.code)); setDown(new Set(held.current)); }, off = () => { held.current.clear(); setDown(new Set()); };
    window.addEventListener("keydown", d); window.addEventListener("keyup", u); window.addEventListener("blur", off); return () => { window.removeEventListener("keydown", d); window.removeEventListener("keyup", u); window.removeEventListener("blur", off); };
  }, []);
  const n = all.filter((c) => seen.has(c)).length;
  return (
    <div className="grid gap-4">
      <p className="text-lg font-semibold" aria-live="polite">{n ? `${n} of ${all.length} keys work. ` : "Press every key once. A key that works turns green."}{down.size > 0 && `Held now: ${[...down].map(cap).join(" + ")}`}</p>
      <div className="overflow-x-auto"><div className="kb min-w-[44rem]">{FULL.map((r, i) => <div key={i} className="kb-row" style={i === 6 ? { marginTop: ".5rem" } : undefined}>{r.map((c) => <span key={c} className={`kb-key ${c === "Space" ? "kb-space" : /Shift|Enter|Backspace|Tab|Caps|Control/.test(c) ? "kb-wide" : ""}`} style={{ fontSize: ".8rem" }} data-down={down.has(c) ? 1 : 0} data-seen={seen.has(c) ? 1 : 0}>{cap(c)}</span>)}</div>)}</div></div>
      <Stats list={[[most, "most keys held at once"], [Object.values(stuck).reduce((a, b) => a + b, 0), "presses"], [all.length - n, "keys not tried"]]} />
      <div className="flex flex-wrap items-center gap-3"><button type="button" className="btn btn-soft" onClick={() => { setSeen(new Set()); setMost(0); setStuck({}); }}>Start again</button><p className="text-muted text-sm">Fn, brightness and volume keys often never reach the browser, so they cannot be tested. A key that lights up twice for one press is bouncing.</p></div>
    </div>
  );
}
export function KeyCodes() {
  const [k, setK] = useState(null), [log, setLog] = useState([]);
  useEffect(() => { const d = (e) => { if (/^(Tab|Space|F\d+|Arrow.*|Backspace|Quote|Slash)$/.test(e.code) && !e.ctrlKey && !e.metaKey) e.preventDefault(); const x = { key: e.key, code: e.code, keyCode: e.keyCode, location: e.location, mods: [e.ctrlKey && "Ctrl", e.shiftKey && "Shift", e.altKey && "Alt", e.metaKey && "Meta"].filter(Boolean).join(" + ") }; setK(x); if (!e.repeat) setLog((l) => [x, ...l].slice(0, 8)); }; window.addEventListener("keydown", d); return () => window.removeEventListener("keydown", d); }, []);
  const code = k && `document.addEventListener("keydown", (e) => {\n  if (${[/Ctrl/.test(k.mods) && !/^Control/.test(k.key) && "e.ctrlKey", /Shift/.test(k.mods) && k.key !== "Shift" && k.key.length > 1 && "e.shiftKey", /Alt/.test(k.mods) && k.key !== "Alt" && "e.altKey", `e.key === ${JSON.stringify(k.key)}`].filter(Boolean).join(" && ")}) {\n    // your code\n  }\n});`;
  return (
    <div className="grid gap-4">
      <div className="ck-pad" style={{ cursor: "default" }} aria-live="polite">{k ? <span className="grid justify-items-center gap-2"><b>{k.keyCode}</b><span>{k.key === " " ? "(space)" : k.key}</span></span> : <span>Press any key</span>}</div>
      {k && <Stats list={[[k.key === " " ? '" "' : k.key, "event.key"], [k.code || "none", "event.code"], [k.keyCode, "event.keyCode (old)"], [["standard", "left", "right", "numpad"][k.location], "event.location"], [k.mods || "none", "held with it"]]} />}
      {code && <Panel title="Ready to paste" out><pre className="overflow-auto rounded-xl bg-[var(--surface-2)] p-4 text-sm">{code}</pre><div className="mt-3"><CopyButton text={code} /></div></Panel>}
      {log.length > 1 && <Panel title="Last keys"><ul className="grid gap-1 font-mono text-sm">{log.map((x, i) => <li key={i}>{x.key === " " ? "(space)" : x.key} · {x.code} · {x.keyCode}</li>)}</ul></Panel>}
    </div>
  );
}

const RANK = [[4, "Turtle"], [6, "Walker"], [8, "Runner"], [10, "Fast"], [13, "Very fast"], [99, "Lightning"]];
export function ClickTester({ id }) {
  const space = id === "spacebar-counter", [secs, setSecs] = useState(space ? "10" : "5"), [n, setN] = useState(0), [from, setFrom] = useState(0), [over, setOver] = useState(false), [best, setBest] = useState(0), [rings, setRings] = useState([]), lim = Number(secs);
  const t = useSince(over ? 0 : from, lim, () => setOver(true)), rate = n / (over ? lim : Math.max(t, 0.5)), press = useRef(null);
  const hit = (e) => { if (over) return; if (!from) setFrom(Date.now()); setN((x) => x + 1); if (e?.clientX != null) { const r = e.currentTarget.getBoundingClientRect(), k = Math.random(); setRings((l) => [...l.slice(-5), { k, x: e.clientX - r.left, y: e.clientY - r.top }]); } };
  press.current = hit;
  useEffect(() => { if (!space) return undefined; const d = (e) => { if (e.code !== "Space") return; e.preventDefault(); if (!e.repeat) press.current(); }; window.addEventListener("keydown", d); return () => window.removeEventListener("keydown", d); }, [space]);
  useEffect(() => { if (over) setBest((b) => Math.max(b, n / lim)); }, [over]); // eslint-disable-line react-hooks/exhaustive-deps
  const again = () => { setN(0); setFrom(0); setOver(false); setRings([]); };
  return (
    <div className="grid gap-4">
      <Segmented label="Time" value={secs} onChange={(v) => { setSecs(v); again(); }} options={["1", "5", "10", "30", "60"].map((v) => ({ value: v, label: `${v} s` }))} />
      <button type="button" className="ck-pad" onPointerDown={hit} onClick={(e) => e.preventDefault()} onKeyDown={(e) => { if (e.code === "Space" || e.code === "Enter") e.preventDefault(); }}><span className="grid justify-items-center gap-2"><b>{n}</b><span>{over ? `${one(rate)} each second: ${RANK.find(([m]) => rate < m)[1]}` : from ? `${one(lim - t)} s left` : space ? "Press the space bar as fast as you can" : "Click or tap here as fast as you can"}</span></span>{rings.map((r) => <i key={r.k} style={{ left: r.x, top: r.y }} />)}</button>
      <Stats list={[[one(rate), space ? "presses per second" : "clicks per second"], [n, "in all"], [one(Math.max(best, over ? rate : 0)), "best today"]]} />
      {over && <button type="button" className="btn btn-primary justify-self-start" onClick={again}>Try again</button>}
    </div>
  );
}
export function MouseTester() {
  const [seen, setSeen] = useState({}), [down, setDown] = useState({}), [dbl, setDbl] = useState({ gap: 0, bad: 0 }), [wheel, setWheel] = useState([0, 0]), last = useRef({}), pad = useRef(null), NAMES = ["Left", "Wheel", "Right", "Back", "Forward"];
  useEffect(() => { const el = pad.current, w = (e) => { e.preventDefault(); setWheel(([a, b]) => (e.deltaY < 0 ? [a + 1, b] : [a, b + 1])); }; el.addEventListener("wheel", w, { passive: false }); return () => el.removeEventListener("wheel", w); }, []);
  const on = (e) => { e.preventDefault(); const b = e.button, now = performance.now(), gap = now - (last.current[b] || -1e4); last.current[b] = now; setSeen((s) => ({ ...s, [b]: (s[b] || 0) + 1 })); setDown((d) => ({ ...d, [b]: 1 })); if (gap < 2000) setDbl((x) => ({ gap: Math.round(gap), bad: x.bad + (gap < 70 ? 1 : 0) })); };
  const a = (b) => ({ "data-seen": seen[b] ? 1 : 0, "data-down": down[b] ? 1 : 0 });
  return (
    <div className="grid gap-4">
      <div ref={pad} className="ck-pad py-6" onMouseDown={on} onMouseUp={(e) => { e.preventDefault(); setDown((d) => ({ ...d, [e.button]: 0 })); }} onContextMenu={(e) => e.preventDefault()} onAuxClick={(e) => e.preventDefault()} role="application" aria-label="Press each mouse button here">
        <svg viewBox="0 0 160 220" className="ms-body" aria-hidden="true"><path d="M78 8 H70 C36 8 14 34 14 70 V96 H78 Z" {...a(0)} /><path d="M82 8 H90 C124 8 146 34 146 70 V96 H82 Z" {...a(2)} /><path d="M14 100 H146 V150 C146 188 118 212 80 212 C42 212 14 188 14 150 Z" /><rect x="70" y="34" width="20" height="40" rx="10" {...a(1)} /><rect x="4" y="106" width="12" height="26" rx="5" {...a(3)} /><rect x="4" y="136" width="12" height="26" rx="5" {...a(4)} /></svg>
        <span className="mt-3 text-base">Press each button here, and turn the wheel</span>
      </div>
      <Stats list={[...NAMES.map((n, i) => [seen[i] || 0, n]), [wheel[0], "Wheel up"], [wheel[1], "Wheel down"]]} />
      <ErrorNote>{dbl.bad > 0 ? `${dbl.bad} double ${dbl.bad === 1 ? "press" : "presses"} closer than 70 milliseconds. If you pressed only once, that button is bouncing and may need repair.` : ""}</ErrorNote>
      {dbl.gap > 0 && <p className="text-sm">Last gap between two presses: <b>{dbl.gap} ms</b></p>}
    </div>
  );
}
