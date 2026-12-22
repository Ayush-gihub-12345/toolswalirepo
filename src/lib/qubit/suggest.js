// The search boxes the keyword tools ask, and how to read what each one answers.
const second = (d) => (Array.isArray(d?.[1]) ? d[1] : []), enc = encodeURIComponent;
const google = (extra) => (q, { hl, gl }) => `https://suggestqueries.google.com/complete/search?client=firefox${extra}&hl=${hl}&gl=${gl}&q=${enc(q)}`;
export const SOURCES = {
  google: { url: google(""), read: second },
  youtube: { url: google("&ds=yt"), read: second },
  yahoo: { url: (q) => `https://search.yahoo.com/sugg/gossip/gossip-us-ura/?output=fxjson&command=${enc(q)}`, read: second },
  yandex: { url: (q) => `https://suggest.yandex.com/suggest-ff.cgi?part=${enc(q)}`, read: second },
  duckduckgo: { url: (q) => `https://duckduckgo.com/ac/?type=list&q=${enc(q)}`, read: second },
  wikipedia: { url: (q, { hl }) => `https://${hl}.wikipedia.org/w/api.php?action=opensearch&limit=20&format=json&search=${enc(q)}`, read: second },
  amazon: { url: (q) => `https://completion.amazon.com/api/2017/suggestions?mid=ATVPDKIKX0DER&alias=aps&prefix=${enc(q)}`, read: (d) => (d?.suggestions || []).map((s) => s.value) },
  ebay: { url: (q) => `https://autosug.ebay.com/autosug?sId=0&fmt=osr&kwd=${enc(q)}`, read: second },
};
const LETTERS = [..."abcdefghijklmnopqrstuvwxyz"], ASK = ["how", "what", "why", "when", "where", "which", "who", "can", "is", "are", "does", "should", "will"], LINK = ["for", "with", "without", "vs", "near", "like"];

/** The searches to try for a keyword: alone, then with letters after it, or as questions. */
export function searchesFor(q, more) {
  if (more === "letters") return [q, ...LETTERS.map((l) => `${q} ${l}`)];
  if (more === "questions") return [...ASK.map((w) => `${w} ${q}`), ...LINK.map((w) => `${q} ${w}`)];
  return [q];
}
export const cleanWord = (q) => String(q ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
export const code2 = (v, fallback) => (/^[a-z]{2}$/i.test(v || "") ? v.toLowerCase() : fallback);

/** Every suggestion once, with the search it came from. `lists` holds one list for each search, or null. */
export function gather(asks, lists) {
  const seen = new Map();
  lists.forEach((list, i) => { if (Array.isArray(list)) for (const w of list) { const k = cleanWord(w); if (k && !seen.has(k.toLowerCase())) seen.set(k.toLowerCase(), { word: k, from: asks[i] }); } });
  return [...seen.values()];
}

/** Asks one source from our server. */
export async function suggest(source, q, { more, hl = "en", gl = "us", get = fetch } = {}) {
  const s = Object.hasOwn(SOURCES, source) ? SOURCES[source] : null; if (!s) return null;
  const asks = searchesFor(q, more), signal = AbortSignal.timeout(10000);
  const got = await Promise.allSettled(asks.map(async (a) => {
    const res = await get(s.url(a, { hl, gl }), { signal, headers: { accept: "application/json", "user-agent": "Mozilla/5.0 (compatible; QubitTools/1.0)" } });
    if (!res.ok || res.status === 204) throw new Error(String(res.status));
    return s.read(JSON.parse(new TextDecoder(/charset=([\w-]+)/i.exec(res.headers.get("content-type") || "")?.[1] || "utf-8").decode(await res.arrayBuffer())));
  }));
  if (got.every((g) => g.status === "rejected")) throw new Error("no answer");
  return gather(asks, got.map((g) => (g.status === "fulfilled" ? g.value : null)));
}
