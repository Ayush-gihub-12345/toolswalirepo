"use client";

import { useEffect, useRef, useState } from "react";
import { cameraMessage } from "@/lib/qubit/p2p.js";
import { loadScript } from "./utils.js";

// Camera QR scanner. Uses the browser's BarcodeDetector when it can read QR codes, otherwise the self-hosted jsQR.
// Nothing leaves the device: frames are decoded locally and the camera is switched off as soon as this closes.

async function makeDecoder() {
  if (typeof BarcodeDetector !== "undefined") {
    try {
      const formats = (await BarcodeDetector.getSupportedFormats?.()) || ["qr_code"];
      if (formats.includes("qr_code")) {
        const detector = new BarcodeDetector({ formats: ["qr_code"] });
        return async (video) => (await detector.detect(video))[0]?.rawValue || "";
      }
    } catch { /* fall back to jsQR */ }
  }
  if (!window.jsQR) await loadScript("/vendor/qubit/jsqr.js");
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  return async (video) => {
    const w = video.videoWidth;
    if (!w) return "";
    const scale = Math.min(1, 960 / w);
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    return window.jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" })?.data || "";
  };
}

export function QrScanner({ accept = () => true, onResult, onClose }) {
  const videoRef = useRef(null);
  const latest = useRef({ accept, onResult });
  latest.current = { accept, onResult };
  const [error, setError] = useState("");
  const [hint, setHint] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let stopped = false;
    let stream = null;
    let timer = 0;
    const stop = () => { stopped = true; clearTimeout(timer); stream?.getTracks().forEach((t) => t.stop()); stream = null; };
    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) { setError(window.isSecureContext === false ? cameraMessage(null, false) : "This browser cannot use the camera. Paste the code instead."); return; }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      } catch (e) { if (!stopped) setError(cameraMessage(e, window.isSecureContext !== false)); return; }
      if (stopped) { stop(); return; }
      const video = videoRef.current;
      if (!video) { stop(); return; }
      video.srcObject = stream;
      await video.play().catch(() => {});
      let decode;
      try { decode = await makeDecoder(); } catch (e) { stop(); setError(e.message || "Could not load the scanner."); return; }
      if (stopped) return;
      setReady(true);
      const tick = async () => {
        if (stopped) return;
        try {
          const text = (await decode(video)).trim();
          if (text) {
            if (latest.current.accept(text)) { stop(); latest.current.onResult(text); return; }
            setHint("That QR code is not a QubitTools code.");
          }
        } catch { /* keep scanning */ }
        if (!stopped) timer = setTimeout(tick, 200);
      };
      tick();
    })();
    return stop;
  }, []);

  return (
    <div className="grid gap-3">
      {error ? (
        <p className="card p-4 text-sm" role="alert">{error}</p>
      ) : (
        <div className="relative overflow-hidden rounded-xl bg-black">
          <video ref={videoRef} muted playsInline className="aspect-[4/3] w-full object-cover" aria-label="Camera view" />
          {!ready && <p className="absolute inset-0 grid place-items-center text-sm text-white/80">Starting the camera…</p>}
        </div>
      )}
      {!error && <p className="text-muted text-sm" role="status">{hint || "Point the camera at the QR code on the other screen."}</p>}
      <div><button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>Close camera</button></div>
    </div>
  );
}
