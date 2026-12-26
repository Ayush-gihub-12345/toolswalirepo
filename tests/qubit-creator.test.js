import { describe, expect, it } from "vitest";
import { CREATOR_TOOLS } from "@/lib/qubit-tools-creator.js";
import { CREATOR_SEO } from "@/lib/qubit-seo/tools-creator.js";
import { gifFile, gifMapper, gifPalette, lzw } from "@/lib/qubit/gif.js";
import { publicUrl } from "@/lib/qubit/web-page.js";
import { gather, suggest, searchesFor } from "@/lib/qubit/suggest.js";
import { chaptersIn, chaptersWork, hashtagsIn, isoSeconds, length, playlistId, spamSigns, transcriptLines, videoId } from "@/lib/qubit/youtube-text.js";
import { askedIn, bestUpload, median, playlistLink, reachGoal, shuffled, uploadTime } from "@/lib/qubit/youtube-sums.js";
import { aboutChannel, nameIdeas, script, shortsCaptions, shortsTags, titleChecks, titleIdeas, userNames, videoIdeas } from "@/lib/qubit/youtube-ideas.js";
import { combine, groupWords } from "@/lib/qubit/seo-text.js";
import { lookAt } from "@/components_qubittools/shared/more_tools/creator/draw.js";
import { YOUTUBE } from "@/components_qubittools/shared/more_tools/creator/youtube-specs.js";
import { YOUTUBE_CALLS } from "@/lib/qubit/youtube-calls.js";
import { youtubeUrl } from "@/lib/qubit/youtube.js";

const start = (s) => Object.fromEntries(s.fields.map((f) => [f.k, f.d ?? (f.t === "check" ? false : f.t === "pick" ? [f.o[0]].flat()[0] : "")]));

