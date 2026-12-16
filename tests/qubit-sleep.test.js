import { describe, expect, it } from "vitest";
import {
  BINAURAL_PRESETS, BREATH_PATTERNS, LAYERS, MIXER_PRESETS, TIMER_OPTIONS, binauralFreqs, brainwaveBand, breathSize, clamp01, countActive, cycleSeconds, fadeSeconds, formatCountdown,
  lullabyMelody, mulberry32, nextIndex, phaseAt, phasesFor, presetLevels, scaleMidiRange, timerLabel, timerState,
} from "@/lib/qubit/sleep.js";

describe("layers and presets", () => {
  it("has ten unique layers", () => {
    expect(LAYERS).toHaveLength(10);
    expect(new Set(LAYERS.map((l) => l.id)).size).toBe(10);
  });
  it("only uses known layers and 0 to 1 levels in every preset", () => {
    const ids = new Set(LAYERS.map((l) => l.id));
    for (const p of MIXER_PRESETS) {
      for (const [k, v] of Object.entries(p.levels)) {
        expect(ids.has(k)).toBe(true);
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
    }
  });
  it("fills missing layers with 0", () => {
    const l = presetLevels(MIXER_PRESETS[0]);
    expect(Object.keys(l)).toHaveLength(10);
    expect(l.fire).toBe(0);
    expect(l.rain).toBe(0.7);
    expect(countActive(l)).toBe(3);
  });
  it("clamps levels", () => {
    expect(clamp01(2)).toBe(1);
    expect(clamp01(-1)).toBe(0);
    expect(clamp01(NaN)).toBe(0);
  });
});

describe("sleep timer", () => {
  it("labels the options", () => {
    expect(TIMER_OPTIONS.map(timerLabel)).toEqual(["Off", "15 min", "30 min", "45 min", "1 h", "1.5 h", "2 h", "8 h"]);
  });
  it("fades over a tenth of the time, between 5 and 60 seconds", () => {
    expect(fadeSeconds(15 * 60)).toBe(60);
    expect(fadeSeconds(30)).toBe(5);
    expect(fadeSeconds(120)).toBe(12);
    expect(fadeSeconds(3)).toBe(3);
    expect(fadeSeconds(0)).toBe(0);
  });
  it("formats the countdown", () => {
    expect(formatCountdown(0)).toBe("0:00");
    expect(formatCountdown(59.2)).toBe("1:00");
    expect(formatCountdown(754)).toBe("12:34");
    expect(formatCountdown(3725)).toBe("1:02:05");
    expect(formatCountdown(NaN)).toBe("0:00");
  });
  it("reports the timer state", () => {
    expect(timerState(0, 0, 5000).active).toBe(false);
    const early = timerState(0, 30, 60 * 1000);
    expect(early.active).toBe(true);
    expect(early.fading).toBe(false);
    expect(early.fadeGain).toBe(1);
    expect(early.remaining).toBe(1740);
    // 30 min = 1800 s, fade = 60 s, so 30 s left is half way through the fade.
    const mid = timerState(0, 30, 1770 * 1000);
    expect(mid.fading).toBe(true);
    expect(mid.fadeGain).toBeCloseTo(0.5, 5);
    const end = timerState(0, 30, 1800 * 1000);
    expect(end.done).toBe(true);
    expect(end.fadeGain).toBe(0);
    expect(timerState(0, 30, 9999 * 1000).remaining).toBe(0);
  });
});

describe("binaural beats", () => {
  it("puts the beat on the right ear", () => {
    expect(binauralFreqs(200, 6)).toEqual({ left: 200, right: 206, beat: 6 });
    expect(binauralFreqs(220, 0.5).right).toBe(220.5);
  });
  it("keeps carrier and beat in range", () => {
    expect(binauralFreqs(10, 100)).toEqual({ left: 80, right: 110, beat: 30 });
    expect(binauralFreqs(9999, 0).left).toBe(500);
    expect(binauralFreqs(NaN, NaN).left).toBe(80);
  });
  it("names the bands", () => {
    expect(brainwaveBand(2)).toBe("Delta");
    expect(brainwaveBand(6)).toBe("Theta");
    expect(brainwaveBand(10)).toBe("Alpha");
    expect(brainwaveBand(20)).toBe("Beta");
  });
  it("has presets whose bands match their names", () => {
    const by = Object.fromEntries(BINAURAL_PRESETS.map((p) => [p.id, p]));
    expect(brainwaveBand(by.deep.beat)).toBe("Delta");
    expect(brainwaveBand(by.relax.beat)).toBe("Theta");
    expect(brainwaveBand(by.calm.beat)).toBe("Alpha");
    expect(brainwaveBand(by.focus.beat)).toBe("Beta");
    for (const p of BINAURAL_PRESETS) expect(binauralFreqs(p.carrier, p.beat).beat).toBe(p.beat);
  });
});

describe("lullaby melody", () => {
  it("lists scale notes in a range", () => {
    expect(scaleMidiRange("C", "major-pentatonic", 60, 72)).toEqual([60, 62, 64, 67, 69, 72]);
    expect(scaleMidiRange("A", "minor-pentatonic", 57, 69)).toEqual([57, 60, 62, 64, 67, 69]);
  });
  it("stays inside the note list and moves gently", () => {
    const notes = scaleMidiRange("C", "major-pentatonic", 60, 84);
    const rng = mulberry32(7);
    let ix = 4;
    for (let i = 0; i < 2000; i++) {
      const n = nextIndex(ix, notes.length, rng);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(notes.length);
      expect(Math.abs(n - ix)).toBeLessThanOrEqual(3);
      ix = n;
    }
  });
  it("is the same for the same seed", () => {
    const notes = scaleMidiRange("G", "major-pentatonic", 67, 91);
    const a = lullabyMelody(notes, 32, 0.7, mulberry32(42));
    const b = lullabyMelody(notes, 32, 0.7, mulberry32(42));
    expect(a).toEqual(b);
    expect(a).toHaveLength(32);
    for (const n of a) expect(n === null || notes.includes(n)).toBe(true);
  });
  it("follows the density", () => {
    const notes = scaleMidiRange("C", "major-pentatonic", 60, 84);
    const dense = lullabyMelody(notes, 400, 1, mulberry32(1)).filter((n) => n !== null).length;
    const sparse = lullabyMelody(notes, 400, 0.25, mulberry32(1)).filter((n) => n !== null).length;
    const none = lullabyMelody(notes, 50, 0, mulberry32(1)).filter((n) => n !== null).length;
    expect(dense).toBe(400);
    expect(sparse).toBeGreaterThan(60);
    expect(sparse).toBeLessThan(140);
    expect(none).toBe(0);
    expect(lullabyMelody([], 10, 1, mulberry32(1))).toEqual([]);
  });
});

describe("breathing guide", () => {
  const p478 = phasesFor(BREATH_PATTERNS[0].steps);
  it("builds the 4-7-8 phases without the empty one", () => {
    expect(p478.map((p) => [p.id, p.seconds])).toEqual([["inhale", 4], ["hold", 7], ["exhale", 8]]);
    expect(cycleSeconds(p478)).toBe(19);
  });
  it("builds box breathing with four phases", () => {
    const box = phasesFor(BREATH_PATTERNS[1].steps);
    expect(box.map((p) => p.id)).toEqual(["inhale", "hold", "exhale", "rest"]);
    expect(cycleSeconds(box)).toBe(16);
  });
  it("finds the phase at a time", () => {
    const a = phaseAt(0, p478);
    expect(a.phase.id).toBe("inhale");
    expect(a.cycle).toBe(0);
    expect(phaseAt(3.9, p478).phase.id).toBe("inhale");
    const h = phaseAt(4, p478);
    expect(h.phase.id).toBe("hold");
    expect(h.progress).toBe(0);
    expect(phaseAt(10.9, p478).phase.id).toBe("hold");
    expect(phaseAt(11, p478).phase.id).toBe("exhale");
    const e = phaseAt(15, p478);
    expect(e.left).toBe(4);
    expect(e.progress).toBe(0.5);
    const next = phaseAt(19, p478);
    expect(next.phase.id).toBe("inhale");
    expect(next.cycle).toBe(1);
    expect(phaseAt(19 * 3 + 5, p478).cycle).toBe(3);
  });
  it("handles odd input", () => {
    expect(phaseAt(5, [])).toBe(null);
    expect(phaseAt(-5, p478).phase.id).toBe("inhale");
  });
  it("sizes the circle with the breath", () => {
    expect(breathSize(0, p478)).toBe(0);
    expect(breathSize(2, p478)).toBe(0.5);
    expect(breathSize(5, p478)).toBe(1); // holding after the in breath
    expect(breathSize(11, p478)).toBe(1);
    expect(breathSize(15, p478)).toBe(0.5);
    const box = phasesFor(BREATH_PATTERNS[1].steps);
    expect(breathSize(13, box)).toBe(0); // the rest after the out breath
    expect(breathSize(5, box)).toBe(1);
  });
});
