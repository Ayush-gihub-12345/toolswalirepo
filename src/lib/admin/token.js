// Checks the sign-in token (a Firebase ID token) a browser sends: signed by Google, for our project, and still valid.
// Nothing the browser says about itself is trusted; only what this returns is. Server only.
const KEYS_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const SKEW = 60; // seconds two clocks may differ

let known = { keys: [], until: 0, asked: 0 };

/** Google's public keys. They change every few weeks, so they are kept only for as long as Google says. */
async function googleKeys(kid, now) {
  const fresh = now < known.until && known.keys.some((k) => k.kid === kid);
  // A key we have not seen asks Google again, but at most every ten seconds, so made-up tokens cannot cause a flood.
  if (!fresh && (now >= known.until || now - known.asked > 10_000)) {
    known.asked = now;
    const r = await fetch(KEYS_URL, { signal: AbortSignal.timeout(5000) });
    if (!r.ok) throw new Error(`sign-in keys: ${r.status}`);
    const age = Number(/max-age=(\d+)/.exec(r.headers.get("cache-control") || "")?.[1] || 3600);
    known = { keys: (await r.json()).keys || [], until: now + age * 1000, asked: now };
  }
  return known.keys;
}

const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const json = (s) => JSON.parse(new TextDecoder().decode(bytes(s)));

/** What the token says (sub, email, email_verified, ...), or null when any check fails. */
export async function readIdToken(token, { project, now = Date.now(), getKeys = googleKeys }) {
  const parts = String(token || "").split(".");
  if (parts.length !== 3 || token.length > 5000) return null;
  let head, claims, signature;
  try { head = json(parts[0]); claims = json(parts[1]); signature = bytes(parts[2]); } catch { return null; }
  if (head?.alg !== "RS256" || typeof head.kid !== "string") return null;

  const s = now / 1000;
  if (claims?.aud !== project || claims.iss !== `https://securetoken.google.com/${project}`) return null;
  if (!(claims.exp > s) || !(claims.iat <= s + SKEW) || !(claims.auth_time <= s + SKEW)) return null;
  if (typeof claims.sub !== "string" || !claims.sub) return null;

  const jwk = (await getKeys(head.kid, now)).find((k) => k.kid === head.kid);
  if (!jwk) return null;
  const rsa = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
  const key = await crypto.subtle.importKey("jwk", { kty: jwk.kty, n: jwk.n, e: jwk.e }, rsa, false, ["verify"]);
  return (await crypto.subtle.verify(rsa.name, key, signature, new TextEncoder().encode(`${parts[0]}.${parts[1]}`))) ? claims : null;
}
