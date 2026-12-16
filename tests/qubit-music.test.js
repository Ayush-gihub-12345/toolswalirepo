import { describe, it, expect } from "vitest";
import {
  pcOf, usesFlats, SCALES, scaleNotes, CHORD_TYPES, chordNotes, chordName, voiceChord, diatonicChords, PROGRESSIONS, progressionChords,
  GUITAR_CHORDS, GUITAR_STRINGS, fretNotes, DRUM_TRACKS, DRUM_PRESETS, DRUM_STEPS, parsePattern, presetGrid, stepTime, keyToOffset, keyToMidi, keyboardLayout, thereminMidi, thereminFreq,
} from "@/lib/qubit/music.js";

const names = (list) => list.map((n) => n.name).join(" ");

describe("note names", () => {
  it("reads pitch classes", () => {
    expect(pcOf("C")).toBe(0);
    expect(pcOf("c#")).toBe(1);
    expect(pcOf("Db")).toBe(1);
    expect(pcOf("B♭")).toBe(10);
    expect(pcOf("H")).toBeNull();
    expect(pcOf("")).toBeNull();
  });
  it("chooses flats or sharps like a musician would", () => {
    expect(usesFlats("F", false)).toBe(true);
    expect(usesFlats("G", false)).toBe(false);
    expect(usesFlats("D", true)).toBe(true); // D minor has a B-flat
    expect(usesFlats("D", false)).toBe(false);
    expect(usesFlats("Bb", false)).toBe(true);
    expect(usesFlats("F#", true)).toBe(false);
  });
});

describe("scales", () => {
  it("has well-formed scales", () => {
    for (const s of SCALES) { expect(s.steps[0]).toBe(0); expect([...s.steps].sort((a, b) => a - b)).toEqual(s.steps); expect(new Set(s.steps).size).toBe(s.steps.length); }
  });
  it("spells major scales", () => {
    expect(names(scaleNotes("C", "major"))).toBe("C D E F G A B");
    expect(names(scaleNotes("G", "major"))).toBe("G A B C D E F#");
    expect(names(scaleNotes("F", "major"))).toBe("F G A Bb C D E");
    expect(names(scaleNotes("Eb", "major"))).toBe("Eb F G Ab Bb C D");
    expect(names(scaleNotes("A", "major"))).toBe("A B C# D E F# G#");
  });
  it("spells minor and other scales", () => {
    expect(names(scaleNotes("A", "minor"))).toBe("A B C D E F G");
    expect(names(scaleNotes("D", "minor"))).toBe("D E F G A Bb C");
    expect(names(scaleNotes("E", "minor-pentatonic"))).toBe("E G A B D");
    expect(names(scaleNotes("A", "blues"))).toBe("A C D D# E G");
    expect(names(scaleNotes("C", "dorian"))).toBe("C D Eb F G A Bb");
  });
  it("returns nothing for unknown input", () => {
    expect(scaleNotes("X", "major")).toEqual([]);
    expect(scaleNotes("C", "nope")).toEqual([]);
  });
});

describe("chords", () => {
  it("builds chord tones", () => {
    expect(names(chordNotes("C", "maj"))).toBe("C E G");
    expect(names(chordNotes("A", "min"))).toBe("A C E");
    expect(names(chordNotes("G", "7"))).toBe("G B D F");
    expect(names(chordNotes("B", "dim"))).toBe("B D F");
    expect(names(chordNotes("C", "add9"))).toBe("C E G D");
    expect(names(chordNotes("D", "min"))).toBe("D F A");
    expect(chordNotes("C", "zzz")).toEqual([]);
  });
  it("names chords", () => {
    expect(chordName("A", "min")).toBe("Am");
    expect(chordName("G", "7")).toBe("G7");
    expect(chordName("C", "maj")).toBe("C");
    expect(chordName("F", "maj7")).toBe("Fmaj7");
  });
  it("has unique ids and steps starting at zero", () => {
    expect(new Set(CHORD_TYPES.map((c) => c.id)).size).toBe(CHORD_TYPES.length);
    for (const c of CHORD_TYPES) expect(c.steps[0]).toBe(0);
  });
  it("voices a chord upward from the chosen octave with a bass note", () => {
    expect(voiceChord("C", "maj", 3)).toEqual({ bass: 36, notes: [48, 52, 55] });
    expect(voiceChord("A", "min", 3)).toEqual({ bass: 45, notes: [57, 60, 64] });
    expect(voiceChord("X", "maj")).toBeNull();
  });
});

