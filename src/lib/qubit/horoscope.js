// Horoscopes worked out from the real sky. For a sign, the sign itself is house 1 and every planet falls in one of the
// twelve houses counted from it (the usual way sun-sign columns are written). The text comes from those houses and from
// the Moon's aspects on the day, so the same sign and date always give the same reading. For reflection and fun.
import { DAY, SIGN_NAMES, PLANETS, aspectOf, atDegree, crossings, dayText, eclipses, gap, ingresses, instantAt, localParts, lon, moonQuarters, norm, sidLon, signOf, speed, stations, when, ASPECTS } from "./ephem.js";
import { RASHIS } from "./astro.js";

/** The year that "this year's" pages are about. In December they already look at the next year: December 2026 shows 2027,
 *  and December 2027 shows 2028. Change FROM_MONTH to move the switch (12 = December, 13 = never early). */
export const FROM_MONTH = 12;
export const focusYear = (now = new Date()) => now.getFullYear() + (now.getMonth() + 1 >= FROM_MONTH ? 1 : 0);

export const SIGN_LABEL = (i, z) => (z === "v" ? RASHIS[i][0] : SIGN_NAMES[i]);
const from = (s, base) => ((s - base + 12) % 12) + 1;
export const houseIn = (body, date, sign, z = "w") => from(signOf((z === "v" ? sidLon : lon)(body, date)), sign);

