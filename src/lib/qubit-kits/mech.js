// Drawings of standard machine parts: gears, sprockets, screws, nuts, washers, bearings, keys, beams and pipes.
// Sizes are in millimetres. A drawing is a list of lines, circles and dimensions that can be shown as SVG or saved as DXF.
import { range, trim } from "./make.js";

const { PI, sin, cos, tan, acos, hypot, atan2 } = Math;
const at = (r, a, cx = 0, cy = 0) => [cx + r * cos(a), cy + r * sin(a)];
const arc = (cx, cy, r, from, to, n = 12) => range(0, n).map((i) => at(r, from + ((to - from) * i) / n, cx, cy));

/* ---------- the data ---------- */
export const MODULES = [0.5, 0.8, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
// chain | pitch | roller diameter
export const CHAINS = { "ANSI 25": [6.35, 3.3], "ANSI 35": [9.525, 5.08], "ANSI 40": [12.7, 7.92], "ANSI 50": [15.875, 10.16], "ANSI 60": [19.05, 11.91], "ANSI 80": [25.4, 15.88], "ISO 06B": [9.525, 6.35], "ISO 08B": [12.7, 8.51], "ISO 10B": [15.875, 10.16], "ISO 12B": [19.05, 12.07] };

// size: [coarse pitch]
const PITCH = { 3: 0.5, 4: 0.7, 5: 0.8, 6: 1, 8: 1.25, 10: 1.5, 12: 1.75, 14: 2, 16: 2, 18: 2.5, 20: 2.5, 22: 2.5, 24: 3, 27: 3, 30: 3.5, 33: 3.5, 36: 4 };
export const HEX = { 3: [5.5, 2], 4: [7, 2.8], 5: [8, 3.5], 6: [10, 4], 8: [13, 5.3], 10: [16, 6.4], 12: [18, 7.5], 14: [21, 8.8], 16: [24, 10], 18: [27, 11.5], 20: [30, 12.5], 22: [34, 14], 24: [36, 15], 27: [41, 17], 30: [46, 18.7], 33: [50, 21], 36: [55, 22.5] }; // across flats, head height
export const NUT = { 3: 2.4, 4: 3.2, 5: 4.7, 6: 5.2, 8: 6.8, 10: 8.4, 12: 10.8, 14: 12.8, 16: 14.8, 18: 15.8, 20: 18, 22: 19.4, 24: 21.5, 27: 23.8, 30: 25.6, 33: 28.7, 36: 31 };
export const SOCKET = { 3: [5.5, 2.5], 4: [7, 3], 5: [8.5, 4], 6: [10, 5], 8: [13, 6], 10: [16, 8], 12: [18, 10], 14: [21, 12], 16: [24, 14], 20: [30, 17], 24: [36, 19], 30: [45, 22], 36: [54, 27] }; // head diameter, key
export const BUTTON = { 3: [5.7, 1.65, 2], 4: [7.6, 2.2, 2.5], 5: [9.5, 2.75, 3], 6: [10.5, 3.3, 4], 8: [14, 4.4, 5], 10: [17.5, 5.5, 6], 12: [21, 6.6, 8] }; // head diameter, height, key
export const WASHER = { 3: [3.2, 7, 0.5], 4: [4.3, 9, 0.8], 5: [5.3, 10, 1], 6: [6.4, 12, 1.6], 8: [8.4, 16, 1.6], 10: [10.5, 20, 2], 12: [13, 24, 2.5], 14: [15, 28, 2.5], 16: [17, 30, 3], 20: [21, 37, 3], 24: [25, 44, 4], 30: [31, 56, 4], 36: [37, 66, 5] };
const LENGTHS = [6, 8, 10, 12, 16, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 80, 90, 100, 110, 120, 130, 140, 150];
const SPAN = { 3: [6, 30], 4: [8, 40], 5: [10, 50], 6: [12, 60], 8: [16, 80], 10: [20, 100], 12: [25, 120], 14: [30, 140], 16: [30, 150], 18: [35, 150], 20: [40, 150], 22: [45, 150], 24: [50, 150], 27: [60, 150], 30: [60, 150], 33: [70, 150], 36: [70, 150] };
export const lengthsFor = (d) => LENGTHS.filter((l) => l >= SPAN[d][0] && l <= SPAN[d][1]);

// number: [bore, outside, width]
const series = (first, list) => list.map((x, i) => [String(first + i), x]);
export const BEARINGS = Object.fromEntries([
  ...series(604, [[4, 12, 4], [5, 14, 5], [6, 17, 6], [7, 19, 6], [8, 22, 7], [9, 24, 7]]),
  ...series(623, [[3, 10, 4], [4, 13, 5], [5, 16, 5], [6, 19, 6], [7, 22, 7], [8, 24, 8], [9, 26, 8]]),
  ...series(6000, [[10, 26, 8], [12, 28, 8], [15, 32, 9], [17, 35, 10], [20, 42, 12], [25, 47, 12], [30, 55, 13], [35, 62, 14], [40, 68, 15], [45, 75, 16], [50, 80, 16], [55, 90, 18], [60, 95, 18], [65, 100, 18], [70, 110, 20], [75, 115, 20], [80, 125, 22], [85, 130, 22], [90, 140, 24], [95, 145, 24], [100, 150, 24]]),
  ...series(6200, [[10, 30, 9], [12, 32, 10], [15, 35, 11], [17, 40, 12], [20, 47, 14], [25, 52, 15], [30, 62, 16], [35, 72, 17], [40, 80, 18], [45, 85, 19], [50, 90, 20], [55, 100, 21], [60, 110, 22], [65, 120, 23], [70, 125, 24], [75, 130, 25], [80, 140, 26], [85, 150, 28], [90, 160, 30], [95, 170, 32], [100, 180, 34]]),
  ...series(6300, [[10, 35, 11], [12, 37, 12], [15, 42, 13], [17, 47, 14], [20, 52, 15], [25, 62, 17], [30, 72, 19], [35, 80, 21], [40, 90, 23], [45, 100, 25], [50, 110, 27], [55, 120, 29], [60, 130, 31], [65, 140, 33], [70, 150, 35], [75, 160, 37], [80, 170, 39], [85, 180, 41], [90, 190, 43], [95, 200, 45], [100, 215, 47]]),
  ...series(6800, [[10, 19, 5], [12, 21, 5], [15, 24, 5], [17, 26, 5], [20, 32, 7], [25, 37, 7], [30, 42, 7], [35, 47, 7], [40, 52, 7], [45, 58, 7], [50, 65, 7]]),
  ...series(6900, [[10, 22, 6], [12, 24, 6], [15, 28, 7], [17, 30, 7], [20, 37, 9], [25, 42, 9], [30, 47, 9], [35, 55, 10], [40, 62, 12], [45, 68, 12], [50, 72, 12]]),
]);
// DIN 6885: key width × height, for shafts over / up to, and how deep the keyway goes in the shaft
export const KEYS = [[2, 2, 6, 8, 1.2], [3, 3, 8, 10, 1.8], [4, 4, 10, 12, 2.5], [5, 5, 12, 17, 3], [6, 6, 17, 22, 3.5], [8, 7, 22, 30, 4], [10, 8, 30, 38, 5], [12, 8, 38, 44, 5], [14, 9, 44, 50, 5.5], [16, 10, 50, 58, 6], [18, 11, 58, 65, 7], [20, 12, 65, 75, 7.5], [22, 14, 75, 85, 9], [25, 14, 85, 95, 9], [28, 16, 95, 110, 10]];
// name: [h, b, web, flange, fillet]
export const SECTIONS = Object.fromEntries(Object.entries({
  IPE: "80,46,3.8,5.2,5 100,55,4.1,5.7,7 120,64,4.4,6.3,7 140,73,4.7,6.9,7 160,82,5,7.4,9 180,91,5.3,8,9 200,100,5.6,8.5,12 220,110,5.9,9.2,12 240,120,6.2,9.8,15 270,135,6.6,10.2,15 300,150,7.1,10.7,15 330,160,7.5,11.5,18 360,170,8,12.7,18 400,180,8.6,13.5,21 450,190,9.4,14.6,21 500,200,10.2,16,21 550,210,11.1,17.2,24 600,220,12,19,24",
  HEA: "96,100,5,8,12 114,120,5,8,12 133,140,5.5,8.5,12 152,160,6,9,15 171,180,6,9.5,15 190,200,6.5,10,18 210,220,7,11,18 230,240,7.5,12,21 250,260,7.5,12.5,24 270,280,8,13,24 290,300,8.5,14,27 310,300,9,15.5,27 330,300,9.5,16.5,27 350,300,10,17.5,27 390,300,11,19,27",
  HEB: "100,100,6,10,12 120,120,6.5,11,12 140,140,7,12,12 160,160,8,13,15 180,180,8.5,14,15 200,200,9,15,18 220,220,9.5,16,18 240,240,10,17,21 260,260,10,17.5,24 280,280,10.5,18,24 300,300,11,19,27 320,300,11.5,20.5,27 340,300,12,21.5,27 360,300,12.5,22.5,27 400,300,13.5,24,27",
}).flatMap(([family, list]) => {
  const sizes = (family === "IPE" ? "80 100 120 140 160 180 200 220 240 270 300 330 360 400 450 500 550 600" : "100 120 140 160 180 200 220 240 260 280 300 320 340 360 400").split(" ");
  return list.split(" ").map((x, i) => [`${family} ${sizes[i]}`, x.split(",").map(Number)]);
}));
// pipe size: [name, outside, wall 40, wall 80]
export const PIPES = [["1/8", 10.3, 1.73, 2.41], ["1/4", 13.7, 2.24, 3.02], ["3/8", 17.1, 2.31, 3.2], ["1/2", 21.3, 2.77, 3.73], ["3/4", 26.7, 2.87, 3.91], ["1", 33.4, 3.38, 4.55], ["1-1/4", 42.2, 3.56, 4.85], ["1-1/2", 48.3, 3.68, 5.08], ["2", 60.3, 3.91, 5.54], ["2-1/2", 73, 5.16, 7.01], ["3", 88.9, 5.49, 7.62], ["4", 114.3, 6.02, 8.56], ["5", 141.3, 6.55, 9.53], ["6", 168.3, 7.11, 10.97], ["8", 219.1, 8.18, 12.7], ["10", 273, 9.27, 15.09], ["12", 323.8, 10.31, 17.48]];

/* ---------- drawing ---------- */
// Styles: o outline, h hidden or thread, c centre line. Dimensions: from a to b, set `off` away from the line.
function sheet() {
  const lines = [], circles = [], dims = [];
  const poly = (pts, s = "o", close = false) => { pts.forEach((p, i) => { const q = pts[i + 1] || (close ? pts[0] : null); if (q && hypot(q[0] - p[0], q[1] - p[1]) > 1e-9) lines.push([p, q, s]); }); };
  return {
    lines, circles, dims, poly,
    line: (a, b, s = "o") => lines.push([a, b, s]),
    rect: (x, y, w, h, s = "o") => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], s, true),
    circle: (x, y, r, s = "o") => circles.push([[x, y], r, s]),
    centre: (x, y, rx, ry = rx) => { lines.push([[x - rx * 1.12, y], [x + rx * 1.12, y], "c"]); if (ry) lines.push([[x, y - ry * 1.12], [x, y + ry * 1.12], "c"]); },
    dim: (a, b, text, off) => dims.push({ a, b, text, off }),
  };
}
const hexagon = (cx, cy, flats, turn = 0) => range(0, 5).map((i) => at(flats / Math.sqrt(3), turn + (i * PI) / 3, cx, cy));
const inv = (a) => tan(a) - a;

