// The pages about one year: Chinese horoscope, numerology and planetary transits. The year they open with moves on by
// itself (see focusYear in horoscope.js). Same shape as charts-west.js.
import { DAY, SIGN_NAMES, atDegree, dayText, eclipses, ingresses, instantAt, lon, moonQuarters, norm, place, sidLon, signOf, stations, when } from "./ephem.js";
import { CHINESE_ANIMALS, RASHIS } from "./astro.js";
import { reduceNumber, personalYear, digitSum, MEANINGS } from "./numerology.js";
import { N_YEAR, N_IN, C } from "./astro-text.js";
import { BRANCHES, STEMS, branchLink } from "./charts-china.js";
import { stays } from "./horoscope.js";

const mod = (a, n) => ((a % n) + n) % n, ANIMAL = CHINESE_ANIMALS.map((a) => a.name), EL = ["Wood", "Fire", "Earth", "Metal", "Water"], OWN = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
const YEAR = { key: "year", label: "Year", type: "int", def: "year", soon: true, min: 1901, max: 2099 }, PLACE = { key: "at", label: "Place", type: "place" };
// The calendar runs on UTC+8, and before 1929 on Beijing's own sundial time (7 h 45 min 40 s), whatever clocks showed.
const cnDay = (t) => Math.floor((+t + (t.getUTCFullYear() < 1929 ? 27940000 : 28800000)) / DAY) * DAY;
const solstice = (y) => atDegree("Sun", 270, new Date(Date.UTC(y, 11, 15)), new Date(Date.UTC(y, 11, 28)))[0].date;
const cache = new Map();
/** The first day of a Chinese year, from the new moons as seen in Beijing. The month with the winter solstice is the 11th;
 *  a year of 13 months has a leap month, the first one in which the Sun enters no new "middle" term. (Intl's own Chinese
 *  calendar is a day late in 2027, when the new moon comes four minutes before midnight.) */
export function newYearDay(y) {
  if (cache.has(y)) return cache.get(y);
  const s0 = cnDay(solstice(y - 1)), s1 = cnDay(solstice(y)), moons = moonQuarters(new Date(s0 - 32 * DAY), new Date(s1 + 2 * DAY)).filter((q) => q.i === 0).map((q) => cnDay(q.date)), k0 = moons.findLastIndex((m) => m <= s0), k1 = moons.findLastIndex((m) => m <= s1);
  const term = (m) => Math.floor(lon("Sun", new Date(m - 8 * 3600000)) / 30), leap = (k) => k1 - k0 === 13 && term(moons[k]) === term(moons[k + 1]);
  const out = new Date(moons[k0 + (leap(k0 + 1) || leap(k0 + 2) ? 3 : 2)]);
  cache.set(y, out); return out;
}
/** The animal (0 Rat to 11 Pig) of a birthday. */
export const animalOf = (d) => mod((Date.UTC(d.y, d.m - 1, d.d) < +newYearDay(d.y) ? d.y - 1 : d.y) - 4, 12);
const REL = {
  "same animal": ["Your own year (Ben Ming Nian)", "Tradition calls your own year a testing one. Keep things steady, look after yourself and wear a touch of red, as many families do.", [3, 2, 3, 2]],
  "six harmony (best)": ["Six harmony: your closest friend", "One of your best years. Helpful people appear and plans move with less effort.", [5, 4, 5, 4]],
  "three harmony (very good)": ["Three harmony: a natural ally", "Teamwork, study and new contacts go well. Say yes to invitations.", [4, 4, 4, 5]],
  clash: ["A clash with the year (Tai Sui)", "A year of movement: a new job, home or routine. Choose the change yourself where you can, and avoid quarrels.", [2, 3, 3, 2]],
  harm: ["A harm with the year", "Small misunderstandings can add up. Put agreements in writing and clear the air early.", [2, 3, 2, 3]],
  neutral: ["A neutral year", "No strong push or pull. What you put in is what you get out, so a steady plan works well.", [3, 3, 3, 3]],
};
const STARS = (n) => "★".repeat(n) + "☆".repeat(5 - n);
const element = (own, yr) => { const d = mod(yr - own, 5); return ["The year brings your own element, which adds confidence and company.", "Your element feeds the year's, so you give a lot. Plan rest and savings.", "Your element controls the year's, which is read as a chance to earn through effort.", "The year's element controls yours, which is read as pressure and rules. Patience helps.", "The year's element feeds yours, which is read as support and learning."][d]; };
const MONTH_SAYS = { "same animal": "Keep it simple and mind your health habits.", "six harmony (best)": "A bright month. Ask, meet and sign.", "three harmony (very good)": "Good for teamwork and new plans.", clash: "Expect changes. Travel light and stay calm.", harm: "Choose words with care.", neutral: "Steady going." };
const PM = ["Start something and take the lead.", "Be patient and work with others.", "Meet people, write and create.", "Get organised and finish the hard part.", "Try something new and stay flexible.", "Give time to home and love.", "Slow down, study and rest.", "Deal with money and goals.", "Finish, tidy and let go."];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const one = (n) => reduceNumber(n, false);

