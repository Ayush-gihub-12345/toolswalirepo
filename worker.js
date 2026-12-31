// The Worker's entry. Pages are ready-made files that Cloudflare sends without running any of this; what is left is the
// small server routes, old addresses, and the owner's settings, which every page asks for and which are answered here
// without starting the rest of the site.
import site from "./.open-next/worker.js";
import { HEADERS, readPublic } from "./src/lib/admin/public.js";

export default {
  async fetch(request, env, ctx) {
    if (request.method === "GET" && new URL(request.url).pathname === "/api/qubit/site" && env.DB) {
      try {
        const text = await readPublic(env.DB);
        if (text !== null) return new Response(text, { headers: HEADERS });
      } catch { return new Response("{}", { headers: { ...HEADERS, "Cache-Control": "no-store" } }); }
    }
    return site.fetch(request, env, ctx);
  },
};
