// What the admin pages can ask for and change. The route checks who is asking (gate.js) before any of this runs.
import { anyTool, ALL_TOOLS } from "../qubit-tools-all";
import { THEMES } from "../theme-list";
import { changes } from "./settings";
import { clean, forBrowser, remember } from "./site";
import { activity, loadSettings, overview, saveSettings } from "./store";

const nameOf = (id) => anyTool(id)?.name || id;
const themeName = (id) => THEMES.find((t) => t.id === id)?.name || id;
const timed = async (work) => { const t = Date.now(); try { const said = await work(); return { ok: true, ms: Date.now() - t, ...said }; } catch (e) { return { ok: false, ms: Date.now() - t, why: e?.shown || "It did not answer." }; } };
const shown = (text) => Object.assign(new Error(text), { shown: text });

async function status(env) {
  const [database, youtube] = await Promise.all([
    timed(async () => { if (!env.DB) throw shown("No database is connected to this copy of the site."); await env.DB.prepare("SELECT 1 AS ok").first(); }),
    timed(async () => {
      const key = env.YOUTUBE_API_KEY || process.env.YOUTUBE_API_KEY;
      if (!key) throw shown("The key is missing. Add YOUTUBE_API_KEY in Cloudflare.");
      // The cheapest question there is: 1 of the 10,000 units a day.
      const r = await fetch(`https://www.googleapis.com/youtube/v3/i18nLanguages?part=id&key=${encodeURIComponent(key)}`, { signal: AbortSignal.timeout(8000) });
      if (r.ok) return;
      const why = JSON.stringify(await r.json().catch(() => ""));
      throw shown(/quota|rateLimit/i.test(why) ? "Today's lookups are used up. They start again at midnight Pacific time." : `Google refused the key (error ${r.status}).`);
    }),
  ]);
  return { database, youtube, tools: ALL_TOOLS.length, copy: process.env.NEXT_PUBLIC_APP_ENV === "dev" ? "Test site" : process.env.NODE_ENV === "development" ? "This computer" : "Live site" };
}

const KEYS = ["popular", "announcement", "maintenance", "theme", "currency"];

/** { status, body } for one admin call. `who` is the checked email address. */
export async function adminCall({ method, view, before, body, env, who }) {
  if (method === "GET" && view === "me") return { status: 200, body: { email: who } };
  if (method === "GET" && view === "status") return { status: 200, body: await status(env) };
  if (!env.DB) return { status: 503, body: { error: "The database is not connected, so nothing can be read or saved." } };

  if (method === "GET") {
    if (view === "overview") return { status: 200, body: await overview(env.DB) };
    if (view === "settings") return { status: 200, body: clean(await loadSettings(env.DB)) };
    if (view === "activity") return { status: 200, body: await activity(env.DB, Number.isSafeInteger(before) && before > 0 ? before : 0) };
    return { status: 404, body: { error: "There is nothing here." } };
  }

  // A change starts from what is saved now, not from what the page showed, so two open tabs do not undo each other.
  if (!body || typeof body !== "object") return { status: 400, body: { error: "That change could not be read." } };
  const now = clean(await loadSettings(env.DB)), wanted = { ...now };
  for (const k of KEYS) if (k in body) wanted[k] = body[k];
  if (body.tool) {
    if (!anyTool(body.tool)) return { status: 400, body: { error: "There is no such tool." } };
    wanted.off = body.on === false ? [...now.off, body.tool] : now.off.filter((x) => x !== body.tool);
  }
  const next = clean(wanted);
  if (body.announcement?.on === true && !next.announcement.on) return { status: 400, body: { error: "Write the announcement first, then show it." } };
  if (body.announcement?.link && !next.announcement.link) return { status: 400, body: { error: "The link must be a page here, such as /pdf, or start with https://." } };
  const what = changes(now, next, nameOf, themeName);
  if (what.length) await saveSettings(env.DB, next, who, what, Date.now(), forBrowser(next));
  remember(next);
  return { status: 200, body: { settings: next, changed: what } };
}