export const YEARLY = {
  "new-year-chinese-horoscope": { people: [], fields: [{ key: "a", label: "Your animal", type: "select", def: "0", options: [...ANIMAL.map((x, i) => [String(i), x]), ["dob", "I do not know: use my birthday"]] }, { key: "dob", label: "Birthday (only if you do not know your animal)", type: "date", def: "1990-03-14" }, YEAR], run: ({ f }) => {
    const me = f.a === "dob" ? animalOf(f.dob) : Number(f.a), y = f.year, b = mod(y - 4, 12), st = mod(y - 4, 10), el = st >> 1, r = branchLink(me, b), [head, text, pts] = REL[r], tz = "Asia/Shanghai";
    const start = newYearDay(y), end = new Date(+newYearDay(y + 1) - DAY), d = (t) => dayText(t, "UTC");
    const months = Array.from({ length: 12 }, (_, i) => { const from = atDegree("Sun", norm(315 + 30 * i), instantAt(y, 1, 20, 0, 0, tz), instantAt(y + 1, 2, 1, 0, 0, tz))[0].date, mb = mod(i + 2, 12), l = branchLink(me, mb); return [dayText(from, tz), ANIMAL[mb], l, MONTH_SAYS[l]]; });
    return { headline: { label: `${ANIMAL[me]} in ${y}`, value: head, note: `${y} is the year of the ${st % 2 ? "Yin" : "Yang"} ${EL[el]} ${ANIMAL[b]} (${STEMS[st][0]}${BRANCHES[b][0]})` }, rows: [["The year runs", `${d(start)} to ${d(end)}`], ["Love", STARS(pts[0])], ["Money", STARS(pts[1])], ["Work", STARS(pts[2])], ["Wellbeing", STARS(pts[3])], ["Lucky numbers", C[me][5]], ["Lucky colours", C[me][6]]],
      tables: [{ title: "Month by month", head: ["From", "Month of the", "Link with you", "Advice"], rows: months }, { title: `All twelve animals in ${y}`, head: ["Animal", "Link with the year", "Love", "Money", "Work"], rows: ANIMAL.map((n, i) => { const q = branchLink(i, b), p = REL[q][2]; return [n, q, STARS(p[0]), STARS(p[1]), STARS(p[2])]; }) }],
      notes: [text, element(OWN[me], el), "Months start at the solar terms. The stars come only from how your animal gets on with the animal of the year, so people of one animal share them.", "Born in January or early February? Use your birthday, because the animal changes at Chinese New Year.", "The Chinese zodiac is a cultural tradition for reflection and fun."] };
  } },
  "new-year-numerology": { people: [], fields: [{ key: "dob", label: "Date of birth", type: "date", def: "1990-03-14" }, YEAR], run: ({ f }) => {
    const y = f.year, uni = reduceNumber(digitSum(y)), py = one(personalYear(f.dob.m, f.dob.d, y)), n = N_IN[py - 1];
    return { headline: { label: `Your personal year in ${y}`, value: py, note: MEANINGS[py].title }, rows: [[`World number of ${y}`, `${uni}${uni > 9 ? ` (also ${one(uni)})` : ""}`], ["Planet", n[0]], ["Good day of the week", n[1]], ["Colour", n[2]], ["Last year and next year", `${py === 1 ? 9 : py - 1} and ${py === 9 ? 1 : py + 1}`]],
      tables: [{ title: `Your personal months in ${y}`, head: ["Month", "Number", "Good for"], rows: MONTHS.map((m, i) => { const k = one(py + i + 1); return [m, k, PM[k - 1]]; }) }, { title: `${y} for every personal year`, head: ["Number", "Theme"], rows: N_YEAR.map((t, i) => [i + 1, t]) }],
      notes: [N_YEAR[py - 1], `For everyone, ${y} adds up to ${uni}: ${N_YEAR[one(uni) - 1].charAt(0).toLowerCase()}${N_YEAR[one(uni) - 1].slice(1)}`, "Personal year = birth month + birth day + the digits of the year, added down to one digit. A personal month adds the month's number.", "Numerology is a belief system, not a science."] };
  } },
  "planetary-transits-this-year": { people: [], fields: [YEAR, { key: "z", label: "Zodiac", type: "select", def: "w", options: [["w", "Western (tropical)"], ["v", "Vedic (sidereal, Lahiri)"]] }, { key: "s", label: "Your sign", type: "select", def: "0", options: SIGN_NAMES.map((n, i) => [String(i), `${n} (${RASHIS[i][0]})`]) }, PLACE], run: ({ f }) => {
    const y = f.year, tz = f.at.tz, a = instantAt(y, 1, 1, 0, 0, tz), b = instantAt(y + 1, 1, 1, 0, 0, tz), g = f.z === "v" ? sidLon : lon, me = Number(f.s), names = f.z === "v" ? RASHIS.map((r) => r[0]) : SIGN_NAMES, P = ["Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Rahu", ...(f.z === "v" ? [] : ["Uranus", "Neptune", "Pluto"])];
    const at = (p, d) => names[signOf(g(p, d))], big = P.filter((p) => /Jupiter|Saturn|Rahu/.test(p)), nm = (p) => (p === "Rahu" && f.z !== "v" ? "North Node" : p);
    const moves = P.flatMap((p) => ingresses(p, a, b, g).map((i) => ({ ...i, p }))).sort((q, r) => q.date - r.date);
    const retro = ["Mercury", "Venus", "Mars", "Jupiter", "Saturn", ...(f.z === "v" ? [] : ["Uranus", "Neptune", "Pluto"])].flatMap((p) => { const st = stations(p, new Date(+a - 200 * DAY), new Date(+b + 200 * DAY)); return st.flatMap((s, i) => (!s.up && st[i + 1] && st[i + 1].date > a && s.date < b ? [[p, dayText(s.date, tz), dayText(st[i + 1].date, tz), `${at(p, s.date)}${at(p, s.date) === at(p, st[i + 1].date) ? "" : ` → ${at(p, st[i + 1].date)}`}`]] : [])); });
    return { headline: { label: `Sign changes in ${y}`, value: moves.length, note: `${retro.length} retrogrades, ${eclipses(a, b).length} eclipses` }, tables: [{ title: `The slow planets for ${names[me]}`, head: ["Planet", "Sign", "Your house", "From", "To"], rows: big.flatMap((p) => stays(p, a, b, me, f.z).map((s) => [nm(p), names[s.sign], s.house, dayText(s.from, tz), dayText(new Date(s.to - 1), tz)])) }, { title: "Every sign change", head: ["When", "Planet", "Enters", "Your house"], rows: moves.map((m) => [when(m.date, tz), nm(m.p), `${names[m.sign]}${m.back && m.p !== "Rahu" ? " (going back)" : ""}`, mod(m.sign - me, 12) + 1]) }, { title: "Retrogrades", head: ["Planet", "From", "To", "In"], rows: retro }, { title: "Eclipses", head: ["When", "Kind", "At"], rows: eclipses(a, b).map((e) => [when(e.date, tz), `${e.kind[0].toUpperCase()}${e.kind.slice(1)} ${e.body === "Sun" ? "solar" : "lunar"}`, place(g(e.body, e.date), names)]) }],
      notes: [`Times are in ${tz}. ${f.z === "v" ? "Vedic dates use the mean Lahiri ayanamsa, so other almanacs can differ by some hours, or by a day for Saturn." : "Western dates use the tropical zodiac."}`, "Your house counts from your sign as house 1.", "Astrology is a tradition for reflection, not a science."] };
  } },
};
