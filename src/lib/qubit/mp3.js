// Turning samples into an MP3 with LAME, which runs in the page itself. Needs a browser, since it loads a script.
import { toPcm16 } from "../qubit-kits/media.js";
import { loadScript } from "../../components_qubittools/utils.js";

/** Float channels as an MP3 blob. onProgress is called with 0 to 1 while it works. */
export async function encodeMp3(channels, rate, kbps = 192, onProgress) {
  await loadScript("/vendor/qubit/lame.min.js");
  const Lame = window.lamejs;
  if (!Lame) throw new Error("The MP3 encoder could not be loaded. Check your connection and try again.");
  const count = Math.min(2, channels.length);
  const encoder = new Lame.Mp3Encoder(count, rate, kbps);
  const left = toPcm16(channels[0]), right = count > 1 ? toPcm16(channels[1]) : null;
  const block = 1152, parts = [];
  for (let i = 0; i < left.length; i += block) {
    const piece = count > 1 ? encoder.encodeBuffer(left.subarray(i, i + block), right.subarray(i, i + block)) : encoder.encodeBuffer(left.subarray(i, i + block));
    if (piece.length) parts.push(new Uint8Array(piece));
    if (i % (block * 200) === 0) { onProgress?.(i / left.length); await new Promise((r) => setTimeout(r)); }
  }
  const last = encoder.flush();
  if (last.length) parts.push(new Uint8Array(last));
  return new Blob(parts, { type: "audio/mpeg" });
}
