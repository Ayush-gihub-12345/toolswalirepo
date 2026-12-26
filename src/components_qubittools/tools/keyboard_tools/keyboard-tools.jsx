"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { CopyButton, Panel, Segmented, Toggle } from "../../kit.jsx";
import { saveBlob } from "../../utils.js";
import { CODES, LANGS, PHONETIC, back, guesses, hinglish, layout, press, writeText } from "@/lib/qubit/keyboards.js";
import { SYMBOLS } from "@/lib/qubit/typing.js";
import "./keyboard.css";

// Keyboards on the screen. A language's keyboard also listens to the real one: the key you press gives the letter of that
// language. Nothing typed here is kept.

const NAME = { "\u200c": "ZWNJ", "\u200d": "ZWJ" };
const shown = (k) => NAME[k] || (/^\p{M}/u.test(k) ? `\u25cc${k}` : k);

/** A text box whose cursor place other buttons can write to. */
function useBox(first = "") {
  const [text, setText] = useState(first), box = useRef(null), at = useRef(null);
  const put = (fn) => {
    const el = box.current, a = el ? el.selectionStart : text.length, b = el ? el.selectionEnd : text.length, head = fn(text.slice(0, a), a !== b);
    at.current = head.length; setText(head + text.slice(b));
  };
  // Before the next key press, so that fast typing does not land in the wrong place.
  useLayoutEffect(() => { if (at.current == null || !box.current) return; box.current.setSelectionRange(at.current, at.current); at.current = null; }, [text]);
  return { text, setText, box, put, at };
}
const wordsIn = (t) => (t.trim() ? t.trim().split(/\s+/).length : 0);
function Under({ text, name, clear }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <CopyButton text={text} /><button type="button" className="btn btn-soft btn-sm" disabled={!text} onClick={() => saveBlob(new Blob(["\ufeff", text], { type: "text/plain;charset=utf-8" }), `${name}.txt`)}>Save as text</button>
      <a className="btn btn-soft btn-sm" aria-disabled={!text} href={text ? `https://www.google.com/search?q=${encodeURIComponent(text.slice(0, 300))}` : undefined} target="_blank" rel="noopener nofollow">Search Google</a>
      <button type="button" className="btn btn-ghost btn-sm" disabled={!text} onClick={clear}>Clear</button>
      <span className="text-muted ml-auto text-sm tabular-nums">{wordsIn(text)} words, {[...text].length} characters</span>
    </div>
  );
}

function Keys({ board, shift, setShift, down, onKey, onBack, onEnter, hints }) {
  const rows = shift ? board.high : board.low;
  return (
    <div className="kb" role="group" aria-label={`${board.name} keyboard`} onMouseDown={(e) => e.preventDefault()}>
      {rows.map((row, r) => (
        <div key={r} className="kb-row">
          {r === 3 && <button type="button" className="kb-key kb-wide" data-on={shift ? 1 : 0} aria-pressed={shift} onClick={() => setShift(!shift)}>Shift</button>}
          {row.map((k, i) => <button key={i} type="button" className="kb-key" data-down={down === CODES[r][i] ? 1 : 0} disabled={!k} onClick={() => onKey(k)} aria-label={k || "Empty key"}>{hints && <small aria-hidden="true">{CODES[r][i].replace(/^(Key|Digit)/, "").slice(0, 1).replace("B", CODES[r][i] === "KeyB" ? "B" : "")}</small>}{shown(k)}</button>)}
          {r === 3 && <button type="button" className="kb-key kb-wide" onClick={onBack} aria-label="Delete">⌫</button>}
        </div>
      ))}
      <div className="kb-row">
        <button type="button" className="kb-key kb-space" onClick={() => onKey(" ")}>{board.own}</button>
        <button type="button" className="kb-key kb-wide" onClick={onEnter} aria-label="New line">↵</button>
      </div>
      {board.extra.length > 0 && <div className="kb-row flex-wrap" style={{ marginTop: ".2rem" }}>{board.extra.map((k) => <button key={k} type="button" className="kb-key" style={{ flex: "0 0 2.4rem" }} onClick={() => onKey(k)}>{shown(k)}</button>)}</div>}
    </div>
  );
}

