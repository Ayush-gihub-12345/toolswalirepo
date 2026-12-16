import { describe, it, expect } from "vitest";
import {
  dbToGain, gainToDb, formatTime, peakOf, rmsOf, waveformPeaks, trimChannels, reverseChannels, toMono, matchChannels, changeSpeed, resample, applyGain, applyFades,
  processAudio, joinClips, encodeWav, waveSample, toneChannels, midiToFreq, freqToNote, parseNote, noteLabel, wavelengthM, detectPitch, tempoName, bpmFromTaps, noteLengths, TUNINGS,
} from "@/lib/qubit/audio.js";

const sine = (f, rate, n, amp = 0.5, harmonics = []) => {
  const o = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = Math.sin((2 * Math.PI * f * i) / rate); harmonics.forEach(([k, a]) => { s += a * Math.sin((2 * Math.PI * f * k * i) / rate); }); o[i] = amp * s; }
  return o;
};
const ramp = (n) => Float32Array.from({ length: n }, (_, i) => i / n);

describe("levels", () => {
  it("converts decibels and gain", () => {
    expect(dbToGain(0)).toBe(1);
    expect(dbToGain(-6.0206)).toBeCloseTo(0.5, 4);
    expect(gainToDb(2)).toBeCloseTo(6.0206, 3);
    expect(gainToDb(0)).toBe(-Infinity);
  });
  it("measures peak and rms", () => {
    const x = [Float32Array.from([0.1, -0.9, 0.3]), Float32Array.from([0.2, 0.2, 0.2])];
    expect(peakOf(x)).toBeCloseTo(0.9, 6);
    expect(rmsOf([sine(100, 8000, 8000, 1)])).toBeCloseTo(Math.SQRT1_2, 3);
    expect(rmsOf([new Float32Array(0)])).toBe(0);
  });
  it("formats time", () => {
    expect(formatTime(0)).toBe("0:00.00");
    expect(formatTime(75.5)).toBe("1:15.50");
    expect(formatTime(-3)).toBe("0:00.00");
  });
  it("draws waveform buckets from the loudest sample", () => {
    const x = new Float32Array(1000); x[10] = 0.8; x[990] = -0.6;
    const p = waveformPeaks([x], 10);
    expect(p).toHaveLength(10);
    expect(p[0]).toBeCloseTo(0.8, 6);
    expect(p[9]).toBeCloseTo(0.6, 6);
    expect(p[5]).toBe(0);
    expect(waveformPeaks([new Float32Array(0)], 4)).toHaveLength(4);
  });
});

describe("editing", () => {
  it("trims by seconds and clamps", () => {
    const x = [ramp(1000)];
    expect(trimChannels(x, 100, 2, 5)[0]).toHaveLength(300);
    expect(trimChannels(x, 100, 2, 5)[0][0]).toBeCloseTo(0.2, 6);
    expect(trimChannels(x, 100, -5, 999)[0]).toHaveLength(1000);
    expect(trimChannels(x, 100, 8, 3)[0]).toHaveLength(0); // end before start gives nothing
  });
  it("reverses without touching the original", () => {
    const x = Float32Array.from([1, 2, 3]);
    expect(Array.from(reverseChannels([x])[0])).toEqual([3, 2, 1]);
    expect(Array.from(x)).toEqual([1, 2, 3]);
  });
  it("mixes to mono and matches channel counts", () => {
    const l = Float32Array.from([1, 1]), r = Float32Array.from([0, -1]);
    expect(Array.from(toMono([l, r])[0])).toEqual([0.5, 0]);
    expect(matchChannels([l], 2)).toHaveLength(2);
    expect(matchChannels([l, r], 1)).toHaveLength(1);
    expect(matchChannels([l, r], 2)).toHaveLength(2);
  });
  it("changes speed and length together, and doubles pitch at 2x", () => {
    const x = sine(440, 44100, 44100);
    const fast = changeSpeed([x], 2)[0];
    expect(fast.length).toBe(22050);
    expect(detectPitch(fast.slice(0, 4096), 44100)).toBeCloseTo(880, -1);
    expect(changeSpeed([x], 0.5)[0].length).toBe(88200);
    expect(changeSpeed([x], 1)[0]).not.toBe(x);
  });
  it("resamples to a new rate", () => {
    const x = sine(100, 8000, 8000);
    const y = resample([x], 8000, 16000)[0];
    expect(y.length).toBe(16000);
    expect(detectPitch(y.slice(0, 4096), 16000, { minFreq: 50 })).toBeCloseTo(100, 0);
  });
  it("applies gain", () => {
    expect(applyGain([Float32Array.from([0.5, -0.5])], 2)[0][1]).toBe(-1);
  });
  it("fades in and out in straight lines and shortens overlapping fades", () => {
    const ones = [new Float32Array(100).fill(1)];
    const f = applyFades(ones, 100, 0.2, 0.2)[0];
    expect(f[0]).toBe(0);
    expect(f[10]).toBeCloseTo(0.5, 6);
    expect(f[20]).toBe(1);
    expect(f[99]).toBe(0);
    expect(f[89]).toBeCloseTo(0.5, 6);
    const over = applyFades(ones, 100, 0.9, 0.9)[0];
    expect(over.every((v) => v >= 0 && v <= 1)).toBe(true);
    expect(over[0]).toBe(0);
  });
});

