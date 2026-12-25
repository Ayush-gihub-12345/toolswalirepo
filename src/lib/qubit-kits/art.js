// Colours, painting canvases and pages to colour in.
import { range, rows, trim } from "./make.js";

// The named colours of CSS. name|hex
export const NAMED = "AliceBlue f0f8ff,AntiqueWhite faebd7,Aqua 00ffff,Aquamarine 7fffd4,Azure f0ffff,Beige f5f5dc,Bisque ffe4c4,Black 000000,BlanchedAlmond ffebcd,Blue 0000ff,BlueViolet 8a2be2,Brown a52a2a,BurlyWood deb887,CadetBlue 5f9ea0,Chartreuse 7fff00,Chocolate d2691e,Coral ff7f50,CornflowerBlue 6495ed,Cornsilk fff8dc,Crimson dc143c,DarkBlue 00008b,DarkCyan 008b8b,DarkGoldenrod b8860b,DarkGray a9a9a9,DarkGreen 006400,DarkKhaki bdb76b,DarkMagenta 8b008b,DarkOliveGreen 556b2f,DarkOrange ff8c00,DarkOrchid 9932cc,DarkRed 8b0000,DarkSalmon e9967a,DarkSeaGreen 8fbc8f,DarkSlateBlue 483d8b,DarkSlateGray 2f4f4f,DarkTurquoise 00ced1,DarkViolet 9400d3,DeepPink ff1493,DeepSkyBlue 00bfff,DimGray 696969,DodgerBlue 1e90ff,FireBrick b22222,FloralWhite fffaf0,ForestGreen 228b22,Fuchsia ff00ff,Gainsboro dcdcdc,GhostWhite f8f8ff,Gold ffd700,Goldenrod daa520,Gray 808080,Green 008000,GreenYellow adff2f,Honeydew f0fff0,HotPink ff69b4,IndianRed cd5c5c,Indigo 4b0082,Ivory fffff0,Khaki f0e68c,Lavender e6e6fa,LavenderBlush fff0f5,LawnGreen 7cfc00,LemonChiffon fffacd,LightBlue add8e6,LightCoral f08080,LightCyan e0ffff,LightGoldenrodYellow fafad2,LightGray d3d3d3,LightGreen 90ee90,LightPink ffb6c1,LightSalmon ffa07a,LightSeaGreen 20b2aa,LightSkyBlue 87cefa,LightSlateGray 778899,LightSteelBlue b0c4de,LightYellow ffffe0,Lime 00ff00,LimeGreen 32cd32,Linen faf0e6,Maroon 800000,MediumAquamarine 66cdaa,MediumBlue 0000cd,MediumOrchid ba55d3,MediumPurple 9370db,MediumSeaGreen 3cb371,MediumSlateBlue 7b68ee,MediumSpringGreen 00fa9a,MediumTurquoise 48d1cc,MediumVioletRed c71585,MidnightBlue 191970,MintCream f5fffa,MistyRose ffe4e1,Moccasin ffe4b5,NavajoWhite ffdead,Navy 000080,OldLace fdf5e6,Olive 808000,OliveDrab 6b8e23,Orange ffa500,OrangeRed ff4500,Orchid da70d6,PaleGoldenrod eee8aa,PaleGreen 98fb98,PaleTurquoise afeeee,PaleVioletRed db7093,PapayaWhip ffefd5,PeachPuff ffdab9,Peru cd853f,Pink ffc0cb,Plum dda0dd,PowderBlue b0e0e6,Purple 800080,RebeccaPurple 663399,Red ff0000,RosyBrown bc8f8f,RoyalBlue 4169e1,SaddleBrown 8b4513,Salmon fa8072,SandyBrown f4a460,SeaGreen 2e8b57,Seashell fff5ee,Sienna a0522d,Silver c0c0c0,SkyBlue 87ceeb,SlateBlue 6a5acd,SlateGray 708090,Snow fffafa,SpringGreen 00ff7f,SteelBlue 4682b4,Tan d2b48c,Teal 008080,Thistle d8bfd8,Tomato ff6347,Turquoise 40e0d0,Violet ee82ee,Wheat f5deb3,White ffffff,WhiteSmoke f5f5f5,Yellow ffff00,YellowGreen 9acd32".split(",").map((x) => { const [n, hex] = x.split(" "); return { name: n.replace(/([a-z])([A-Z])/g, "$1 $2"), hex: `#${hex}` }; });
// The 216 web-safe colours.
const STEP = ["00", "33", "66", "99", "cc", "ff"];
export const WEBSAFE = STEP.flatMap((r) => STEP.flatMap((g) => STEP.map((b) => `#${r}${g}${b}`)));

