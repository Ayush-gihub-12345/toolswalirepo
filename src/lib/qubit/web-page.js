// What the SEO tools' server route needs to open a web page for a visitor: which addresses it may open, and how far.
export const MAX_BYTES = 1_500_000, MAX_HOPS = 10;
const PRIVATE = /(^|\.)(localhost|local|internal|intranet|lan|home|corp|test|invalid|example|onion|home\.arpa)$/;

/** The address as a URL when it is a page on the public web, else null. Never an IP address, a port or a login. */
export function publicUrl(text) {
  let t = String(text ?? "").trim();
  if (!t || t.length > 2000) return null;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(t) || /^[\w.-]+:\d/.test(t)) t = `https://${t}`;
  let u; try { u = new URL(t); } catch { return null; }
  const host = u.hostname.toLowerCase().replace(/\.$/, "");
  if (!["http:", "https:"].includes(u.protocol) || u.port || u.username || u.password) return null;
  if (!host.includes(".") || host.includes(":") || /^[\d.]+$/.test(host) || !/\.[a-z][a-z0-9-]*$/.test(host) || PRIVATE.test(host)) return null;
  u.hash = "";
  return u;
}

/** Reads at most `max` bytes of an answer as text. */
export async function readText(res, max = MAX_BYTES) {
  if (!res.body) return { text: "", bytes: 0, cut: false };
  const reader = res.body.getReader(), parts = []; let bytes = 0, cut = false;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.length; parts.push(value);
    if (bytes >= max) { cut = true; await reader.cancel().catch(() => {}); break; }
  }
  const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0;
  for (const p of parts) { all.set(p, at); at += p.length; }
  const said = /charset=["']?([\w-]+)/i.exec(res.headers.get("content-type") || "")?.[1] || /<meta[^>]+charset=["']?([\w-]+)/i.exec(new TextDecoder("latin1").decode(all.slice(0, 2048)))?.[1] || "utf-8";
  let decoder; try { decoder = new TextDecoder(said); } catch { decoder = new TextDecoder(); }
  return { text: decoder.decode(all), bytes, cut };
}

/** Opens an address and follows its redirects one by one, checking each. `get` is fetch. */
export async function openPage(start, { method = "GET", body = true, get = fetch, headers = {}, timeout = 12000 } = {}) {
  const hops = [], signal = AbortSignal.timeout(timeout), t0 = Date.now(); let url = start;
  for (let i = 0; i <= MAX_HOPS; i++) {
    const res = await get(url.href, { method, redirect: "manual", signal, headers });
    const to = res.status >= 300 && res.status < 400 ? res.headers.get("location") : null;
    hops.push({ url: url.href, status: res.status, ...(to ? { to } : {}) });
    if (!to) {
      const type = res.headers.get("content-type") || "", isText = /text|xml|json|javascript|^$/i.test(type);
      const out = { url: url.href, status: res.status, hops, ms: Date.now() - t0, type, headers: Object.fromEntries(res.headers) };
      if (method === "GET" && body && isText) Object.assign(out, await readText(res)); else await res.body?.cancel?.().catch(() => {});
      return out;
    }
    await res.body?.cancel?.().catch(() => {});
    let next = null; try { next = publicUrl(new URL(to, url).href); } catch { /* not an address */ }
    if (!next) return { url: url.href, status: res.status, hops, ms: Date.now() - t0, stopped: "The next address in the chain cannot be opened from here." };
    if (hops.some((h) => h.url === next.href)) return { url: next.href, status: res.status, hops: [...hops, { url: next.href, status: 0 }], ms: Date.now() - t0, stopped: "This is a loop: the chain comes back to an address it has already been to." };
    url = next;
  }
  return { url: url.href, status: 0, hops, ms: Date.now() - t0, stopped: `Stopped after ${MAX_HOPS} redirects.` };
}
