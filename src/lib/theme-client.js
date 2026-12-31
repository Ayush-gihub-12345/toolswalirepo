// Browser side of theme switching. A theme change is applied instantly on the page (no wait for the server), saved in a
// cookie the server reads on the next request (shared by bookqubit.com and www.bookqubit.com) and in localStorage as a
// backup, then revealed with a sparkle sweep from the top-right corner to the bottom-left (skipped for reduced motion).

const COOKIE_AGE = 60 * 60 * 24 * 365;

/** "; domain=.bookqubit.com" on the real site, so the bare domain and www share one theme. */
function cookieDomain() {
  return /(^|\.)bookqubit\.com$/.test(location.hostname) ? "; domain=.bookqubit.com" : "";
}

/** Saves a cookie for the server and a localStorage copy that survives a lost cookie. */
export function writeThemeCookie(name, value) {
  const dom = cookieDomain();
  // Clear an older host-only copy first, so the browser never sends two different values.
  if (dom) document.cookie = `${name}=; path=/; max-age=0; samesite=lax`;
  document.cookie = `${name}=${value}; path=/; max-age=${COOKIE_AGE}; samesite=lax${dom}`;
  try { localStorage.setItem(`bq:${name}`, value); } catch { /* private mode */ }
}

/** The theme this visitor picked, or null. */
export const pickedTheme = () => {
  const c = /(?:^|; )theme=([^;]+)/.exec(document.cookie)?.[1];
  try { return c || localStorage.getItem("bq:theme"); } catch { return c || null; }
};

/** The owner's starting theme, for someone who has not picked one. Kept, so the next page opens in it at once. */
export function startWithTheme(id) {
  if (!id || pickedTheme()) return;
  try { localStorage.setItem("qt:start-theme", id); } catch { /* private mode */ }
  document.documentElement.dataset.theme = id === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : id;
}

/** Puts a visitor's own colours on the page and keeps them for the next page's first paint. */
export function applyCustomVars(vars) {
  const root = document.documentElement;
  root.dataset.theme = "custom";
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
  try { localStorage.setItem("bq:custom-vars", JSON.stringify(vars)); } catch { /* private mode */ }
}

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Gold sparkles riding the wave from the top-right corner to the bottom-left (about 1.4 s, then removed). */
export function sparkleSweep() {
  if (reducedMotion()) return;
  const W = innerWidth, H = innerHeight;
  const layer = document.createElement("div");
  layer.className = "bq-sparkles";
  layer.setAttribute("aria-hidden", "true");
  const count = Math.round(Math.min(46, Math.max(24, (W * H) / 26000)));
  for (let i = 0; i < count; i++) {
    const x = Math.random() * W, y = Math.random() * H;
    const along = ((W - x) + y) / (W + H); // 0 at the top-right corner, 1 at the bottom-left
    const s = document.createElement("span");
    s.className = i % 3 === 0 ? "bq-spark bq-spark-star" : "bq-spark";
    const size = 6 + Math.random() * 12;
    s.style.cssText = `left:${x}px;top:${y}px;--s:${size}px;animation-delay:${Math.round(along * 820)}ms;`;
    if (i % 3 === 0) s.textContent = "✦";
    layer.appendChild(s);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 1800);
}

/**
 * Applies a theme now. `theme` is one of the THEMES entries ({ id, bg, dark }).
 * "system" follows the device's light/dark setting.
 */
export function applyTheme(theme) {
  const id = theme.id;
  writeThemeCookie("theme", id);
  const resolved = id === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : id;
  const root = document.documentElement;
  const swap = () => {
    root.dataset.theme = resolved;
    if (id !== "custom") root.style.cssText = root.style.cssText.replace(/--[\w-]+:[^;]+;?/g, ""); // drop custom-palette vars
    const meta = document.querySelector('meta[name="theme-color"]:not([media])');
    if (meta && theme.bg) meta.setAttribute("content", theme.bg);
  };
  if (reducedMotion() || root.dataset.theme === resolved) { swap(); return; }
  sparkleSweep();
  if (typeof document.startViewTransition === "function") {
    root.classList.add("theme-sweep");
    const vt = document.startViewTransition(swap);
    vt.finished.finally(() => root.classList.remove("theme-sweep"));
  } else {
    swap();
  }
}
