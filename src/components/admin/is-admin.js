"use client";

import { authFetch } from "@/lib/authFetch";

/** Whether to show the Admin link. Only a hint for the menu, asked once a visit; the server checks every admin call itself. */
export async function isAdmin(user) {
  const key = `qt:admin:${user.uid}`;
  try {
    const known = sessionStorage.getItem(key);
    if (known) return known === "yes";
    const r = await authFetch("/api/qubit/admin?view=me", { cache: "no-store" }, user);
    if (r.ok || r.status === 403) sessionStorage.setItem(key, r.ok ? "yes" : "no");
    return r.ok;
  } catch { return false; }
}