export function LanguageKeyboard({ id }) {
  const lang = id.replace(/-keyboard$/, ""), board = useMemo(() => layout(lang), [lang]), { text, setText, box, put } = useBox();
  const [shift, setShift] = useState(false), [real, setReal] = useState(true), [down, setDown] = useState(""), stay = useRef(false);
  const key = (k) => { put((h) => press(h, k)); if (shift && !stay.current) setShift(false); };
  const onDown = (e) => {
    if (e.key === "Shift") { stay.current = true; setShift(true); return; }
    if (!real || e.ctrlKey || e.metaKey || e.altKey || e.nativeEvent.isComposing) return;
    for (let r = 0; r < 4; r++) { const i = CODES[r].indexOf(e.code); if (i < 0) continue; const k = (e.shiftKey ? board.high : board.low)[r][i]; e.preventDefault(); setDown(e.code); if (k) put((h) => press(h, k)); return; }
  };
  const phon = PHONETIC.includes(lang) ? lang : null;
  return (
    <div className="grid gap-4">
      <textarea ref={box} dir={board.rtl ? "rtl" : "auto"} lang={lang === "hindi" ? "hi" : undefined} className="input kb-text w-full resize-y" aria-label={`Your ${board.name} text`} placeholder={`Type ${board.name} here`} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onDown} onKeyUp={(e) => { setDown(""); if (e.key === "Shift") { stay.current = false; setShift(false); } }} spellCheck={false} />
      <Keys board={board} shift={shift} setShift={(x) => { stay.current = false; setShift(x); }} down={down} onKey={key} onBack={() => put((h, sel) => (sel ? h : back(h)))} onEnter={() => put((h) => `${h}\n`)} hints />
      <Toggle checked={real} onChange={setReal}>My own keyboard types {board.name} too (the small letter on a key shows where it is)</Toggle>
      <Under text={text} name={lang} clear={() => setText("")} />
      {phon && !["japanese", "vietnamese"].includes(phon) && <p className="text-muted text-sm">Rather spell it with English letters? Use <a className="qt-link" href={`/english-to-${phon}-typing`}>English to {board.name} typing</a>.</p>}
    </div>
  );
}

const EXAMPLES = { hindi: "namaste mera naam ravi hai", marathi: "majhe naav ravi aahe", nepali: "mero naam ravi ho", sanskrit: "namaH shivaaya", bengali: "amar naam ravi", assamese: "mOr naam ravi", gujarati: "maru naam ravi chhe", punjabi: "mera naam ravi hai", odia: "mora naama ravi", tamil: "en peyar ravi", telugu: "naa paeru ravi", kannada: "nanna hesaru ravi", malayalam: "ente paeru ravi", japanese: "sushi ga suki desu", vietnamese: "xin chaof Vieejt Nam" };
const TIPS = {
  japanese: ["Double the letter for a small っ: kitte, gakkou.", "Press the second suggestion for katakana."], vietnamese: ["Telex: aa â, aw ă, ee ê, oo ô, ow ơ, uw ư, dd đ.", "Tones: s sharp, f falling, r asking, x tumbling, j heavy."],
};
const INDIC_TIPS = ["Long vowels: aa, ee, oo. Short ones: a, i, u.", "Capitals give the hard letters: T ट, D ड, N ण, L ळ, Sh ष.", "M gives the dot (ं), H gives ः, ~ gives ँ.", "Pick another spelling from the row of suggestions."];
export function PhoneticTyping({ id }) {
  const lang = id.replace(/^english-to-|-typing$/g, ""), info = LANGS.find((l) => l.id === lang), { text, setText, box, put, at: cursor } = useBox(), [pos, setPos] = useState(0);
  // The English letters just before the cursor are the word being written.
  const word = /[A-Za-z~'-]*$/.exec(text.slice(0, pos))[0].replace(/^['-]+/, ""), list = useMemo(() => (word ? guesses(word, lang) : []), [word, lang]);
  const track = (e) => setPos(e.target.selectionStart);
  const change = (e) => {
    const el = e.target, at = el.selectionStart, head = el.value.slice(0, at), m = /([A-Za-z~'-]*[A-Za-z~])([^A-Za-z~'-]+)$/.exec(head);
    if (m && el.value.length > text.length) { const done = head.slice(0, m.index) + writeText(m[1], lang) + (m[2] === "." && !["tamil", "telugu", "kannada", "malayalam", "gujarati", "vietnamese"].includes(lang) ? (lang === "japanese" ? "。" : "।") : m[2]), tail = el.value.slice(at); cursor.current = done.length; setText(done + tail); setPos(done.length); return; }
    setText(el.value); setPos(at);
  };
  const choose = (w) => { const el = box.current; put((h) => `${h.slice(0, h.length - word.length)}${w} `); el?.focus(); setPos(pos - word.length + w.length + 1); };
  const tips = TIPS[lang] || INDIC_TIPS;
  return (
    <div className="grid gap-4">
      <textarea ref={box} className="input kb-text w-full resize-y" value={text} onChange={change} onSelect={track} placeholder={`Type with English letters: ${EXAMPLES[lang]}`} aria-label={`Type ${info.name} with English letters`} spellCheck={false} autoCapitalize="none" autoCorrect="off" autoComplete="off" />
      <div className="flex min-h-11 flex-wrap items-center gap-2" aria-live="polite">{list.length ? list.map((w, i) => <button key={w} type="button" className="pill text-lg" data-active={i === 0} onMouseDown={(e) => e.preventDefault()} onClick={() => choose(w)}>{w}</button>) : <span className="text-muted text-sm">Press space after a word to change it to {info.name}. Suggestions show here.</span>}</div>
      <Under text={text} name={lang} clear={() => { setText(""); setPos(0); }} />
      <div className="flex flex-wrap items-center gap-3"><button type="button" className="btn btn-soft btn-sm" onClick={() => { const t = writeText(EXAMPLES[lang], lang); setText(t); setPos(t.length); }}>Show an example</button><a className="qt-link text-sm" href={`/${lang}-keyboard`}>Open the {info.name} keyboard</a></div>
      <Panel title="How to write it"><ul className="grid gap-1.5 text-sm">{tips.map((t) => <li key={t}>{t}</li>)}</ul></Panel>
    </div>
  );
}