export function gearShape(m, z, pressure = 20) {
  const a = (pressure * PI) / 180, r = (m * z) / 2, rb = r * cos(a), ra = r + m, rf = r - 1.25 * m, from = Math.max(rb, rf);
  const half = (x) => Math.min((PI / z) * 0.995, PI / (2 * z) + inv(a) - inv(acos(Math.min(1, rb / x))));
  const flank = range(0, 8).map((i) => from + ((ra - from) * i) / 8), pts = [];
  for (let k = 0; k < z; k++) {
    const c = (2 * PI * k) / z;
    if (rf < from) pts.push(at(rf, c - half(from)));
    flank.forEach((x) => pts.push(at(x, c - half(x))));
    pts.push(at(ra, c));
    [...flank].reverse().forEach((x) => pts.push(at(x, c + half(x))));
    if (rf < from) pts.push(at(rf, c + half(from)));
    pts.push(at(rf, c + PI / z));
  }
  return { pts, r, rb, ra, rf };
}
function gear({ m, z, bore }) {
  const g = gearShape(m, z), d = sheet(), hole = bore ?? Math.max(1, Math.round((m * z) / 4));
  d.poly(g.pts, "o", true); d.circle(0, 0, hole / 2); d.circle(0, 0, g.r, "c"); d.circle(0, 0, g.rb, "h"); d.centre(0, 0, g.ra);
  d.dim([-g.ra, 0], [g.ra, 0], `Ø${trim(2 * g.ra)} tip`, -g.ra * 1.2);
  d.dim([-g.r, 0], [g.r, 0], `Ø${trim(2 * g.r)} pitch`, -g.ra * 1.4);
  return { ...d, bore: hole, table: [["Module", `${m} mm`], ["Teeth", z], ["Pressure angle", "20°"], ["Pitch diameter", `${trim(2 * g.r)} mm`], ["Tip diameter", `${trim(2 * g.ra)} mm`], ["Root diameter", `${trim(2 * g.rf)} mm`], ["Base diameter", `${trim(2 * g.rb)} mm`], ["Circular pitch", `${trim(PI * m)} mm`], ["Tooth depth", `${trim(2.25 * m)} mm`], ["Bore", `${trim(hole)} mm`]], note: z < 17 ? "With fewer than 17 teeth a 20° gear is undercut when it is cut. Use profile shift for a working pair." : "" };
}

