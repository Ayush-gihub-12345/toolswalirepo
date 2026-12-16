import { QUBIT_TOOLS } from "@/lib/qubit-tools";
const BASE = "https://qubittools.bookqubit.com";
export default function sitemap() {
  return [{ url: `${BASE}/` }, { url: `${BASE}/en/qubittools/about` }, ...QUBIT_TOOLS.map((t) => ({ url: `${BASE}/en/qubittools/${t.id}` }))];
}
