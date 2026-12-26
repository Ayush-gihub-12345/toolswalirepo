"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { BrandMark } from "@/components/Logo";
import { ASK, CHOSEN, keepCookie, LANG, OK, readCookie } from "@/lib/consent";
import { say, SITE_LANGS, wordsOf } from "@/lib/site-lang";

// Changes the words around the tools to the chosen language, and keeps doing so as the page changes. Only whole phrases
// from the list are changed. Inside a tool only its buttons, labels and headings are, never what someone typed or got.
// React starts a page in parts, and text in a part it has not finished must stay as the server sent it: changing it early
// makes React draw that part again. A part is finished once its element is in the tree React holds as the current one.
function started(el) {
  const key = Object.keys(el).find((k) => k.startsWith("__reactFiber$")), path = [];
  for (let f = key && el[key]; f; f = f.return) path.push(f);
  let at = path.pop()?.stateNode?.current;
  while (at && path.length) {
    const next = path.pop();
    at = at.child;
    while (at && at !== next && at !== next.alternate) at = at.sibling;
  }
  return Boolean(at);
}

function translatePage(words) {
  const waiting = new Set();
  let timer = 0, tries = 0;
  const retry = () => { timer = 0; tries += 1; const now = [...waiting]; waiting.clear(); now.forEach((n) => { if (n.isConnected) one(n); }); };
  const changed = new Map(); // text node -> [English, shown]
  const skip = "script, style, textarea, input, select, code, pre, [contenteditable], [data-own-words]";
  const one = (node) => {
    const at = node.parentElement;
    if (!at || at.closest(skip) || (at.closest(".qt-panel") && !at.closest("button, label, h2, h3"))) return;
    const now = node.nodeValue, was = changed.get(node);
    if (was && was[1] === now) return;
    const next = say(words, now);
    if (next !== null && !started(at)) { waiting.add(node); if (!timer && tries < 120) timer = setTimeout(retry, 250); return; }
    if (next === null || next === now) { changed.delete(node); return; }
    changed.set(node, [now, next]);
    node.nodeValue = next;
  };
  const all = (root) => {
    if (root.nodeType === 3) { one(root); return; }
    if (root.nodeType !== 1) return;
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) one(walk.currentNode);
  };
  all(document.body);
  const watch = new MutationObserver((list) => {
    for (const m of list) { if (m.type === "characterData") one(m.target); else m.addedNodes.forEach(all); }
    for (const node of changed.keys()) if (!node.isConnected) changed.delete(node);
  });
  watch.observe(document.body, { childList: true, subtree: true, characterData: true });
  return () => { watch.disconnect(); clearTimeout(timer); for (const [node, [was, shown]] of changed) if (node.nodeValue === shown) node.nodeValue = was; };
}

/** Hindi (हिन्दी): the English name, then the language's own in brackets. */
const Name = ({ of: [code, own, english] }) => <>{english}{own !== english && <> (<span lang={code}>{own}</span>)</>}</>;

