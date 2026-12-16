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
  // The QR scanner needs the camera on this site's own pages.
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
  ...(dev ? [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }] : []),
];

/** @type {import('next').NextConfig} */
export default {
  devIndicators: false,
  images: { unoptimized: true },
  async headers() { return [{ source: "/:path*", headers: securityHeaders }]; },
};
