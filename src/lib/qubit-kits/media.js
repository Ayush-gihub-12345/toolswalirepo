// Sound files: what each format is, and the lists the converters are built from.
import { rows } from "./make.js";

// id | name | extension | mime | can the browser read it | notes
export const AUDIO_IN = rows(`
mp3|MP3|mp3|audio/mpeg|The format nearly every player understands
wav|WAV|wav|audio/wav|Uncompressed, large but loses nothing
m4a|M4A (AAC)|m4a|audio/mp4|Apple Music, voice memos and most phone recordings
aac|AAC|aac|audio/aac|The sound inside most videos
ogg|OGG Vorbis|ogg|audio/ogg|Open format, used by games and Firefox
opus|Opus|opus|audio/ogg|Very good at low bitrates, used by WhatsApp and Discord
flac|FLAC|flac|audio/flac|Compressed with nothing lost
webm|WebM audio|webm|audio/webm|What browsers record in
amr|AMR|amr|audio/amr|Old phone voice recordings
wma|WMA|wma|audio/x-ms-wma|Old Windows Media files
aiff|AIFF|aiff|audio/aiff|Uncompressed, from Apple
caf|CAF|caf|audio/x-caf|Apple's container for long recordings
mp4|MP4 video (sound only)|mp4|video/mp4|Takes the sound out of a video
mkv|MKV video (sound only)|mkv|video/x-matroska|Takes the sound out of a video
mov|MOV video (sound only)|mov|video/quicktime|Takes the sound out of a video
`).map(([id, name, ext, mime, note]) => ({ id, name, ext, mime, note }));

export const AUDIO_OUT = rows(`
mp3|MP3|mp3|Plays everywhere. Made here with the LAME encoder.
wav|WAV|wav|Nothing is lost, but the file is large.
`).map(([id, name, ext, note]) => ({ id, name, ext, note }));

export const BITRATES = [64, 96, 128, 160, 192, 256, 320];
export const SAMPLE_RATES = [8000, 11025, 16000, 22050, 32000, 44100, 48000];
export const BIT_DEPTHS = [8, 16, 24, 32];

/** How big an MP3 will be: bitrate in kbit/s over a number of seconds. */
export const mp3Size = (seconds, kbps) => (seconds * kbps * 1000) / 8;
export const wavSize = (seconds, rate, depth, channels) => (seconds * rate * (depth / 8) * channels) + 44;

/** Audio samples as a WAV file. channels is an array of Float32Array, one for each channel. */
export function toWav(channels, rate, depth = 16) {
  const count = channels.length, frames = channels[0]?.length || 0, bytes = depth / 8;
  const float = depth === 32;
  const buffer = new ArrayBuffer(44 + frames * count * bytes), view = new DataView(buffer);
  const text = (at, s) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + frames * count * bytes, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, float ? 3 : 1, true);
  view.setUint16(22, count, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * count * bytes, true);
  view.setUint16(32, count * bytes, true);
  view.setUint16(34, depth, true);
  text(36, "data");
  view.setUint32(40, frames * count * bytes, true);
  let at = 44;
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < count; c++) {
      const v = Math.max(-1, Math.min(1, channels[c][i] || 0));
      if (depth === 8) view.setUint8(at, Math.round((v + 1) * 127.5));
      else if (depth === 16) view.setInt16(at, Math.round(v * 32767), true);
      else if (depth === 24) { const n = Math.round(v * 8388607); view.setUint8(at, n & 255); view.setUint8(at + 1, (n >> 8) & 255); view.setUint8(at + 2, (n >> 16) & 255); }
      else view.setFloat32(at, v, true);
      at += bytes;
    }
  }
  return new Uint8Array(buffer);
}

/** Float samples as 16-bit whole numbers, which the MP3 encoder wants. */
export const toPcm16 = (data) => {
  const out = new Int16Array(data.length);
  for (let i = 0; i < data.length; i++) out[i] = Math.max(-32768, Math.min(32767, Math.round((data[i] || 0) * 32767)));
  return out;
};
/** Change the number of samples a second, by straight-line interpolation. */
export function resample(data, from, to) {
  if (from === to) return data;
  const out = new Float32Array(Math.round((data.length * to) / from));
  const step = from / to;
  for (let i = 0; i < out.length; i++) {
    const at = i * step, low = Math.floor(at), high = Math.min(low + 1, data.length - 1);
    out[i] = data[low] + (data[high] - data[low]) * (at - low);
  }
  return out;
}
export const toMono = (channels) => {
  if (channels.length === 1) return channels;
  const out = new Float32Array(channels[0].length);
  for (let i = 0; i < out.length; i++) out[i] = channels.reduce((s, c) => s + (c[i] || 0), 0) / channels.length;
  return [out];
};
/** The loudest sample, and how much to multiply by to bring it to a level in decibels. */
export function peak(channels) {
  let top = 0;
  for (const c of channels) for (let i = 0; i < c.length; i++) { const v = Math.abs(c[i]); if (v > top) top = v; }
  return top;
}
export const gainTo = (channels, db) => {
  const top = peak(channels);
  return top > 0 ? 10 ** (db / 20) / top : 1;
};
export const applyGain = (channels, factor) => channels.map((c) => { const out = new Float32Array(c.length); for (let i = 0; i < c.length; i++) out[i] = Math.max(-1, Math.min(1, c[i] * factor)); return out; });