// ─── What a planet says in each house, 1 to 12 ────────────────────────────────
const MOON = {
  all: ["The day puts you in front. Do one thing just for yourself.", "Simple comforts work best today: good food, a tidy desk, a clear budget.", "Messages, errands and small talk fill the day. Say what you mean.", "You may want to be at home or near family. Rest counts as progress.", "Play is on the menu. Make something, flirt or see friends.", "A good day to tidy up loose ends and look after your routine.", "Other people set the tone. Meet them halfway.", "Feelings run deeper than usual. Keep plans light and be patient with yourself.", "Look up from the daily list. Learn, travel or plan something bigger.", "People notice your work today. Finish what you promised.", "Friends and groups bring the best moments. Ask for help and offer some.", "Slow down. Quiet time, sleep and a walk do more than pushing."],
  love: ["You are easy to notice. Make the first move.", "Show love in small, solid ways: a meal, a call kept.", "Talking brings you closer. Ask one real question.", "An evening in suits you both. Singles may hear from someone familiar.", "Romance is close. Plan something playful.", "Love looks like help today. Do a small favour without being asked.", "The spotlight is on the two of you. Listen first.", "Strong feelings come up. Be honest and gentle, and do not test each other.", "Try something new together. Singles may click with someone from far away.", "Work may crowd out love. Set aside one hour that is just for it.", "Friendship is the way in. Go out in a group.", "Give each other space. Missing someone is fine, and so is an early night."],
  money: ["Spend on what is really you, and skip the rest.", "A good day to check your accounts and set a limit.", "Compare prices and read the small print. A call can save you money.", "Household costs come up. Sort one bill.", "Treats tempt you. Pick one and enjoy it.", "Small, regular savings beat big plans today.", "Talk about shared costs openly.", "Look at debts, tax or insurance. Do not lend in a hurry.", "Think long term: a course or a skill can pay off.", "Your effort is seen. It is a fair day to talk about pay.", "Contacts bring useful tips. Check them before you act.", "Leave big purchases for another day."],
};
const HOUSE = {
  Sun: ["Your own plans take the lead", "Money and self-worth are the theme", "Talks, writing and short trips keep you busy", "Home and family need you", "Creativity, romance and children shine", "Work, health habits and order come first", "Partnerships are in focus", "Shared money and trust need attention", "Travel, study and new ideas call", "Career and reputation are lit up", "Friends and hopes take centre stage", "Rest, reflection and finishing off are the theme"],
  Mercury: ["You think fast and speak for yourself", "Your mind is on prices, pay and value", "Ideas and messages flow", "Family talks clear the air", "Playful words win people over", "Lists and details fall into place", "Agreements and honest talks go well", "Research and private matters suit you", "Learning and planning trips come easily", "You are heard at work", "Networking brings ideas", "Think before you share: some things are still forming"],
  Venus: ["Your charm is up and people come to you", "You enjoy good things, so watch the budget", "Sweet words and nearby outings please you", "Love lives at home", "Romance and fun are favoured", "Kindness at work makes friends", "Love and teamwork are at their best", "Closeness grows through trust", "Someone or somewhere different attracts you", "Good relations help your career", "Friendship can turn warmer", "Private feelings and quiet kindness suit you"],
  Mars: ["Energy is high, so start things but keep your temper", "You work hard for money, and may spend fast too", "You speak boldly, so mind your tone", "Fix things at home and avoid old arguments", "Passion and competition run strong", "You get a lot done, but pace yourself", "Sparks fly with a partner, so argue fairly", "Drive goes into debts, taxes or deep change", "You want adventure and a cause", "Ambition pushes you forward", "You lead the group", "Energy works behind the scenes, so rest more"],
  Jupiter: ["Doors open and your confidence grows. It is a good time to begin something that matters to you.", "Income and a sense of worth can grow. Save part of what comes in.", "Learning, writing and neighbours bring luck. Say yes to short courses and trips.", "Home and family life can expand: a move, a renovation or a warmer bond.", "Joy, romance, children and creative work are favoured.", "Work and daily habits improve step by step. Good for a new job or a healthier routine.", "Partnerships bring growth, in love and in business.", "Support can come through others: a loan, a refund or a partner's income. Trust deepens.", "Travel, study and faith widen your view.", "Career and reputation can rise. Ask for the role you want.", "Friends, groups and long-held hopes bring good news.", "Inner peace, rest and quiet help are the gift. Finish an old chapter."],
  Saturn: ["You grow up in some way. Fewer plans, done well, bring respect.", "Budget with care. Slow, steady saving builds real security.", "Study and clear words take effort and pay off.", "Family duties or repairs need patience. Build strong foundations.", "Romance and fun need planning. Commitment matters more than excitement.", "Discipline at work and in habits is rewarded. Do not overload yourself.", "Relationships are tested and made solid. Promise only what you can keep.", "Deal with debts, tax and shared money in good order.", "Serious study or long-distance plans take time and are worth it.", "Hard work is seen. Responsibility brings standing.", "You keep fewer but truer friends. Long-term goals take shape.", "Let go of what is finished. Rest and quiet work prepare the next start."],
};
const MOON_SAYS = {
  Sun: ["The New Moon mood is good for a fresh start.", "Body and will pull together, so things feel easy.", "What you want and what you need may differ. Pick one."],
  Mercury: ["You say what you feel.", "Talks go smoothly.", "Read messages twice before you answer."],
  Venus: ["A soft, sociable mood.", "Affection comes easily.", "You may want more attention than you ask for. Ask."],
  Mars: ["Quick reactions. Use them for exercise.", "Plenty of energy to act.", "Short tempers around you. Count to ten."],
  Jupiter: ["A generous, hopeful feeling.", "Luck helps those who show up.", "Easy to promise too much."],
  Saturn: ["A serious mood that suits real work.", "Steady progress on duties.", "It may feel heavy for a few hours. It passes."],
  Uranus: ["Expect a surprise.", "A new idea helps.", "Plans can change suddenly, so stay flexible."],
  Neptune: ["Dreamy and sensitive.", "Music, art and kindness feel good.", "Facts may be foggy. Check details."],
  Pluto: ["Strong feelings want to be named.", "You can let go of something.", "Avoid power struggles."],
};
export const ICON = { Sun: "star", Moon: "moon", Mercury: "message", Venus: "heart", Mars: "zap", Jupiter: "trendingUp", Saturn: "briefcase" };
const COLOUR = ["red", "green", "yellow", "white", "gold", "navy", "pink", "maroon", "purple", "brown", "sky blue", "sea green"];

