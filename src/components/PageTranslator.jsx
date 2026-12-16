"use client";

import { useEffect } from "react";
import { useLang } from "@/lib/useLang";
import { collect, apply, isEnglish, sentences, MAX_PIECE, SPELLED, attached, sayable, GIVE_UP } from "@/lib/translate-text";
import { translateMany } from "@/lib/translate-client";
import { transliterateTitle } from "@/lib/browserTransliterate";

// Whatever a page still shows in English, in the reader's language: text, button names, field hints. Names marked
// data-translit are spelled by sound instead. Only the words inside each node are changed, never the page's structure.
const PRIVATE = /\/(mindspace|admin)(\/|$)/; // a reader's own notes are not sent anywhere
const ATTRS = ["aria-label", "placeholder", "title", "alt"];

export default function PageTranslator() {
  const lang = useLang();
  useEffect(() => {
    if (lang === "en") return;
    let alive = true, timer = 0, sweep = 0, busy = false, again = false;
    const made = new Set(); // our own words, so they are not read as English again (Spanish, French…)

    const put = (item, out) => { if (apply(item, out)) made.add(out); };

    const pass = async () => {
      if (busy) { again = true; return; }
      busy = true;
      do {
        again = false;
        if (PRIVATE.test(window.location.pathname)) break;
        const items = collect(document.body, lang, (el) => attached(el, performance.now())).filter((i) => !made.has(i.text));
        const words = items.filter((i) => !i.translit);
        const chunk = async (part) => {
          const cut = part.map((x) => (x.text.length > MAX_PIECE ? sentences(x.text) : [x.text]));
          const out = await translateMany(cut.flat(), lang);
          let at = 0;
          part.forEach((item, k) => { put(item, out.slice(at, at + cut[k].length).join(" ")); at += cut[k].length; });
        };
        // Three lots at a time, so a long page fills quickly and from the top.
        for (let i = 0; i < words.length && alive; i += 150) await Promise.all([0, 50, 100].map((k) => words.slice(i + k, i + k + 50)).filter((x) => x.length).map(chunk));
        const spelled = items.filter((i) => i.translit);
        for (let i = 0; i < spelled.length && alive; i += 6) {
          await Promise.all(spelled.slice(i, i + 6).map(async (item) => {
            return put(item, SPELLED[lang]?.[item.text] || (await transliterateTitle(sayable(item.text), lang).catch(() => null)));
          }));
        }
        const title = document.title; // the name on the browser tab
        if (alive && isEnglish(title) && !made.has(title)) {
          const [out] = await translateMany([title], lang);
          if (out !== title && document.title === title) { made.add(out); document.title = out; }
        }
      } while (again && alive);
      busy = false;
    };

    const soon = () => { clearTimeout(timer); timer = setTimeout(pass, 250); };
    const observer = new MutationObserver(soon);
    const start = () => {
      observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
      soon();
      sweep = setTimeout(soon, Math.max(0, GIVE_UP + 500 - performance.now())); // what was left the first time
    };
    // Only after React has taken the page over, so it never finds different words from the ones it rendered. Covers
    // still arriving are not waited for beyond two seconds.
    let begun = false, late = 0;
    const begin = () => { if (!begun) { begun = true; timer = setTimeout(start, 300); } };
    if (document.readyState === "complete") begin();
    else { window.addEventListener("load", begin, { once: true }); late = setTimeout(begin, 2000); }
    return () => { alive = false; clearTimeout(timer); clearTimeout(late); clearTimeout(sweep); observer.disconnect(); window.removeEventListener("load", begin); };
  }, [lang]);
  return null;
}
