// Titles, ideas and names made from patterns and the visitor's own words. No AI: the same words give the same list.
const up = (s) => s.replace(/(^|\s)(\p{L})/gu, (_, a, b) => a + b.toUpperCase()), tidy = (s) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
const fill = (list, q) => list.map((t) => t.replace(/\{Q\}/g, up(q)).replace(/\{q\}/g, q));
const need = (q) => { if (!q) throw new Error("Type a topic first."); return q; };

const TITLES = {
  how: ["{Q} for Beginners: Start Here", "How I Got Better at {Q} in 30 Days", "{Q}, Step by Step", "The Simple Way to Start {Q}", "{Q}: What I Wish I Knew First", "Everything You Need for {Q}", "{Q} Without the Usual Mistakes", "A Complete Guide to {Q}", "{Q} at Home With Basic Tools", "How {Q} Really Works"],
  list: ["7 {Q} Tips That Save Time", "5 {Q} Mistakes to Stop Making", "10 {Q} Ideas to Try This Week", "3 Things That Changed My {Q}", "5 Tools I Use for {Q}", "7 {Q} Facts That Surprised Me", "The 5 Best Books on {Q}", "9 Small Changes for Better {Q}"],
  review: ["Is {Q} Worth It? My Honest Review", "{Q}: The Good and the Bad", "I Tried {Q} for a Month", "{Q}, Six Months Later", "{Q}: Who It Is For, and Who It Is Not", "Cheap or Expensive {Q}: Can You Tell?", "Before You Buy: {Q}", "{Q} Compared, Side by Side"],
  story: ["I Tried {Q} Every Day for a Week", "My First Time {Q}", "What {Q} Taught Me", "I Asked an Expert About {Q}", "{Q} With No Experience", "The Day {Q} Went Wrong", "{Q} on a Tiny Budget", "Can You Learn {Q} in 24 Hours?"],
  short: ["{Q} in 30 Seconds", "One {Q} Tip You Need", "Stop Doing This When {Q}", "{Q}: Before and After", "The Fastest {Q} Trick", "Wait for the End: {Q}", "{Q}, but Quick"],
};
export const titleIdeas = (q, kind) => fill(TITLES[kind] || TITLES.how, need(tidy(q)));
export const videoIdeas = (q) => fill(["{Q} for complete beginners", "The five questions people ask most about {q}", "Common {q} mistakes, and how to fix them", "What {q} costs, with real numbers", "A day of {q}, from morning to night", "Tools for {q}: what you need and what you can skip", "{Q} myths, tested", "Watch me start {q} from nothing", "Then and now: how {q} has changed", "An interview with someone who does {q} for a living", "{Q} in a small space or on a small budget", "I follow a popular {q} guide, word for word", "Answers to viewers' questions about {q}", "The history of {q} in ten minutes", "{Q} for children and families", "One week of {q}: what changed", "The {q} words you need to know", "What I would do if I began {q} again", "{Q}: the slow way or the fast way", "Your {q}, reviewed: viewers send in theirs"], need(tidy(q)));
const words = (q) => (String(q ?? "").match(/[\p{L}\p{N}]+/gu) || []).map((w) => w.slice(0, 16)).slice(0, 4);
export function nameIdeas(q, name) {
  const w = words(q).map(up), me = words(name).map(up)[0]; if (!w.length) throw new Error("Type a word or two first.");
  const [a, b = ""] = w, pair = b ? [`${a} & ${b}`, `${a}${b}`, `${b} ${a}`] : [], own = me ? [`${me}'s ${a}`, `${a} with ${me}`, `${me} on ${a}`, `Ask ${me}`] : [];
  return [...new Set([...own, ...pair, `The ${a} Room`, `Daily ${a}`, `${a} Lab`, `${a} Notes`, `Simply ${a}`, `${a} Club`, `The ${a} Project`, `Hello ${a}`, `${a} Corner`, `${a} Made Clear`, `Slow ${a}`, `${a} Diary`, `Everyday ${a}`, `${a} School`, `Studio ${a}`, `${a} Hour`, `Go ${a}`, `${a} Central`])];
}
export function userNames(q) {
  const w = words(q).map((x) => x.toLowerCase()); if (!w.length) throw new Error("Type a name first.");
  const j = w.join(""), all = [j, w.join("."), w.join("_"), w.join("-"), `${j}tv`, `the${j}`, `${j}official`, `its${j}`, `${j}hq`, `${j}daily`, `real${j}`, `${j}studio`, `hey${j}`, `${j}channel`, `watch${j}`, `${j}vlogs`, `${j}live`, `${w[0]}and${w[1] || "co"}`, `${j}01`, `${j}makes`];
  return [...new Set(all.map((x) => x.slice(0, 30).replace(/[^\p{L}\p{N}]+$/u, "")).filter((x) => x.length >= 3))];
}
export function titleChecks(title, keyword) {
  const t = String(title ?? "").trim(), n = [...t].length, k = tidy(keyword).toLowerCase(), at = t.toLowerCase().indexOf(k), shout = (t.match(/\b\p{Lu}{3,}\b/gu) || []).length;
  return [
    [n > 100 ? "bad" : n > 70 || n < 20 ? "warn" : "good", n > 100 ? "It is longer than YouTube allows" : n > 70 ? "It is cut off in search" : n < 20 ? "It is very short" : "The length fits search", "Up to 70 characters show on a computer, about 50 on a phone."],
    ...(k ? [[at < 0 ? "bad" : at <= 40 ? "good" : "warn", at < 0 ? "The keyword is missing" : at <= 40 ? "The keyword comes early" : "The keyword comes late", "People read the first words, and phones cut the rest."]] : []),
    [shout > 1 ? "warn" : "good", shout > 1 ? `${shout} words are in capitals` : "It does not shout"],
    [(t.match(/[!?]/g) || []).length > 1 ? "warn" : "good", (t.match(/[!?]/g) || []).length > 1 ? "It has several ! or ? marks" : "Its marks are calm"],
    [/\d/.test(t) ? "good" : "info", /\d/.test(t) ? "It has a number" : "It has no number", "Numbers tell people what they will get, when they fit."],
  ];
}