// ─── Scores from 1 to 5 ───────────────────────────────────────────────────────
export const AREAS = { love: "Love", money: "Money", work: "Work", mood: "Mood" };
const RULES = {
  love: [["Moon", [5, 7, 11], 1, [6, 8, 12], -0.7], ["Venus", [1, 5, 7, 11], 0.7, [6, 8, 12], -0.4], ["Jupiter", [1, 5, 7], 0.4, [], 0], ["Saturn", [], 0, [5, 7], -0.4]],
  money: [["Moon", [2, 10, 11], 1, [8, 12], -0.7], ["Jupiter", [2, 8, 10, 11], 0.6, [12], -0.2], ["Mercury", [2, 3, 10, 11], 0.4, [12], -0.3], ["Saturn", [], 0, [2, 8], -0.4]],
  work: [["Moon", [3, 6, 10], 1, [4, 12], -0.6], ["Mars", [3, 6, 10, 11], 0.6, [12], -0.4], ["Sun", [6, 10, 11], 0.5, [12], -0.3], ["Saturn", [3, 6, 11], 0.3, [], 0]],
  mood: [["Moon", [1, 5, 9, 11], 1, [6, 8, 12], -0.6], ["Sun", [1, 5, 9], 0.4, [12], -0.3], ["Venus", [1, 5, 11], 0.3, [], 0]],
};
const TOUCH = { love: ["Venus", "Mars"], money: ["Jupiter", "Mercury"], work: ["Sun", "Saturn"], mood: ["Sun", "Saturn"] };
export function scoreOf(date, sign, z, area) {
  let s = 3;
  for (const [b, good, up, bad, down] of RULES[area]) { const h = houseIn(b, date, sign, z); if (good.includes(h)) s += up; else if (bad.includes(h)) s += down; }
  const m = lon("Moon", date);
  for (const p of TOUCH[area]) { const x = aspectOf(m, lon(p, date), 0.9); if (x) s += x.kind === "hard" ? -0.5 : 0.5; }
  return Math.max(1, Math.min(5, s));
}
const all = (f) => Object.fromEntries(Object.keys(AREAS).map((a) => [a, f(a)]));

// ─── Dates ────────────────────────────────────────────────────────────────────
const plus = (d, n) => { const t = new Date(Date.UTC(2000, d.m - 1, d.d + n)); t.setUTCFullYear(d.y, d.m - 1, d.d + n); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), wd: t.getUTCDay() }; };
const at = (d, tz, hh = 12) => instantAt(d.y, d.m, d.d, hh, 0, tz);
const WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const th = (n) => `${n}${n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th"}`;
/** The stays of a planet in the houses of a sign between two dates: [{ from, to, house }]. */
export function stays(body, a, b, sign, z) {
  const f = z === "v" ? sidLon : lon, cuts = ingresses(body, a, b, f), out = [];
  let s = signOf(f(body, a)), t = a;
  for (const c of cuts) { out.push({ from: t, to: c.date, sign: s, house: from(s, sign) }); t = c.date; s = c.sign; }
  out.push({ from: t, to: b, sign: s, house: from(s, sign) });
  return out;
}
const moonTouches = (a, b) => PLANETS.filter((p) => p !== "Moon").flatMap((p) => ASPECTS.flatMap((x) => (x.angle % 180 ? [x.angle, -x.angle] : [x.angle]).flatMap((t) => crossings((d) => gap(lon("Moon", d) - lon(p, d), t), a, b, DAY / 4).map((c) => ({ date: c.date, p, x }))))).sort((u, v) => u.date - v.date);
const say = (p, x) => MOON_SAYS[p][x.angle === 0 ? 0 : x.kind === "soft" ? 1 : 2];
const clockOf = (d, tz) => { const p = localParts(new Date(+d + 30000), tz), h = p.hh % 12 || 12; return `${h}:${String(p.mm).padStart(2, "0")} ${p.hh < 12 ? "am" : "pm"}`; };
const inHouse = (p, h) => `${p} is in your ${th(h)} house`;

