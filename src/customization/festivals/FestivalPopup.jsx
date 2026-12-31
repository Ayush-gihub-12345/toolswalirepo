"use client";

import { useEffect, useState } from "react";
import Link from "@/components/Link";
import BookCover from "@/components/BookCover";

// Once per festival per year, a popup greets the visitor and suggests five books for the occasion. The books come from
// the site's own search (/api/books), trying the festival's words in turn until five are found.
const SEEN_KEY = "bq-festival-popup-v1";
const INFO = {
  christmas: { hi: "Merry Christmas!", icon: "🎄", words: ["christmas", "santa", "winter"] },
  diwali: { hi: "Happy Diwali!", icon: "🪔", words: ["diwali", "india", "festival"] },
  eid: { hi: "Eid Mubarak!", icon: "🌙", words: ["eid", "ramadan", "islam"] },
  ramzan: { hi: "Ramzan Mubarak!", icon: "🏮", words: ["ramadan", "islam", "fasting"] },
  newyear: { hi: "Happy New Year!", icon: "🥳", words: ["new year", "resolutions", "habits"] },
  horror: { hi: "Spooky season!", icon: "🎃", words: ["horror", "ghost", "haunted"] },
};

async function findBooks(words, lang) {
  const got = [];
  const seen = new Set();
  for (const w of words) {
    if (got.length >= 5) break;
    try {
      const res = await fetch(`/api/books?q=${encodeURIComponent(w)}&perPage=8&lang=${encodeURIComponent(lang)}`);
      if (!res.ok) continue;
      const data = await res.json();
      for (const b of data.books || []) {
        if (b?.slug && !seen.has(b.slug) && got.length < 5) { seen.add(b.slug); got.push(b); }
      }
    } catch { /* offline or blocked: try the next word */ }
  }
  return got;
}

export default function FestivalPopup({ festival, showing }) {
  const [books, setBooks] = useState(null);
  const [open, setOpen] = useState(false);
  const id = showing && festival ? festival.id : null;
  const info = id ? INFO[id] : null;
  const lang = typeof document !== "undefined" ? document.documentElement.lang || "en" : "en";

  useEffect(() => {
    if (!id || !INFO[id]) { setOpen(false); return; }
    const mark = `${id}:${new Date().getFullYear()}`;
    try { if (localStorage.getItem(SEEN_KEY) === mark) return; } catch { /* private mode: show it */ }
    let alive = true;
    const timer = setTimeout(async () => {
      const found = await findBooks(INFO[id].words, document.documentElement.lang || "en");
      if (!alive || !found.length) return;
      setBooks(found);
      setOpen(true);
    }, 1500);
    return () => { alive = false; clearTimeout(timer); };
  }, [id]);

  const close = () => {
    setOpen(false);
    try { localStorage.setItem(SEEN_KEY, `${id}:${new Date().getFullYear()}`); } catch { /* nothing to save */ }
  };
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!open || !info || !books) return null;
  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={info.hi}>
      <button type="button" aria-label="Close" className="absolute inset-0 bg-black/55" onClick={close} />
      <div className="bq-fest-pop relative w-full max-w-2xl rounded-2xl bg-[var(--surface)] p-5 text-[var(--fg)] shadow-2xl sm:p-6">
        <button type="button" onClick={close} aria-label="Close" className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-[var(--surface-2)] text-lg leading-none">×</button>
        <p className="text-4xl leading-none" aria-hidden="true">{info.icon}</p>
        <h2 className="font-display mt-2 text-2xl font-bold sm:text-3xl">{info.hi}</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">Five books picked for the season.</p>
        <ul className="mt-4 flex gap-3 overflow-x-auto pb-2">
          {books.map((b) => (
            <li key={b.slug} className="w-28 shrink-0 sm:w-32">
              <Link href={`/${lang}/books/${encodeURIComponent(b.slug)}`} prefetch={false} onClick={close} className="block">
                <div className="cover relative aspect-[2/3] overflow-hidden rounded-lg">
                  <BookCover title={b.title} author={b.author} cover_url={b.cover_url} slug={b.slug} />
                </div>
                <p className="mt-2 line-clamp-2 text-xs font-semibold leading-snug">{b.title}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
