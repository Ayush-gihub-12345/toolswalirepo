import { sameOrigin } from "@/lib/qubit-server";

// GET or HEAD /api/qubit/ping  ->  204 with no body. The Ping test and Speed test tools time how long this takes
// to measure the delay between the visitor and this site's nearest Cloudflare server.
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "no-store" };
export async function GET(request) {
  if (!sameOrigin(request)) return new Response(null, { status: 403, headers });
  return new Response(null, { status: 204, headers });
}
export const HEAD = GET;
