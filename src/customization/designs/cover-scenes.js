// The art on generated covers, as plain data. Each part is [left%, top%, width%, height%, extra CSS, text?] inside a
// square-ish scene area; components/CoverArt.jsx turns the parts into elements. Pure and seeded, like cover-engine.js.
import ICON_NAMES from "./icon-names.json";
import { bookId, random } from "./cover-engine";

const HEART = "clip-path:polygon(50% 100%,8% 58%,0 36%,5% 16%,22% 5%,38% 9%,50% 24%,62% 9%,78% 5%,95% 16%,100% 36%,92% 58%)";
const TRI = "clip-path:polygon(50% 0,100% 100%,0 100%)";
const STAR = "clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)";
const BAT = "clip-path:polygon(0 20%,28% 40%,42% 15%,50% 35%,58% 15%,72% 40%,100% 20%,85% 85%,68% 62%,50% 100%,32% 62%,15% 85%)";
const O = "border-radius:50%";
const bg = (c) => "background:" + c;
const part = (l, t, w, h, x, text) => [l, t, w, h, x, text];
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));

const SCENES = {
  love: (r) => [part(18, 18, 58, 52, HEART + ";" + bg("linear-gradient(140deg,#ff8fb3,#e0245e)")), part(46, 42, 38, 34, HEART + ";" + bg("linear-gradient(140deg,#ffd1dc,#ff5c8a)")), ...many(7, () => part(r(88), r(85), 5 + r(7), 5 + r(6), HEART + ";" + bg("#ffc2d4")))],
  horror: (r) => [part(50 + r(15), 4, 32, 32, O + ";" + bg("#f4ecc2") + ";box-shadow:0 0 8cqw #f4ecc299"), ...many(4, () => part(5 + r(75), 4 + r(35), 13 + r(8), 7, BAT + ";" + bg("#0b0508"))), part(0, 80, 100, 22, bg("#0b0508") + ";border-radius:50% 50% 0 0"), part(24, 52, 34, 34, bg("#0b0508")), part(20, 36, 42, 18, TRI + ";" + bg("#0b0508")), part(30, 60, 7, 9, bg("#ffb347")), part(45, 60, 7, 9, bg("#ffb347")), part(75, 55, 2, 30, bg("#0b0508")), part(68, 60, 16, 2, bg("#0b0508") + ";transform:rotate(25deg)")],
  science: (r) => { const a = r(60); return [...many(3, (i) => part(8, 36, 84, 28, O + ";border:1cqw solid var(--c1);transform:rotate(" + (a + i * 60) + "deg)")), part(39, 39, 22, 22, O + ";" + bg("radial-gradient(circle at 35% 30%,#fff,var(--c2) 45%,#123)")), ...many(3, () => part(12 + r(70), 12 + r(70), 7, 7, O + ";" + bg("#fff") + ";box-shadow:0 0 4cqw var(--c1)")), part(4 + r(10), 4, 13, 13, O + ";" + bg("linear-gradient(var(--c1),var(--c2))"))]; },
  nature: (r) => [part(12 + r(55), 5, 28, 28, O + ";" + bg("#ffd45e") + ";box-shadow:0 0 9cqw #ffd45e"), part(-18, 30, 80, 60, TRI + ";" + bg("#4f8f6b")), part(30, 40, 90, 52, TRI + ";" + bg("#2f6b4f")), part(-10, 78, 120, 26, bg("#173d2b") + ";border-radius:50% 50% 0 0"), ...many(5, (i) => part(4 + i * 19 + r(5), 58 + r(12), 13, 28, TRI + ";" + bg("#0f2e1f")))],
  poetry: (r) => [part(16 + r(40), 8, 36, 36, O + ";box-shadow:inset -9cqw 5cqw 0 #ffe9a8"), ...many(10, () => part(r(94), r(55), 3 + r(3), 3 + r(3), STAR + ";" + bg("#fff"))), ...many(4, (i) => part(-30 + (i % 2) * 12, 62 + i * 9, 160, 45, O + ";" + bg(i % 2 ? "var(--c1)" : "var(--c2)") + ";opacity:.7"))],
  philosophy: () => [...many(4, (i) => part(10 + i * 9, 12 + i * 11, 80 - i * 18, 82 - i * 11, "border-radius:50cqw 50cqw 0 0;" + bg(i % 2 ? "#f3e3c3" : "var(--c2)"))), part(40, 66, 20, 20, O + ";" + bg("radial-gradient(circle at 35% 30%,#fff,#b8863b 50%,#3a2408)")), part(0, 94, 100, 6, bg("#3a2408"))],
  adventure: (r) => [part(56 + r(10), 8, 28, 28, O + ";" + bg("#ffe08a")), part(46, 18, 3, 52, bg("#40210f")), part(18, 20, 28, 46, "clip-path:polygon(100% 0,100% 100%,0 100%);" + bg("#fff6e0")), part(50, 28, 24, 38, "clip-path:polygon(0 0,100% 100%,0 100%);" + bg("#ffd0a8")), part(18, 67, 64, 14, "clip-path:polygon(0 0,100% 0,82% 100%,18% 100%);" + bg("#6b3515")), ...many(3, (i) => part(-30 + (i % 2) * 14, 76 + i * 8, 160, 40, O + ";" + bg(["#2e8bb5", "#1f6f96", "#134e6f"][i])))],
  mystery: () => [part(14, 8, 58, 58, O + ";border:5cqw solid #d9b45b;" + bg("radial-gradient(circle,#fff3,#8fb4ff22)")), part(62, 60, 12, 38, bg("#8a5a2b") + ";border-radius:5cqw;transform:rotate(-42deg)"), part(36, 24, 14, 14, O + ";" + bg("#05040a")), part(35, 32, 16, 22, "clip-path:polygon(28% 0,72% 0,100% 100%,0 100%);" + bg("#05040a")), ...many(5, (i) => part(4 + i * 7, 82 + (i % 2) * 6, 4, 6, O + ";" + bg("#fff6")))],
  children: (r) => [...["#ff5d5d", "#ffa53b", "#ffe14d", "#5fd16a", "#4aa8ff"].map((c, i) => part(4 + i * 6, 48 + i * 6, 92 - i * 12, 52 - i * 6, "border-radius:50cqw 50cqw 0 0;" + bg(c))), part(42, 84, 16, 16, "border-radius:50cqw 50cqw 0 0;" + bg("#fff")), ...many(3, (i) => [part(14 + i * 28 + r(6), 4 + r(14), 17, 21, O + ";" + bg(["#ff4f8b", "#7b5cff", "#00b8a9"][i])), part(22 + i * 28, 25 + r(8), 1, 20, bg("#5558"))]).flat()],
  spiritual: (r) => [part(5, 0, 90, 90, O + ";" + bg("repeating-conic-gradient(from " + r(30) + "deg,#ffd96a88 0 7deg,#0000 7deg 18deg)")), part(33, 22, 34, 34, O + ";" + bg("#ffcf4a") + ";box-shadow:0 0 10cqw #ffcf4a"), ...[-64, -32, 32, 64, 0].map((a) => part(39, 50, 22, 42, "border-radius:50% 50% 50% 50%/70% 70% 30% 30%;transform-origin:50% 100%;transform:rotate(" + a + "deg);border:.6cqw solid #fff;" + bg("linear-gradient(#ffb3c7,#e0527a)")))],
  history: () => [part(8, 8, 84, 22, TRI + ";" + bg("#ead9b5")), part(10, 30, 80, 7, bg("#d4bd8e")), ...many(4, (i) => part(15 + i * 20, 37, 10, 48, bg("repeating-linear-gradient(90deg,#f1e4c6 0 1.5cqw,#c8ae7c 1.5cqw 2.5cqw)"))), part(8, 85, 84, 6, bg("#ead9b5")), part(2, 91, 96, 7, bg("#c8ae7c"))],
  selfhelp: (r) => [part(46, 4, 40, 40, O + ";" + bg("linear-gradient(#ffe27a,#ff7a45)")), ...many(5, (i) => part(4 + i * 19, 78 - i * 12, 19, 22 + i * 12, bg(i % 2 ? "#fff" : "var(--c1)"))), part(83, 14, 6, 6, O + ";" + bg("#172033")), part(82, 20, 8, 14, bg("#172033") + ";border-radius:3cqw")],
  business: (r) => { let h = 14; return [...many(5, (i) => { h += 8 + r(9); return part(7 + i * 18, 92 - h, 12, h, bg("linear-gradient(#ffe39a,#b8862d)") + ";border-radius:1.5cqw 1.5cqw 0 0"); }), part(4, 92, 92, 1.5, bg("#ffe39a")), part(6, 38, 82, 2, bg("#6ff0c0") + ";transform:rotate(-31deg)"), part(78, 9, 14, 14, "clip-path:polygon(0 0,100% 0,100% 100%);" + bg("#6ff0c0"))]; },
  biography: (r, b) => [part(18, 6, 64, 80, "border:1cqw solid #e6cf98;border-radius:50%;box-shadow:inset 0 0 0 2cqw #0004,0 0 0 2cqw #e6cf9855"), part(18, 6, 64, 80, "display:grid;place-items:center;font:700 42cqw Georgia,serif;color:#f3e0ae", [...(b.title || "?")][0])],
  coding: (r) => [part(8, 12, 84, 72, bg("#0b1220") + ";border-radius:4cqw;box-shadow:0 4cqw 8cqw #0007"), ...["#ff5f56", "#ffbd2e", "#27c93f"].map((c, i) => part(13 + i * 7, 17, 4, 4, O + ";" + bg(c))), ...many(6, (i) => part(15 + (i % 3) * 7, 28 + i * 8, 22 + r(38), 3.4, bg(["#7ee787", "#79c0ff", "#ffa657"][r(3)]) + ";border-radius:2cqw")), part(30, 84, 40, 12, "font:800 11cqw ui-monospace,monospace;text-align:center;color:#7ee787", "</>")],
  general: (r) => [...many(5, (i) => part(r(60), r(55), 22 + r(30), 22 + r(30), (r(2) ? O : "border-radius:20% 50%") + ";" + bg(i % 2 ? "var(--c1)" : "var(--c2)") + ";opacity:.75;transform:rotate(" + r(90) + "deg)")), part(10, 88, 80, 2, bg("var(--c1)"))],
};

