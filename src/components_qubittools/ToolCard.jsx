import Link from "@/components/Link";
import Icon from "@/components/Icon";

// One tool as a small card with its name. `look` adds a picture in the tool's own colour: "icon", "card" for a tarot card, or a number or a symbol to show.
export default function ToolCard({ t, look = null }) {
  return (
    <li><Link href={`/${t.id}`} prefetch={false} className="qt-tool" data-look={look || undefined} style={look ? { "--c": t.tone } : undefined}>
      {look && <span className={look === "card" ? "qt-mini" : "qt-look"} aria-hidden="true">{look !== "icon" && look !== "card" ? <b className={look.length > 2 ? "text-xs" : "text-lg"}>{look}</b> : <Icon name={t.icon} size={look === "card" ? 16 : 20} />}</span>}
      {look === "card" ? t.name.replace(/ tarot card meaning$/, "") : t.name}
    </Link></li>
  );
}