export const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const toHex = (rgb) => `#${rgb.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("")}`;
export function toHsl(hex) {
  const [r, g, b] = toRgb(hex).map((v) => v / 255), max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  const h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [Math.round(h * 60) % 360, Math.round(d ? (d / (1 - Math.abs(2 * l - 1))) * 100 : 0), Math.round(l * 100)];
}
export function fromHsl(h, s, l) {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100), f = (n) => { const k = (n + h / 30) % 12; return 255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
  return toHex([f(0), f(8), f(4)]);
}
export const toCmyk = (hex) => { const [r, g, b] = toRgb(hex).map((v) => v / 255), k = 1 - Math.max(r, g, b); return (k === 1 ? [0, 0, 0, 1] : [(1 - r - k) / (1 - k), (1 - g - k) / (1 - k), (1 - b - k) / (1 - k), k]).map((v) => Math.round(v * 100)); };
const lum = (hex) => { const [r, g, b] = toRgb(hex).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
export function schemes(hex) {
  const [h, s, l] = toHsl(hex), turn = (d) => fromHsl((h + d + 360) % 360, s, l);
  return { Complementary: [hex, turn(180)], Analogous: [turn(-30), hex, turn(30)], Triadic: [hex, turn(120), turn(240)], "Split complementary": [hex, turn(150), turn(210)], Shades: range(1, 6).map((i) => fromHsl(h, s, trim(l * (1 - i / 7)))), Tints: range(1, 6).map((i) => fromHsl(h, s, trim(l + ((100 - l) * i) / 7))) };
}

// Canvases to paint on: name | width | height
export const CANVASES = rows(`
Square 1080 × 1080|1080|1080
Instagram portrait 4:5|1080|1350
Phone story 9:16|1080|1920
HD 1280 × 720|1280|720
Full HD 1920 × 1080|1920|1080
YouTube thumbnail|1280|720
YouTube channel banner|2560|1440
Facebook cover|1640|624
X (Twitter) header|1500|500
LinkedIn banner|1584|396
Pinterest pin|1000|1500
Twitch banner|1200|480
Discord banner|960|540
A4 portrait at 150 dpi|1240|1754
A4 landscape at 150 dpi|1754|1240
A3 portrait at 150 dpi|1754|2480
Letter portrait at 150 dpi|1275|1650
Postcard 6 × 4 in at 300 dpi|1800|1200
Phone wallpaper|1170|2532
Tablet wallpaper|2048|2732
Desktop 4K wallpaper|3840|2160
Avatar 512 × 512|512|512
Sticker 512 × 512 with clear background|512|512
Emoji 128 × 128|128|128
App icon 1024 × 1024|1024|1024
Kids drawing board|1200|900
Whiteboard|1600|900
Signature pad|900|300
`).map(([name, w, h]) => ({ name, w: Number(w), h: Number(h) }));
export const PIXELS = [8, 12, 16, 20, 24, 32, 40, 48, 64];

export const MANDALA_STYLES = ["petal", "star", "lace", "sunburst", "lotus"];
/** A page to colour: rings of closed shapes, so each can be filled with a click. */
export function mandala(n, style) {
  const paths = [], P = (r, a) => `${trim(r * Math.cos(a), 2)} ${trim(r * Math.sin(a), 2)}`, step = (2 * Math.PI) / n;
  const ring = (inner, outer, shift) => range(0, n - 1).forEach((i) => {
    const a = i * step + shift, l = a - step / 2, r = a + step / 2, mid = (inner + outer) / 2;
    paths.push(style === "star" ? `M${P(inner, l)} L${P(outer, a)} L${P(inner, r)} L${P(mid * 0.82, a)} Z`
      : style === "lace" ? `M${P(inner, l)} C${P(outer, l)} ${P(mid, a)} ${P(outer, a)} C${P(mid, a)} ${P(outer, r)} ${P(inner, r)} Z`
        : style === "sunburst" ? `M${P(inner, l + step * 0.15)} L${P(outer, a - step * 0.18)} A${outer} ${outer} 0 0 1 ${P(outer, a + step * 0.18)} L${P(inner, r - step * 0.15)} Z`
          : style === "lotus" ? `M${P(inner, a)} Q${P(mid, l - step * 0.2)} ${P(outer, a)} Q${P(mid, r + step * 0.2)} ${P(inner, a)} Z`
            : `M${P(inner, l)} Q${P(outer * 1.12, l)} ${P(outer, a)} Q${P(outer * 1.12, r)} ${P(inner, r)} Z`);
  });
  [[150, 195], [105, 160], [65, 118], [30, 78]].forEach(([a, b], k) => { paths.push(`M${P(b, 0)} A${b} ${b} 0 1 1 ${P(b, Math.PI)} A${b} ${b} 0 1 1 ${P(b, 0)} Z`); ring(a * 0.9, b, k % 2 ? step / 2 : 0); });
  paths.push("M28 0 A28 28 0 1 1 -28 0 A28 28 0 1 1 28 0 Z", "M11 0 A11 11 0 1 1 -11 0 A11 11 0 1 1 11 0 Z");
  return paths;
}
