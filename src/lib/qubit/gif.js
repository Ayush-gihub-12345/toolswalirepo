// A small GIF89a writer: one 256 colour palette for the whole picture, LZW frames, endless loop.
/** The best palette of up to `max` colours for some RGBA pixels (median cut on 15-bit colours). */
export function gifPalette(samples, max = 256) {
  const count = new Map();
  for (const px of samples) for (let i = 0; i < px.length; i += 4) { const k = (px[i] >> 3) << 10 | (px[i + 1] >> 3) << 5 | px[i + 2] >> 3; count.set(k, (count.get(k) || 0) + 1); }
  const all = [...count].map(([k, n]) => [(k >> 10 & 31) * 8 + 4, (k >> 5 & 31) * 8 + 4, (k & 31) * 8 + 4, n]); if (!all.length) return [[0, 0, 0]];
  const box = (list) => { let best = 0, ch = 0; for (let c = 0; c < 3; c++) { let lo = 255, hi = 0; for (const p of list) { if (p[c] < lo) lo = p[c]; if (p[c] > hi) hi = p[c]; } if (hi - lo > best) { best = hi - lo; ch = c; } } return { list, ch, size: best * Math.log2(list.reduce((s, p) => s + p[3], 1) + 1) }; };
  const boxes = [box(all)];
  while (boxes.length < max) {
    let at = -1; boxes.forEach((b, i) => { if (b.size > 0 && b.list.length > 1 && (at < 0 || b.size > boxes[at].size)) at = i; }); if (at < 0) break;
    const { list, ch } = boxes[at]; list.sort((a, b) => a[ch] - b[ch]);
    const half = list.reduce((s, p) => s + p[3], 0) / 2; let cut = 0, sum = 0; while (cut < list.length - 1 && (sum += list[cut][3]) < half) cut++;
    cut = Math.max(1, Math.min(list.length - 1, cut)); boxes.splice(at, 1, box(list.slice(0, cut)), box(list.slice(cut)));
  }
  return boxes.map(({ list }) => { const n = list.reduce((s, p) => s + p[3], 0); return [0, 1, 2].map((c) => Math.round(list.reduce((s, p) => s + p[c] * p[3], 0) / n)); });
}
/** A function that turns RGBA pixels into palette places. */
export function gifMapper(palette) {
  const known = new Int16Array(32768).fill(-1);
  return (px) => { const out = new Uint8Array(px.length / 4); for (let i = 0, j = 0; i < px.length; i += 4, j++) { const r = px[i], g = px[i + 1], b = px[i + 2], k = (r >> 3) << 10 | (g >> 3) << 5 | b >> 3; if (known[k] < 0) { let best = Infinity; for (let p = 0; p < palette.length; p++) { const q = palette[p], d = (r - q[0]) ** 2 * 2 + (g - q[1]) ** 2 * 4 + (b - q[2]) ** 2; if (d < best) { best = d; known[k] = p; } } } out[j] = known[k]; } return out; };
}
export function lzw(pixels, min) {
  const out = [], clear = 1 << min, end = clear + 1; let size = min + 1, next = end + 1, bits = 0, held = 0, table = new Map();
  const put = (c) => { held |= c << bits; bits += size; while (bits >= 8) { out.push(held & 255); held >>>= 8; bits -= 8; } };
  put(clear); let cur = pixels[0];
  for (let i = 1; i < pixels.length; i++) {
    const p = pixels[i], k = cur << 8 | p, code = table.get(k);
    if (code !== undefined) { cur = code; continue; }
    put(cur);
    if (next === 4096) { put(clear); table = new Map(); next = end + 1; size = min + 1; } else { if (next >= 1 << size) size++; table.set(k, next++); }
    cur = p;
  }
  put(cur); put(end); if (bits) out.push(held & 255);
  return out;
}
/** frames: palette places for each frame. delay in hundredths of a second. Returns the parts of the file. */
export function gifFile(width, height, palette, frames, delay) {
  const depth = Math.max(1, Math.ceil(Math.log2(palette.length))), two = (n) => [n & 255, n >> 8 & 255], colours = new Uint8Array(3 << depth); palette.forEach((c, i) => colours.set(c, i * 3));
  const parts = [Uint8Array.from([71, 73, 70, 56, 57, 97, ...two(width), ...two(height), 0xf0 | depth - 1, 0, 0]), colours, Uint8Array.from([0x21, 0xff, 11, ...[..."NETSCAPE2.0"].map((c) => c.charCodeAt(0)), 3, 1, 0, 0, 0])];
  const min = Math.max(2, depth);
  for (const f of frames) {
    const data = lzw(f, min), blocks = []; for (let i = 0; i < data.length; i += 255) { const b = data.slice(i, i + 255); blocks.push(Uint8Array.from([b.length, ...b])); }
    parts.push(Uint8Array.from([0x21, 0xf9, 4, 4, ...two(delay), 0, 0, 0x2c, 0, 0, 0, 0, ...two(width), ...two(height), 0, min]), ...blocks, Uint8Array.of(0));
  }
  return [...parts, Uint8Array.of(0x3b)];
}
