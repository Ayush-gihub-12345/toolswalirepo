// Subtitles: reading SRT and VTT, moving them in time and writing them again. Plain functions.
const sec = (s) => { const m = /^(?:(\d+):)?(\d{1,2}):(\d{1,2})[.,](\d{1,3})$/.exec(s.trim()); return m ? Number(m[1] || 0) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4].padEnd(3, "0")) / 1000 : null; };
export const stamp = (t, c = ",") => { const ms = Math.max(0, Math.round(t * 1000)), p = (n, k = 2) => String(n).padStart(k, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}${c}${p(ms % 1000, 3)}`; };
/** [{ from, to, text }] from SRT or VTT. Broken blocks are left out and counted in `bad`. */
export function readSubs(text) {
  const out = []; let bad = 0;
  for (const block of String(text ?? "").replace(/^\ufeff/, "").replace(/\r\n?/g, "\n").split(/\n\s*\n/)) {
    const l = block.split("\n"), k = l.findIndex((x) => x.includes("-->")); if (k < 0) { if (/\S/.test(block) && !/^\s*(WEBVTT|NOTE|STYLE|REGION)/.test(block)) bad++; continue; }
    const [a, b] = l[k].split("-->").map((x) => sec(x.trim().split(/\s+/)[0] || "")), t = l.slice(k + 1).join("\n").trim(); if (a === null || b === null || b <= a) { bad++; continue; } if (t) out.push({ from: a, to: b, text: t });
  }
  return { list: out.sort((p, q) => p.from - q.from), bad };
}
export const bare = (s) => s.replace(/<[^>]+>|\{\\[^}]*\}/g, "").trim();
/** speed: 1.1 = the video now runs 10% faster, so every time gets smaller. */
export const move = (list, { shift = 0, speed = 1, plain = false } = {}) => list.map((x) => ({ from: x.from / speed + shift, to: x.to / speed + shift, text: plain ? bare(x.text) : x.text })).filter((x) => x.to > 0 && x.text).map((x) => ({ ...x, from: Math.max(0, x.from) }));
export const toSrt = (l) => `${l.map((x, i) => `${i + 1}\n${stamp(x.from)} --> ${stamp(x.to)}\n${x.text}`).join("\n\n")}\n`;
export const toVtt = (l) => `WEBVTT\n\n${l.map((x) => `${stamp(x.from, ".")} --> ${stamp(x.to, ".")}\n${x.text}`).join("\n\n")}\n`;
export const toText = (l) => l.map((x) => bare(x.text).replace(/\n/g, " ")).join("\n");
export function checkSubs(l) { const o = []; l.forEach((x, i) => { const n = l[i + 1], cps = bare(x.text).replace(/\s/g, "").length / (x.to - x.from); if (n && x.to > n.from + 0.001) o.push([i + 1, "Overlaps the next one"]); if (x.to - x.from < 0.7) o.push([i + 1, "On screen for less than 0.7 seconds"]); if (x.to - x.from > 7.5) o.push([i + 1, "On screen for more than 7.5 seconds"]); if (cps > 20) o.push([i + 1, `${Math.round(cps)} letters a second is hard to read`]); if (bare(x.text).split("\n").length > 2) o.push([i + 1, "More than two lines"]); }); return o; }
