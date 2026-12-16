"use client";

import { authFetch } from "@/lib/authFetch";

const OFF = "bq:sso-off"; // shared sign-in is not set up here: stop asking for the rest of this visit

/**
 * Remember a signed-in reader for every BookQubit address. True when it was remembered. Never throws: sign-in itself
 * must not depend on it.
 */
export async function shareSession(user) {
  try {
    if (sessionStorage.getItem(OFF)) return false;
    const r = await authFetch("/api/auth/sso", { method: "POST" }, user);
    const { enabled } = await r.json();
    if (enabled === false) sessionStorage.setItem(OFF, "1");
    return r.ok && !!enabled;
  } catch {
    return false; // offline or storage off: the next visit tries again
  }
}
