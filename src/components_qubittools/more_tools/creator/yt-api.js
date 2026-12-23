// The YouTube lookups shared by the creator tools. Every call goes through our server (lib/worker-backend.js).
import { askGoogle } from "./ask-google.js";
import { callWorkerBackend } from "../lib/worker-backend.js";
import { resolveChannelItem } from "../lib/youtube-channel-resolve.js";
import { serverCall } from "../lib/server-call.js";

export { ago, compact, count, date, hashtagsIn, isoSeconds, length, playlistId, videoId } from "@/lib/qubit/youtube-text.js";
import { playlistId, videoId } from "@/lib/qubit/youtube-text.js";

export const stop = (m) => { throw new Error(m); };
export async function yt(tool, endpoint, params) {
  const { ok, status, data } = await callWorkerBackend(tool, endpoint, params);
  if (!ok) {
    const why = data?.error?.errors?.[0]?.reason || "";
    stop(why === "commentsDisabled" ? "Comments are turned off on this video." : /notFound/i.test(why) ? "YouTube has nothing at that address. It may be private or deleted." : String(data?.error?.message || `YouTube answered with an error (${status}).`).replace(/<[^>]*>/g, ""));
  }
  return data;
}
export const needVideo = (text) => videoId(text) || stop("Paste the link of a YouTube video, or its 11 character ID.");
export async function getVideo(tool, text) {
  const id = needVideo(text), v = (await yt(tool, "video", { videoIds: id })).items?.[0];
  return v || stop("No public video at that address. It may be private or deleted.");
}
export async function getChannel(tool, text) {
  const { item, error } = await resolveChannelItem(tool, text);
  return item || stop(error || "No channel found.");
}
/** The newest videos of a playlist (a channel's uploads are one), with their details, newest first. */
export async function playlistVideos(tool, playlist, max = 50, onStep) {
  const ids = []; let page = "";
  do { const d = await yt(tool, "items", { playlistId: playlist, page }); ids.push(...(d.items || []).map((x) => x.contentDetails.videoId)); page = d.nextPageToken || ""; onStep?.(ids.length); } while (page && ids.length < max);
  const want = ids.slice(0, max), out = [];
  for (let i = 0; i < want.length; i += 50) out.push(...((await yt(tool, "video", { videoIds: want.slice(i, i + 50).join(",") })).items || []));
  return { videos: out, listed: want.length, more: Boolean(page) || ids.length > max };
}
export const needPlaylist = (text) => playlistId(text) || stop("Paste the link of a playlist. It has list= in it.");
/** Up to `max` top-level comments of a video. */
export async function getComments(tool, id, { max = 500, order = "time", words = "", onStep } = {}) {
  const out = []; let page = "";
  do {
    let d;
    try { d = await yt(tool, "comments", { videoId: id, order, words, page }); } catch (e) { if (out.length) return { comments: out, more: true }; throw e; } // keep what is already read
    for (const t of d.items || []) { const c = t.snippet.topLevelComment; out.push({ id: c.id, name: c.snippet.authorDisplayName, who: c.snippet.authorChannelId?.value || c.snippet.authorDisplayName, text: c.snippet.textOriginal || c.snippet.textDisplay, likes: Number(c.snippet.likeCount || 0), replies: Number(t.snippet.totalReplyCount || 0), at: c.snippet.publishedAt, href: `https://www.youtube.com/watch?v=${id}&lc=${c.id}` }); }
    page = d.nextPageToken || ""; onStep?.(out.length);
  } while (page && out.length < max);
  return { comments: out.slice(0, max), more: Boolean(page) };
}
export async function lookup(kind, params) {
  if (kind === "suggest" && ["youtube", "google"].includes(params.source)) { const list = await askGoogle(params); if (list) return { list }; }
  return serverCall("/api/qubit/lookup", { kind, ...params });
}
export const channelLink = (c) => `https://www.youtube.com/${c.snippet?.customUrl ? c.snippet.customUrl : `channel/${c.id?.channelId || c.id}`}`;
export const videoLink = (id) => `https://www.youtube.com/watch?v=${id}`;