export function sprocketShape(chain, z) {
  const [p, roll] = CHAINS[chain], pd = p / sin(PI / z), R = pd / 2, od = p * (0.6 + 1 / tan(PI / z)), Ro = Math.max(od / 2, R + roll * 0.2), seat = roll * 0.505, pts = [];
  for (let k = 0; k < z; k++) {
    const c = (2 * PI * k) / z, mid = c + PI / z, [cx, cy] = at(R, c);
    // The roller sits in an arc; a straight flank then rises to the tip circle.
    const open = (65 * PI) / 180, ends = [c + PI + open, c + PI - open];
    const rise = (angle, sign) => {
      const p0 = at(seat, angle, cx, cy), dir = [cos(angle + (sign * PI) / 2), sin(angle + (sign * PI) / 2)];
      let last = p0;
      for (let t = 0; t <= p; t += p / 200) {
        const q = [p0[0] + dir[0] * t, p0[1] + dir[1] * t], off = Math.atan2(sin(atan2(q[1], q[0]) - c), cos(atan2(q[1], q[0]) - c));
        if (hypot(...q) >= Ro || Math.abs(off) >= (PI / z) * 0.85) break;
        last = q;
      }
      return last;
    };
    pts.push(rise(ends[0], 1), ...arc(cx, cy, seat, ends[0], ends[1], 10), rise(ends[1], -1));
    const top = pts.at(-1), next = at(Ro, mid);
    if (hypot(...top) < Ro) pts.push(at(Math.min(Ro, hypot(...top) + roll * 0.15), mid - PI / z / 4), next, at(Math.min(Ro, hypot(...top) + roll * 0.15), mid + PI / z / 4));
  }
  return { pts, p, roll, pd, od: 2 * Ro };
}
function sprocket({ chain, z, bore }) {
  const s = sprocketShape(chain, z), d = sheet(), hole = bore ?? Math.max(4, Math.round(s.pd / 4));
  d.poly(s.pts, "o", true); d.circle(0, 0, hole / 2); d.circle(0, 0, s.pd / 2, "c"); d.centre(0, 0, s.od / 2);
  d.dim([-s.od / 2, 0], [s.od / 2, 0], `Ø${trim(s.od, 2)} outside`, -s.od * 0.6);
  d.dim([-s.pd / 2, 0], [s.pd / 2, 0], `Ø${trim(s.pd, 2)} pitch`, -s.od * 0.72);
  return { ...d, bore: hole, table: [["Chain", chain], ["Teeth", z], ["Pitch", `${s.p} mm`], ["Roller diameter", `${s.roll} mm`], ["Pitch diameter", `${trim(s.pd)} mm`], ["Outside diameter", `${trim(s.od)} mm`], ["Root diameter", `${trim(s.pd - s.roll)} mm`], ["Bore", `${trim(hole)} mm`]], note: "The tooth form is simplified for drawings and templates. Check it against the chain standard before cutting a hardened sprocket." };
}