describe("processAudio", () => {
  const x = [sine(220, 8000, 16000, 0.25)]; // 2 seconds, peak 0.25
  it("does trim, speed and reports the result", () => {
    const r = processAudio(x, 8000, { start: 0.5, end: 1.5, speed: 2 });
    expect(r.seconds).toBeCloseTo(0.5, 3);
    expect(r.channels[0]).toHaveLength(4000);
  });
  it("normalises the peak to -1 dB", () => {
    const r = processAudio(x, 8000, { normalize: true });
    expect(r.peak).toBeCloseTo(dbToGain(-1), 3);
  });
  it("applies gain in dB when not normalising", () => {
    const r = processAudio(x, 8000, { gainDb: 6.0206 });
    expect(r.peak).toBeCloseTo(0.5, 3);
  });
  it("reverses and fades in the right order", () => {
    const r = processAudio([ramp(1000)], 1000, { reverse: true, fadeIn: 0.1 });
    expect(r.channels[0][0]).toBe(0); // fade-in starts silent
    expect(r.channels[0][500]).toBeCloseTo(499 / 1000, 6); // reversed ramp: sample 500 was sample 499
  });
  it("mono mix halves the channel count", () => {
    expect(processAudio([x[0], x[0]], 8000, { mono: true }).channels).toHaveLength(1);
  });
});

describe("join", () => {
  it("joins clips with a gap, converting rate and channels", () => {
    const a = { channels: [new Float32Array(100).fill(0.5)], rate: 100 };
    const b = { channels: [new Float32Array(50).fill(-0.5), new Float32Array(50).fill(-0.5)], rate: 50 };
    const r = joinClips([a, b], 0.5);
    expect(r.rate).toBe(100);
    expect(r.channels).toHaveLength(2); // widest clip wins
    expect(r.channels[0]).toHaveLength(100 + 50 + 100); // clip a + gap + clip b resampled from 50 Hz to 100 Hz
    expect(r.channels[0][0]).toBe(0.5);
    expect(r.channels[1][120]).toBe(0); // inside the gap
    expect(r.channels[0][220]).toBeCloseTo(-0.5, 6);
    expect(r.seconds).toBeCloseTo(2.5, 6);
  });
});

describe("wav", () => {
  it("writes a valid 16-bit header and clipped samples", () => {
    const buf = encodeWav([Float32Array.from([0, 1, -1, 2, -2])], 8000, 16);
    const v = new DataView(buf);
    const tag = (o) => String.fromCharCode(...new Uint8Array(buf, o, 4));
    expect([tag(0), tag(8), tag(12), tag(36)]).toEqual(["RIFF", "WAVE", "fmt ", "data"]);
    expect(buf.byteLength).toBe(44 + 10);
    expect(v.getUint32(4, true)).toBe(36 + 10);
    expect([v.getUint16(20, true), v.getUint16(22, true), v.getUint32(24, true), v.getUint32(28, true), v.getUint16(32, true), v.getUint16(34, true)]).toEqual([1, 1, 8000, 16000, 2, 16]);
    expect([0, 1, 2, 3, 4].map((i) => v.getInt16(44 + i * 2, true))).toEqual([0, 32767, -32768, 32767, -32768]);
  });
  it("interleaves stereo and supports 24-bit", () => {
    const buf = encodeWav([Float32Array.from([0.5]), Float32Array.from([-0.5])], 44100, 24);
    const v = new DataView(buf);
    expect(buf.byteLength).toBe(44 + 6);
    expect(v.getUint16(32, true)).toBe(6);
    const s = (o) => { let x = v.getUint8(o) | (v.getUint8(o + 1) << 8) | (v.getUint8(o + 2) << 16); return x & 0x800000 ? x - 0x1000000 : x; };
    expect(s(44)).toBe(Math.round(0.5 * 8388607));
    expect(s(47)).toBe(Math.round(-0.5 * 8388608));
  });
  it("refuses empty audio and odd bit depths", () => {
    expect(() => encodeWav([new Float32Array(0)], 44100)).toThrow();
    expect(() => encodeWav([], 44100)).toThrow();
    expect(() => encodeWav([new Float32Array(2)], 44100, 8)).toThrow();
  });
});

