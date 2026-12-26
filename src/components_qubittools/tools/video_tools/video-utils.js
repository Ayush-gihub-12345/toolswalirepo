// Small browser helpers shared by the video tools.
import { makeZip } from "@/lib/qubit/zip.js";

export const isVideo = (f) => /^video\//.test(f.type) || /\.(mp4|m4v|mov|webm|ogv|mkv|avi|3gp)$/i.test(f.name);

// What this browser can record to, best first. null when it cannot record at all.
export function pickRecorderType() {
  if (typeof window === "undefined" || typeof window.MediaRecorder === "undefined") return null;
  const list = [
    ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "mp4"], ["video/mp4", "mp4"],
    ["video/webm;codecs=vp9,opus", "webm"], ["video/webm;codecs=vp8,opus", "webm"], ["video/webm", "webm"],
  ];
  for (const [mime, ext] of list) { try { if (window.MediaRecorder.isTypeSupported(mime)) return { mime, ext }; } catch { /* try next */ } }
  return { mime: "", ext: "webm" };
}

export const waitEvent = (el, ok, bad = "error", ms = 8000) => new Promise((resolve, reject) => {
  let t;
  const done = (fn, v) => { clearTimeout(t); el.removeEventListener(ok, onOk); el.removeEventListener(bad, onBad); fn(v); };
  const onOk = () => done(resolve);
  const onBad = () => done(reject, new Error("This video could not be read. Try an MP4 (H.264) or WebM file."));
  el.addEventListener(ok, onOk);
  el.addEventListener(bad, onBad);
  t = setTimeout(() => done(reject, new Error("This video took too long to open.")), ms);
});

// Moves a video to time t and waits until that frame is ready.
export async function seekTo(v, t) {
  if (Math.abs(v.currentTime - t) < 0.001 && v.readyState >= 2) return;
  const p = waitEvent(v, "seeked", "error", 6000);
  v.currentTime = t;
  await p;
}

export async function loadVideo(file) {
  const url = URL.createObjectURL(file);
  const el = document.createElement("video");
  el.muted = true;
  el.loop = true;
  el.playsInline = true;
  el.preload = "auto";
  el.src = url;
  try { await waitEvent(el, "loadedmetadata"); } catch (e) { URL.revokeObjectURL(url); throw new Error(`${file.name}: ${e.message}`); }
  if (!el.videoWidth) { URL.revokeObjectURL(url); throw new Error(`${file.name} has no picture to show.`); }
  return { el, url, w: el.videoWidth, h: el.videoHeight, duration: el.duration };
}

export const zipFiles = (files) => new Blob([makeZip(files)], { type: "application/zip" });
export const bitrateFor = (w, h, fps, q) => Math.round(Math.min(20e6, Math.max(8e5, w * h * fps * 0.1 * ({ small: 0.5, good: 1, high: 1.7 }[q] || 1))));
