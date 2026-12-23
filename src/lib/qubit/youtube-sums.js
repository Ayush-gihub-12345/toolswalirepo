// Sums and small text rules behind the YouTube tools. No lookups here, so they can be tested.
import { videoId } from "./youtube-text.js";

export const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : 0; };

/** Days until `goal`, with `gain` new subscribers in the first 30 days and `up` percent more in each 30 after. Null when it takes over 50 years. */
export function reachGoal(now, goal, gain, up = 0) {
  if (now >= goal) return 0;
  let have = now, month = gain;
  for (let i = 0; i < 610; i++) {
    if (month > 0 && have + month >= goal) return Math.ceil(i * 30 + ((goal - have) / month) * 30);
    have += month; month *= 1 + up / 100;
  }
  return null;
}

/** The bitrates YouTube advises for uploads, in Mbps: lowest and highest. */
export function bestUpload(size, fps, hdr) {
  const SDR = { 2160: [35, 45, 53, 68], 1440: [16, 16, 24, 24], 1080: [8, 8, 12, 12], 720: [5, 5, 7.5, 7.5], 480: [2.5, 2.5, 4, 4], 360: [1, 1, 1.5, 1.5] };
  const HDR = { 2160: [44, 56, 66, 85], 1440: [20, 20, 30, 30], 1080: [10, 10, 15, 15], 720: [6.5, 6.5, 9.5, 9.5] };
  const r = (hdr && HDR[size]) || SDR[size]; return fps > 30 ? r.slice(2) : r.slice(0, 2);
}
export function uploadTime(megabytes, mbps) {
  const min = (megabytes * 8) / mbps / 60; if (min < 1) return "Under a minute";
  const h = Math.floor(Math.round(min) / 60), m = Math.round(min) % 60; return [h && `${h} h`, (m || !h) && `${m} min`].filter(Boolean).join(" ");
}

/** A link that plays up to 50 videos in order, with no account. */
export function playlistLink(text) {
  const parts = String(text ?? "").split(/[\s,]+/).filter(Boolean), ids = [...new Set(parts.map(videoId).filter(Boolean))].slice(0, 50);
  return { ids, bad: parts.filter((p) => !videoId(p)), link: `https://www.youtube.com/watch_videos?video_ids=${ids.join(",")}` };
}

/** True for a comment that asks something. A web address with ? in it does not count. */
export function askedIn(text) {
  const t = String(text ?? "").replace(/https?:\/\/\S+/g, " ").trim(), words = t.split(/\s+/).length;
  const asks = /^(how|where|what|which|why|can|does|any)\b/i.test(t) && !/^(what an?|how (nice|cute|beautiful|sweet|lovely|cool|good))\b/i.test(t);
  return words > 2 && (/[?？؟]/.test(t) || (asks && words < 25 && !t.includes("!")));
}
export function shuffled(list, rand = Math.random) { const o = [...list]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }
