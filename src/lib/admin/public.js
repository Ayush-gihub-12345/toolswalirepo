// What every visitor's browser may know about the owner's settings. Saved ready to send, so answering takes one read of
// the database and none of the site's code (worker.js).
export const HEADERS = { "Content-Type": "application/json", "Cache-Control": "public, max-age=60" };

/** The saved text, "{}" when nothing was ever changed, or null when it still has to be made from older settings. */
export async function readPublic(db) {
  try {
    const { results = [] } = await db.prepare("SELECT name, value FROM qt_settings WHERE name IN ('site', 'browser')").all();
    const of = (n) => results.find((r) => r.name === n)?.value;
    return of("browser") || (of("site") ? null : "{}");
  } catch (e) {
    if (/no such table/i.test(String(e?.message || e))) return "{}";
    throw e;
  }
}