describe("tone", () => {
  it("makes the four waveforms", () => {
    expect(waveSample("sine", 0.25)).toBeCloseTo(1, 9);
    expect(waveSample("square", 0.1)).toBe(1);
    expect(waveSample("square", 0.6)).toBe(-1);
    expect(waveSample("triangle", 0)).toBe(-1);
    expect(waveSample("triangle", 0.5)).toBe(1);
    expect(waveSample("sawtooth", 0)).toBe(-1);
    expect(waveSample("sawtooth", 0.75)).toBe(0.5);
  });
  it("makes a tone at the right pitch and length with soft ends", () => {
    const [t] = toneChannels({ freq: 440, seconds: 1, rate: 44100, volume: 0.5 });
    expect(t).toHaveLength(44100);
    expect(t[0]).toBe(0);
    expect(Math.abs(t[44099])).toBeLessThan(0.01);
    expect(peakOf([t])).toBeLessThanOrEqual(0.5);
    expect(detectPitch(t.slice(10000, 14096), 44100)).toBeCloseTo(440, 0);
  });
  it("keeps the frequency below Nyquist", () => {
    expect(toneChannels({ freq: 99999, seconds: 0.1, rate: 8000 })[0]).toHaveLength(800);
  });
});

describe("notes", () => {
  it("maps MIDI to frequency", () => {
    expect(midiToFreq(69)).toBe(440);
    expect(midiToFreq(60)).toBeCloseTo(261.6256, 3);
    expect(midiToFreq(69, 432)).toBe(432);
    expect(midiToFreq(81)).toBeCloseTo(880, 9);
  });
  it("finds the nearest note and cents", () => {
    expect(freqToNote(440)).toMatchObject({ name: "A", octave: 4, midi: 69, cents: 0 });
    expect(freqToNote(82.41)).toMatchObject({ name: "E", octave: 2 });
    const sharp = freqToNote(440 * Math.pow(2, 20 / 1200));
    expect(sharp.name).toBe("A");
    expect(sharp.cents).toBeCloseTo(20, 0);
    expect(freqToNote(466.16)).toMatchObject({ name: "A#", octave: 4 });
    expect(freqToNote(0)).toBeNull();
    expect(freqToNote(440, 0)).toBeNull();
  });
  it("parses note names", () => {
    expect(parseNote("A4")).toBe(69);
    expect(parseNote("c4")).toBe(60);
    expect(parseNote("C#4")).toBe(61);
    expect(parseNote("Db4")).toBe(61);
    expect(parseNote("B♭3")).toBe(58);
    expect(parseNote("C-1")).toBe(0);
    expect(parseNote("H4")).toBeNull();
    expect(parseNote("")).toBeNull();
    expect(noteLabel(61)).toBe("C#4");
  });
  it("gives wavelength in air", () => {
    expect(wavelengthM(343)).toBeCloseTo(1, 9);
  });
  it("lists tunings with real notes", () => {
    for (const t of TUNINGS) for (const n of t.notes) expect(parseNote(n)).not.toBeNull();
    expect(midiToFreq(parseNote("E2"))).toBeCloseTo(82.407, 2);
  });
});

describe("pitch detection", () => {
  const rates = [44100, 48000];
  const cases = [["E1", 41.2034], ["E2", 82.4069], ["A2", 110], ["D3", 146.832], ["B3", 246.942], ["E4", 329.628], ["A4", 440], ["E5", 659.255]];
  for (const rate of rates) {
    for (const [name, f] of cases) {
      it(`hears ${name} at ${rate} Hz sampling, with harmonics`, () => {
        const buf = sine(f, rate, 4096, 0.4, [[2, 0.5], [3, 0.3]]);
        const got = detectPitch(buf, rate);
        expect(got).not.toBeNull();
        expect(Math.abs(got / f - 1)).toBeLessThan(0.004);
      });
    }
  }
  it("returns null for silence, quiet hiss and noise", () => {
    expect(detectPitch(new Float32Array(4096), 44100)).toBeNull();
    expect(detectPitch(sine(440, 44100, 4096, 0.001), 44100)).toBeNull();
    let seed = 1;
    const noise = Float32Array.from({ length: 4096 }, () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647 - 0.5) * 0.6; });
    expect(detectPitch(noise, 44100)).toBeNull();
  });
});

describe("tempo", () => {
  it("names tempos", () => {
    expect(tempoName(30)).toBe("Grave");
    expect(tempoName(72)).toBe("Adagio");
    expect(tempoName(100)).toBe("Andante");
    expect(tempoName(120)).toBe("Allegro");
    expect(tempoName(210)).toBe("Prestissimo");
  });
  it("averages tap times", () => {
    expect(bpmFromTaps([0])).toBeNull();
    expect(bpmFromTaps([0, 500, 1000, 1500]).bpm).toBeCloseTo(120, 9);
    expect(bpmFromTaps([0, 500, 1000, 1500]).taps).toBe(4);
    // only the last eight taps count
    const t = [0, 100, 200, 300, ...Array.from({ length: 8 }, (_, i) => 1000 + i * 600)];
    expect(bpmFromTaps(t).bpm).toBeCloseTo(100, 9);
    expect(bpmFromTaps([5, 5])).toBeNull();
  });
  it("gives note lengths in milliseconds", () => {
    const l = noteLengths(120);
    const q = l.find((r) => r.label === "1/4");
    expect(q.straight).toBe(500);
    expect(q.dotted).toBe(750);
    expect(q.triplet).toBeCloseTo(333.333, 2);
    expect(l.find((r) => r.label === "1/8").straight).toBe(250);
    expect(l.find((r) => r.label === "1/1").straight).toBe(2000);
  });
});
