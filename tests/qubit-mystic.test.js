import { describe, it, expect } from "vitest";
import { DECK, SPREADS, SUITS, cardById, drawSpread, shuffled, seededRng, cardOfTheDay, readSpread, meaningOf } from "@/lib/qubit/tarot.js";
import { QUESTIONS, ELEMENTS, readPalm, LINES, MOUNTS } from "@/lib/qubit/palmistry.js";

describe("tarot deck", () => {
  it("has the 78 traditional cards with unique ids", () => {
    expect(DECK).toHaveLength(78);
    expect(new Set(DECK.map((c) => c.id)).size).toBe(78);
    expect(new Set(DECK.map((c) => c.name)).size).toBe(78);
    expect(DECK.filter((c) => c.arcana === "major")).toHaveLength(22);
    for (const s of SUITS) expect(DECK.filter((c) => c.suit === s.id)).toHaveLength(14);
  });
  it("names the cards correctly", () => {
    expect(DECK[0].name).toBe("The Fool");
    expect(DECK[21].name).toBe("The World");
    expect(cardById("major-13").name).toBe("Death");
    expect(cardById("wands-1").name).toBe("Ace of Wands");
    expect(cardById("cups-11").name).toBe("Page of Cups");
    expect(cardById("swords-12").name).toBe("Knight of Swords");
    expect(cardById("pentacles-14").name).toBe("King of Pentacles");
    expect(cardById("major-6").numeral).toBe("VI");
    expect(cardById("nope")).toBeNull();
  });
  it("gives every card an upright and a reversed meaning", () => {
    for (const c of DECK) { expect(c.upright.length, c.id).toBeGreaterThan(8); expect(c.reversed.length, c.id).toBeGreaterThan(8); expect(c.upright).not.toBe(c.reversed); }
  });
});

describe("drawing", () => {
  it("shuffles the whole deck without losing a card", () => {
    const d = shuffled(seededRng("a"));
    expect(d).toHaveLength(78);
    expect(new Set(d.map((c) => c.id)).size).toBe(78);
  });
  it("draws the right number of different cards for each spread", () => {
    const sizes = { one: 1, three: 3, love: 5, celtic: 10 };
    for (const s of SPREADS) {
      const r = drawSpread(s.id, { rng: seededRng(s.id) });
      expect(r).toHaveLength(sizes[s.id]);
      expect(new Set(r.map((x) => x.card.id)).size).toBe(sizes[s.id]);
      expect(r.map((x) => x.position)).toEqual(s.positions);
    }
  });
  it("can turn reversals off", () => {
    for (let i = 0; i < 20; i++) expect(drawSpread("celtic", { reversals: false, rng: seededRng(`x${i}`) }).some((x) => x.reversed)).toBe(false);
  });
  it("reverses about a third of cards when allowed", () => {
    let rev = 0, total = 0;
    for (let i = 0; i < 400; i++) for (const x of drawSpread("celtic", { rng: seededRng(`r${i}`) })) { total++; if (x.reversed) rev++; }
    expect(rev / total).toBeGreaterThan(0.28);
    expect(rev / total).toBeLessThan(0.39);
  });
  it("gives the same card of the day for the same date and name", () => {
    expect(cardOfTheDay("2026-12-16")).toEqual(cardOfTheDay("2026-12-16"));
    expect(cardOfTheDay("2026-12-16", " Ayush ")).toEqual(cardOfTheDay("2026-12-16", "ayush"));
    const ids = new Set(Array.from({ length: 60 }, (_, i) => cardOfTheDay(`2026-01-${i}`).card.id));
    expect(ids.size).toBeGreaterThan(30);
  });
  it("writes a reading", () => {
    const r = readSpread([{ position: "Past", card: cardById("major-0"), reversed: false }, { position: "Present", card: cardById("cups-2"), reversed: true }]);
    expect(r.lines[0]).toContain("Past: The Fool points to new beginnings");
    expect(r.lines[1]).toContain("(reversed)");
    expect(r.summary).toMatch(/reversed card/);
    expect(meaningOf({ card: cardById("major-0"), reversed: true })).toContain("recklessness");
  });
});

describe("palmistry", () => {
  it("maps hand shape to the four hand types", () => {
    expect(readPalm({ palm: "square", fingers: "short" }).element.name).toBe("Earth hand");
    expect(readPalm({ palm: "square", fingers: "longer" }).element.name).toBe("Air hand");
    expect(readPalm({ palm: "long", fingers: "short" }).element.name).toBe("Fire hand");
    expect(readPalm({ palm: "long", fingers: "longer" }).element.name).toBe("Water hand");
    expect(readPalm({ palm: "square" }).element).toBeNull();
    expect(Object.keys(ELEMENTS)).toHaveLength(4);
  });
  it("reads only what was answered", () => {
    expect(readPalm({}).sections).toEqual([]);
    const r = readPalm({ heart: "between", life: "wide", bogus: "x", head: "nope" });
    expect(r.sections.map((s) => s.id)).toEqual(["heart", "life"]);
    expect(r.answered).toBe(2);
    expect(r.sections[0].text).toMatch(/balanced heart/i);
  });
  it("covers every option of every question", () => {
    for (const q of QUESTIONS) {
      expect(q.options.length).toBeGreaterThan(1);
      if (["palm", "fingers"].includes(q.id)) continue;
      for (const o of q.options) expect(readPalm({ [q.id]: o.id }).sections, `${q.id}/${o.id}`).toHaveLength(1);
    }
    expect(LINES).toHaveLength(5);
    expect(MOUNTS).toHaveLength(6);
  });
});
