// Asks Google's search box for suggestions straight from the visitor's browser. Google limits how often one address may
// ask, and our server shares its address with many other sites. The answers arrive as scripts, so they run inside a
// sandboxed frame that cannot reach the page; only plain lists of words come back.
import { cleanWord, code2, gather, searchesFor } from "@/lib/qubit/suggest.js";

const FRAME = `<script>
addEventListener("message", (e) => {
  const { urls } = e.data, out = urls.map(() => null); let left = urls.length;
  const done = () => { if (--left === 0) parent.postMessage({ lists: out }, "*"); };
  urls.forEach((u, i) => {
    const s = document.createElement("script");
    window["got" + i] = (d) => { out[i] = d && Array.isArray(d[1]) ? d[1].map(String) : null; };
    s.onload = s.onerror = done; s.src = u + "&callback=got" + i; document.head.append(s);
  });
});
parent.postMessage({ ready: true }, "*");
</` + `script>`;

/** The same rows as the server's lookup, or null when Google did not answer. */
export function askGoogle({ source, q, more, hl, gl }) {
  const word = cleanWord(q); if (!word) return Promise.resolve(null);
  const asks = searchesFor(word, more), urls = asks.map((a) => `https://suggestqueries.google.com/complete/search?client=firefox${source === "youtube" ? "&ds=yt" : ""}&hl=${code2(hl, "en")}&gl=${code2(gl, "us")}&q=${encodeURIComponent(a)}`);
  return new Promise((resolve) => {
    const f = document.createElement("iframe"); f.setAttribute("sandbox", "allow-scripts"); f.hidden = true; f.title = "Search suggestions"; f.srcdoc = FRAME;
    const end = (rows) => { clearTimeout(late); removeEventListener("message", hear); f.remove(); resolve(rows); };
    const hear = (e) => {
      if (e.source !== f.contentWindow) return;
      if (e.data?.ready) f.contentWindow.postMessage({ urls }, "*");
      else if (Array.isArray(e.data?.lists)) end(e.data.lists.some(Array.isArray) ? gather(asks, asks.map((_, i) => e.data.lists[i])) : null);
    };
    const late = setTimeout(() => end(null), 8000);
    addEventListener("message", hear); document.body.append(f);
  });
}
