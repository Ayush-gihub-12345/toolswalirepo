import { getCf } from "@/lib/cf/env";
import { reply, sameOrigin } from "@/lib/qubit-server";

// POST /api/qubit/turn  ->  { iceServers: [...] }  short-lived relay (TURN) credentials for the QubitTools "Send files" tool.
// The long-term key stays here: TURN_KEY_ID and TURN_KEY_API_TOKEN are Cloudflare secrets (or .dev.vars locally).
// Nothing is stored; each call mints credentials that expire after an hour. Without the secrets it answers 503 and the
// page falls back to direct (STUN-only) connections.
export const dynamic = "force-dynamic";

const TTL_SECONDS = 3600;
export async function POST(request) {
  if (!sameOrigin(request)) return reply({ error: "forbidden" }, 403);
  const { env } = await getCf();
  const keyId = env.TURN_KEY_ID || process.env.TURN_KEY_ID;
  const token = env.TURN_KEY_API_TOKEN || process.env.TURN_KEY_API_TOKEN;
  if (!keyId || !token) return reply({ error: "not_configured" }, 503);
  try {
    const res = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${encodeURIComponent(keyId)}/credentials/generate-ice-servers`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ ttl: TTL_SECONDS }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return reply({ error: "relay_unavailable" }, 502);
    const data = await res.json();
    return reply({ iceServers: data?.iceServers ?? [] });
  } catch {
    return reply({ error: "relay_unavailable" }, 502);
  }
}