function thread(d, x, L, dia) {
  const P = PITCH[dia], minor = dia - 1.2269 * P;
  d.rect(x, -dia / 2, L, dia);
  [1, -1].forEach((s) => d.line([x, (s * minor) / 2], [x + L, (s * minor) / 2], "h"));
  return { P, minor };
}
function hexBolt({ dia, len }) {
  const [s, k] = HEX[dia], e = (2 * s) / Math.sqrt(3), d = sheet(), t = thread(d, 0, len, dia), x = len + e * 1.4;
  d.rect(-k, -e / 2, k, e); [e / 4, -e / 4].forEach((y) => d.line([-k, y], [0, y]));
  d.line([-k - dia * 0.3, 0], [len + dia * 0.3, 0], "c");
  d.poly(hexagon(x, 0, s, PI / 2), "o", true); d.circle(x, 0, dia / 2, "h"); d.centre(x, 0, e / 2);
  d.dim([0, -dia / 2], [len, -dia / 2], `${len}`, -e * 0.7); d.dim([-k, -e / 2], [0, -e / 2], `${k}`, -e * 0.35); d.dim([len, -dia / 2], [len, dia / 2], `M${dia}`, e * 0.45); d.dim([x - s / 2, -e / 2], [x + s / 2, -e / 2], `${s} A/F`, -e * 0.35);
  return { ...d, table: [["Thread", `M${dia} × ${t.P}`], ["Length", `${len} mm`], ["Across flats (s)", `${s} mm`], ["Across corners", `${trim(e, 2)} mm`], ["Head height (k)", `${k} mm`], ["Core diameter", `${trim(t.minor, 2)} mm`], ["Tap drill", `${trim(dia - t.P, 2)} mm`], ["Standard", "ISO 4017 / DIN 933"]] };
}
function capScrew({ dia, len }) {
  const [dk, key] = SOCKET[dia], k = dia, d = sheet(), t = thread(d, 0, len, dia), x = len + dk * 1.4;
  d.rect(-k, -dk / 2, k, dk); d.rect(-k, -key / 2, dia * 0.6, key, "h");
  d.line([-k - dia * 0.3, 0], [len + dia * 0.3, 0], "c");
  d.circle(x, 0, dk / 2); d.poly(hexagon(x, 0, key, PI / 2), "o", true); d.centre(x, 0, dk / 2);
  d.dim([0, -dia / 2], [len, -dia / 2], `${len}`, -dk * 0.75); d.dim([-k, -dk / 2], [0, -dk / 2], `${k}`, -dk * 0.35); d.dim([len, -dia / 2], [len, dia / 2], `M${dia}`, dk * 0.45); d.dim([-k, -dk / 2], [-k, dk / 2], `Ø${dk}`, -dk * 0.4);
  return { ...d, table: [["Thread", `M${dia} × ${t.P}`], ["Length under head", `${len} mm`], ["Head diameter", `${dk} mm`], ["Head height", `${k} mm`], ["Hex key", `${key} mm`], ["Clearance hole", `${WASHER[dia]?.[0] ?? trim(dia * 1.1, 1)} mm`], ["Tap drill", `${trim(dia - t.P, 2)} mm`], ["Standard", "ISO 4762 / DIN 912"]] };
}
function buttonScrew({ dia, len }) {
  const [dk, k, key] = BUTTON[dia], d = sheet(), t = thread(d, 0, len, dia), x = len + dk * 1.4;
  const R = (dk * dk / 4 + k * k) / (2 * k), a = Math.asin(Math.min(1, dk / 2 / R));
  d.poly(arc(R - k, 0, R, PI - a, PI + a, 24), "o", true); d.line([0, -dk / 2], [0, dk / 2]);
  d.line([-k - dia * 0.3, 0], [len + dia * 0.3, 0], "c");
  d.circle(x, 0, dk / 2); d.poly(hexagon(x, 0, key, PI / 2), "o", true); d.centre(x, 0, dk / 2);
  d.dim([0, -dia / 2], [len, -dia / 2], `${len}`, -dk * 0.75); d.dim([-k, -dk / 2], [0, -dk / 2], `${k}`, -dk * 0.35); d.dim([len, -dia / 2], [len, dia / 2], `M${dia}`, dk * 0.45);
  return { ...d, table: [["Thread", `M${dia} × ${t.P}`], ["Length under head", `${len} mm`], ["Head diameter", `${dk} mm`], ["Head height", `${k} mm`], ["Hex key", `${key} mm`], ["Tap drill", `${trim(dia - t.P, 2)} mm`], ["Standard", "ISO 7380-1"]] };
}
function nut({ dia }) {
  const s = HEX[dia][0], m = NUT[dia], e = (2 * s) / Math.sqrt(3), P = PITCH[dia], d = sheet(), x = e * 1.2;
  d.poly(hexagon(0, 0, s), "o", true); d.circle(0, 0, (dia - 1.0825 * P) / 2); d.circle(0, 0, dia / 2, "h"); d.circle(0, 0, s / 2); d.centre(0, 0, e / 2);
  d.rect(x, -s / 2, m, s); [dia / 2, -dia / 2].forEach((y) => d.line([x, y], [x + m, y], "h")); d.line([x - 1, 0], [x + m + 1, 0], "c");
  d.dim([-e / 2, 0], [e / 2, 0], `${trim(e, 2)}`, -e * 0.85); d.dim([x, -s / 2], [x + m, -s / 2], `${m}`, -e * 0.3); d.dim([x + m, -s / 2], [x + m, s / 2], `${s} A/F`, e * 0.35);
  return { ...d, table: [["Thread", `M${dia} × ${P}`], ["Across flats (s)", `${s} mm`], ["Across corners", `${trim(e, 2)} mm`], ["Height (m)", `${m} mm`], ["Minor diameter", `${trim(dia - 1.0825 * P, 2)} mm`], ["Standard", "ISO 4032 / DIN 934"]] };
}
function washer({ dia }) {
  const [d1, d2, h] = WASHER[dia], d = sheet(), x = d2 * 0.9;
  d.circle(0, 0, d2 / 2); d.circle(0, 0, d1 / 2); d.centre(0, 0, d2 / 2);
  d.rect(x, -d2 / 2, h, d2); [d1 / 2, -d1 / 2].forEach((y) => d.line([x, y], [x + h, y], "h"));
  d.dim([-d2 / 2, 0], [d2 / 2, 0], `Ø${d2}`, -d2 * 0.75); d.dim([-d1 / 2, 0], [d1 / 2, 0], `Ø${d1}`, d2 * 0.65); d.dim([x, -d2 / 2], [x + h, -d2 / 2], `${h}`, -d2 * 0.2);
  return { ...d, table: [["For screw", `M${dia}`], ["Inside diameter", `${d1} mm`], ["Outside diameter", `${d2} mm`], ["Thickness", `${h} mm`], ["Standard", "ISO 7089 / DIN 125"]] };
}
function bearing({ no }) {
  const [id, od, B] = BEARINGS[no], d = sheet(), pitch = (id + od) / 4, ball = (od - id) * 0.3, ring = (od - id) / 2;
  d.circle(0, 0, od / 2); d.circle(0, 0, od / 2 - ring * 0.25); d.circle(0, 0, id / 2 + ring * 0.25); d.circle(0, 0, id / 2); d.circle(0, 0, pitch, "c"); d.centre(0, 0, od / 2);
  const n = Math.max(6, Math.floor((PI * pitch * 2) / (ball * 1.35)));
  range(0, n - 1).forEach((i) => d.circle(...at(pitch, (2 * PI * i) / n), ball / 2));
  const x = od * 0.85;
  [1, -1].forEach((s) => { d.rect(x, s > 0 ? id / 2 : -od / 2, B, ring); d.circle(x + B / 2, s * pitch, Math.min(ball, B * 0.8) / 2); });
  d.line([x - B * 0.3, 0], [x + B * 1.3, 0], "c");
  d.dim([-od / 2, 0], [od / 2, 0], `Ø${od}`, -od * 0.7); d.dim([-id / 2, 0], [id / 2, 0], `Ø${id}`, od * 0.65); d.dim([x, -od / 2], [x + B, -od / 2], `${B}`, -od * 0.15);
  return { ...d, table: [["Bearing", no], ["Type", "Single row deep groove ball bearing"], ["Bore (d)", `${id} mm`], ["Outside (D)", `${od} mm`], ["Width (B)", `${B} mm`], ["Suffixes", "ZZ: two metal shields. 2RS: two rubber seals. The sizes stay the same."]], note: "Boundary sizes are standard; the balls and raceways are drawn for illustration." };
}
function key({ i, len }) {
  const [b, h, over, to, depth] = KEYS[i], d = sheet(), L = len ?? b * 5, r = b / 2;
  d.line([r, r], [L - r, r]); d.line([r, -r], [L - r, -r]); d.poly(arc(r, 0, r, PI / 2, (3 * PI) / 2, 18)); d.poly(arc(L - r, 0, r, -PI / 2, PI / 2, 18)); d.line([0, 0], [L, 0], "c");
  d.rect(0, -r - h * 1.8, L, h);
  d.dim([0, r], [L, r], `${L}`, b * 0.7); d.dim([L, -r], [L, r], `${b}`, b * 0.7); d.dim([0, -r - h * 1.8], [0, -r - h * 0.8], `${h}`, -b * 0.6);
  return { ...d, table: [["Key", `${b} × ${h} × ${L}`], ["For shaft diameter", `over ${over} up to ${to} mm`], ["Shaft keyway depth", `${depth} mm`], ["Form", "A (round ends)"], ["Standard", "DIN 6885"]] };
}
export function sectionSums([h, b, tw, tf, r]) {
  const area = 2 * b * tf + (h - 2 * tf) * tw + (4 - PI) * r * r;
  return { area: area / 100, mass: area * 7850e-6 };
}
function section({ name }) {
  const [h, b, tw, tf, r] = SECTIONS[name], d = sheet(), x = b / 2, y = h / 2, w = tw / 2, q = PI / 2;
  d.poly([[-x, -y], [x, -y], [x, -y + tf], ...arc(w + r, -y + tf + r, r, -q, -2 * q, 8), ...arc(w + r, y - tf - r, r, 2 * q, q, 8), [x, y - tf], [x, y], [-x, y], [-x, y - tf], ...arc(-w - r, y - tf - r, r, q, 0, 8), ...arc(-w - r, -y + tf + r, r, 0, -q, 8), [-x, -y + tf]], "o", true);
  d.centre(0, 0, x, y);
  d.dim([-x, y], [x, y], `${b}`, h * 0.14); d.dim([x, -y], [x, y], `${h}`, b * 0.35); d.dim([-w, 0], [w, 0], `${tw}`, -h * 0.1); d.dim([-x, -y], [-x, -y + tf], `${tf}`, -b * 0.2);
  const s = sectionSums(SECTIONS[name]);
  return { ...d, table: [["Section", name], ["Height (h)", `${h} mm`], ["Width (b)", `${b} mm`], ["Web (tw)", `${tw} mm`], ["Flange (tf)", `${tf} mm`], ["Root radius (r)", `${r} mm`], ["Area", `${trim(s.area, 2)} cm²`], ["Mass in steel", `${trim(s.mass, 1)} kg/m`]] };
}
function pipe({ i, sch }) {
  const [nps, od, a, b] = PIPES[i], t = sch === 40 ? a : b, id = od - 2 * t, d = sheet();
  d.circle(0, 0, od / 2); d.circle(0, 0, id / 2); d.centre(0, 0, od / 2);
  d.dim([-od / 2, 0], [od / 2, 0], `Ø${od}`, -od * 0.7); d.dim([-id / 2, 0], [id / 2, 0], `Ø${trim(id, 2)}`, od * 0.65);
  return { ...d, table: [["Nominal size", `NPS ${nps}`], ["Schedule", sch], ["Outside diameter", `${od} mm`], ["Wall thickness", `${t} mm`], ["Inside diameter", `${trim(id, 2)} mm`], ["Flow area", `${trim((PI * id * id) / 400, 2)} cm²`], ["Mass in steel", `${trim(PI * (od - t) * t * 7850e-6, 2)} kg/m`], ["Standard", "ASME B36.10M"]] };
}
const MAKE = { gear, sprocket, hexBolt, capScrew, buttonScrew, nut, washer, bearing, key, section, pipe };
export const drawPart = (p) => MAKE[p.shape](p);

