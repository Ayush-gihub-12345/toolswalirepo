import { getCf } from "@/lib/cf/env";
import { HEADERS, readPublic } from "@/lib/admin/public";
import { forBrowser, siteSettings } from "@/lib/admin/site";

// GET /api/qubit/site: the owner's settings that change what a page shows. On Cloudflare worker.js answers this first.
export const dynamic = "force-dynamic";

export async function GET() {
  const { env } = await getCf();
  let text = "{}";
  try { if (env.DB) text = (await readPublic(env.DB)) ?? JSON.stringify(forBrowser(await siteSettings())); } catch { /* the defaults */ }
  return new Response(text, { headers: HEADERS });
}
