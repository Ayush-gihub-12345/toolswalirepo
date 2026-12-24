// What /api/qubit/history does once the route knows who is asking.
import { anyTool } from "../qubit-tools-all.js";
import { cleanEntry, skipTool } from "./rules.js";
import { deleteHistory, listHistory, saveHistory } from "./store.js";

export const MOST = 50; // calculations in one call

/** { status, body } for one call by the signed-in person `uid`. */
export async function historyCall({ method, body, db, uid }) {
  if (!db) return { status: 503, body: { error: "Your history cannot be reached right now. Try again in a moment." } };
  if (method === "GET") {
    const list = await listHistory(db, uid);
    // A tool that has since been taken away has no page to go back to.
    return { status: 200, body: { entries: list.flatMap((e) => { const t = anyTool(e.tool); return t ? [{ ...e, name: t.name, cat: t.cat }] : []; }) } };
  }
  if (method === "POST") {
    if (!Array.isArray(body?.entries) || body.entries.length > MOST) return { status: 400, body: { error: "That could not be read." } };
    const good = body.entries.map((e) => cleanEntry(e)).filter((e) => e && anyTool(e.tool) && !skipTool(e.tool));
    if (good.length) await saveHistory(db, uid, good);
    return { status: 200, body: { saved: good.length } };
  }
  if (body?.all !== true && !(typeof body?.id === "string" && body.id)) return { status: 400, body: { error: "Say which calculation to delete." } };
  await deleteHistory(db, uid, body.all === true ? null : body.id);
  return { status: 200, body: { ok: true } };
}
