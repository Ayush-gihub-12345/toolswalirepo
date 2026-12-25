import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
// Bindings in `next dev` only: a build must not start the local Workers runtime.
if (process.argv.includes("dev")) initOpenNextCloudflareForDev();

const dev = process.env.NEXT_PUBLIC_APP_ENV === "dev";
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // The scanner and webcam recorder need the camera, the voice recorder and tuner the microphone, and prayer times and
  // Qibla the location. Only this site's own pages may ask, and the browser still asks the visitor each time.
  { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=(self)" },
  ...(dev ? [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }] : []),
];

// qubittools.bookqubit.com reaches this Worker through BookQubit's Worker, and BookQubit's own static files answer
// /_next/static on that address first. So built files load from this Worker's own address instead
// (public/_headers lets the fonts load from there too).
const ORIGIN = dev ? "https://qubittools-dev.toolsqubit.workers.dev" : "https://qubittools-prod.toolsqubit.workers.dev";

/** @type {import('next').NextConfig} */
export default {
  devIndicators: false,
  // QT_DIST puts the built files somewhere other than .next, so a build, or a second `next dev`, can run while the
  // usual dev server keeps serving: QT_DIST=.next-alt npx next dev -p 3111
  distDir: process.env.QT_DIST || ".next",
  // QT_LOCAL=1 runs a finished build on this computer, with its own files.
  assetPrefix: process.env.NODE_ENV === "production" && !process.env.QT_LOCAL ? ORIGIN : undefined,
  images: { unoptimized: true },
  async headers() { return [{ source: "/:path*", headers: securityHeaders }]; },
};