/** Parts of the category scene for a book. */
export function sceneParts(book, design) {
  return SCENES[design.genre](random(bookId(book) + "|art|" + design.salt), book);
}

// 5 backgrounds behind the symbol
const BACKS = [
  () => [[10, 8, 80, 80, "border-radius:50%;background:repeating-radial-gradient(circle,var(--c1) 0 1.5cqw,#0000 1.5cqw 7cqw);opacity:.35"]],
  (r) => [[0, 0, 100, 92, "background:repeating-conic-gradient(from " + r(40) + "deg at 50% 50%,var(--c1) 0 8deg,#0000 8deg 20deg);-webkit-mask:radial-gradient(circle,#000 30%,#0000 68%);mask:radial-gradient(circle,#000 30%,#0000 68%);opacity:.45"]],
  () => [[14, 10, 72, 82, "border-radius:50cqw 50cqw 4cqw 4cqw;background:var(--panel);border:1cqw solid var(--c1)"]],
  () => [[18, 16, 64, 64, "transform:rotate(45deg);border:1cqw solid var(--c1);box-shadow:0 0 0 3cqw var(--panel),0 0 0 4cqw var(--c2);background:var(--panel)"]],
  (r) => Array.from({ length: 14 }, () => { const z = 3 + r(12); return [r(90), r(85), z, z, "border-radius:50%;background:var(--c" + (1 + r(2)) + ");opacity:.45"]; }),
];

