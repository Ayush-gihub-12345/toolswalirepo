// Pure helpers for the YouTube tools: reading links, times and text. No lookups here, so they can be tested.
const ID = /^[\w-]{11}$/;
const url = (t) => { try { return new URL(t.includes("://") ? t : `https://${t}`); } catch { return null; } };

export function videoId(raw) {
  const t = String(raw ?? "").trim(); if (ID.test(t)) return t;
  const u = url(t); if (!u || !/(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/.test(u.hostname)) return null;
  const id = u.hostname.endsWith("youtu.be") ? u.pathname.split("/")[1] : u.searchParams.get("v") || /\/(?:shorts|embed|live|v)\/([\w-]{11})/.exec(u.pathname)?.[1];
  return ID.test(id || "") ? id : null;
}
export function playlistId(raw) {
  const t = String(raw ?? "").trim(); if (/^(PL|UU|FL|OL|LL)[\w-]{10,}$/.test(t)) return t;
  const id = url(t)?.searchParams.get("list"); return /^[\w-]{12,}$/.test(id || "") ? id : null;
}
export const isoSeconds = (iso) => { const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(iso || ""); return m ? (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0) : 0; };
export const length = (s) => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), p = (x) => String(x).padStart(2, "0"); return h ? `${h}:${p(m)}:${p(s % 60)}` : `${m}:${p(s % 60)}`; };
export const count = (n) => (n == null || n === "" ? "Hidden" : Number(n).toLocaleString("en-US"));
export const compact = (n) => Number(n).toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 1 });
export const date = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
export const ago = (iso, now = Date.now()) => Math.max(0, (now - new Date(iso)) / 86400000);
// YouTube reads #Bread and #bread as one hashtag.
const once = (list) => [...new Map(list.map((t) => [t.toLowerCase(), t]).reverse()).values()].reverse();
export const hashtagsIn = (text) => once((String(text ?? "").match(/(?<![\w/&])#[\p{L}\p{N}_]+/gu) || []).filter((t) => !/^#\d+$/.test(t)));

/** Chapters written in a description: lines that hold a time and a name. */
export function chaptersIn(text) {
  const out = [];
  for (const line of String(text ?? "").split(/\r?\n/)) {
    const m = /(?:^|[\s([])((?:\d{1,2}:)?\d{1,2}:\d{2})(?=$|[\s)\]:|–-])/.exec(line); if (!m) continue;
    const at = m[1].split(":").reduce((s, x) => s * 60 + Number(x), 0), name = line.replace(m[1], "").replace(/^[\s()[\]|:•*–—-]+|[\s()[\]|:•*–—-]+$/g, "").trim();
    if (name) out.push({ at, time: m[1], name });
  }
  return out;
}
/** YouTube shows chapters when there are three or more, the first starts at 0:00, and each lasts 10 seconds. */
export const chaptersWork = (c) => c.length >= 3 && c[0].at === 0 && c.every((x, i) => !i || x.at - c[i - 1].at >= 10);

const GOOD = "amazing awesome beautiful best brilliant enjoy enjoyed excellent fantastic fun funny glad good great happy helpful impressive incredible inspiring legend legendary love loved lovely masterpiece nice perfect superb thank thanks underrated useful wonderful wow".split(" ");
const BAD = "angry annoying awful bad boring broken clickbait confusing cringe disappointed disappointing dislike fake garbage hate horrible lame lie lies misleading pathetic poor sad scam stupid terrible trash ugly useless waste worst wrong".split(" ");
/** good, bad or plain, from the words used. "not good" counts as bad. */
export function mood(text) {
  const words = String(text ?? "").toLowerCase().match(/[\p{L}']+/gu) || []; let n = 0;
  words.forEach((w, i) => { const v = GOOD.includes(w) ? 1 : BAD.includes(w) ? -1 : 0; if (v) n += /^(not|no|never|isn't|wasn't|don't|didn't|cannot|can't)$/.test(words[i - 1] || "") || /^(not|never|isn't|wasn't|don't|didn't)$/.test(words[i - 2] || "") ? -v : v; });
  if (/[❤😍😂🔥👏🙏💯👍🥰]/u.test(text)) n++; if (/[👎😡🤮😠]/u.test(text)) n--;
  return n > 0 ? "good" : n < 0 ? "bad" : "plain";
}
const SPAM = [[/\b(whats\s*app|telegram|t\.me|wa\.me)\b/i, "Asks people to a private chat"], [/(\+?\d[\s().-]*){10,}/, "Holds a phone number"], [/https?:\/\/|www\.|\b\w+\.(com|net|ru|xyz|top|info)\b/i, "Holds a link"], [/\b(sub\s*(4|for)\s*sub|check (out )?my channel|subscribe to my)\b/i, "Advertises another channel"], [/\b(crypto|bitcoin|forex|invest(ment|ing)?|trader|profits?|giveaway|you (have )?won|earn \$?\d+)\b/i, "Talks about money offers"], [/(.)\1{6,}/, "Repeats one character"], [/\b(idiot|stupid|moron|loser|dumb|shut up|hate you|kill yourself|kys)\b/i, "Holds an insult"]];
export function spamSigns(text) {
  const t = String(text ?? ""), out = SPAM.filter(([re]) => re.test(t)).map(([, why]) => why), letters = t.replace(/[^\p{L}]/gu, "");
  if (letters.length >= 12 && letters === letters.toUpperCase() && letters !== letters.toLowerCase()) out.push("Is all in capitals");
  return out;
}
/** Plain lines out of a transcript copied from YouTube, an SRT or a VTT file: [{ at, text }]. */
export function transcriptLines(text) {
  const out = []; let at = null;
  for (const raw of String(text ?? "").replace(/\r/g, "").split("\n")) {
    const line = raw.replace(/<[^>]+>/g, "").trim();
    if (!line || /^WEBVTT|^(NOTE|Kind:|Language:)/.test(line) || /^\d+$/.test(line)) continue;
    const cue = /^(\d{1,2}:\d{2}(?::\d{2})?)[.,]?\d*\s*-->/.exec(line), head = /^\[?((?:\d{1,2}:)?\d{1,2}:\d{2})\]?\s*(.*)$/.exec(line);
    const sec = (s) => s.split(":").reduce((a, x) => a * 60 + Number(x), 0);
    if (cue) { at = sec(cue[1]); continue; }
    if (head) { at = sec(head[1]); if (!head[2]) continue; out.push({ at, text: head[2] }); continue; }
    if (out.length && out.at(-1).at === at) { if (out.at(-1).text !== line) out.at(-1).text += ` ${line}`; } else out.push({ at, text: line });
  }
  return out;
}
