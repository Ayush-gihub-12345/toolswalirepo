import { getCf } from "@/lib/cf/env";
import { clientKey, reply, sameOrigin } from "@/lib/qubit-server";
import { allow } from "@/lib/qubit/rooms";
import { DNS_TYPES, DNS_TYPE_CODES, cleanHostname, reverseName } from "@/lib/qubit/net";

// POST /api/qubit/dns  { name, type }  ->  { status, answers: [{ name, type, ttl, data }], authenticated }
// Browsers cannot make DNS queries, so this route asks Cloudflare's public resolver (1.1.1.1, DNS-over-HTTPS) for the
// visitor. The name they typed is sent to that resolver; nothing is stored here.
export const dynamic = "force-dynamic";

const hits = new Map();
const STATUS = { 0: "OK", 1: "Format error", 2: "Server failure", 3: "Name does not exist", 4: "Not implemented", 5: "Refused" };

export async function POST(request) {
  if (!sameOrigin(request)) return reply({ error: "forbidden" }, 403);
  let body;
  try {
    const text = await request.text();
    if (text.length > 2000) return reply({ error: "too_big" }, 413);
    body = JSON.parse(text);
  } catch {
    return reply({ error: "bad_request" }, 400);
  }
  const type = String(body?.type || "A").toUpperCase();
  if (!DNS_TYPES.includes(type)) return reply({ error: "bad_type" }, 400);
  // A reverse lookup (PTR) accepts an IP address and turns it into the .arpa name first.
  const rawName = String(body?.name || "").trim();
  const name = type === "PTR" && reverseName(rawName) ? reverseName(rawName) : cleanHostname(rawName);
  if (!name) return reply({ error: "bad_name" }, 400);
  if (!allow(hits, clientKey(request, (await getCf()).env), 40, 60 * 1000)) return reply({ error: "slow_down" }, 429);
  try {
    const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`;
    const res = await fetch(url, { headers: { accept: "application/dns-json" }, signal: AbortSignal.timeout(5000) });
    if (!res.ok) return reply({ error: "resolver_unavailable" }, 502);
    const data = await res.json();
    const answers = (data.Answer || []).slice(0, 50).map((a) => ({ name: String(a.name || ""), type: DNS_TYPE_CODES[a.type] || String(a.type), ttl: Number(a.TTL) || 0, data: String(a.data ?? "") }));
    return reply({ name, type, status: STATUS[data.Status] ?? `Status ${data.Status}`, code: data.Status, authenticated: Boolean(data.AD), answers });
  } catch {
    return reply({ error: "resolver_unavailable" }, 502);
  }
}
