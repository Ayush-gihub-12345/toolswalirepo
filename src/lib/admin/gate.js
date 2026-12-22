// Who may use the admin pages: people signed in with an email address that is on the list in the Cloudflare setting
// ADMIN_EMAILS, and that Google or an email link has confirmed is theirs. Asked again on every single call. Server only.
import { FIREBASE_PROJECT } from "../firebase-project.js";
import { readIdToken } from "./token.js";

export const adminEmails = (env) => String(env?.ADMIN_EMAILS || "").toLowerCase().split(/[\s,;]+/).filter((x) => /^[^@]+@[^@]+\.[^@]+$/.test(x));

/** { ok: true, email } or { ok: false, reason: "signed-out" | "not-set-up" | "not-confirmed" | "not-admin" }. */
export async function whoIs(request, env, options = {}) {
  const token = /^Bearer (.+)$/.exec(request.headers.get("authorization") || "")?.[1];
  const claims = token ? await readIdToken(token, { project: FIREBASE_PROJECT, ...options }) : null;
  if (!claims) return { ok: false, reason: "signed-out" };
  const list = adminEmails(env);
  if (!list.length) return { ok: false, reason: "not-set-up" };
  const email = String(claims.email || "").toLowerCase();
  if (!email || !list.includes(email)) return { ok: false, reason: "not-admin" };
  // An address anyone could have typed in at sign-up proves nothing until it is confirmed.
  if (claims.email_verified !== true) return { ok: false, reason: "not-confirmed" };
  return { ok: true, email };
}
