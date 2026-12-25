// ISO 286-1 limits for holes and shafts up to 500 mm. Values are in micrometres.
// Size steps: over the number before, up to this one.
export const STEPS = [3, 6, 10, 18, 30, 50, 80, 120, 180, 250, 315, 400, 500];
const row = (s) => s.split(" ").map(Number);
export const IT = {
  5: row("4 5 6 8 9 11 13 15 18 20 23 25 27"),
  6: row("6 8 9 11 13 16 19 22 25 29 32 36 40"),
  7: row("10 12 15 18 21 25 30 35 40 46 52 57 63"),
  8: row("14 18 22 27 33 39 46 54 63 72 81 89 97"),
  9: row("25 30 36 43 52 62 74 87 100 115 130 140 155"),
  10: row("40 48 58 70 84 100 120 140 160 185 210 230 250"),
  11: row("60 75 90 110 130 160 190 220 250 290 320 360 400"),
  12: row("100 120 150 180 210 250 300 350 400 460 520 570 630"),
};
// The limit nearest the zero line for a shaft: the upper one for d to g, the lower one for k to p.
const UPPER = { d: row("-20 -30 -40 -50 -65 -80 -100 -120 -145 -170 -190 -210 -230"), e: row("-14 -20 -25 -32 -40 -50 -60 -72 -85 -100 -110 -125 -135"), f: row("-6 -10 -13 -16 -20 -25 -30 -36 -43 -50 -56 -62 -68"), g: row("-2 -4 -5 -6 -7 -9 -10 -12 -14 -15 -17 -18 -20"), h: row("0 0 0 0 0 0 0 0 0 0 0 0 0") };
const LOWER = { k: row("0 1 1 1 2 2 2 3 3 4 4 4 5"), m: row("2 4 6 7 8 9 11 13 15 17 20 21 23"), n: row("4 8 10 12 15 17 20 23 27 31 34 37 40"), p: row("6 12 15 18 22 26 32 37 43 50 56 62 68") };

export const HOLES = "D9 D10 E8 E9 F7 F8 G6 G7 H6 H7 H8 H9 H10 H11 H12 JS6 JS7 K6 K7 K8 M7 M8 N7 N8 P7".split(" ");
export const SHAFTS = "d9 d10 e7 e8 e9 f6 f7 f8 g5 g6 h5 h6 h7 h8 h9 h10 h11 h12 js5 js6 js7 k5 k6 m5 m6 n6 p6".split(" ");
export const isHole = (zone) => zone[0] === zone[0].toUpperCase();

/** { upper, lower, it } in µm for a size in mm and a tolerance class such as "H7" or "g6". */
export function limits(size, zone) {
  const i = STEPS.findIndex((x) => size <= x), m = /^(js|JS|[A-Za-z])(\d+)$/.exec(zone);
  if (!(size > 0) || i < 0 || !m || !IT[m[2]]) return null;
  const [, letter, grade] = m, g = Number(grade), it = IT[g][i];
  if (letter === "js" || letter === "JS") return { upper: it / 2, lower: -it / 2, it };
  const small = letter.toLowerCase(), hole = letter !== small;
  if (UPPER[small]) {
    const es = UPPER[small][i];
    return hole ? { upper: it - es, lower: 0 - es, it } : { upper: es, lower: es - it, it };
  }
  if (!LOWER[small]) return null;
  const ei = LOWER[small][i];
  if (!hole) return { upper: ei + it, lower: ei, it };
  // Holes K to P move up by the difference between this grade and the one finer (above 3 mm).
  const delta = i > 0 ? it - IT[g - 1][i] : 0, upper = -ei + delta;
  return { upper, lower: upper - it, it };
}

/** How a hole and a shaft of one size go together. Clearances below zero are interference. */
export function fit(size, hole, shaft) {
  const H = limits(size, hole), s = limits(size, shaft);
  if (!H || !s) return null;
  const max = H.upper - s.lower, min = H.lower - s.upper;
  return { max, min, kind: min >= 0 ? "Clearance fit" : max <= 0 ? "Interference fit" : "Transition fit" };
}
