// A result as a link: the inputs and the answer are packed into the part of the address after "#", so opening the link
// is all it takes to see them. Works in the browser and in tests.
export const MARK = "#r=";
const LONGEST = 8000; // characters; longer links get cut by mail and chat apps
const MOST_TEXT = 60000;

const pipe = (bytes, by) => new Blob([bytes]).stream().pipeThrough(by);
const b64 = (bytes) => { let s = ""; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };

/** "#r=..." for these inputs and answer, or "" when they are too long for a link. */
export async function pack({ in: fields, out = "", ol = "" }) {
  const text = JSON.stringify([fields.map((f) => [f.l, f.v, f.k === "b" ? 1 : 0]), out, ol]);
  if (text.length > MOST_TEXT) return "";
  const zipped = new Uint8Array(await new Response(pipe(new TextEncoder().encode(text), new CompressionStream("deflate-raw"))).arrayBuffer());
  const s = MARK + b64(zipped);
  return s.length > LONGEST ? "" : s;
}

/** What a link holds, or null. Anyone can make a link, so every part is checked and cut to size. */
export async function unpack(hash) {
  if (typeof hash !== "string" || !hash.startsWith(MARK) || hash.length > LONGEST) return null;
  try {
    const bytes = Uint8Array.from(atob(hash.slice(MARK.length).replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    const reader = pipe(bytes, new DecompressionStream("deflate-raw")).getReader(), read = new TextDecoder();
    let text = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      text += read.decode(value, { stream: true });
      if (text.length > MOST_TEXT) { reader.cancel().catch(() => {}); return null; }
    }
    const [list, out, ol] = JSON.parse(text);
    const fields = list.slice(0, 80).filter((f) => Array.isArray(f) && typeof f[0] === "string" && typeof f[1] === "string").map(([l, v, b]) => ({ l, v, ...(b ? { k: "b" } : {}) }));
    return fields.length ? { in: fields, out: String(out || "").slice(0, 200), ol: String(ol || "").slice(0, 80) } : null;
  } catch { return null; }
}