describe("diatonic chords", () => {
  it("gives the seven triads of C major", () => {
    const c = diatonicChords("C", "major");
    expect(c.map((x) => x.name)).toEqual(["C", "Dm", "Em", "F", "G", "Am", "Bdim"]);
    expect(c.map((x) => x.roman)).toEqual(["I", "ii", "iii", "IV", "V", "vi", "vii°"]);
  });
  it("gives the triads of A minor and G major", () => {
    expect(diatonicChords("A", "minor").map((x) => x.name)).toEqual(["Am", "Bdim", "C", "Dm", "Em", "F", "G"]);
    expect(diatonicChords("G", "major").map((x) => x.name)).toEqual(["G", "Am", "Bm", "C", "D", "Em", "F#dim"]);
    expect(diatonicChords("F", "major").map((x) => x.name)).toEqual(["F", "Gm", "Am", "Bb", "C", "Dm", "Edim"]);
  });
  it("gives sevenths", () => {
    expect(diatonicChords("C", "major", true).map((x) => x.name)).toEqual(["Cmaj7", "Dm7", "Em7", "Fmaj7", "G7", "Am7", "Bm7♭5"]);
  });
  it("has the right notes in each chord", () => {
    expect(names(diatonicChords("C", "major")[4].notes)).toBe("G B D");
  });
});

describe("progressions", () => {
  it("plays I V vi IV in G", () => {
    const p = PROGRESSIONS.find((x) => x.id === "pop");
    expect(progressionChords("G", p).map((c) => c.name)).toEqual(["G", "D", "Em", "C"]);
  });
  it("plays ii V I with sevenths", () => {
    const p = PROGRESSIONS.find((x) => x.id === "jazz");
    expect(progressionChords("C", p).map((c) => c.name)).toEqual(["Dm7", "G7", "Cmaj7", "Cmaj7"]);
  });
  it("plays a 12-bar blues with dominant chords", () => {
    const p = PROGRESSIONS.find((x) => x.id === "blues");
    const c = progressionChords("A", p).map((x) => x.name);
    expect(c).toHaveLength(12);
    expect(c.slice(0, 5)).toEqual(["A7", "A7", "A7", "A7", "D7"]);
    expect(c[8]).toBe("E7");
  });
  it("plays a minor progression", () => {
    const p = PROGRESSIONS.find((x) => x.id === "minor-epic");
    expect(progressionChords("A", p).map((c) => c.name)).toEqual(["Am", "F", "C", "G"]);
  });
  it("every progression gives chords for every key", () => {
    for (const p of PROGRESSIONS) for (const r of ["C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"]) {
      const chords = progressionChords(r, p);
      expect(chords).toHaveLength(p.degrees.length);
      for (const c of chords) expect(c.type).toBeTruthy();
    }
  });
});

describe("guitar chord shapes", () => {
  for (const g of GUITAR_CHORDS) {
    it(`${g.name} plays the right notes`, () => {
      expect(g.frets).toHaveLength(6);
      const notes = fretNotes(g.frets);
      expect(notes.length).toBeGreaterThanOrEqual(4);
      const want = chordNotes(g.root, g.type).map((n) => n.pc);
      const got = new Set(notes.map((n) => n.midi % 12));
      for (const pc of got) expect(want).toContain(pc); // nothing outside the chord
      expect(notes[0].midi % 12).toBe(pcOf(g.root)); // lowest note is the root
      if (want.length === 3) for (const pc of want) expect(got.has(pc)).toBe(true); // triads have all three notes
      else for (const pc of [want[0], want[1]]) expect(got.has(pc)).toBe(true); // sevenths at least root and third (or sus note)
      expect(g.name).toBe(chordName(g.root, g.type));
    });
  }
  it("has six strings in standard tuning", () => {
    expect(GUITAR_STRINGS).toHaveLength(6);
    expect(GUITAR_STRINGS[5] - GUITAR_STRINGS[0]).toBe(24);
    expect(fretNotes([-1, 3, 2, 0, 1, 0]).map((n) => n.midi)).toEqual([48, 52, 55, 60, 64]);
  });
});

