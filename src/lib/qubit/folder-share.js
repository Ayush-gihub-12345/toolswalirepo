// Pure helpers for Folder share. The sender names every file, so the receiver must never trust a path as it arrives.
import { safeName } from "./p2p.js";

export const MAX_FILES = 20000;
const RESERVED = /^(con|prn|aux|nul|com\d|lpt\d)(\..*)?$/i;

/** A path from the other computer as safe folder and file names: no "..", no drive letters, no characters Windows refuses. */
export function cleanPath(path) {
  const parts = String(path).split(/[\\/]+/).map((x) => x.trim().replace(/[. ]+$/, "")).filter(Boolean).map((x) => safeName(x));
  return parts.slice(0, 32).map((x) => (RESERVED.test(x) ? `_${x}` : x));
}
/** "a.txt" → "a (2).txt" for the n-th try, so nothing already on the disk is overwritten. */
export function numbered(name, n) {
  if (n < 2) return name;
  const dot = name.lastIndexOf(".");
  return dot > 0 ? `${name.slice(0, dot)} (${n})${name.slice(dot)}` : `${name} (${n})`;
}
/** Splits a long list into messages small enough for a data channel. */
export function batches(items, limit = 8000) {
  const out = [[]];
  let size = 0;
  for (const item of items) {
    const n = JSON.stringify(item).length + 1;
    if (size + n > limit && out.at(-1).length) { out.push([]); size = 0; }
    out.at(-1).push(item);
    size += n;
  }
  return out;
}
