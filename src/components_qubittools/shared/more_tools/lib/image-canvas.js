// Browser-only canvas helpers for the image tools. Pure maths lives in image-ops.js.
import { extForMime } from './image-ops.js';

export function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

export function loadImageFromUrl(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('This file could not be read as an image.'));
    img.src = url;
  });
}

/** Decode a File into { file, url, img, width, height }. The caller revokes `url` when done. */
export async function loadImageFile(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImageFromUrl(url);
    return { file, url, img, width: img.naturalWidth, height: img.naturalHeight, name: file.name || 'image', size: file.size, type: file.type };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

/** Encode a canvas. JPEG has no transparency, so it is flattened onto white first. */
export function canvasToBlob(canvas, mime = 'image/png', quality = 0.92) {
  let source = canvas;
  if (mime === 'image/jpeg' || mime === 'image/bmp') {
    source = makeCanvas(canvas.width, canvas.height);
    const ctx = source.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, source.width, source.height);
    ctx.drawImage(canvas, 0, 0);
  }
  return new Promise((resolve, reject) => {
    source.toBlob((blob) => {
      if (!blob || (blob.type && blob.type !== mime)) reject(new Error(`This browser cannot save ${extForMime(mime).toUpperCase()} files.`));
      else resolve(blob);
    }, mime, quality);
  });
}

export async function canvasToFile(canvas, name, mime = 'image/png', quality = 0.92) {
  const blob = await canvasToBlob(canvas, mime, quality);
  return new File([blob], name, { type: blob.type || mime });
}

/** Whether the browser can actually encode a format (some cannot save WebP or BMP). */
export async function canEncode(mime) {
  try {
    const blob = await canvasToBlob(makeCanvas(2, 2), mime, 0.8);
    return blob.type === mime;
  } catch {
    return false;
  }
}

export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Draw `img` scaled to w x h, optionally cropping the source rectangle first. */
export function drawScaled(img, w, h, crop = null, { smooth = true } = {}) {
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = smooth;
  ctx.imageSmoothingQuality = 'high';
  if (crop) ctx.drawImage(img, crop.x ?? crop.sx, crop.y ?? crop.sy, crop.w ?? crop.sw, crop.h ?? crop.sh, 0, 0, canvas.width, canvas.height);
  else ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** Full-size copy of an image on a canvas. */
export function imageToCanvas(img) {
  return drawScaled(img, img.naturalWidth || img.width, img.naturalHeight || img.height);
}

/** A colourful built-in picture so every tool can be tried without a file. `plainBackground` gives a white backdrop. */
export function makeSampleCanvas({ width = 1200, height = 800, plainBackground = false, label = 'Sample picture' } = {}) {
  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (plainBackground) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  } else {
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#1e3a8a');
    sky.addColorStop(0.55, '#f472b6');
    sky.addColorStop(1, '#fbbf24');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(width * 0.72, height * 0.3, height * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(0, height);
  ctx.lineTo(width * 0.2, height * 0.55);
  ctx.lineTo(width * 0.38, height * 0.78);
  ctx.lineTo(width * 0.58, height * 0.48);
  ctx.lineTo(width * 0.82, height * 0.8);
  ctx.lineTo(width, height * 0.62);
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(width * 0.08, height * 0.82, width * 0.2, height * 0.08);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(width * 0.32, height * 0.82, width * 0.2, height * 0.08);
  ctx.fillStyle = '#3b82f6';
  ctx.fillRect(width * 0.56, height * 0.82, width * 0.2, height * 0.08);
  ctx.fillStyle = plainBackground ? '#0f172a' : '#ffffff';
  ctx.font = `800 ${Math.round(height * 0.09)}px system-ui, sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText(label, width * 0.06, height * 0.2);
  return canvas;
}

export function getImageData(canvas) {
  return canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, canvas.width, canvas.height);
}

function shapePath(ctx, x, y, w, h, shape, radius) {
  ctx.beginPath();
  if (shape === 'circle') {
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  } else if (shape === 'rounded') {
    const r = (Math.min(w, h) * Math.min(50, Math.max(0, radius || 0))) / 100;
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  } else {
    ctx.rect(x, y, w, h);
  }
}

/**
 * Shape, frame and background a picture: crop, make it square (padded with a colour or a blurred copy), clip to a circle
 * or rounded corners, add a border, padding and a background fill. `source` is an image or a canvas.
 * Options: { crop, shape: 'none'|'circle'|'rounded', radius (percent), border (px), borderColor, padding (px),
 * bg ('' for transparent), square: false|'blur'|'color', squareColor, maxSize (longest side of the picture part) }.
 */
export function renderShape(source, o = {}) {
  const sw = source.naturalWidth || source.width;
  const sh = source.naturalHeight || source.height;
  const crop = o.crop || { x: 0, y: 0, w: sw, h: sh };
  const scale = o.maxSize > 0 ? Math.min(1, o.maxSize / Math.max(crop.w, crop.h)) : 1;
  const iw = Math.max(1, Math.round(crop.w * scale));
  const ih = Math.max(1, Math.round(crop.h * scale));
  const side = o.square ? Math.max(iw, ih) : 0;
  const innerW = side || iw;
  const innerH = side || ih;
  const border = Math.max(0, Math.round(o.border || 0));
  const pad = Math.max(0, Math.round(o.padding || 0));
  const canvas = makeCanvas(innerW + 2 * (border + pad), innerH + 2 * (border + pad));
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  if (o.bg) {
    ctx.fillStyle = o.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  if (border > 0) {
    ctx.fillStyle = o.borderColor || '#ffffff';
    shapePath(ctx, pad, pad, innerW + 2 * border, innerH + 2 * border, o.shape, o.radius);
    ctx.fill();
  }
  const ix = pad + border;
  const iy = pad + border;
  ctx.save();
  shapePath(ctx, ix, iy, innerW, innerH, o.shape, o.radius);
  ctx.clip();
  if (o.square) {
    if (o.square === 'blur') {
      const tiny = makeCanvas(24, 24);
      const tctx = tiny.getContext('2d');
      tctx.imageSmoothingQuality = 'high';
      const k = Math.max(24 / crop.w, 24 / crop.h);
      const cw = 24 / k;
      const ch = 24 / k;
      tctx.drawImage(source, crop.x + (crop.w - cw) / 2, crop.y + (crop.h - ch) / 2, cw, ch, 0, 0, 24, 24);
      ctx.drawImage(tiny, ix, iy, innerW, innerH);
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fillRect(ix, iy, innerW, innerH);
    } else {
      ctx.fillStyle = o.squareColor || '#ffffff';
      ctx.fillRect(ix, iy, innerW, innerH);
    }
    ctx.drawImage(source, crop.x, crop.y, crop.w, crop.h, ix + (innerW - iw) / 2, iy + (innerH - ih) / 2, iw, ih);
  } else {
    ctx.drawImage(source, crop.x, crop.y, crop.w, crop.h, ix, iy, innerW, innerH);
  }
  ctx.restore();
  return canvas;
}