function day(o) {
  const { sign, z, d, tz, focus } = o, noon = at(d, tz), a = at(d, tz, 0), b = at(plus(d, 1), tz, 0), h = houseIn("Moon", noon, sign, z), kind = focus === "love" || focus === "money" ? focus : "all", parts = [];
  parts.push({ icon: "moon", head: kind === "love" ? "Love today" : kind === "money" ? "Money today" : "The day", text: MOON[kind][h - 1], why: `The Moon is in your ${th(h)} house.` });
  const list = focus === "love" ? ["Venus", "Mars"] : focus === "money" ? ["Mercury", "Jupiter", "Saturn"] : ["Sun", "Mercury", "Venus", "Mars"];
  for (const p of list) { const k = houseIn(p, noon, sign, z), t = HOUSE[p][k - 1]; parts.push({ icon: ICON[p], head: { Sun: "Focus", Mercury: "Talk and thinking", Venus: "Love", Mars: "Energy", Jupiter: "Growth", Saturn: "Care" }[p], text: /[.]$/.test(t) ? t : `${t}.`, why: `${inHouse(p, k)}${speed(p, noon) < 0 && !/Sun/.test(p) ? " and moving backwards, so go over old ground first" : ""}.` }); }
  const want = focus === "love" ? ["Venus", "Mars", "Sun", "Neptune"] : focus === "money" ? ["Jupiter", "Mercury", "Saturn", "Pluto"] : null, hits = moonTouches(a, b).filter((q) => !want || want.includes(q.p)).slice(0, 4);
  const move = ingresses("Moon", a, b, z === "v" ? sidLon : lon)[0];
  const times = [...hits.map((q) => ({ date: q.date, text: say(q.p, q.x), why: `Moon ${q.x.name.toLowerCase()} ${q.p}` })), ...(move ? [{ date: move.date, text: `The mood shifts: ${MOON[kind][from(move.sign, sign) - 1].charAt(0).toLowerCase()}${MOON[kind][from(move.sign, sign) - 1].slice(1)}`, why: `Moon enters ${SIGN_LABEL(move.sign, z)}` }] : [])].sort((p, q) => p.date - q.date).map((q) => ({ ...q, time: clockOf(q.date, tz) }));
  const n = [...`${d.y}${d.m}${d.d}${sign + 1}`].reduce((s, c) => s + Number(c), 0);
  return { title: `${WD[plus(d, 0).wd]}, ${d.d} ${MONTH[d.m - 1]} ${d.y}`, scores: all((k) => scoreOf(noon, sign, z, k)), parts, times, extras: [["Lucky number", String(((n - 1) % 9) + 1)], ["Colour", COLOUR[signOf((z === "v" ? sidLon : lon)("Moon", noon))]], ["Moon in", SIGN_LABEL(signOf((z === "v" ? sidLon : lon)("Moon", noon)), z)]] };
}
function span(o, a, b, days) {
  const { sign, z, tz, focus } = o, kind = focus === "love" || focus === "money" ? focus : "all";
  const rows = Array.from({ length: days }, (_, i) => { const d = plus(o.start, i), t = at(d, tz), h = houseIn("Moon", t, sign, z); return { d, date: t, h, text: MOON[kind][h - 1], scores: all((k) => scoreOf(t, sign, z, k)) }; });
  const best = Object.fromEntries(Object.keys(AREAS).map((k) => [k, rows.reduce((p, q) => (q.scores[k] > p.scores[k] ? q : p))]));
  const list = focus === "love" ? ["Venus", "Mars"] : focus === "money" ? ["Mercury", "Jupiter", "Saturn"] : ["Sun", "Mercury", "Venus", "Mars"];
  const parts = list.flatMap((p) => stays(p, a, b, sign, z).filter((s) => s.to - s.from > DAY / 2).map((s) => ({ icon: ICON[p], head: `${p}: ${th(s.house)} house`, text: `${HOUSE[p][s.house - 1].replace(/\.$/, "")}.`, why: s.from > a || s.to < b ? `${dayText(s.from, tz)} to ${dayText(new Date(s.to - 1), tz)}` : "All of this time" })));
  const big = moonQuarters(a, b).filter((q) => q.i % 2 === 0).map((q) => { const h = houseIn("Moon", q.date, sign, z); return { icon: "moon", head: `${q.name} in your ${th(h)} house`, text: q.i === 0 ? `Start something here. ${HOUSE.Sun[h - 1]}.` : `Something comes to light. ${HOUSE.Sun[h - 1]}.`, why: when(q.date, tz) }; });
  const back = ["Mercury", "Venus", "Mars"].filter((p) => list.includes(p)).flatMap((p) => stations(p, a, b).map((s) => ({ icon: "refresh", head: `${p} turns ${s.up ? "forward" : "back"}`, text: s.up ? "Delays ease from here on." : { Mercury: "Check messages, bookings and contracts twice for about three weeks.", Venus: "Old feelings may return for some weeks. Take your time before big steps in love.", Mars: "Finish what you began before you start something new." }[p], why: dayText(s.date, tz) })));
  return { rows, best, parts: [...parts, ...big, ...back], scores: all((k) => rows.reduce((s, r) => s + r.scores[k], 0) / rows.length) };
}
/** The reading for a sign. period: "day", "week", "month" or "year"; focus: null, "love" or "money"; d: { y, m, d }. */
export function horoscope({ sign, z = "w", period = "day", focus = null, d, tz = "UTC" }) {
  if (period === "day") return { period, ...day({ sign, z, d, tz, focus }) };
  if (period === "year") return { period, ...year({ sign, z, y: d.y, tz }) };
  const start = period === "week" ? plus(d, -((plus(d, 0).wd + 6) % 7)) : { y: d.y, m: d.m, d: 1 }, days = period === "week" ? 7 : new Date(Date.UTC(d.y, d.m, 0)).getUTCDate(), end = plus(start, days);
  const r = span({ sign, z, tz, focus, start }, at(start, tz, 0), at(end, tz, 0), days), last = plus(start, days - 1);
  return { period, title: period === "week" ? `${start.d} ${MONTH[start.m - 1]} to ${last.d} ${MONTH[last.m - 1]} ${last.y}` : `${MONTH[d.m - 1]} ${d.y}`, ...r, best: Object.fromEntries(Object.entries(r.best).map(([k, v]) => [k, `${WD[v.d.wd].slice(0, 3)} ${v.d.d} ${MONTH[v.d.m - 1].slice(0, 3)}`])), rows: r.rows.map((x) => ({ label: `${WD[x.d.wd].slice(0, 3)} ${x.d.d}`, text: x.text, scores: x.scores })) };
}
function year({ sign, z, y, tz }) {
  const a = instantAt(y, 1, 1, 0, 0, tz), b = instantAt(y + 1, 1, 1, 0, 0, tz), parts = [];
  for (const p of ["Jupiter", "Saturn"]) for (const s of stays(p, a, b, sign, z)) if (s.to - s.from > 5 * DAY) parts.push({ icon: ICON[p], head: `${p} in ${SIGN_LABEL(s.sign, z)}, your ${th(s.house)} house`, text: HOUSE[p][s.house - 1], why: `${dayText(s.from, tz)} to ${dayText(new Date(s.to - 1), tz)}` });
  for (const e of eclipses(a, b)) { const h = houseIn(e.body, e.date, sign, z); parts.push({ icon: "eye", head: `${e.body === "Sun" ? "Solar" : "Lunar"} eclipse in your ${th(h)} house`, text: `${e.body === "Sun" ? "A new page" : "A turning point"}: ${HOUSE.Sun[h - 1].charAt(0).toLowerCase()}${HOUSE.Sun[h - 1].slice(1)}. Leave room for change in the weeks around it.`, why: dayText(e.date, tz) }); }
  for (const p of ["Mercury", "Venus", "Mars"]) { const st = stations(p, new Date(+a - 90 * DAY), b); st.forEach((s, i) => { if (s.up || (st[i + 1] && st[i + 1].date < a)) return; const h = houseIn(p, s.date, sign, z); parts.push({ icon: "refresh", head: `${p} moves backwards in your ${th(h)} house`, text: `Go over old plans before you make new ones. ${HOUSE[p][h - 1]}.`, why: `${dayText(s.date, tz)} to ${st[i + 1] ? dayText(st[i + 1].date, tz) : "next year"}` }); }); }
  const rows = MONTH.map((name, i) => { const mid = instantAt(y, i + 1, 21, 12, 0, tz), h = houseIn("Sun", instantAt(y, i + 1, 10, 12, 0, tz), sign, z), v = houseIn("Venus", mid, sign, z), n = new Date(Date.UTC(y, i + 1, 0)).getUTCDate(), pts = []; for (let k = 1; k <= n; k += 2) pts.push(instantAt(y, i + 1, k, 12, 0, tz)); return { label: name, text: `${HOUSE.Sun[h - 1]}. In love: ${HOUSE.Venus[v - 1].charAt(0).toLowerCase()}${HOUSE.Venus[v - 1].slice(1)}.`, scores: all((k) => pts.reduce((s, t) => s + scoreOf(t, sign, z, k), 0) / pts.length) }; });
  const best = Object.fromEntries(Object.keys(AREAS).map((k) => [k, rows.reduce((p, q) => (q.scores[k] > p.scores[k] ? q : p)).label]));
  return { title: String(y), parts, rows, best, scores: all((k) => rows.reduce((s, r) => s + r.scores[k], 0) / 12) };
}
/** One line about a year for each of the twelve signs. */
export const yearGlance = (y, z, tz = "UTC") => Array.from({ length: 12 }, (_, sign) => { const a = instantAt(y, 1, 1, 0, 0, tz), b = instantAt(y + 1, 1, 1, 0, 0, tz), top = (p) => stays(p, a, b, sign, z).reduce((s, q) => (q.to - q.from > s.to - s.from ? q : s)).house; return { sign, text: `${HOUSE.Jupiter[top("Jupiter") - 1].split(". ")[0].replace(/\.$/, "")}. ${HOUSE.Saturn[top("Saturn") - 1].split(". ")[0].replace(/\.$/, "")}.` }; });
export const birthSign = (y, m, d, z, tz = "UTC") => signOf((z === "v" ? sidLon : lon)(z === "v" ? "Moon" : "Sun", instantAt(y, m, d, 12, 0, tz)));
void norm; void atDegree;
