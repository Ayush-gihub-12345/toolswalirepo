// The settings every page reads. Kept in memory for a few seconds, so a busy site asks the database rarely and a change
// shows within half a minute. When the database cannot be read, the site runs on its own defaults. Server only.
import { cache } from "react";
import { getCf } from "../cf/env";
import { anyTool } from "../qubit-tools-all";
import { THEMES } from "../theme-list";
import { cleanSettings } from "./settings";
import { loadSettings } from "./store";

const KEEP_MS = 20_000;
const kinds = { isTool: (id) => !!anyTool(id), isTheme: (id) => THEMES.some((t) => t.id === id) };
let memory = null; // { at, value }

export const clean = (raw) => cleanSettings(raw, kinds);
export const remember = (value) => { memory = { at: Date.now(), value }; };

/** The part of the settings the browser needs, with the popular tools as they are drawn. */
export function forBrowser(s) {
  const offIn = {};
  for (const id of s.off) { const c = anyTool(id).cat; offIn[c] = (offIn[c] || 0) + 1; }
  const popular = s.popular.filter((id) => !s.off.includes(id)).map(anyTool).filter(Boolean).map(({ id, name, about, icon, tone, cat }) => ({ id, name, about, icon, tone, cat }));
  return { off: s.off, offIn, popular, theme: s.theme, currency: s.currency, announcement: s.announcement, noteId: noteId(s.announcement), maintenance: s.maintenance };
}

/** A short name for this exact announcement, so closing it does not hide the next one. */
export function noteId({ text, link, tone }) {
  let h = 5381;
  for (const c of `${text}|${link}|${tone}`) h = ((h * 33) ^ c.codePointAt(0)) >>> 0;
  return h.toString(36);
}

export const siteSettings = cache(async () => {
  if (process.env.QT_READY) return clean(null); // making the ready-made pages: they show the defaults
  if (memory && Date.now() - memory.at < KEEP_MS) return memory.value;
  let raw = null;
  try {
    const { env } = await getCf();
    if (env.DB) raw = await Promise.race([loadSettings(env.DB), new Promise((_, no) => setTimeout(() => no(new Error("slow")), 1500))]);
  } catch {
    if (memory) { memory.at = Date.now(); return memory.value; } // keep the last good ones
  }
  remember(clean(raw));
  return memory.value;
});
