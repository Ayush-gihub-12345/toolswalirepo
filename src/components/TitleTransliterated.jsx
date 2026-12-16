"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/lib/useLang";
import { transliterateTitle } from "@/lib/browserTransliterate";
import { decodeEntities } from "@/lib/html-entities";

// Phonetic transliteration of an English proper noun — book title, author
// name, publisher name — into the visitor's script ("Atomic Habits" ->
// "एटॉमिक हैबिट्स" in Hindi), not a translation of meaning.
// Description/summary/key_points intentionally keep using the separate
// <Translated> component (real translation) — proper nouns are the
// exception, by design, because readers recognize an English name by how it
// sounds, not by a translated paraphrase of it.
//
// The `title` attribute (native browser tooltip) always carries the real
// English text. Phonetic transliteration of English is inherently
// approximate for some words (see browserTransliterate.js's header comment
// for why) — the tooltip is the safety net: hovering (or long-pressing on
// mobile) always shows the reader the actual name, so a rendering that looks
// off is never a dead end.
export default function TitleTransliterated({ text: raw, as: As = "span", className }) {
  const lang = useLang();
  const text = decodeEntities(raw);
  const [out, setOut] = useState(text);

  useEffect(() => {
    setOut(text);
    // Only English (Latin-letter) names are spelled out in another script; a Persian or Hindi title stays as written.
    if (!text || lang === "en" || !/[A-Za-z]/.test(text)) return;
    let alive = true;
    transliterateTitle(text, lang).then((t) => { if (alive) setOut(t); });
    return () => { alive = false; };
  }, [text, lang]);

  if (!text) return null;
  return <As className={className} data-no-translate="" title={out !== text ? text : undefined}>{out}</As>;
}
