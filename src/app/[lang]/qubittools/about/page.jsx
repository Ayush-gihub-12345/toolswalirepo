import Link from "next/link";
import { TOOL_TOTAL } from "@/lib/qubit-tools-kits-count";
import { TOOL_SECTIONS, catsInSection } from "@/lib/qubit-tools-groups";
import { countIn } from "@/lib/qubit-tools-tally";
import "@/components/about/about.css";

import { qtUrl, shareMeta } from "@/lib/qubit-seo";
import { ABOUT_META } from "@/lib/qubit-seo/titles.js";

export const metadata = { title: { absolute: ABOUT_META.title }, description: ABOUT_META.description, alternates: { canonical: qtUrl("/about") }, ...shareMeta(ABOUT_META.title, ABOUT_META.description, qtUrl("/about")) };


// QubitTools' About page is a spec sheet: what there is, and how much of it, section by section.
export default async function ToolsAbout() {
  return (
    <div className="ab" style={{ "--ab": "var(--app-accent, #4f1dff)" }}>
      <h1>About QubitTools</h1>
      <p className="mt-3 text-lg">{TOOL_TOTAL.toLocaleString("en-US")} tools with no account, in six sections. Here is every kind, and what it is for.</p>
      {/* The hub holds every kind, so it is left out here: its table would repeat all five below it. */}
      {TOOL_SECTIONS.filter((s) => !s.all).map((s) => (
        <section key={s.id}>
          <h2 className="mt-10 text-xl font-bold tracking-tight">
            <Link href={`/${s.slug}`} prefetch={false} className="underline">{s.name}</Link>
          </h2>
          <p className="mt-1 text-[var(--muted)]">{s.about}. {catsInSection(s.id).reduce((n, c) => n + countIn(c.id), 0).toLocaleString("en-US")} tools.</p>
          <div className="overflow-x-auto">
            <table className="ab-sheet">
              <thead><tr><th scope="col">Kind</th><th scope="col">Tools</th><th scope="col">What it is for</th></tr></thead>
              <tbody>
                {catsInSection(s.id).map(({ id: cat, label, about }) => (
                  <tr key={cat}>
                    <th scope="row"><Link href={`/${cat}`} prefetch={false} className="underline">{label}</Link></th>
                    <td className="n">{countIn(cat)}</td>
                    <td>{about}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
      <p className="mt-5 text-[var(--muted)]">Pin the tools you use most and they wait for you on your workbench.</p>
      <Link href="/" prefetch={false} className="ab-go">Open the toolbox</Link>
    </div>
  );
}
