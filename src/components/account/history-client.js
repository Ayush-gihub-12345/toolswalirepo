"use client";

// The history in the browser. A calculation is first written to a list here. For a signed-in person that list is only a
// waiting room: `flush` moves it to their account. Someone who signs in later brings what they made before along.
import { useCallback, useEffect, useState } from "react";
import { authFetch } from "@/lib/authFetch";
import { getFirebaseAuth } from "@/lib/firebase";
import { addEntry, cleanEntry } from "@/lib/history/rules";

const KEY = "qt:history", OFF = "qt:history-off", AGAIN = "qt:again", EVENT = "qt:history-change";
const tell = () => window.dispatchEvent(new Event(EVENT));

const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v.filter((e) => e?.id && e.tool && Array.isArray(e.in)) : []; } catch { return []; } };
function write(list) {
  // A full browser store: keep the newest half rather than nothing.
  for (let l = list; ; l = l.slice(0, Math.floor(l.length / 2))) {
    try { localStorage.setItem(KEY, JSON.stringify(l)); break; } catch { if (l.length < 2) break; }
  }
  tell();
}
const who = () => getFirebaseAuth()?.currentUser || null;
const mine = (e, uid) => !e.u || e.u === uid; // an entry waiting for another account is never shown or sent

export const isPaused = () => { try { return localStorage.getItem(OFF) === "1"; } catch { return false; } };
export const setPaused = (on) => { try { if (on) localStorage.setItem(OFF, "1"); else localStorage.removeItem(OFF); } catch { /* storage off */ } tell(); };

/** Keeps a calculation. `replaces` is the id of the one it corrects. Returns its id. */
export function keep(raw, { name, cat }, replaces) {
  const e = cleanEntry(raw);
  if (!e || isPaused()) return "";
  const uid = who()?.uid;
  write(addEntry(read().filter((x) => x.id !== replaces), { ...e, name, cat, ...(uid ? { u: uid } : {}) }));
  return e.id;
}

let running = null;
/** Moves what is waiting to the signed-in person's account. Offline, it stays and goes next time. */
export function flush(user = who()) {
  if (!user) return Promise.resolve();
  return (running ||= (async () => {
    for (;;) {
      const batch = read().filter((e) => mine(e, user.uid)).slice(0, 50);
      if (!batch.length) return;
      const r = await authFetch("/api/qubit/history", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ entries: batch }) }, user);
      if (!r.ok) return;
      const sent = new Map(batch.map((e) => [e.id, e.at]));
      write(read().filter((e) => sent.get(e.id) !== e.at));
    }
  })().catch(() => {}).finally(() => { running = null; }));
}

async function ask(method, body, user) {
  let r;
  try { r = await authFetch("/api/qubit/history", { method, cache: "no-store", ...(body ? { headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : {}) }, user); } catch { throw new Error("Your history could not be reached. Check your connection and try again."); }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || "Something went wrong. Try again in a moment.");
  return data;
}

/** The person's calculations, newest first (null while loading), and what can be done with them. */
export function useHistory({ user, ready }) {
  const [entries, setEntries] = useState(null);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    if (!ready) return;
    setError("");
    if (!user) { setEntries(read().filter((e) => mine(e, ""))); return; }
    try { await flush(user); setEntries((await ask("GET", null, user)).entries); } catch (e) { setError(e.message); }
  }, [user, ready]);
  useEffect(() => {
    load();
    if (user) return undefined;
    window.addEventListener(EVENT, load); window.addEventListener("storage", load);
    return () => { window.removeEventListener(EVENT, load); window.removeEventListener("storage", load); };
  }, [load, user]);
  const remove = async (id) => {
    if (user) await ask("DELETE", { id }, user);
    write(read().filter((e) => e.id !== id || !mine(e, user?.uid)));
    setEntries((l) => l && l.filter((e) => e.id !== id));
  };
  const clear = async () => {
    if (user) await ask("DELETE", { all: true }, user);
    write(read().filter((e) => !mine(e, user?.uid)));
    setEntries([]);
  };
  return { entries, error, reload: load, remove, clear };
}

/** "Use again": the tool's page picks the values up when it opens. */
export const openAgain = (entry) => { try { sessionStorage.setItem(AGAIN, JSON.stringify(entry)); } catch { /* the tool simply opens */ } };
export function takeAgain(tool) {
  try { const e = JSON.parse(sessionStorage.getItem(AGAIN) || "null"); sessionStorage.removeItem(AGAIN); return e?.tool === tool ? e : null; } catch { return null; }
}