/* ---------- out ---------- */
function bounds(d) {
  const xs = [], ys = [], add = (x, y) => { xs.push(x); ys.push(y); };
  d.lines.forEach(([a, b]) => { add(...a); add(...b); });
  d.circles.forEach(([[x, y], r]) => { add(x - r, y - r); add(x + r, y + r); });
  d.dims.forEach((m) => dimLines(m).pts.forEach((p) => add(...p)));
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
function dimLines({ a, b, off }) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = hypot(dx, dy) || 1, n = [-dy / L, dx / L], p = [a[0] + n[0] * off, a[1] + n[1] * off], q = [b[0] + n[0] * off, b[1] + n[1] * off];
  return { p, q, pts: [p, q], mid: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], angle: (atan2(dy, dx) * 180) / PI };
}
const sizeOf = (d) => { const [x0, y0, x1, y1] = bounds(d); return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, unit: Math.max(x1 - x0, y1 - y0) / 100 }; };

export function toSvg(d) {
  const { x0, y1, w, h, unit } = sizeOf(d), pad = unit * 6, f = (n) => trim(n, 3);
  const dash = { o: "", h: `stroke-dasharray="${f(unit * 1.4)} ${f(unit * 0.8)}"`, c: `stroke-dasharray="${f(unit * 3)} ${f(unit * 0.8)} ${f(unit * 0.6)} ${f(unit * 0.8)}"` };
  const look = (s) => `stroke="${s === "o" ? "#111" : s === "h" ? "#555" : "#2563eb"}" stroke-width="${f(unit * (s === "o" ? 0.4 : 0.22))}" fill="none" ${dash[s]}`;
  const L = d.lines.map(([a, b, s]) => `<line x1="${f(a[0])}" y1="${f(-a[1])}" x2="${f(b[0])}" y2="${f(-b[1])}" ${look(s)}/>`).join("");
  const C = d.circles.map(([[x, y], r, s]) => `<circle cx="${f(x)}" cy="${f(-y)}" r="${f(r)}" ${look(s)}/>`).join("");
  const D = d.dims.map((m) => {
    const g = dimLines(m), thin = `stroke="#c2410c" stroke-width="${f(unit * 0.18)}"`, turn = g.angle > 90 || g.angle <= -90 ? g.angle + 180 : g.angle;
    const tick = (p) => `<circle cx="${f(p[0])}" cy="${f(-p[1])}" r="${f(unit * 0.5)}" fill="#c2410c"/>`;
    return `<line x1="${f(m.a[0])}" y1="${f(-m.a[1])}" x2="${f(g.p[0])}" y2="${f(-g.p[1])}" ${thin}/><line x1="${f(m.b[0])}" y1="${f(-m.b[1])}" x2="${f(g.q[0])}" y2="${f(-g.q[1])}" ${thin}/><line x1="${f(g.p[0])}" y1="${f(-g.p[1])}" x2="${f(g.q[0])}" y2="${f(-g.q[1])}" ${thin}/>${tick(g.p)}${tick(g.q)}<text transform="translate(${f(g.mid[0])} ${f(-g.mid[1])}) rotate(${f(-turn)})" y="${f(-unit)}" text-anchor="middle" font-family="sans-serif" font-size="${f(unit * 3)}" fill="#111">${m.text}</text>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f(x0 - pad)} ${f(-y1 - pad)} ${f(w + pad * 2)} ${f(h + pad * 2)}" width="${f(w + pad * 2)}mm" height="${f(h + pad * 2)}mm"><rect x="${f(x0 - pad)}" y="${f(-y1 - pad)}" width="${f(w + pad * 2)}" height="${f(h + pad * 2)}" fill="#fff"/>${L}${C}${D}</svg>`;
}

/** An R12 DXF of the part alone (no dimensions), at full size in millimetres, which every CAD and CAM program opens. */
export function toDxf(d) {
  const layer = { o: "OUTLINE", h: "HIDDEN", c: "CENTER" }, out = ["0", "SECTION", "2", "ENTITIES"], f = (n) => trim(n, 5);
  d.lines.forEach(([a, b, s]) => out.push("0", "LINE", "8", layer[s], "10", f(a[0]), "20", f(a[1]), "11", f(b[0]), "21", f(b[1])));
  d.circles.forEach(([[x, y], r, s]) => out.push("0", "CIRCLE", "8", layer[s], "10", f(x), "20", f(y), "40", f(r)));
  return [...out, "0", "ENDSEC", "0", "EOF", ""].join("\n");
}