export function HindiToHinglish() {
  const [t, setT] = useState("नमस्ते! मेरा नाम रवि है। मैं जबलपुर में रहता हूँ और आज बहुत ख़ुश हूँ।"), [cap, setCap] = useState(true);
  const out = useMemo(() => { const h = hinglish(t); return cap ? h.replace(/(^|[.!?\n]\s*)([a-z])/g, (_, a, b) => a + b.toUpperCase()) : h; }, [t, cap]);
  return (
    <div className="grid gap-5">
      <Panel title="Hindi"><textarea className="input kb-text w-full resize-y" value={t} onChange={(e) => setT(e.target.value)} aria-label="Hindi text" /><p className="text-muted mt-2 text-sm">Need to type it first? <a className="qt-link" href="/english-to-hindi-typing">English to Hindi typing</a></p></Panel>
      <Panel title="In English letters" out><p className="kb-text break-words" aria-live="polite">{out}</p><div className="mt-3 flex flex-wrap items-center gap-3"><CopyButton text={out} /><Toggle checked={cap} onChange={setCap}>Capital at the start of a sentence</Toggle></div></Panel>
    </div>
  );
}

export function SymbolBoard({ id }) {
  const groups = SYMBOLS[id], names = Object.keys(groups), { text, setText, box, put } = useBox(), [open, setOpen] = useState("All"), [last, setLast] = useState([]);
  const key = (k) => { put((h) => h + k); setLast((l) => [k, ...l.filter((x) => x !== k)].slice(0, 12)); };
  const Row = ({ list }) => <div className="kb-chars" data-long={list.some((k) => k.length > 4 && /[A-Z₹$€£]/.test(k)) ? 1 : 0}>{list.map((k) => <button key={k} type="button" className="kb-key" title={[...k].map((c) => `U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")}`).join(" ")} onMouseDown={(e) => e.preventDefault()} onClick={() => key(k)}>{shown(k)}</button>)}</div>;
  return (
    <div className="grid gap-4">
      <textarea ref={box} className="input kb-text w-full resize-y" style={{ minHeight: "5.5rem" }} value={text} onChange={(e) => setText(e.target.value)} aria-label="Your text" placeholder="Press a sign to add it here, and type around it" />
      <Under text={text} name="signs" clear={() => setText("")} />
      <Segmented label="Group" value={open} onChange={setOpen} options={["All", ...names].map((n) => ({ value: n, label: n }))} />
      {last.length > 0 && <Panel title="Used just now"><Row list={last} /></Panel>}
      {names.filter((n) => open === "All" || n === open).map((n) => <Panel key={n} title={n}><Row list={[...new Set(groups[n].split(" "))]} /></Panel>)}
    </div>
  );
}
