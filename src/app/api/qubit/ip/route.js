import { getCf } from "@/lib/cf/env";
import { clientKey, reply, sameOrigin, visitor } from "@/lib/qubit-server";

// GET /api/qubit/ip  ->  what this site can see about the visitor's own connection (their IP and the network's location).
// It is shown back to the visitor only. Nothing is stored or logged. Location comes from Cloudflare and is approximate.
export const dynamic = "force-dynamic";

export async function GET(request) {
  if (!sameOrigin(request)) return reply({ error: "forbidden" }, 403);
  const { cf, env } = await getCf();
  const v = visitor(request, cf, env);
  // clientKey is only a fallback so local development still shows something.
  return reply({ ...v, fallback: v.ip ? "" : clientKey(request, env) });
}
