import { getCf } from "@/lib/cf/env";
import { clientKey, reply, sameOrigin } from "@/lib/qubit-server";
import { allow, closeRoom, createRoom, joinRoom, over, pollRoom, postAnswer } from "@/lib/qubit/rooms";

// POST /api/qubit/room  { action, ... }  The meeting point for the QubitTools "Send files" tool.
// The browsers upload connection details that are already locked with the sender's 6-digit code; this route only holds
// those locked blobs for ten minutes, keyed by a hash of the code. Files never come here.
//   create { room, offer }          -> { token }        sender parks the locked offer
//   join   { room }                 -> { offer, joinToken }   receiver picks it up (one receiver only)
//   answer { room, joinToken, answer }  -> { ok }       receiver parks the locked reply
//   poll   { room, token }          -> { joined, answer, expiresAt }   sender checks for the reply
//   close  { room, token }          -> { ok }
export const dynamic = "force-dynamic";

const creates = new Map();
const misses = new Map();
const MAX_BODY = 30000;

export async function POST(request) {
  if (!sameOrigin(request)) return reply({ error: "forbidden" }, 403);
  let body;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return reply({ error: "too_big" }, 413);
    body = JSON.parse(text);
  } catch {
    return reply({ error: "bad_request" }, 400);
  }
  const { env } = await getCf();
  const db = env.DB;
  if (!db) return reply({ error: "unavailable" }, 503);
  const who = clientKey(request, env);
  try {
    switch (body?.action) {
      case "create": {
        if (!allow(creates, who, 30, 10 * 60 * 1000)) return reply({ error: "slow_down" }, 429);
        const r = await createRoom(db, body);
        if (r.error === "taken") return reply({ error: "taken" }, 409);
        if (r.error) return reply({ error: "bad_request" }, 400);
        return reply({ token: r.token });
      }
      case "join": {
        // Wrong, used or expired codes all look the same; after 20 misses in ten minutes this visitor is paused.
        if (over(misses, who, 20, 10 * 60 * 1000)) return reply({ error: "slow_down" }, 429);
        const r = await joinRoom(db, body);
        if (!r) {
          allow(misses, who, 20, 10 * 60 * 1000);
          return reply({ error: "not_found" }, 404);
        }
        return reply(r);
      }
      case "answer":
        return (await postAnswer(db, body)) ? reply({ ok: true }) : reply({ error: "not_found" }, 404);
      case "poll": {
        const r = await pollRoom(db, body);
        return r ? reply(r) : reply({ error: "not_found" }, 404);
      }
      case "close":
        await closeRoom(db, body);
        return reply({ ok: true });
      default:
        return reply({ error: "bad_request" }, 400);
    }
  } catch {
    return reply({ error: "unavailable" }, 503);
  }
}
