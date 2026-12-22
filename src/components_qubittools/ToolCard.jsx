import Link from "next/link";

// One tool as a small card with its name.
export default function ToolCard({ t }) {
  return <li><Link href={`/${t.id}`} prefetch={false} className="qt-tool">{t.name}</Link></li>;
}
