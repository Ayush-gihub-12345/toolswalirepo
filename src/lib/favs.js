"use client";

// What a reader likes and saves in any app: anime, comics, tools, games, topics and thinkers. One list in this browser,
// carried to the account by SavedSync (lib/sync.js). An entry: { key, kind, href, title, image, sub, like, save, at };
// href has no language ("/anime/x"), so it opens in whatever language the reader is using.
import { useCallback, useEffect, useState } from "react";

export const FAVS_KEY = "bq:favs";
const EVENT = `${FAVS_KEY}-change`;
export const MAX_FAVS = 300;
export const KINDS = { anime: "Anime", comic: "Comics", tool: "Tools", game: "Games", topic: "Topics", thinker: "Thinkers", poem: "Poems", chapter: "Chapter reads" };

/** The list after switching `field` ("like" or "save") for one item. An item with neither is dropped. */
export function toggleFav(list, item, field, now = Date.now()) {
  const key = `${item.kind}:${item.href}`;
  const old = list.find((x) => x.key === key);
  const next = { kind: item.kind, href: item.href, title: item.title, image: item.image || null, sub: item.sub || null, like: !!old?.like, save: !!old?.save, key, at: now };
  next[field] = !old?.[field];
  const rest = list.filter((x) => x.key !== key);
  return next.like || next.save ? [next, ...rest].slice(0, MAX_FAVS) : rest;
}

export function readFavs() {
  try {
    const list = JSON.parse(localStorage.getItem(FAVS_KEY) || "[]");
    return Array.isArray(list) ? list.filter((x) => x?.key && x?.title && String(x.href || "").startsWith("/") && !String(x.href).startsWith("//")) : [];
  } catch {
    return [];
  }
}

export function writeFavs(list) {
  try {
    localStorage.setItem(FAVS_KEY, JSON.stringify(list));
  } catch {
    return; // storage off or full
  }
  window.dispatchEvent(new Event(EVENT));
}

/** null until read in the browser, so the server and the first paint agree. */
export function useFavs() {
  const [list, setList] = useState(null);
  useEffect(() => {
    const load = () => setList(readFavs());
    load();
    window.addEventListener(EVENT, load);
    window.addEventListener("storage", load);
    return () => { window.removeEventListener(EVENT, load); window.removeEventListener("storage", load); };
  }, []);
  const toggle = useCallback((item, field) => writeFavs(toggleFav(readFavs(), item, field)), []);
  return { list, toggle };
}
