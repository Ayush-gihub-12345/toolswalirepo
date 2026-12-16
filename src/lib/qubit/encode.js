// Unicode-safe Base64 (btoa alone breaks on anything outside Latin-1).
export function b64Encode(text) {
  const bytes = new TextEncoder().encode(String(text ?? ""));
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
export function b64Decode(text) {
  const clean = String(text ?? "").replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  const padded = clean + "=".repeat((4 - (clean.length % 4)) % 4);
  let bin;
  try { bin = atob(padded); } catch { throw new Error("That is not valid Base64"); }
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  try { return new TextDecoder("utf-8", { fatal: true }).decode(bytes); }
  catch { throw new Error("Decoded to binary data, not text"); }
}
export const urlEncode = (s) => encodeURIComponent(String(s ?? ""));
export function urlDecode(s) {
  try { return decodeURIComponent(String(s ?? "").replace(/\+/g, " ")); } catch { throw new Error("That is not a valid encoded URL text"); }
}

// -> { ok: true, text } | { ok: false, error, line?, column? }
export function formatJson(text, indent = 2) {
  const src = String(text ?? "");
  if (!src.trim()) return { ok: false, error: "Paste some JSON first" };
  try {
    const value = JSON.parse(src);
    return { ok: true, text: JSON.stringify(value, null, indent === "tab" ? "\t" : indent) };
  } catch (e) {
    const raw = String(e.message || e);
    const pos = /position (\d+)/.exec(raw);
    const msg = raw.replace(/\s+at position \d+(\s*\(line \d+ column \d+\))?/, "");
    let line, column;
    if (pos) {
      const upto = src.slice(0, Number(pos[1]));
      line = upto.split("\n").length;
      column = upto.length - upto.lastIndexOf("\n");
    }
    return { ok: false, error: msg, line, column };
  }
}
export function minifyJson(text) {
  const r = formatJson(text, 0);
  return r.ok ? { ok: true, text: JSON.stringify(JSON.parse(text)) } : r;
}
