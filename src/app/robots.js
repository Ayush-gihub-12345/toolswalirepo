export default function robots() {
  const live = process.env.NEXT_PUBLIC_APP_ENV !== "dev";
  return live ? { rules: { userAgent: "*", allow: "/" }, sitemap: "https://www.qubittools.bookqubit.com/sitemap.xml" } : { rules: { userAgent: "*", disallow: "/" } };
}
