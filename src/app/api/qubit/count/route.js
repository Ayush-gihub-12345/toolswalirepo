import { getCf, defer } from "@/lib/cf/env";
import { clientKey } from "@/lib/qubit-server";
import { allow } from "@/lib/qubit/rooms";
import { fromOwnSite, readJson } from "@/lib/qubit/own-site";
import { anyTool } from "@/lib/qubit-tools-all";
import { countMiss, countOpen, searchWords } from "@/lib/admin/store";

// POST /api/qubit/count  { open: "merge-pdf" } or { miss: "words that found nothing" }
// Adds one to a daily total. Nothing about the visitor is stored; the address is only used, in memory, to stop floods.
export const dynamic = "force-dynamic";

const hits = new Map();
const done = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });

export async function POST(request) {
  if (!fromOwnSite(request)) return new Response(null, { status: 403 });
  const body = await readJson(request, 300);
  const { env, ctx } = await getCf();
  if (!body || !env.DB || !allow(hits, clientKey(request, env), 40, 60 * 1000)) return done();
  const words = body.miss ? searchWords(body.miss) : "";
  if (typeof body.open === "string" && anyTool(body.open)) defer(ctx, countOpen(env.DB, body.open));
  else if (words) defer(ctx, countMiss(env.DB, words));
  return done();
}
