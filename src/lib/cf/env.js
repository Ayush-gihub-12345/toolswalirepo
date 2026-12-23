import { getCloudflareContext } from "@opennextjs/cloudflare";
import { localDb } from "./local-db";

const LOCAL = process.env.NODE_ENV === "development";
let once = null; // a built site on your own computer (QT_LOCAL): one local runtime for all requests, not a new one for each
let noRuntime = false; // local only: the Cloudflare runtime did not start, so it is not asked again on every request

/**
 * Resolve the Cloudflare env/ctx/cf for the current request.
 * Never throws: outside a Workers runtime (plain `next build`, tests) it returns
 * { env: {}, ctx: null, cf: null } so callers can degrade gracefully.
 * On a developer's own computer without that runtime, env holds process.env and a local database.
 * @returns {Promise<{ env: Record<string, any>, ctx: any, cf: any }>}
 */
export async function getCf() {
  if (!noRuntime) {
    try {
      const { env, ctx, cf } = await (process.env.QT_LOCAL ? (once ||= getCloudflareContext({ async: true })) : getCloudflareContext({ async: true }));
      return { env: env || {}, ctx: ctx || null, cf: cf || null };
    } catch {
      if (!LOCAL) return { env: {}, ctx: null, cf: null };
      noRuntime = true;
    }
  }
  return { env: { ...process.env, DB: localDb() }, ctx: null, cf: null };
}

/** Optional binding accessor — returns null when the binding is absent. */
export function optional(env, name) {
  const b = env && env[name];
  return b || null;
}

/** Run a promise after the response without blocking it (no-op wrapper offline). */
export function defer(ctx, promise) {
  const p = Promise.resolve(promise).catch(() => {});
  if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(p);
  return p;
}