describe("creator tools", () => {
  it("each have page text: a title, three steps and two real answers", () => {
    expect(Object.keys(CREATOR_SEO).sort()).toEqual(CREATOR_TOOLS.map((t) => t.id).sort());
    for (const [id, s] of Object.entries(CREATOR_SEO)) { expect(s.steps.length, id).toBe(3); expect(s.faq.length, id).toBeGreaterThan(1); for (const [q, a] of s.faq) { expect(q, id).toMatch(/\?$/); expect(a.length, `${id}: ${q}`).toBeGreaterThan(10); } }
  });
  it("only ask YouTube for calls they are allowed to make", async () => {
    const fs = await import("node:fs"), src = ["youtube-specs", "youtube-more-specs"].map((f) => fs.readFileSync(`src/components_qubittools/shared/more_tools/creator/${f}.js`, "utf8")).join("\n");
    for (const m of src.matchAll(/yt\("([a-z-]+)", "([a-zA-Z]+)"/g)) expect(YOUTUBE_CALLS[m[1]]?.[m[2]], `${m[1]} ${m[2]}`).toBeTruthy();
    for (const m of src.matchAll(/get(Video|Channel|Comments)\("([a-z-]+)"/g)) expect(YOUTUBE_CALLS[m[2]]?.[{ Video: "video", Channel: "byId", Comments: "comments" }[m[1]]], m[0]).toBeTruthy();
    expect(youtubeUrl("youtube-top-channels", "popular", { region: "IN" }).href).toContain("regionCode=IN");
    expect(youtubeUrl("youtube-top-channels", "nothing", {})).toBe(null);
  });
  it("give an answer at once when they work while you type", async () => {
    for (const [id, s] of Object.entries(YOUTUBE)) if (s.live) { const got = (await s.run(start(s))).filter(Boolean); expect(got.length, id).toBeGreaterThan(0); expect(JSON.stringify(got), id).not.toMatch(/undefined|NaN|\[object/); }
  });
});
describe("YouTube text", () => {
  it("finds video and playlist ids in every kind of link", () => {
    for (const u of ["https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=1", "https://youtu.be/dQw4w9WgXcQ?si=x", "youtube.com/shorts/dQw4w9WgXcQ", "https://www.youtube.com/embed/dQw4w9WgXcQ", "https://www.youtube.com/live/dQw4w9WgXcQ", "dQw4w9WgXcQ"]) expect(videoId(u), u).toBe("dQw4w9WgXcQ");
    expect(videoId("https://example.com/")).toBeFalsy(); expect(playlistId("https://www.youtube.com/playlist?list=PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI")).toBe("PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI");
  });
  it("reads lengths, chapters, hashtags and captions", () => {
    expect(isoSeconds("PT1H2M3S")).toBe(3723); expect(length(3723)).toBe("1:02:03"); expect(hashtagsIn("a #One b #two #one").length).toBe(2);
    const c = chaptersIn("0:00 Start\n1:05 Middle\n2:10 End"); expect(c.map((x) => x.at)).toEqual([0, 65, 130]); expect(chaptersWork(c)).toBe(true); expect(chaptersWork(chaptersIn("0:05 Start\n1:05 Middle\n2:10 End"))).toBe(false);
    expect(transcriptLines("1\n00:00:01,000 --> 00:00:03,000\nHello\n\n2\n00:00:04,000 --> 00:00:05,000\nthere").map((x) => [x.at, x.text])).toEqual([[1, "Hello"], [4, "there"]]);
    expect(spamSigns("Great video, thank you!")).toEqual([]); expect(spamSigns("Message me on WhatsApp +1 555 010 9999 for profits").length).toBeGreaterThan(0);
  });
  it("makes names, titles and plans that keep the rules", () => {
    for (const h of userNames("maya travels")) expect(h).toMatch(/^[a-z0-9][a-z0-9_.-]{1,28}[a-z0-9]$/); for (const t of [...titleIdeas("baking bread", "list"), ...titleIdeas("baking bread", "short")]) expect(t.length).toBeLessThan(100);
    expect(videoIdeas("gardening").length).toBe(20); expect(nameIdeas("cook, home", "Sam")).toContain("Sam's Cook"); expect(titleChecks("A", "bread")[1][0]).toBe("bad"); expect(shortsTags("easy dinner")).toContain("#easydinner"); expect(shortsCaptions("bread", "save")[0]).toContain("Save this");
    for (const [, t] of aboutChannel({ name: "Home", topic: "food" })) { expect(t.length).toBeLessThan(1000); expect(t).not.toMatch(/undefined/); }
    const p = script("bread", 10, "how", 150); expect(p[0].at).toBe(0); expect(p.reduce((s, x) => s + x.words, 0)).toBeGreaterThan(1480); expect(p.reduce((s, x) => s + x.words, 0)).toBeLessThan(1520);
  });
});
describe("YouTube sums", () => {
  it("finds the day a goal is reached", () => { expect(reachGoal(900, 1000, 100)).toBe(30); expect(reachGoal(0, 1000, 100)).toBe(300); expect(reachGoal(0, 300, 100, 100)).toBe(60); expect(reachGoal(5, 5, 0)).toBe(0); expect(reachGoal(0, 10, 0)).toBe(null); expect(reachGoal(0, 1e6, 100, -50)).toBe(null); });
  it("gives the advised bitrates and upload times", () => { expect(bestUpload(1080, 30, false)).toEqual([8, 8]); expect(bestUpload(2160, 60, true)).toEqual([66, 85]); expect(bestUpload(360, 60, true)).toEqual([1.5, 1.5]); expect(uploadTime(1500, 20)).toBe("10 min"); expect(uploadTime(9000, 10)).toBe("2 h"); expect(uploadTime(1, 100)).toBe("Under a minute"); });
  it("makes a playlist link and says which lines it left out", () => { const p = playlistLink("https://youtu.be/jNQXAC9IVRw\nhttps://youtu.be/jNQXAC9IVRw\nhttps://example.com dQw4w9WgXcQ"); expect(p.link).toBe("https://www.youtube.com/watch_videos?video_ids=jNQXAC9IVRw,dQw4w9WgXcQ"); expect(p.bad).toEqual(["https://example.com"]); });
  it("tells a question from a remark", () => { for (const q of ["What oven do you use?", "how long do you bake it", "can you do rye next"]) expect(askedIn(q), q).toBe(true); for (const q of ["What a lovely video", "Great, thanks!", "see https://x.com/?a=1 for more", "How cool is that!"]) expect(askedIn(q), q).toBe(false); });
  it("keeps every video when it shuffles", () => { const l = [...Array(50).keys()]; expect(shuffled(l).sort((a, b) => a - b)).toEqual(l); expect(median([3, 1, 2, 10])).toBe(2.5); });
});
describe("GIF writer", () => {
  const unlzw = (data, min) => { let bits = 0, held = 0, at = 0, size = min + 1; const clear = 1 << min, out = []; let table = [], prev = null; const reset = () => { table = Array.from({ length: clear + 2 }, (_, i) => [i]); size = min + 1; prev = null; }; reset();
    for (;;) { while (bits < size) { held |= data[at++] << bits; bits += 8; } const c = held & ((1 << size) - 1); held >>>= size; bits -= size; if (c === clear) { reset(); continue; } if (c === clear + 1) return out; const e = table[c] || [...prev, prev[0]]; for (const x of e) out.push(x); if (prev && table.length < 4096) table.push([...prev, e[0]]); if (table.length === 1 << size && size < 12) size++; prev = e; } };
  it("packs pixels that unpack to the same pixels, past a full table", () => { for (const n of [1, 5, 300, 60000]) { const px = Uint8Array.from({ length: n }, (_, i) => (i * i * 31 + (i >> 3)) % 256); expect(unlzw(lzw(px, 8), 8)).toEqual([...px]); } const few = Uint8Array.from({ length: 500 }, (_, i) => i % 4); expect(unlzw(lzw(few, 2), 2)).toEqual([...few]); });
  it("keeps the colours of a simple picture", () => { const px = new Uint8ClampedArray([255, 0, 0, 255, 0, 0, 255, 255, 255, 0, 0, 255, 0, 255, 0, 255]), p = gifPalette([px]), m = gifMapper(p)(px); expect(m[0]).toBe(m[2]); expect(new Set(m).size).toBe(3); const f = gifFile(2, 2, p, [m], 10); expect(String.fromCharCode(...f[0].slice(0, 6))).toBe("GIF89a"); expect(f.at(-1)[0]).toBe(0x3b); });
});
describe("pages and keywords", () => {
  it("opens only public web addresses", () => { for (const u of ["example.com", "https://example.com/a?b=1"]) expect(publicUrl(u), u).toBeTruthy(); for (const u of ["http://localhost/", "http://127.0.0.1/", "http://10.0.0.1/", "http://[::1]/", "http://a.local/", "ftp://example.com/", "http://example.com:8080/", "http://me:pw@example.com/", "http://2130706433/", "http://169.254.169.254/latest"]) expect(publicUrl(u), u).toBeFalsy(); });
  it("gathers suggestions once each and says when nothing answered", async () => {
    expect(searchesFor("tea", "letters").length).toBe(27); const get = async () => new Response(JSON.stringify(["tea", ["Tea pot", "tea pot", "tea set"]]));
    expect((await suggest("google", "tea", { get })).map((x) => x.word)).toEqual(["Tea pot", "tea set"]); expect(await suggest("nobody", "tea", { get })).toBe(null); await expect(suggest("google", "tea", { get: async () => new Response("", { status: 500 }) })).rejects.toThrow();
  });
  it("keeps a suggestion once, with the search that found it", () => { expect(gather(["a", "a b", "a c"], [["Tea", " tea "], null, ["tea set"]])).toEqual([{ word: "Tea", from: "a" }, { word: "tea set", from: "a c" }]); });
  it("combines and groups keywords", () => { expect(combine(["a\nb", "c"])).toEqual(["a c", "b c"]); const g = groupWords("dog food\ndog foods\ncat bed\ncat beds\nbird cage"); expect(g.length).toBeGreaterThan(1); });
  it("reads light and detail from pixels", () => { const w = 40, h = 20, data = new Uint8ClampedArray(w * h * 4).fill(255), r = lookAt({ data, width: w, height: h }); expect(Math.round(r.light)).toBe(100); expect(r.detail).toBe(0); });
});
