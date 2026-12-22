import { getCf } from "@/lib/cf/env";
import { clientKey, reply } from "@/lib/qubit-server";
import { allow } from "@/lib/qubit/rooms";
import { readJson } from "@/lib/qubit/own-site";
import { whoIs } from "@/lib/admin/gate";
import { adminCall } from "@/lib/admin/api";

// GET /api/qubit/admin?view=me|overview|settings|status|activity   POST /api/qubit/admin  { a change to the settings }
// Every call carries the sign-in token and is checked on its own; what the page shows or hides is never relied on.
export const dynamic = "force-dynamic";

const hits = new Map();
const WHY = {
  "signed-out": [401, "Sign in to continue."],
  "not-set-up": [403, "No admin is set up yet. Add your email address to ADMIN_EMAILS in Cloudflare."],
  "not-confirmed": [403, "This email address has not been confirmed yet. Confirm it, then sign in again."],
  "not-admin": [403, "This account cannot open the admin pages."],
};

async function handle(request, method) {
  const { env } = await getCf();
  if (!allow(hits, clientKey(request, env), 120, 60 * 1000)) return reply({ error: "Too many requests. Wait a minute and try again." }, 429);
  try {
    const who = await whoIs(request, env);
    if (!who.ok) return reply({ reason: who.reason, error: WHY[who.reason][1] }, WHY[who.reason][0]);
    const q = new URL(request.url).searchParams;
    const r = await adminCall({ method, view: q.get("view"), before: Number(q.get("before")), body: method === "POST" ? await readJson(request, 200_000) : null, env, who: who.email });
    return reply(r.body, r.status);
  } catch (e) {
    console.error("admin", e?.message || e);
    return reply({ error: "Something went wrong on the server. Try again in a moment." }, 500);
  }
}

export const GET = (request) => handle(request, "GET");
export const POST = (request) => handle(request, "POST");