/** Symbol names available for a genre (all of them are bundled in icons-data.js). */
export const iconNames = (genre) => ICON_NAMES[genre] || [];

/**
 * Icon art: a patterned back, one big symbol and a couple of small ones. `have` is the list of symbol names that are
 * loaded; with none, returns null and the caller falls back to the category scene.
 * Items: { icon?: name, fill?: css, rect: [l,t,w,h,extraCss] }.
 */
export function iconParts(book, design, have) {
  if (!have || !have.length) return null;
  const r = random(bookId(book) + "|icon|" + design.salt);
  const items = BACKS[r(BACKS.length)](r).map((rect) => ({ rect }));
  const at = r(have.length), main = have[at], other = have[(at + 1) % have.length];
  const tilt = r(21) - 10;
  items.push({ icon: main, fill: "linear-gradient(" + r(360) + "deg,var(--ink),var(--c1))", rect: [24, 22, 52, 52, "transform:rotate(" + tilt + "deg)"] });
  [[4, 6], [80, 8], [6, 72], [78, 70]].slice(r(2), r(2) + 2).forEach(([x, y]) => items.push({ icon: other, fill: "var(--ink)", rect: [x, y, 16, 16, "opacity:.8;transform:rotate(" + (r(41) - 20) + "deg)"] }));
  return items;
}
