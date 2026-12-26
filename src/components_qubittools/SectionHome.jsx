import Link from "next/link";
import Icon from "@/components/Icon";
import ToolSearch from "@/components_qubittools/ToolSearch";
import SectionSkin from "@/components_qubittools/SectionSkin";
import { catLook as look } from "@/components_qubittools/look";
import { TOOL_SECTIONS, catsInSection, groupsInSection, sectionById } from "@/lib/qubit-tools-groups";
import { tally } from "@/lib/qubit-tools-tally";
import { anyTool } from "@/lib/qubit-tools-all";
import { siteSettings } from "@/lib/admin/site";

// The home page of a section: its title, the search, then every kind of tool in it under its group, and at the end a
// card for each of the other two sections. The three homes are the same page with different contents, so a visitor who
// learns one knows all three.
export default async function SectionHome({ id, hero = null, children = null }) {
  const s = sectionById(id);
  const groups = groupsInSection(id), cats = catsInSection(id);
  const { off } = await siteSettings();
  const count = tally(cats, off, (x) => anyTool(x)?.cat || "");
  const total = cats.reduce((n, c) => n + (count[c.id] || 0), 0);

  return (
    <div className="container-bq pb-20">
      <SectionSkin id={s.id} />
      <section className="mx-auto max-w-2xl pb-12 pt-12 text-center sm:pb-16 sm:pt-20">
        <h1 className="qt-hero-title">{s.title}</h1>
        <p className="mb-7 mt-3 text-lg text-[var(--muted)]">
          {total.toLocaleString("en-US")} of them, in {cats.length} {cats.length === 1 ? "category" : "categories"}.
        </p>
        <ToolSearch size="hero" hint={s.hint} />
        {hero}
      </section>

      <div className="qt-index">
        {groups.map((g) => (
          <section key={g.id} aria-labelledby={`g-${g.id}`} className="qt-index-group">
            <h2 id={`g-${g.id}`} className="px-2 text-xl font-bold tracking-tight">{g.label}</h2>
            <ul className="mt-1.5">
              {g.cats.map((c) => {
                const l = look(c.id), n = count[c.id] || 0;
                return (
                  <li key={c.id}>
                    <Link href={`/${c.id}`} prefetch={false} className="qt-row">
                      <span aria-hidden className="qt-cat-icon" style={{ "--tone": l.tone }}><Icon name={l.icon} size={18} /></span>
                      <span className="min-w-0 flex-1">{c.label}</span>
                      <span className="text-sm tabular-nums text-[var(--muted)]">{n}<span className="sr-only"> {n === 1 ? "tool" : "tools"}</span></span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      {children}

      <section aria-labelledby="other-sections" className="mt-14">
        <h2 id="other-sections" className="sr-only">The other sections</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {TOOL_SECTIONS.filter((o) => o.id !== s.id).map((o) => (
            <li key={o.id}>
              <Link href={`/${o.slug}`} prefetch={false} className="qt-entry" style={{ "--sec": o.accent }}>
                <span>
                  <b>{o.name}</b>
                  {o.about}
                </span>
                <span className="qt-entry-go">Open<Icon name="arrowRight" size={15} aria-hidden /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
