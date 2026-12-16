export function formatBytes(n) {
  if (!Number.isFinite(n) || n < 0) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1048576) return `${(n / 1024).toFixed(n < 10240 ? 1 : 0)} KB`;
  return `${(n / 1048576).toFixed(n < 10485760 ? 2 : 1)} MB`;
}

// mode "percent": scale by `percent`; mode "pixels": use width/height (0 or empty = derive from the other when keepRatio).
export function targetSize(w, h, { mode = "percent", percent = 100, width = 0, height = 0, keepRatio = true } = {}) {
  let tw, th;
  if (mode === "percent") {
    tw = w * (percent / 100);
    th = h * (percent / 100);
  } else if (keepRatio) {
    if (width && height) { const s = Math.min(width / w, height / h); tw = w * s; th = h * s; }
    else if (width) { tw = width; th = (h * width) / w; }
    else if (height) { th = height; tw = (w * height) / h; }
    else { tw = w; th = h; }
  } else {
    tw = width || w;
    th = height || h;
  }
  return { width: Math.max(1, Math.round(tw)), height: Math.max(1, Math.round(th)) };
}

export const swapExt = (name, ext) => `${String(name || "file").replace(/\.[^.]+$/, "")}.${ext}`;
export const baseName = (name) => String(name || "file").replace(/\.[^.]+$/, "");
