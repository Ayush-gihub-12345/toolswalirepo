// A small RAR (version 5) holding files as they are, only so that "Load example" has something to open.
import { crc32 } from "./zip.js";
import { join } from "./files.js";

const vint = (n) => { const out = []; do { out.push((n % 128) | (n >= 128 ? 128 : 0)); n = Math.floor(n / 128); } while (n); return out; };
const le = (n) => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
function header(body) {
  const sized = Uint8Array.from([...vint(body.length), ...body]);
  return join([Uint8Array.from(le(crc32(sized))), sized]);
}
export function makeRar(files) {
  const enc = new TextEncoder();
  return join([
    Uint8Array.from([0x52, 0x61, 0x72, 0x21, 0x1a, 0x07, 0x01, 0x00]),
    header([1, 0, 0]),
    ...files.flatMap((f) => {
      const name = enc.encode(f.name);
      return [header([2, 2, ...vint(f.data.length), 4, ...vint(f.data.length), 32, ...le(crc32(f.data)), 0, 0, ...vint(name.length), ...name]), f.data];
    }),
    header([5, 0, 0]),
  ]);
}
