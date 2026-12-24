import { getCf } from "@/lib/cf/env";
import { clientKey, reply } from "@/lib/qubit-server";
import { allow } from "@/lib/qubit/rooms";
import { readJson } from "@/lib/qubit/own-site";
import { readIdToken } from "@/lib/admin/token";
import { FIREBASE_PROJECT } from "@/lib/firebase-project";
import { historyCall } from "@/lib/history/api";

// A signed-in person's calculations. GET lists them, POST { entries } adds some, DELETE { id } or { all: true } removes.
// Who is asking comes only from the sign-in token, checked on every call.
export const dynamic = "force-dynamic";

const hits = new Map();

async function handle(request, method) {
  const { env } = await getCf();
  if (!allow(hits, clientKey(request, env), 90, 60 * 1000)) return reply({ error: "Too many requests. Wait a minute and try again." }, 429);
  try {
    const token = /^Bearer (.+)$/.exec(request.headers.get("authorization") || "")?.[1];
    const who = token && await readIdToken(token, { project: FIREBASE_PROJECT });
    if (!who) return reply({ error: "Sign in to see your history." }, 401);
    const r = await historyCall({ method, body: method === "GET" ? null : await readJson(request, 400_000), db: env.DB, uid: who.sub });
    return reply(r.body, r.status);
  } catch (e) {
    console.error("history", e?.message || e);
    return reply({ error: "Something went wrong. Try again in a moment." }, 500);
  }
}

export const GET = (request) => handle(request, "GET");
export const POST = (request) => handle(request, "POST");
export const DELETE = (request) => handle(request, "DELETE");