describe("drums", () => {
  it("has well-formed presets", () => {
    expect(DRUM_STEPS).toBe(16);
    const ids = DRUM_TRACKS.map((t) => t.id);
    for (const p of DRUM_PRESETS) {
      expect(p.bpm).toBeGreaterThanOrEqual(60);
      for (const [id, pat] of Object.entries(p.tracks)) { expect(ids).toContain(id); expect(pat).toMatch(/^[x.]{16}$/); }
      const grid = presetGrid(p);
      expect(Object.keys(grid)).toEqual(ids);
      expect(Object.values(grid).flat().some(Boolean)).toBe(true);
      expect(grid.kick.length).toBe(16);
    }
    expect(new Set(DRUM_PRESETS.map((p) => p.id)).size).toBe(DRUM_PRESETS.length);
  });
  it("parses patterns", () => {
    expect(parsePattern("x...x...x...x...").filter(Boolean)).toHaveLength(4);
    expect(parsePattern("")).toHaveLength(16);
    expect(parsePattern("")).not.toContain(true);
  });
  it("times steps with swing", () => {
    expect(stepTime(0, 120)).toBe(0);
    expect(stepTime(4, 120)).toBeCloseTo(0.5, 9); // a beat at 120 BPM
    expect(stepTime(16, 120)).toBeCloseTo(2, 9); // a bar
    expect(stepTime(1, 120, 0.5)).toBeCloseTo(0.125 + 0.0625, 9);
    expect(stepTime(2, 120, 0.5)).toBeCloseTo(0.25, 9); // even steps do not move
    expect(stepTime(1, 120, 9)).toBeCloseTo(0.125 + 0.66 * 0.125, 9); // swing is capped
  });
});

describe("keyboard", () => {
  it("maps computer keys to notes", () => {
    expect(keyToOffset("a")).toBe(0);
    expect(keyToOffset("W")).toBe(1);
    expect(keyToOffset("j")).toBe(11);
    expect(keyToOffset("k")).toBe(12);
    expect(keyToOffset("z")).toBeNull();
    expect(keyToOffset("Enter")).toBeNull();
    expect(keyToOffset("")).toBeNull();
    expect(keyToMidi("a", 4)).toBe(60);
    expect(keyToMidi("h", 4)).toBe(69);
    expect(keyToMidi("q", 4)).toBeNull();
  });
  it("lays out keys", () => {
    const l = keyboardLayout(4, 2);
    expect(l.keys).toHaveLength(25);
    expect(l.whiteCount).toBe(15);
    expect(l.keys[0]).toMatchObject({ midi: 60, black: false, label: "C4", whiteIndex: 0 });
    expect(l.keys[1]).toMatchObject({ midi: 61, black: true, label: "C#4", whiteIndex: 0 });
    expect(l.keys[2]).toMatchObject({ midi: 62, black: false, whiteIndex: 1 });
    expect(l.keys[24]).toMatchObject({ midi: 84, label: "C6", whiteIndex: 14 });
    expect(l.keys.filter((k) => k.black)).toHaveLength(10);
  });
});

describe("theremin", () => {
  it("maps position to pitch", () => {
    expect(thereminMidi(0, 48, 84)).toBe(48);
    expect(thereminMidi(1, 48, 84)).toBe(84);
    expect(thereminMidi(0.5, 48, 84)).toBe(66);
    expect(thereminMidi(-3, 48, 84)).toBe(48);
    expect(thereminMidi(9, 48, 84)).toBe(84);
  });
  it("snaps to a scale", () => {
    const cMajor = [0, 2, 4, 5, 7, 9, 11];
    expect(thereminMidi(0.5, 48, 84, cMajor)).toBe(65); // 66 (F#) is not in C major; F and G are equally near and the lower one wins
    for (let i = 0; i <= 100; i++) expect(cMajor).toContain(thereminMidi(i / 100, 48, 84, cMajor) % 12);
  });
  it("gives a frequency", () => {
    expect(thereminFreq(0.5, 57, 81)).toBeCloseTo(440, 6); // 57 + 12 = 69 = A4
  });
});
