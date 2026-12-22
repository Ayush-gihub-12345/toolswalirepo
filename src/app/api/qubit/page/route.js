import { getCf } from "@/lib/cf/env";
import { clientKey, reply } from "@/lib/qubit-server";
import { allow } from "@/lib/qubit/rooms";
import { fromOwnSite, makeCache, readJson } from "@/lib/qubit/own-site";
import { openPage, publicUrl } from "@/lib/qubit/web-page";

// POST /api/qubit/page  { url, only }  ->  { url, status, hops, headers, type, ms, text, bytes }
// Opens one public web page for the SEO tools, as a browser may not read other sites. only: "status" leaves out the text.
export const dynamic = "force-dynamic";

const pages = new Map(), checks = new Map();
const cache = makeCache(60 * 1000, 20);
const UA = { "user-agent": "Mozilla/5.0 (compatible; QubitTools/1.0; page check asked for by a visitor)", accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", "accept-language": "en" };

export async function POST(request) {
  if (!fromOwnSite(request)) return reply({ error: "This check only works from the QubitTools site." }, 403);
  const body = await readJson(request, 4000), url = publicUrl(body?.url), only = body?.only === "status";
  if (!url) return reply({ error: "Enter the address of a public web page, such as example.com/page." }, 400);
  const { env } = await getCf(), who = clientKey(request, env);
  if (!(only ? allow(checks, who, 90, 60 * 1000) : allow(pages, who, 25, 60 * 1000))) return reply({ error: "That is a lot of checks in a short time. Wait a minute and try again." }, 429);
  const id = `${only} ${url.href}`, known = cache.get(id);
  if (known) return reply(known);
  try {
    let out = await openPage(url, { method: only ? "HEAD" : "GET", headers: UA });
    if (only && [403, 405, 501].includes(out.status)) out = await openPage(url, { body: false, headers: UA }); // some sites refuse HEAD
    cache.set(id, out);
    return reply(out);
  } catch (e) {
    return reply({ error: e?.name === "TimeoutError" ? "That site took too long to answer." : "That site could not be reached. Check the address." }, 502);
  }
}
