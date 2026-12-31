import Link from "@/components/Link";
export default function NotFound() {
  return <div className="container-bq py-24 text-center"><h1 className="text-3xl font-extrabold">That tool isn't here</h1><p className="text-muted mt-2">It may have been renamed.</p><Link href="/" className="pill mt-6">See all tools</Link></div>;
}
