import Link from "next/link";
import { getLang } from "@/lib/lang";
import { QUBIT_TOOLS } from "@/lib/qubit-tools";
import "@/components/about/about.css";

export const metadata = { title: { absolute: "About QubitTools | BookQubit" }, description: "What each kind of QubitTools tool does, and exactly where your files and data go." };

const ROWS = [
  ["PDF", "pdf", "Your files are worked on in your browser. They are not uploaded."],
  ["Image", "image", "Your pictures are worked on in your browser. They are not uploaded."],
  ["Text", "text", "Your text stays in your browser."],
  ["Utilities", "utility", "Made on your device."],
  ["Share", "share", "Files go straight from one device to the other; this site holds only an encrypted connection note for ten minutes. Short links stay in your browser."],
  ["Network", "network", "Some tests send small requests to this site or to Cloudflare, and a DNS lookup sends the domain you type to Cloudflare. It is not stored."],
];

// QubitTools' About page is a spec sheet: what there is, and where your data goes.
export default async function ToolsAbout() {
  const lang = await getLang();
  return (
    <div className="ab" style={{ "--ab": "var(--app-accent, #0ea5e9)" }}>
      <h1>About QubitTools</h1>
      <p className="mt-3 text-lg">{QUBIT_TOOLS.length} free tools with no account. Here is what each kind does with what you give it.</p>
      <div className="overflow-x-auto">
        <table className="ab-sheet">
          <thead><tr><th scope="col">Kind</th><th scope="col">Tools</th><th scope="col">Where your data goes</th></tr></thead>
          <tbody>
            {ROWS.map(([label, cat, where]) => (
              <tr key={cat}>
                <th scope="row"><Link href={`/${lang}/qubittools?cat=${cat}`} prefetch={false} className="underline">{label}</Link></th>
                <td className="n">{QUBIT_TOOLS.filter((t) => t.cat === cat).length}</td>
                <td>{where}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-5 text-[var(--muted)]">Pin the tools you use most and they wait for you on your workbench.</p>
      <Link href={`/${lang}/qubittools`} prefetch={false} className="ab-go">Open the toolbox</Link>
    </div>
  );
}
