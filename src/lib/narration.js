// Real-voice reading aloud (Gemini TTS, see lib/gemini-voice.js). Shared by the pages (to build the audio address) and
// the /api/narrate route (to check that the audio it makes matches the words on screen). The text itself is never sent
// in the address: the server looks it up, so the endpoint cannot be used as a free text-to-speech service.

/** Languages the narrator speaks: every site language but Urdu, which Gemini's voice model does not list. */
export const NARRATED_LANGS = new Set(["en", "hi", "bn", "te", "mr", "ta", "gu", "kn", "ml", "pa", "es", "fr", "de", "pt", "it", "ru", "zh", "ja", "ko", "ar", "tr", "fa"]);

/** Longer texts (about five minutes of speech) are left to the device voice. */
export const MAX_NARRATION_CHARS = 5000;

/** FNV-1a 32-bit hash of the script, as 8 hex chars. Same result in the browser and the worker. */
export function scriptHash(text) {
  let h = 0x811c9dc5;
  const s = String(text || "");
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

const audioUrl = (fields, text, voice) => {
  if (!text || text.length > MAX_NARRATION_CHARS) return null;
  return `/api/narrate?${new URLSearchParams({ ...fields, h: scriptHash(text), v: voice === "female" ? "female" : "male" })}`;
};

/** A book's summary script, or null when there is no narrator for the language. */
export function narrationUrl({ slug, lang }, intent, script, voice) {
  if (!slug || !NARRATED_LANGS.has(lang || "en")) return null;
  return audioUrl({ slug, lang: lang || "en", intent: intent || "general" }, script, voice);
}

/** The words of each part of a chapter guide, exactly as the player and the server must both have them. */
export const guideScript = {
  conclusion: (takeaways) => `Conclusion. What to take away. ${takeaways.join(" ")}`,
  chapter: (source, n, title, note) => `${source === "ideas" ? "Insight" : "Chapter"} ${n}. ${title}. ${note}`,
  takeaways: (summary, takeaways) => `${summary} What you will take away. ${takeaways.map((t, i) => `${i + 1}. ${t}`).join(" ")}`,
};

/** `part`: "sum" (about the book), "take" (summary and takeaways), "end" (conclusion) or a chapter number. */
export const guideAudioUrl = (slug, part, text, voice) => (slug ? audioUrl({ kind: "guide", slug, part }, text, voice) : null);

export const poemText = (lines) => (lines || []).join("\n").trim();
export const POEM_PAGE = /^\/[a-z]{2}\/prasang\/(poem|voices|persian)\/(.+)$/;

/** A poem, named by its own page. `opening` asks for the few lines shown large on the Prasang home page. */
export function poemAudioUrl({ href, lines, lang = "en", opening = false }, voice) {
  if (!POEM_PAGE.test(href || "") || !NARRATED_LANGS.has(lang)) return null;
  return audioUrl({ kind: "poem", ref: href, ...(opening ? { o: "1" } : {}) }, poemText(lines), voice);
}

/**
 * Serve an in-memory mp3 with HTTP Range support (browsers need it to seek inside <audio>).
 * @param {Request} request
 * @param {Uint8Array} bytes
 */
export function mp3Response(request, bytes, extraHeaders = {}) {
  const size = bytes.byteLength;
  const headers = new Headers({
    "Content-Type": "audio/mpeg",
    "Accept-Ranges": "bytes",
    // The URL carries a hash of the script, so a given URL always means the same words.
    "Cache-Control": "public, max-age=2592000, immutable",
    ...extraHeaders,
  });
  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") || "");
  if (m && (m[1] || m[2])) {
    let start = m[1] ? parseInt(m[1], 10) : size - parseInt(m[2], 10);
    let end = m[1] && m[2] ? parseInt(m[2], 10) : size - 1;
    start = Math.max(0, start);
    end = Math.min(size - 1, end);
    if (start > end || start >= size) {
      headers.set("Content-Range", `bytes */${size}`);
      return new Response(null, { status: 416, headers });
    }
    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
    headers.set("Content-Length", String(end - start + 1));
    return new Response(bytes.slice(start, end + 1), { status: 206, headers });
  }
  headers.set("Content-Length", String(size));
  return new Response(bytes, { status: 200, headers });
}
