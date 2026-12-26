// Pure image helpers (no DOM): dimensions maths, pixel filters, palette, EXIF, ICO and collage layout.
// Everything here works on plain numbers, typed arrays and ArrayBuffers so it can be unit-tested in Node.
// The browser-only canvas code lives in image-canvas.js.

export const MIME = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', bmp: 'image/bmp', gif: 'image/gif' };

export function formatBytes(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export function extForMime(mime) {
  return { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/bmp': 'bmp', 'image/gif': 'gif', 'image/x-icon': 'ico' }[mime] || 'png';
}

/** Downloads keep the uploaded name : "holiday.photo.HEIC" + ("jpg", "-small") is "holiday.photo-small.jpg". */
export function outputName(name, ext, suffix = '') {
  const base = String(name || 'image').replace(/\.[^./\\]+$/, '') || 'image';
  return `${base}${suffix}.${ext}`;
}

const gcd = (a, b) => (b ? gcd(b, a % b) : a);

/** 1920x1080 becomes 16:9. */
export function simplifyRatio(w, h) {
  const a = Math.round(w);
  const b = Math.round(h);
  if (!(a > 0 && b > 0)) return { w: 0, h: 0 };
  const d = gcd(a, b);
  return { w: a / d, h: b / d };
}

/** Fit inside a box, keeping the ratio. Never upscales unless `upscale` is true. */
export function fitDims(w, h, maxW, maxH, upscale = false) {
  if (!(w > 0 && h > 0)) return { w: 0, h: 0 };
  const limitW = maxW > 0 ? maxW : Infinity;
  const limitH = maxH > 0 ? maxH : Infinity;
  let scale = Math.min(limitW / w, limitH / h);
  if (!upscale) scale = Math.min(scale, 1);
  if (!Number.isFinite(scale)) scale = 1;
  return { w: Math.max(1, Math.round(w * scale)), h: Math.max(1, Math.round(h * scale)) };
}

export function scaleByPercent(w, h, percent) {
  const f = Math.max(0.01, Number(percent) / 100 || 1);
  return { w: Math.max(1, Math.round(w * f)), h: Math.max(1, Math.round(h * f)) };
}

/** Crop-to-fill: the part of the source that covers a target of the given size (focus 0 to 1). */
export function coverRect(srcW, srcH, dstW, dstH, fx = 0.5, fy = 0.5) {
  const scale = Math.max(dstW / srcW, dstH / srcH);
  const sw = Math.min(srcW, dstW / scale);
  const sh = Math.min(srcH, dstH / scale);
  return { sx: (srcW - sw) * fx, sy: (srcH - sh) * fy, sw, sh };
}

/** Fit-inside: where to draw the source inside a target so all of it shows. */
export function containRect(srcW, srcH, dstW, dstH) {
  const scale = Math.min(dstW / srcW, dstH / srcH);
  const dw = srcW * scale;
  const dh = srcH * scale;
  return { dx: (dstW - dw) / 2, dy: (dstH - dh) / 2, dw, dh };
}

/** Largest centred rectangle with the given aspect ratio. */
export function cropFromAspect(srcW, srcH, ratioW, ratioH) {
  if (!(ratioW > 0 && ratioH > 0)) return { x: 0, y: 0, w: srcW, h: srcH };
  const target = ratioW / ratioH;
  let w = srcW;
  let h = w / target;
  if (h > srcH) {
    h = srcH;
    w = h * target;
  }
  return { x: Math.round((srcW - w) / 2), y: Math.round((srcH - h) / 2), w: Math.round(w), h: Math.round(h) };
}

export function clampRect(rect, maxW, maxH) {
  const x = Math.min(Math.max(0, Math.round(rect.x)), Math.max(0, maxW - 1));
  const y = Math.min(Math.max(0, Math.round(rect.y)), Math.max(0, maxH - 1));
  const w = Math.min(Math.max(1, Math.round(rect.w)), maxW - x);
  const h = Math.min(Math.max(1, Math.round(rect.h)), maxH - y);
  return { x, y, w, h };
}

/**
 * Find the highest quality (0.05 to 1) whose encoded size is at most `targetBytes`.
 * `measure(quality)` returns the encoded size in bytes (sync or async). Sizes grow with quality, so this is a binary search.
 * Returns { quality, bytes, ok } where ok is false when even the lowest quality is too big.
 */
export async function searchQuality(measure, targetBytes, { min = 0.05, max = 1, steps = 8 } = {}) {
  const topBytes = await measure(max);
  if (topBytes <= targetBytes) return { quality: max, bytes: topBytes, ok: true };
  const lowBytes = await measure(min);
  if (lowBytes > targetBytes) return { quality: min, bytes: lowBytes, ok: false };
  let lo = min;
  let hi = max;
  let best = { quality: min, bytes: lowBytes, ok: true };
  for (let i = 0; i < steps; i++) {
    const mid = (lo + hi) / 2;
    const bytes = await measure(mid);
    if (bytes <= targetBytes) {
      best = { quality: mid, bytes, ok: true };
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return best;
}

// ---------------------------------------------------------------- colour

export const clamp255 = (v) => Math.max(0, Math.min(255, Math.round(v)));

export function rgbToHex(r, g, b) {
  return `#${[r, g, b].map((v) => clamp255(v).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

export function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex).trim());
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
}

export function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0;
  let s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

// ---------------------------------------------------------------- pixel filters (RGBA Uint8ClampedArray, in place)

export function grayscaleData(data, amount = 1) {
  for (let i = 0; i < data.length; i += 4) {
    const y = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
    data[i] += (y - data[i]) * amount;
    data[i + 1] += (y - data[i + 1]) * amount;
    data[i + 2] += (y - data[i + 2]) * amount;
  }
  return data;
}

export function sepiaData(data, amount = 1) {
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const tr = 0.393 * r + 0.769 * g + 0.189 * b;
    const tg = 0.349 * r + 0.686 * g + 0.168 * b;
    const tb = 0.272 * r + 0.534 * g + 0.131 * b;
    data[i] = r + (tr - r) * amount;
    data[i + 1] = g + (tg - g) * amount;
    data[i + 2] = b + (tb - b) * amount;
  }
  return data;
}

export function invertData(data) {
  for (let i = 0; i < data.length; i += 4) {
    data[i] = 255 - data[i];
    data[i + 1] = 255 - data[i + 1];
    data[i + 2] = 255 - data[i + 2];
  }
  return data;
}

/** brightness -100..100, contrast -100..100, saturation -100..100 (0 changes nothing). */
export function adjustData(data, { brightness = 0, contrast = 0, saturation = 0 } = {}) {
  const b = (brightness / 100) * 255;
  const c = contrast / 100;
  const factor = (259 * (c * 255 + 255)) / (255 * (259 - c * 255));
  const s = 1 + saturation / 100;
  for (let i = 0; i < data.length; i += 4) {
    let r = data[i] + b;
    let g = data[i + 1] + b;
    let bl = data[i + 2] + b;
    r = factor * (r - 128) + 128;
    g = factor * (g - 128) + 128;
    bl = factor * (bl - 128) + 128;
    const y = r * 0.299 + g * 0.587 + bl * 0.114;
    data[i] = clamp255(y + (r - y) * s);
    data[i + 1] = clamp255(y + (g - y) * s);
    data[i + 2] = clamp255(y + (bl - y) * s);
  }
  return data;
}

/** Make pixels near `color` transparent. `tolerance` 0 to 255 (distance in RGB), `feather` softens the edge. */
export function removeColorData(data, color, tolerance = 40, feather = 20) {
  const tol = Math.max(0, tolerance);
  for (let i = 0; i < data.length; i += 4) {
    const dr = data[i] - color.r;
    const dg = data[i + 1] - color.g;
    const db = data[i + 2] - color.b;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db) / Math.sqrt(3);
    if (dist <= tol) data[i + 3] = 0;
    else if (feather > 0 && dist < tol + feather) data[i + 3] = Math.round(data[i + 3] * ((dist - tol) / feather));
  }
  return data;
}

/** Replace each block inside `rect` with its average colour. */
export function pixelateData(data, width, height, rect, block = 12) {
  const x0 = Math.max(0, Math.floor(rect.x));
  const y0 = Math.max(0, Math.floor(rect.y));
  const x1 = Math.min(width, Math.ceil(rect.x + rect.w));
  const y1 = Math.min(height, Math.ceil(rect.y + rect.h));
  const size = Math.max(2, Math.round(block));
  for (let by = y0; by < y1; by += size) {
    for (let bx = x0; bx < x1; bx += size) {
      let r = 0;
      let g = 0;
      let b = 0;
      let n = 0;
      const ey = Math.min(by + size, y1);
      const ex = Math.min(bx + size, x1);
      for (let y = by; y < ey; y++) {
        for (let x = bx; x < ex; x++) {
          const i = (y * width + x) * 4;
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
          n++;
        }
      }
      if (!n) continue;
      r = Math.round(r / n);
      g = Math.round(g / n);
      b = Math.round(b / n);
      for (let y = by; y < ey; y++) {
        for (let x = bx; x < ex; x++) {
          const i = (y * width + x) * 4;
          data[i] = r;
          data[i + 1] = g;
          data[i + 2] = b;
        }
      }
    }
  }
  return data;
}

/** Box blur of a rectangle (three passes approximates a Gaussian). */
export function blurData(data, width, height, rect, radius = 8) {
  const x0 = Math.max(0, Math.floor(rect.x));
  const y0 = Math.max(0, Math.floor(rect.y));
  const w = Math.min(width, Math.ceil(rect.x + rect.w)) - x0;
  const h = Math.min(height, Math.ceil(rect.y + rect.h)) - y0;
  const r = Math.max(1, Math.round(radius));
  if (w < 1 || h < 1) return data;
  const buf = new Float32Array(w * h * 3);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = ((y0 + y) * width + x0 + x) * 4;
      const o = (y * w + x) * 3;
      buf[o] = data[i];
      buf[o + 1] = data[i + 1];
      buf[o + 2] = data[i + 2];
    }
  }
  const tmp = new Float32Array(buf.length);
  const pass = (src, dst, horizontal) => {
    const len = horizontal ? w : h;
    const lines = horizontal ? h : w;
    for (let line = 0; line < lines; line++) {
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        let count = 0;
        const at = (k) => (horizontal ? (line * w + k) * 3 + c : (k * w + line) * 3 + c);
        for (let k = 0; k < Math.min(len, r); k++) {
          sum += src[at(k)];
          count++;
        }
        for (let k = 0; k < len; k++) {
          const add = k + r;
          const drop = k - r - 1;
          if (add < len) {
            sum += src[at(add)];
            count++;
          }
          if (drop >= 0) {
            sum -= src[at(drop)];
            count--;
          }
          dst[at(k)] = sum / count;
        }
      }
    }
  };
  let from = buf;
  let to = tmp;
  for (let p = 0; p < 3; p++) {
    pass(from, to, true);
    [from, to] = [to, from];
    pass(from, to, false);
    [from, to] = [to, from];
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = ((y0 + y) * width + x0 + x) * 4;
      const o = (y * w + x) * 3;
      data[i] = clamp255(from[o]);
      data[i + 1] = clamp255(from[o + 1]);
      data[i + 2] = clamp255(from[o + 2]);
    }
  }
  return data;
}

// ---------------------------------------------------------------- palette

/** Dominant colours by k-means (deterministic seeding). Returns [{ r, g, b, hex, share }] sorted by share. */
export function extractPalette(data, k = 6, maxSamples = 20000) {
  const total = data.length / 4;
  const step = Math.max(1, Math.floor(total / maxSamples));
  const pts = [];
  for (let p = 0; p < total; p += step) {
    const i = p * 4;
    if (data[i + 3] < 128) continue;
    pts.push([data[i], data[i + 1], data[i + 2]]);
  }
  if (!pts.length) return [];
  const count = Math.min(k, pts.length);
  // Seed by spreading over the brightness-sorted points.
  const sorted = [...pts].sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]));
  let centers = Array.from({ length: count }, (_, i) => [...sorted[Math.floor(((i + 0.5) * sorted.length) / count)]]);
  let assign = new Array(pts.length).fill(0);
  for (let iter = 0; iter < 12; iter++) {
    for (let p = 0; p < pts.length; p++) {
      let best = 0;
      let bestD = Infinity;
      for (let c = 0; c < count; c++) {
        const dr = pts[p][0] - centers[c][0];
        const dg = pts[p][1] - centers[c][1];
        const db = pts[p][2] - centers[c][2];
        const d = dr * dr + dg * dg + db * db;
        if (d < bestD) {
          bestD = d;
          best = c;
        }
      }
      assign[p] = best;
    }
    const sums = Array.from({ length: count }, () => [0, 0, 0, 0]);
    for (let p = 0; p < pts.length; p++) {
      const s = sums[assign[p]];
      s[0] += pts[p][0];
      s[1] += pts[p][1];
      s[2] += pts[p][2];
      s[3]++;
    }
    centers = centers.map((c, i) => (sums[i][3] ? [sums[i][0] / sums[i][3], sums[i][1] / sums[i][3], sums[i][2] / sums[i][3]] : c));
  }
  const sizes = new Array(count).fill(0);
  for (const a of assign) sizes[a]++;
  return centers
    .map((c, i) => ({ r: clamp255(c[0]), g: clamp255(c[1]), b: clamp255(c[2]), share: sizes[i] / pts.length }))
    .filter((c) => c.share > 0)
    .sort((a, b) => b.share - a.share)
    .map((c) => ({ ...c, hex: rgbToHex(c.r, c.g, c.b) }));
}

// ---------------------------------------------------------------- JPEG metadata

const TAGS = {
  0x010f: 'Make', 0x0110: 'Model', 0x0112: 'Orientation', 0x0131: 'Software', 0x0132: 'DateTime', 0x013b: 'Artist', 0x8298: 'Copyright',
  0x829a: 'ExposureTime', 0x829d: 'FNumber', 0x8827: 'ISO', 0x9003: 'DateTimeOriginal', 0x920a: 'FocalLength', 0xa433: 'LensMake', 0xa434: 'LensModel',
  0xa002: 'Width', 0xa003: 'Height',
};

/** Read basic EXIF tags and GPS from a JPEG. Returns { found, tags, gps } and never throws. */
export function parseExif(buffer) {
  const out = { found: false, tags: {}, gps: null };
  try {
    const view = new DataView(buffer);
    if (view.getUint16(0) !== 0xffd8) return out;
    let offset = 2;
    while (offset + 4 < view.byteLength) {
      if (view.getUint8(offset) !== 0xff) break;
      const marker = view.getUint8(offset + 1);
      if (marker === 0xda || marker === 0xd9) break;
      const length = view.getUint16(offset + 2);
      if (marker === 0xe1 && view.getUint32(offset + 4) === 0x45786966) {
        const tiff = offset + 10;
        const little = view.getUint16(tiff) === 0x4949;
        const u16 = (o) => view.getUint16(o, little);
        const u32 = (o) => view.getUint32(o, little);
        const typeSize = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1 };
        const readIfd = (ifdOffset) => {
          const entries = {};
          const n = u16(tiff + ifdOffset);
          for (let i = 0; i < n; i++) {
            const e = tiff + ifdOffset + 2 + i * 12;
            const tag = u16(e);
            const type = u16(e + 2);
            const count = u32(e + 4);
            const size = (typeSize[type] || 1) * count;
            const valueAt = size > 4 ? tiff + u32(e + 8) : e + 8;
            let value;
            if (type === 2) {
              let s = '';
              for (let k = 0; k < count - 1; k++) s += String.fromCharCode(view.getUint8(valueAt + k));
              value = s.trim();
            } else if (type === 3) {
              value = count === 1 ? u16(valueAt) : Array.from({ length: count }, (_, k) => u16(valueAt + k * 2));
            } else if (type === 4) {
              value = count === 1 ? u32(valueAt) : Array.from({ length: count }, (_, k) => u32(valueAt + k * 4));
            } else if (type === 5) {
              value = Array.from({ length: count }, (_, k) => {
                const d = u32(valueAt + k * 8 + 4);
                return d ? u32(valueAt + k * 8) / d : 0;
              });
              if (count === 1) value = value[0];
            } else value = undefined;
            entries[tag] = value;
          }
          return entries;
        };
        const ifd0 = readIfd(u32(tiff + 4));
        const named = {};
        const take = (entries) => {
          for (const [tag, value] of Object.entries(entries)) if (TAGS[tag] && value !== undefined) named[TAGS[tag]] = value;
        };
        take(ifd0);
        if (ifd0[0x8769]) take(readIfd(ifd0[0x8769]));
        if (ifd0[0x8825]) {
          const g = readIfd(ifd0[0x8825]);
          const toDeg = (v) => (Array.isArray(v) ? v[0] + v[1] / 60 + v[2] / 3600 : null);
          const lat = toDeg(g[2]);
          const lon = toDeg(g[4]);
          if (lat !== null && lon !== null) out.gps = { lat: (g[1] === 'S' ? -1 : 1) * lat, lon: (g[3] === 'W' ? -1 : 1) * lon };
        }
        out.tags = named;
        out.found = Object.keys(named).length > 0 || !!out.gps;
        return out;
      }
      offset += 2 + length;
    }
  } catch {
    /* a damaged or unusual file just reports no metadata */
  }
  return out;
}

/** Remove EXIF, XMP, IPTC and comment segments from a JPEG without re-encoding (the picture is untouched). */
export function stripJpegMetadata(bytes) {
  const src = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (src[0] !== 0xff || src[1] !== 0xd8) return src;
  const parts = [src.subarray(0, 2)];
  let i = 2;
  while (i + 4 <= src.length) {
    if (src[i] !== 0xff) break;
    const marker = src[i + 1];
    if (marker === 0xda) {
      parts.push(src.subarray(i));
      i = src.length;
      break;
    }
    const length = (src[i + 2] << 8) | src[i + 3];
    const drop = marker === 0xe1 || marker === 0xed || marker === 0xfe;
    if (!drop) parts.push(src.subarray(i, i + 2 + length));
    i += 2 + length;
  }
  const total = parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(total);
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

// ---------------------------------------------------------------- ICO

/** Build a .ico file from PNG images: [{ size, bytes }]. PNG-in-ICO is supported by every modern browser and OS. */
export function buildIco(images) {
  const list = images.filter((i) => i && i.bytes && i.size > 0);
  const headerSize = 6 + 16 * list.length;
  const total = headerSize + list.reduce((n, i) => n + i.bytes.length, 0);
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  view.setUint16(0, 0, true);
  view.setUint16(2, 1, true);
  view.setUint16(4, list.length, true);
  let offset = headerSize;
  list.forEach((img, idx) => {
    const e = 6 + idx * 16;
    out[e] = img.size >= 256 ? 0 : img.size;
    out[e + 1] = img.size >= 256 ? 0 : img.size;
    out[e + 2] = 0;
    out[e + 3] = 0;
    view.setUint16(e + 4, 1, true);
    view.setUint16(e + 6, 32, true);
    view.setUint32(e + 8, img.bytes.length, true);
    view.setUint32(e + 12, offset, true);
    out.set(img.bytes, offset);
    offset += img.bytes.length;
  });
  return out;
}

// ---------------------------------------------------------------- layouts

/** Equal rows by columns that fit `count` images: { cols, rows }. */
export function gridFor(count) {
  const n = Math.max(1, count);
  const cols = Math.ceil(Math.sqrt(n));
  return { cols, rows: Math.ceil(n / cols) };
}

/** Rectangles for a split grid (rows by cols) over a w by h image; the last row and column absorb rounding. */
export function splitGrid(w, h, rows, cols) {
  const r = Math.max(1, Math.round(rows));
  const c = Math.max(1, Math.round(cols));
  const rects = [];
  for (let y = 0; y < r; y++) {
    for (let x = 0; x < c; x++) {
      const x0 = Math.round((x * w) / c);
      const x1 = Math.round(((x + 1) * w) / c);
      const y0 = Math.round((y * h) / r);
      const y1 = Math.round(((y + 1) * h) / r);
      rects.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0, row: y, col: x });
    }
  }
  return rects;
}

/** Collage cells in pixels for `count` images on a canvas, with a gap and outer padding. */
export function collageCells(count, canvasW, canvasH, gap = 0, layout = 'grid') {
  const n = Math.max(1, count);
  const pad = gap;
  const innerW = canvasW - pad * 2;
  const innerH = canvasH - pad * 2;
  const cells = [];
  if (layout === 'row') {
    const w = (innerW - gap * (n - 1)) / n;
    for (let i = 0; i < n; i++) cells.push({ x: pad + i * (w + gap), y: pad, w, h: innerH });
  } else if (layout === 'column') {
    const h = (innerH - gap * (n - 1)) / n;
    for (let i = 0; i < n; i++) cells.push({ x: pad, y: pad + i * (h + gap), w: innerW, h });
  } else {
    const { cols, rows } = gridFor(n);
    const w = (innerW - gap * (cols - 1)) / cols;
    const h = (innerH - gap * (rows - 1)) / rows;
    for (let i = 0; i < n; i++) cells.push({ x: pad + (i % cols) * (w + gap), y: pad + Math.floor(i / cols) * (h + gap), w, h });
  }
  return cells;
}

// ---------------------------------------------------------------- sizes and dragging

export const mmToPx = (mm, dpi) => Math.round((Number(mm) / 25.4) * Number(dpi));
export const pxToMm = (px, dpi) => (Number(px) / Number(dpi)) * 25.4;

/**
 * The rectangle between a fixed corner (`anchor`) and the pointer, optionally held to a width/height `ratio`,
 * and kept inside `bounds` ({ w, h }). Used by the crop and draw overlays.
 */
export function rectFromDrag(anchor, point, ratio, bounds) {
  const sx = point.x < anchor.x ? -1 : 1;
  const sy = point.y < anchor.y ? -1 : 1;
  let w = Math.abs(point.x - anchor.x);
  let h = Math.abs(point.y - anchor.y);
  if (ratio > 0) {
    if (w / Math.max(h, 1e-9) > ratio) w = h * ratio;
    else h = w / ratio;
  }
  const maxW = sx > 0 ? bounds.w - anchor.x : anchor.x;
  const maxH = sy > 0 ? bounds.h - anchor.y : anchor.y;
  for (let pass = 0; pass < 2; pass++) {
    if (w > maxW) {
      w = maxW;
      if (ratio > 0) h = w / ratio;
    }
    if (h > maxH) {
      h = maxH;
      if (ratio > 0) w = h * ratio;
    }
  }
  return { x: sx > 0 ? anchor.x : anchor.x - w, y: sy > 0 ? anchor.y : anchor.y - h, w, h };
}

// ---------------------------------------------------------------- EXIF writing (used for the demo sample)

/**
 * Insert a small EXIF block (camera make and model, date, optional GPS) into a JPEG right after its start marker.
 * Only used to build a demonstration file so the metadata tool has something to show.
 */
export function injectExif(jpeg, { make = '', model = '', dateTime = '', lat = null, lon = null } = {}) {
  const src = jpeg instanceof Uint8Array ? jpeg : new Uint8Array(jpeg);
  const ascii = (s) => Uint8Array.from([...String(s)].map((c) => c.charCodeAt(0) & 127).concat(0));
  const strings = [[0x010f, make], [0x0110, model], [0x0132, dateTime]].filter(([, v]) => v).map(([tag, v]) => ({ tag, bytes: ascii(v) }));
  const hasGps = Number.isFinite(lat) && Number.isFinite(lon);
  const entryCount = strings.length + (hasGps ? 1 : 0);
  const ifd0Size = 2 + 12 * entryCount + 4;
  const dataStart = 8 + ifd0Size;
  const stringsSize = strings.reduce((n, s) => n + s.bytes.length, 0);
  const gpsOffset = dataStart + stringsSize;
  const gpsSize = hasGps ? 2 + 12 * 4 + 4 + 48 : 0;
  const tiff = new Uint8Array(dataStart + stringsSize + gpsSize);
  const v = new DataView(tiff.buffer);
  v.setUint16(0, 0x4949, true);
  v.setUint16(2, 42, true);
  v.setUint32(4, 8, true);
  v.setUint16(8, entryCount, true);
  let entry = 10;
  let cursor = dataStart;
  for (const s of strings) {
    v.setUint16(entry, s.tag, true);
    v.setUint16(entry + 2, 2, true);
    v.setUint32(entry + 4, s.bytes.length, true);
    v.setUint32(entry + 8, cursor, true);
    tiff.set(s.bytes, cursor);
    cursor += s.bytes.length;
    entry += 12;
  }
  if (hasGps) {
    v.setUint16(entry, 0x8825, true);
    v.setUint16(entry + 2, 4, true);
    v.setUint32(entry + 4, 1, true);
    v.setUint32(entry + 8, gpsOffset, true);
    v.setUint16(gpsOffset, 4, true);
    const ge = (i, tag, type, count) => {
      const o = gpsOffset + 2 + i * 12;
      v.setUint16(o, tag, true);
      v.setUint16(o + 2, type, true);
      v.setUint32(o + 4, count, true);
      return o + 8;
    };
    const dms = (value) => {
      const abs = Math.abs(value);
      const d = Math.floor(abs);
      const m = Math.floor((abs - d) * 60);
      const s = Math.round(((abs - d) * 60 - m) * 60 * 100);
      return [[d, 1], [m, 1], [s, 100]];
    };
    const ratData = gpsOffset + 2 + 48 + 4;
    tiff[ge(0, 1, 2, 2)] = (lat >= 0 ? 'N' : 'S').charCodeAt(0);
    v.setUint32(ge(1, 2, 5, 3), ratData, true);
    tiff[ge(2, 3, 2, 2)] = (lon >= 0 ? 'E' : 'W').charCodeAt(0);
    v.setUint32(ge(3, 4, 5, 3), ratData + 24, true);
    [...dms(lat), ...dms(lon)].forEach(([n, d], i) => {
      v.setUint32(ratData + i * 8, n, true);
      v.setUint32(ratData + i * 8 + 4, d, true);
    });
  }
  const payload = new Uint8Array(6 + tiff.length);
  payload.set([0x45, 0x78, 0x69, 0x66, 0, 0]);
  payload.set(tiff, 6);
  const segLen = payload.length + 2;
  const out = new Uint8Array(src.length + 4 + payload.length);
  out.set(src.subarray(0, 2), 0);
  out.set([0xff, 0xe1, segLen >> 8, segLen & 255], 2);
  out.set(payload, 6);
  out.set(src.subarray(2), 6 + payload.length);
  return out;
}

// ---------------------------------------------------------------- more pixel effects

/** Unsharp-style sharpen: amount 0 to 100. Works on a copy of the source so neighbours are not already sharpened. */
export function sharpenData(data, width, height, amount = 50) {
  const a = Math.max(0, amount) / 100;
  if (!a) return data;
  const src = new Uint8ClampedArray(data);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = (y * width + x) * 4;
      for (let c = 0; c < 3; c++) {
        const edge = 4 * src[i + c] - src[i - 4 + c] - src[i + 4 + c] - src[i - width * 4 + c] - src[i + width * 4 + c];
        data[i + c] = clamp255(src[i + c] + edge * a);
      }
    }
  }
  return data;
}

/** Warm (positive) or cool (negative) colour balance, -100 to 100. */
export function warmthData(data, amount = 0) {
  const shift = (amount / 100) * 40;
  if (!shift) return data;
  for (let i = 0; i < data.length; i += 4) {
    data[i] = clamp255(data[i] + shift);
    data[i + 2] = clamp255(data[i + 2] - shift);
  }
  return data;
}

// ---------------------------------------------------------------- ZIP and BMP writers (no libraries)

let crcTable = null;
export function crc32(bytes) {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

/** A stored (uncompressed) ZIP archive from [{ name, bytes }]. Images are already compressed, so storing is fine. Names must be unique. */
export function buildZip(entries, date = new Date()) {
  const enc = new TextEncoder();
  const dosTime = ((date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1)) & 0xffff;
  const dosDate = (((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()) & 0xffff;
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const entry of entries) {
    const name = enc.encode(entry.name);
    const bytes = entry.bytes instanceof Uint8Array ? entry.bytes : new Uint8Array(entry.bytes);
    const crc = crc32(bytes);
    const local = new Uint8Array(30 + name.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, bytes.length, true);
    lv.setUint32(22, bytes.length, true);
    lv.setUint16(26, name.length, true);
    local.set(name, 30);
    const central = new Uint8Array(46 + name.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, bytes.length, true);
    cv.setUint32(24, bytes.length, true);
    cv.setUint16(28, name.length, true);
    cv.setUint32(42, offset, true);
    central.set(name, 46);
    locals.push(local, bytes);
    centrals.push(central);
    offset += local.length + bytes.length;
  }
  const centralSize = centrals.reduce((n, c) => n + c.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  const parts = [...locals, ...centrals, end];
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

/** 32-bit BMP (with alpha) from RGBA pixels. Browsers cannot save BMP from a canvas, so it is written by hand. */
export function encodeBmp(rgba, width, height) {
  const rowBytes = width * 4;
  const header = 14 + 40;
  const out = new Uint8Array(header + rowBytes * height);
  const v = new DataView(out.buffer);
  out[0] = 0x42;
  out[1] = 0x4d;
  v.setUint32(2, out.length, true);
  v.setUint32(10, header, true);
  v.setUint32(14, 40, true);
  v.setInt32(18, width, true);
  v.setInt32(22, height, true);
  v.setUint16(26, 1, true);
  v.setUint16(28, 32, true);
  v.setUint32(34, rowBytes * height, true);
  for (let y = 0; y < height; y++) {
    const src = (height - 1 - y) * rowBytes;
    const dst = header + y * rowBytes;
    for (let x = 0; x < width; x++) {
      const s = src + x * 4;
      const d = dst + x * 4;
      out[d] = rgba[s + 2];
      out[d + 1] = rgba[s + 1];
      out[d + 2] = rgba[s];
      out[d + 3] = rgba[s + 3];
    }
  }
  return out;
}

// ---------------------------------------------------------------- facts the Pro image tools share with the home page

/** The converter hub accepts at most this many pictures at once. */
export const HUB_MAX_FILES = 60;
/** Output formats of the converter hub and the studio, in display form. A test checks the hub's list against its code. */
export const HUB_FORMATS = ['JPG', 'PNG', 'WebP', 'BMP', 'ICO', 'PDF'];
export const STUDIO_FORMATS = ['JPG', 'PNG', 'WebP'];