const DO = { follow: "Subscribe for more {q}.", comment: "Which part would you try? Tell me below.", save: "Save this for later.", watch: "The full video is on my channel." };
export const shortsCaptions = (q, act) => fill(["{Q}, the quick way.", "I wish I had known this about {q} sooner.", "You are one step away from better {q}.", "{Q} in under a minute.", "Try this for {q}.", "Three seconds in and you will see why.", "The part of {q} nobody shows you.", "Before and after: {q}."], need(tidy(q))).map((t) => `${t} ${fill([DO[act] || DO.follow], tidy(q))[0]}`);
const tag = (s) => `#${(String(s).match(/[\p{L}\p{N}]+/gu) || []).join("").toLowerCase()}`;
export function shortsTags(q, more = []) {
  const w = words(need(tidy(q))).filter((x) => x.length > 2), all = [tag(q), ...w.map(tag), ...more.filter((x) => x.split(/\s+/).length <= 3).map(tag), ...w.slice(0, 2).map((x) => `${tag(x)}tips`), "#shorts"];
  return [...new Set(all)].filter((x) => x.length > 3 && x.length <= 26).slice(0, 18);
}
export function aboutChannel({ name, topic, who, when, mail, link }) {
  const N = tidy(name), T = need(tidy(topic)), W = tidy(who), end = [when && `New videos ${tidy(when)}.`, mail && `For business: ${tidy(mail)}`, link && `Website: ${tidy(link)}`].filter(Boolean).join("\n"), join = (...a) => a.filter(Boolean).join("\n\n");
  if (!N) throw new Error("Type the channel name first.");
  return [["Short", join(`${N} is about ${T}${W ? `, made for ${W}` : ""}.`, end)], ["Friendly", join(`Hello, and welcome to ${N}!`, `Here you will find videos about ${T}.${W ? ` If you are one of the ${W}, this channel is for you.` : ""}`, "Subscribe to see the next one, and tell me in the comments what I should make.", end)], ["Full", join(`${N}: ${T}${W ? ` for ${W}` : ""}.`, `What you will find here:\n• Clear videos about ${T}\n• Answers to questions from viewers\n• Honest results, with the mistakes left in`, "New here? Start with the playlists on the channel page.", end)]];
}
const PARTS = {
  how: [["Hook", 5, "Show the finished {q} and say what they will be able to do."], ["What you need", 10, "List the tools and the time it takes."], ["Step one", 22, "The first step of {q}, and how to know it worked."], ["Step two", 22, "The next step, and the mistake most people make here."], ["Step three", 22, "The last step, slowly."], ["Fixes", 12, "What to do when it goes wrong."], ["End", 7, "Show the result again and name the next video to watch."]],
  list: [["Hook", 6, "Tease the best item on the list about {q}."], ["How I chose", 8, "Say why these made the list."], ["First items", 34, "Two or three items, each with one example."], ["Middle", 16, "The surprising one."], ["Best item", 26, "The one you teased, with proof."], ["End", 10, "Ask which one they would pick."]],
  review: [["Hook", 6, "Your verdict on {q} in one sentence."], ["What it is", 12, "What it does, what it costs and who paid for it."], ["What works", 27, "The good parts, shown in use."], ["What does not", 25, "The bad parts, just as clearly."], ["Against others", 16, "How it compares with the usual choice."], ["Verdict", 14, "Who should get it, and who should not."]],
  story: [["Hook", 6, "Start at the most tense moment of {q}."], ["Before", 16, "Where you were, and what you wanted."], ["The trouble", 28, "What went wrong, and what was at stake."], ["The turn", 26, "What changed, and why."], ["After", 16, "How it is now."], ["End", 8, "What you would tell someone about to start."]],
};
export function script(q, minutes, kind, pace) {
  const t = need(tidy(q)), secs = Math.min(240, Math.max(0.25, minutes || 0)) * 60, list = PARTS[kind] || PARTS.how; let at = 0;
  return list.map(([part, share, say]) => { const x = { at: Math.round(at), part, words: Math.round((secs * share) / 100 / 60 * (pace > 0 ? pace : 150)), say: fill([say], t)[0] }; at += (secs * share) / 100; return x; });
}
