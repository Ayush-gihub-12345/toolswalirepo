"use client";

// Keeps the reader signed in (or signed out) the same way on every BookQubit address. Mounted once in the root layout.
// The page-readable cookie bq_in holds the signed-in uid, or "out"; anonymous visitors have neither, so they cost no
// request at all.
import { useEffect } from "react";
import { signInWithCustomToken } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase";
import { shareSession } from "@/lib/sso-client";
import { STATE_COOKIE, readCookie } from "@/lib/sso";

export default function SsoSync() {
  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    let restored = false;
    let current = null; // the uid this page last saw
    let forced = false; // we signed this address out ourselves; do not sign the others out

    const adopt = async () => {
      try {
        const r = await fetch("/api/auth/sso", { cache: "no-store" });
        const { token } = await r.json();
        if (token) await signInWithCustomToken(auth, token);
      } catch { /* stays signed out here; the reader can sign in as usual */ }
    };

    // Only when the shared sign-in is switched on may its cookie end a session made here.
    const shared = () => fetch("/api/auth/sso", { cache: "no-store" }).then(async (r) => r.ok && (await r.json()).enabled !== false).catch(() => false);

    return auth.onAuthStateChanged(async (user) => {
      const state = decodeURIComponent(readCookie(document.cookie, STATE_COOKIE));
      const first = !restored;
      restored = true;
      const before = current;
      current = user?.uid || null;

      if (user) {
        // A session restored on this address that no longer matches the others (signed out, or another account).
        if (first && state && state !== user.uid && await shared()) {
          forced = true;
          await auth.signOut();
          return;
        }
        if (state !== user.uid) await shareSession(user);
        return;
      }
      if (forced) {
        forced = false;
        if (state && state !== "out") await adopt();
        return;
      }
      if (first && state && state !== "out") await adopt();
      else if (!first && before) await fetch("/api/auth/sso", { method: "DELETE" }).catch(() => {});
    });
  }, []);
  return null;
}
