// Makes a video file from drawings on a canvas and a sound, in real time, with the browser's own recorder.
import { evenSize } from "@/lib/qubit/media-ops.js";
import { makeCanvas } from "../../utils.js";
import { pickRecorderType, waitEvent } from "./video-utils.js";

export function needRecorder() { const t = pickRecorderType(); if (!t || typeof HTMLCanvasElement === "undefined" || !HTMLCanvasElement.prototype.captureStream) throw new Error("Saving video does not work in this browser. Use a recent Chrome, Edge or Firefox."); return t; }
export async function openVideo(url) { const v = document.createElement("video"); v.playsInline = true; v.preload = "auto"; v.src = url; await waitEvent(v, "loadeddata", "error", 20000); if (v.duration === Infinity) { v.currentTime = 1e101; await waitEvent(v, "durationchange", "error", 20000).catch(() => {}); v.currentTime = 0; await waitEvent(v, "seeked").catch(() => {}); } return v; }
export async function decode(ac, blob) { try { return await ac.decodeAudioData(await blob.arrayBuffer()); } catch { return null; } }

/**
 * film({ w, h, bits, fps, step, halted, stage }) records until stage ends.
 * stage({ g, ac, out }) sets things up and returns { start(), draw(t) -> true while it goes on, share(t) 0..1, end() }.
 * Connect sound to `out`. Returns { blob, ext, secs } or null when halted.
 */
export async function film({ w, h, bits, fps = 30, step, halted, stage, sound = true }) {
  const type = needRecorder(), c = makeCanvas(evenSize(w), evenSize(h)), g = c.getContext("2d"), ac = new AudioContext(), out = ac.createMediaStreamDestination(); let rec, s;
  try {
    await ac.resume(); s = await stage({ g, ac, out, W: c.width, H: c.height }); s.draw(0);
    const stream = c.captureStream(fps); if (sound) out.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
    rec = new MediaRecorder(stream, { ...(type.mime ? { mimeType: sound ? type.mime : type.mime.replace(/,(mp4a[^;]*|opus)/, "") } : {}), videoBitsPerSecond: bits || Math.min(16e6, Math.max(1.5e6, c.width * c.height * 4)) }); const parts = []; rec.ondataavailable = (e) => e.data.size && parts.push(e.data); const done = new Promise((r) => { rec.onstop = r; });
    rec.start(500); const t0 = performance.now(); await s.start?.();
    await new Promise((res, rej) => { const go = () => { try { const t = (performance.now() - t0) / 1000, on = s.draw(t); step?.(Math.min(1, s.share(t))); if (halted?.() || !on) res(); else setTimeout(go, 1000 / 60); } catch (e) { rej(e); } }; go(); });
    const secs = (performance.now() - t0) / 1000; await new Promise((r) => setTimeout(r, 60)); rec.stop(); await done;
    return halted?.() ? null : { blob: new Blob(parts, { type: (type.mime || "video/webm").split(";")[0] }), ext: type.ext, secs, w: c.width, h: c.height };
  } finally { s?.end?.(); if (rec && rec.state !== "inactive") rec.stop(); ac.close().catch(() => {}); }
}
export const tooWide = (w, h, max) => { const k = Math.min(1, max / Math.max(w, h)); return [w * k, h * k]; };
