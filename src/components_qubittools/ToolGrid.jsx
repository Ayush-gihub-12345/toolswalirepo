import Link from "next/link";
import Icon from "@/components/Icon";
import { QUBIT_TOOLS, TOOL_CATEGORIES } from "@/lib/qubit-tools.js";

// One tool, compact: the coloured icon, the name and one line on what it does. On a phone two sit side by side, so the
// line is left out there and the name carries the card.
export function ToolCard({ t, lang }) {
  return (
    <li>
      <Link href={`/${lang}/qubittools/${t.id}`} prefetch={false} className="qt-tool">
        <span aria-hidden className="qt-tool-icon" style={{ background: t.tone }}><Icon name={t.icon} size={20} /></span>
        <span className="min-w-0">
          <span className="qt-tool-name">{t.name}</span>
          <span className="qt-tool-about">{t.about}</span>
        </span>
      </Link>
    </li>
  );
}

const grid = "grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-3 2xl:grid-cols-4";

// The hub's tools. `cat` is the kind of tool (/qubittools/pdf); `ids` is a theme's tool list (?for=business), kept in its order.
// With neither, the tools are grouped by kind, each group linking to its own page.
export default function ToolGrid({ lang, cat, ids }) {
  const tools = ids ? ids.map((id) => QUBIT_TOOLS.find((t) => t.id === id)).filter(Boolean) : cat ? QUBIT_TOOLS.filter((t) => t.cat === cat) : QUBIT_TOOLS;
  if (cat || ids) return <ul className={grid}>{tools.map((t) => <ToolCard key={t.id} t={t} lang={lang} />)}</ul>;
  return TOOL_CATEGORIES.map((c) => {
    const inCat = tools.filter((t) => t.cat === c.id);
    if (!inCat.length) return null;
    return (
      <section key={c.id} className="mt-10 first:mt-0" aria-labelledby={`cat-${c.id}`}>
        <div className="mb-3 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <h3 id={`cat-${c.id}`} className="text-lg font-bold">{c.label}</h3>
            <p className="text-muted hidden truncate text-sm sm:block">{c.about}</p>
          </div>
          <Link href={`/${lang}/qubittools/${c.id}`} prefetch={false} className="qt-link shrink-0 text-sm">
            All {inCat.length}<span className="sr-only"> {c.label} tools</span>
          </Link>
        </div>
        <ul className={grid}>{inCat.map((t) => <ToolCard key={t.id} t={t} lang={lang} />)}</ul>
      </section>
    );
  });
}
