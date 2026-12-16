"use client";

// Carries the browser-only saved things (src/lib/sync.js) to the reader's account and back: on sign-in, when the tab
// comes back or is left, and shortly after something is saved. Signed-out readers cost nothing.
import { useEffect } from "react";
import { authFetch } from "@/lib/authFetch";
import { getFirebaseAuth } from "@/lib/firebase";
import { SYNC_KEYS, planSync } from "@/lib/sync";

const META = "bq:sync";

async function runSync(user) {
  const res = await authFetch("/api/sync", { cache: "no-store" }, user);
  if (!res.ok) return;
  const { values } = await res.json();
  const local = {};
  for (const key of Object.keys(SYNC_KEYS)) local[key] = localStorage.getItem(key) ?? undefined;
  let meta = null;
  try { meta = JSON.parse(localStorage.getItem(META) || "null"); } catch { /* start again */ }
  const plan = planSync(local, values || {}, meta, user.uid);
  if (Object.keys(plan.push).length) {
    const put = await authFetch("/api/sync", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ values: plan.push }) }, user);
    if (!put.ok) return; // not recorded as synced, so it is sent again next time
  }
  for (const [key, value] of Object.entries(plan.apply)) {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    window.dispatchEvent(new Event(`${key}-change`)); // open lists redraw
  }
  localStorage.setItem(META, JSON.stringify(plan.meta));
}

export default function SavedSync() {
  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    let running = false, again = false, timer = null, last = 0;
    const sync = async () => {
      const user = auth.currentUser;
      if (!user) return;
      if (running) { again = true; return; }
      running = true;
      last = Date.now();
      try { await runSync(user); } catch { /* offline: next time */ }
      running = false;
      if (again) { again = false; soon(); }
    };
    const soon = () => { clearTimeout(timer); timer = setTimeout(sync, 3000); };
    const onVisibility = () => { if (document.visibilityState === "hidden" || Date.now() - last > 15_000) sync(); };
    const events = Object.keys(SYNC_KEYS).map((k) => `${k}-change`);
    const off = auth.onAuthStateChanged((u) => { if (u) sync(); });
    events.forEach((e) => window.addEventListener(e, soon));
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      off(); clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, soon));
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);
  return null;
}
