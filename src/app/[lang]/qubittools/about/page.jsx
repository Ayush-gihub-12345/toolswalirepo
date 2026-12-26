import Link from "next/link";
import { QUBIT_TOOLS, TOOL_CATEGORIES } from "@/lib/qubit-tools";
import { CALC_COUNTS, CALC_TOTAL } from "@/lib/qubit-tools-count";
import { KIT_COUNTS, KIT_COUNTS2, KIT_COUNTS3, KIT_COUNTS4, KIT_COUNTS5, KIT_COUNTS6, TOOL_TOTAL } from "@/lib/qubit-tools-kits-count";
import "@/components/about/about.css";

import { qtUrl, shareMeta } from "@/lib/qubit-seo";
import { ABOUT_META } from "@/lib/qubit-seo/titles.js";

export const metadata = { title: { absolute: ABOUT_META.title }, description: ABOUT_META.description, alternates: { canonical: qtUrl("/about") }, ...shareMeta(ABOUT_META.title, ABOUT_META.description, qtUrl("/about")) };


// QubitTools' About page is a spec sheet: what there is, and how much of it.
export default async function ToolsAbout() {
  return (
    <div className="ab" style={{ "--ab": "var(--app-accent, #4f1dff)" }}>
      <h1>About QubitTools</h1>
      <p className="mt-3 text-lg">{TOOL_TOTAL.toLocaleString("en-US")} tools with no account. Here is every kind, and what it is for.</p>
      <div className="overflow-x-auto">
        <table className="ab-sheet">
          <thead><tr><th scope="col">Kind</th><th scope="col">Tools</th><th scope="col">What it is for</th></tr></thead>
          <tbody>
            {TOOL_CATEGORIES.map(({ id: cat, label, about }) => (
              <tr key={cat}>
                <th scope="row"><Link href={`/${cat}`} prefetch={false} className="underline">{label}</Link></th>
                <td className="n">{QUBIT_TOOLS.filter((t) => t.cat === cat).length + (CALC_COUNTS[cat] || 0) + (KIT_COUNTS[cat] || 0) + (KIT_COUNTS2[cat] || 0) + (KIT_COUNTS3[cat] || 0) + (KIT_COUNTS4[cat] || 0) + (KIT_COUNTS5[cat] || 0) + (KIT_COUNTS6[cat] || 0)}</td>
                <td>{about}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-5 text-[var(--muted)]">Pin the tools you use most and they wait for you on your workbench.</p>
      <Link href="/" prefetch={false} className="ab-go">Open the toolbox</Link>
    </div>
  );
}
