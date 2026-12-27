import Link from "next/link";
import Icon from "@/components/Icon";

// One tool as a small card with its name. `look` adds a picture in the tool's own colour: "icon", or a number or a symbol to show.
export default function ToolCard({ t, look = null }) {
  return (
    <li><Link href={`/${t.id}`} prefetch={false} className="qt-tool" data-look={look || undefined} style={look ? { "--c": t.tone } : undefined}>
      {look && <span className="qt-look" aria-hidden="true">{look !== "icon" ? <b className={look.length > 2 ? "text-xs" : "text-lg"}>{look}</b> : <Icon name={t.icon} size={20} />}</span>}
      {t.name}
    </Link></li>
  );
}
