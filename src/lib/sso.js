// One sign-in across BookQubit's addresses (www, comic., anime., prasang. ...). Firebase keeps its session
// per address, so after signing in on one, /api/auth/sso sets a signed cookie on .bookqubit.com; another address
// swaps it for a Firebase custom token and signs in with it.
//
// Needs the secret FIREBASE_SERVICE_ACCOUNT (the service account JSON from the Firebase console). Without it everything
// here is switched off and each address signs in on its own, as before. Server only.

const enc = new TextEncoder();
export const SESSION_COOKIE = "bq_sso"; // HttpOnly: who, until when, and our signature
export const STATE_COOKIE = "bq_in"; // readable by the page: the signed-in uid, or "out"
export const SESSION_DAYS = 30;
const TOKEN_AUD = "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit";

const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64urlText = (s) => b64url(enc.encode(s));

export function serviceAccount(env) {
  const raw = env?.FIREBASE_SERVICE_ACCOUNT || process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) return null;
  try {
    const sa = JSON.parse(raw);
    return sa?.client_email && sa?.private_key ? sa : null;
  } catch {
    return null;
  }
}

/** The cookie's signing key comes from the service account key, so there is only one secret to set. */
async function hmacKey(sa) {
  const seed = await crypto.subtle.digest("SHA-256", enc.encode(`bq-sso:${sa.private_key}`));
  return crypto.subtle.importKey("raw", seed, { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

export async function makeSession(sa, uid, now = Date.now()) {
  const body = `${b64urlText(uid)}.${Math.floor(now / 1000) + SESSION_DAYS * 86400}`;
  return `${body}.${b64url(await crypto.subtle.sign("HMAC", await hmacKey(sa), enc.encode(body)))}`;
}

/** The uid of a valid, unexpired session cookie, else null. */
export async function readSession(sa, value, now = Date.now()) {
  const [id, exp, sig] = String(value || "").split(".");
  if (!id || !exp || !sig || !(Number(exp) * 1000 > now)) return null;
  const expected = b64url(await crypto.subtle.sign("HMAC", await hmacKey(sa), enc.encode(`${id}.${exp}`)));
  if (expected.length !== sig.length) return null;
  let diff = 0;
  for (let i = 0; i < sig.length; i++) diff |= sig.charCodeAt(i) ^ expected.charCodeAt(i);
  if (diff) return null;
  try {
    return atob(id.replace(/-/g, "+").replace(/_/g, "/"));
  } catch {
    return null;
  }
}

/** A Firebase custom token for this uid (RS256, one hour), which signInWithCustomToken accepts. */
export async function customToken(sa, uid, now = Date.now()) {
  const iat = Math.floor(now / 1000);
  const head = b64urlText(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64urlText(JSON.stringify({ iss: sa.client_email, sub: sa.client_email, aud: TOKEN_AUD, iat, exp: iat + 3600, uid }));
  const der = Uint8Array.from(atob(sa.private_key.replace(/-----[^-]+-----|\s+/g, "")), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, enc.encode(`${head}.${claims}`));
  return `${head}.${claims}.${b64url(sig)}`;
}

/** The two Set-Cookie headers for a session (value null = signed out). Shared by every *.bookqubit.com address. */
export function sessionCookies(host, uid, session) {
  const h = String(host || "").split(":")[0].toLowerCase();
  const domain = h === "bookqubit.com" || h.endsWith(".bookqubit.com") ? "; Domain=.bookqubit.com" : "";
  const secure = /localhost$|^127\./.test(h) ? "" : "; Secure";
  const base = `; Path=/; SameSite=Lax${secure}${domain}`;
  const age = SESSION_DAYS * 86400;
  return [
    session
      ? `${SESSION_COOKIE}=${session}; HttpOnly; Max-Age=${age}${base}`
      : `${SESSION_COOKIE}=; HttpOnly; Max-Age=0${base}`,
    `${STATE_COOKIE}=${session ? encodeURIComponent(uid) : "out"}; Max-Age=${age}${base}`,
  ];
}

export const readCookie = (header, name) => {
  const m = String(header || "").match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return m ? m[1] : "";
};

/** Where a sign-in may send the reader back to: a path here, or a page on one of our own addresses. Anything else: null. */
export function safeNext(next) {
  const s = String(next || "");
  if (/^\/(?![\/\\])/.test(s)) return s;
  try {
    const u = new URL(s);
    const ours = u.hostname === "bookqubit.com" || u.hostname.endsWith(".bookqubit.com");
    return u.protocol === "https:" && ours && !u.username && !u.port ? u.href : null;
  } catch {
    return null;
  }
}