function LanguagePicker({ lang, near, onPick, t }) {
  const mine = SITE_LANGS.find((l) => l[0] === lang), local = lang === "en" ? SITE_LANGS.find((l) => l[0] === near) : mine;
  const [open, setOpen] = useState(false), [q, setQ] = useState("");
  const box = useRef(null), button = useRef(null), field = useRef(null);
  useEffect(() => { if (open) field.current?.focus(); }, [open]);
  const s = q.trim().toLowerCase(), found = SITE_LANGS.filter((l) => l.join(" ").toLowerCase().includes(s));
  const close = () => { setOpen(false); setQ(""); button.current?.focus(); };
  const pick = (code) => { onPick(code); close(); };
  // The arrow keys move through the list, Enter in the search takes the first one, Escape closes only the list.
  const keys = (e) => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.key === "Enter" && e.target === field.current) { e.preventDefault(); if (found[0]) pick(found[0][0]); return; }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const stops = [field.current, ...box.current.querySelectorAll("li button")], i = stops.indexOf(document.activeElement) + (e.key === "ArrowDown" ? 1 : -1);
    stops[Math.max(0, Math.min(stops.length - 1, i))]?.focus();
  };
  return (
    <div ref={box} className="relative" onBlur={(e) => { if (open && e.relatedTarget && !box.current.contains(e.relatedTarget)) setOpen(false); }}>
      <p id="wl-label" className="text-sm font-semibold">Language (<span lang={local[0]}>{local[3]}</span>)</p>
      <button ref={button} id="wl-pick" type="button" onClick={() => (open ? close() : setOpen(true))} aria-expanded={open} aria-labelledby="wl-label wl-pick" className="wl-pick">
        <Icon name="globe" size={18} aria-hidden /><span className="flex-1 text-start"><Name of={mine} /></span>
        <Icon name="chevronDown" size={16} aria-hidden className={open ? "rotate-180" : ""} />
      </button>
      {open && (
        <div className="wl-list" onKeyDown={keys}>
          <input ref={field} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search a language")} aria-label={t("Search a language")} autoComplete="off" />
          <ul>
            {found.map((l) => (
              <li key={l[0]}><button type="button" onClick={() => pick(l[0])} aria-pressed={l[0] === lang}><span><Name of={l} /></span>{l[0] === lang && <Icon name="check" size={16} aria-hidden />}</button></li>
            ))}
          </ul>
          <p aria-live="polite" className={found.length ? "sr-only" : "px-2 py-3 text-sm"}>{found.length ? "" : t("No language found")}</p>
        </div>
      )}
    </div>
  );
}

// The card a first-time visitor sees: their language, and yes or no to counting visits. The footer opens it again.
export default function Welcome() {
  const ref = useRef(null);
  const [lang, setLang] = useState("en"), [words, setWords] = useState(null), [open, setOpen] = useState(false);
  const [near, setNear] = useState("hi"); // whose word for "language" stands in the brackets while English is chosen
  useEffect(() => {
    const known = navigator.languages?.map((l) => l.slice(0, 2)).find((c) => c !== "en" && SITE_LANGS.some((l) => l[0] === c));
    if (known) setNear(known);
    const kept = readCookie(LANG);
    if (SITE_LANGS.some((l) => l[0] === kept)) setLang(kept);
    if (!readCookie(OK)) setOpen(true);
    const ask = () => setOpen(true);
    window.addEventListener(ASK, ask);
    return () => window.removeEventListener(ASK, ask);
  }, []);
  useEffect(() => {
    let on = true, undo = null;
    wordsOf(lang).then((w) => { if (!on) return; setWords(w); if (w.size) undo = translatePage(w); }).catch(() => {});
    return () => { on = false; undo?.(); };
  }, [lang]);
  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) { d.showModal(); document.documentElement.style.overflow = "hidden"; }
    if (!open && d.open) d.close();
    return () => { document.documentElement.style.overflow = ""; };
  }, [open]);
  const t = useMemo(() => (s) => words?.get(s) || s, [words]);
  const answer = (ok) => { keepCookie(OK, ok); keepCookie(LANG, lang); setOpen(false); window.dispatchEvent(new CustomEvent(CHOSEN, { detail: ok })); };
  return (
    <dialog ref={ref} data-own-words lang={words?.size ? lang : "en"} dir={lang === "ur" && words?.size ? "rtl" : "ltr"} aria-labelledby="wl-title" onCancel={(e) => { e.preventDefault(); answer(readCookie(OK) || "no"); }} className="wl">
      {open && (
        <>
          <BrandMark app="qubittools" size={46} />
          <h2 id="wl-title">{t("Welcome to QubitTools")}</h2>
          <p className="text-muted mb-4">{t("Choose your language to begin.")}</p>
          <LanguagePicker lang={lang} near={near} onPick={setLang} t={t} />
          <hr />
          <p className="text-muted mb-3 text-sm">{t("We use cookies to keep your settings and count visits.")}</p>
          <button type="button" onClick={() => answer("yes")} className="wl-yes">{t("Accept all")}</button>
          <button type="button" onClick={() => answer("no")} className="wl-no">{t("Only what is needed")}</button>
        </>
      )}
    </dialog>
  );
}

export function WelcomeButton({ className }) {
  return <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(ASK))}>Language and cookies</button>;
}
