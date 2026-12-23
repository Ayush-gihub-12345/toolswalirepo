// More palmistry: the shapes drawn on the hand, a set of questions for each line, and readings for the hand's shape,
// fingers, thumb, mounts, markings and fingerprints. The first reader is in palmistry.js. These are traditional
// meanings for reflection and fun: a palm cannot show health, life span or the future.
import { ELEMENTS } from "./palmistry.js";

export const LINE_COLOR = { heart: "#dc2626", head: "#2563eb", life: "#16a34a", fate: "#9333ea", sun: "#d97706", marriage: "#db2777", money: "#0d9488", travel: "#0284c7", bracelet: "#7c3aed", rare: "#c2410c" };
const line = (id, d, more = {}) => ({ id, d, color: LINE_COLOR[id], ...more });

// Every shape is drawn on a LEFT palm facing you: the thumb is on the left and the index finger is next to it.
const HEART = "M231 242C195 242 135 238 118 204", HEAD = "M83 250C125 252 175 266 214 296", LIFE = "M83 243C142 250 164 312 134 364", FATE = "M148 366C146 320 142 270 138 216", SUN = "M182 334C184 302 180 260 179 220";
export const BASE = [line("heart", HEART), line("head", HEAD), line("life", LIFE), line("fate", FATE), line("sun", SUN)];
export const DRAW = {
  heart: { between: { d: HEART }, index: { d: "M231 242C190 246 125 240 97 210" }, middle: { d: "M231 242C208 243 162 240 140 220" }, straight: { d: "M231 242C190 238 140 238 106 239" }, chained: { d: HEART, dash: "7 5" } },
  head: { straight: { d: "M83 250C120 252 170 256 220 262" }, sloping: { d: "M83 250C125 252 184 274 212 322" }, short: { d: "M83 250C105 252 130 255 152 259" }, forked: { d: "M83 250C125 252 160 260 186 268L222 270M186 268L214 298" } },
  life: { wide: { d: LIFE }, close: { d: "M83 243C116 256 130 312 112 362" }, deep: { d: LIFE, w: 7 }, broken: { d: LIFE, dash: "12 8" } },
  fate: { none: null, strong: { d: FATE, w: 6 }, life: { d: "M139 336C146 312 141 266 138 216" }, faint: { d: FATE, dash: "6 7", w: 3 } },
  sun: { no: null, yes: { d: SUN } },
};
export const drawn = (id, option) => { const x = DRAW[id]?.[option]; return x ? line(id, x.d, x) : null; };
export const MOUNT_AT = { jupiter: [98, 222], saturn: [138, 213], apollo: [178, 215], mercury: [214, 225], venus: [102, 312], moon: [209, 330] };

const bars = (x1, x2, ys, slope = 0) => ys.map((y) => `M${x1} ${y}L${x2} ${y + slope}`).join("");
const Q = (id, title, hint, options) => ({ id, title, hint, options: options.map(([o, label, text, draw]) => ({ id: o, label, text, draw })) });
// draw: false keeps the line as it was, null hides it, and an object changes its shape.
export const READERS = {
  "heart-line-reading": { line: "heart", d: HEART, where: "The top line across your palm. It starts at the edge under your little finger and runs towards the index finger.", questions: [
    Q("end", "Where does it end?", "Follow it from the little finger side to its other end.", [["between", "Between the index and middle fingers", "You balance giving and receiving. Loyal, warm and not possessive.", DRAW.heart.between], ["index", "Under the index finger", "You are an idealist in love, with high standards for a partner and for yourself.", DRAW.heart.index], ["middle", "Under the middle finger", "You value independence and take your time before you open up.", DRAW.heart.middle], ["straight", "Short of the fingers, running straight", "You show love by what you do more than by what you say.", DRAW.heart.straight]]),
    Q("depth", "How does it look?", "Bright light from the side helps.", [["deep", "Deep and clear", "Strong, steady feelings that others can rely on.", { w: 7 }], ["faint", "Thin or faint", "Quiet feelings. You may need time to notice what you want.", { w: 2.6 }], ["chained", "Chained or broken", "Sensitive, with feelings that come in waves. It does not foretell a break-up.", { dash: "7 5" }]]),
    Q("branch", "Does it have branches?", "Look at the end near the fingers.", [["up", "Small branches going up", "Read as warmth and happy friendships.", { extra: "M160 238L154 226M186 241L182 229" }], ["down", "Small branches going down", "Read as old disappointments you have learned from.", { extra: "M160 238L156 250M186 241L183 253" }], ["none", "No branches", "You keep your private life simple.", {}]])] },
  "head-line-reading": { line: "head", d: HEAD, where: "The middle line. It starts between the thumb and index finger and crosses the centre of the palm.", questions: [
    Q("shape", "What is its shape?", "See where it is heading at the outer end.", [["straight", "Straight across", "Logical and focused. You like facts and clear plans.", DRAW.head.straight], ["sloping", "Slopes towards the wrist", "Imaginative. You think in pictures and find unusual answers.", DRAW.head.sloping], ["short", "Short", "Practical and quick to decide. Length is not a measure of intelligence.", DRAW.head.short], ["forked", "Forks at the end", "The writer's fork: imagination and realism working together.", DRAW.head.forked]]),
    Q("start", "How does it start?", "Look near the thumb side.", [["joined", "Joined to the life line", "Careful. You think things over and value your family's view.", {}], ["apart", "Clearly apart from the life line", "Independent and ready to act on your own ideas.", { extra: "M83 250L80 256" }]]),
    Q("depth", "How clear is it?", "Compare it with your other lines.", [["deep", "Deep and clear", "Good concentration once something interests you.", { w: 7 }], ["wavy", "Wavy or broken", "Your interests change, and you learn in bursts.", { dash: "9 6" }]])] },
  "life-line-reading": { line: "life", d: LIFE, where: "The curve around the base of your thumb. It does not show how long you will live.", questions: [
    Q("curve", "How wide is the curve?", "See how far it reaches into the palm.", [["wide", "Wide, reaching the middle", "Outgoing energy, warmth and a love of new places.", DRAW.life.wide], ["close", "Close to the thumb", "Careful with your energy. Quiet time does you good.", DRAW.life.close]]),
    Q("look", "What does it look like?", "Breaks are common and are not a bad sign.", [["deep", "Deep and unbroken", "Read as resilience and a steady pace.", { w: 7 }], ["broken", "Broken in places", "Read as changes such as a move or a new career, never as illness.", { dash: "14 9" }], ["double", "A second line beside it", "The Mars line, read as extra support and staying power.", { extra: "M90 256C126 270 142 314 118 356" }]]),
    Q("end", "What happens at the end?", "Look near the wrist.", [["single", "One clean end", "You feel at home where your roots are.", {}], ["fork", "It forks near the wrist", "Read as a pull between home and faraway places.", { extra: "M142 344L166 366" }]])] },
  "fate-line-reading": { line: "fate", d: FATE, where: "A line that runs up the palm towards the middle finger. Many people have none, and that is normal.", questions: [
    Q("start", "Where does it begin?", "Start near the wrist and look upwards.", [["none", "I do not have one", "You shape your own path and do not follow one set course.", null], ["wrist", "In the middle, near the wrist", "An early sense of direction and duty.", { d: FATE }], ["life", "From the life line", "Self-made. Your own effort, or your family's help, sets your path.", DRAW.fate.life], ["moon", "From the outer edge", "Other people and the public play a part in your work.", { d: "M206 352C178 326 146 280 138 216" }]]),
    Q("stop", "Where does it stop?", "Skip this if you have no fate line.", [["finger", "Under the middle finger", "You stay with your work and take responsibility seriously.", {}], ["heart", "At the heart line", "Read as a change of course led by feelings.", { d: "M148 366C146 330 143 290 142 242" }], ["head", "At the head line", "Read as a change of course that you reason out.", { d: "M148 366C147 340 145 300 145 258" }]]),
    Q("look", "How does it look?", "Breaks are read as job changes.", [["clear", "Clear", "You like a settled plan.", { w: 6 }], ["broken", "Broken or faint", "You try several paths, and that suits you.", { dash: "8 7", w: 3 }]])] },
  "sun-line-reading": { line: "sun", d: SUN, where: "Also called the Apollo line. It runs up towards the ring finger, and is often short or missing.", questions: [
    Q("length", "How long is it?", "Look below the ring finger.", [["none", "I do not have one", "Very common. It does not mean a lack of talent or success.", null], ["short", "Short, near the finger", "Read as recognition that grows with experience.", { d: "M179 250C180 240 179 230 179 220" }], ["long", "Long, from low in the palm", "Read as a creative streak that shows from early on.", { d: SUN }]]),
    Q("number", "How many lines are there?", "Several small ones are common.", [["one", "One", "One main talent or interest that you keep coming back to.", {}], ["many", "Two or more", "Many talents. The task is choosing where to put your time.", { extra: "M170 256C171 244 170 232 170 222M189 258C189 246 189 234 188 224" }]]),
    Q("star", "Is there a mark at the end?", "Look closely under the ring finger.", [["star", "A small star", "Read as a moment in the limelight.", { extra: "M172 212L186 226M186 212L172 226M179 209V229" }], ["no", "No mark", "You enjoy your work for its own sake.", {}]])] },
  "marriage-line-reading": { line: "marriage", d: bars(232, 208, [230]), where: "Short lines on the edge of the hand between the little finger and the heart line. They are also called relationship or union lines.", questions: [
    Q("number", "How many clear lines do you see?", "Bend your little finger slightly to see them. Count only the clear ones.", [["none", "None", "It does not mean you will be alone. Many happy couples have none.", null], ["one", "One", "Read as one bond that matters most.", {}], ["two", "Two or more", "Read as several important bonds, which can be close friendships too. It does not count marriages.", { d: bars(232, 208, [224, 234]) }]]),
    Q("shape", "Which way does it go?", "Look at the end on the palm.", [["straight", "Straight", "Steady and even in close relationships.", {}], ["up", "Curves up", "You value your freedom, and your partner's too.", { d: "M232 232C222 232 214 229 208 222" }], ["down", "Curves down", "You give a lot. Make sure you are looked after as well.", { d: "M232 228C222 228 214 232 208 239" }], ["fork", "Forks at the end", "Read as two people with different needs who have to talk things over.", { d: "M232 230H216L206 224M216 230L206 237" }]]),
    Q("depth", "How deep is it?", "Compare it with the heart line.", [["deep", "Deep and long", "Commitment means a lot to you.", { w: 6 }], ["light", "Light or short", "You prefer to let a bond grow slowly.", { w: 2.4 }]])] },
  "money-line-palmistry": { line: "money", d: "M204 356C206 320 208 280 212 236", where: "There is no single money line. Readers look at a line below the little finger, the money triangle and the sun line together.", questions: [
    Q("mercury", "Is there a line running up to the little finger?", "It is called the Mercury line.", [["yes", "Yes, a clear one", "Read as a head for business and talking people round.", {}], ["broken", "Yes, but broken", "Read as income that comes and goes. A buffer helps.", { dash: "8 7" }], ["no", "No", "Common, and not a sign of money trouble.", null]]),
    Q("triangle", "Can you see a triangle in the middle of the palm?", "It is formed by the head line, the fate line and a third short line.", [["closed", "Yes, a closed one", "Read as a gift for keeping what you earn.", { extra: "M146 257L186 266L148 312Z" }], ["open", "Yes, with an open corner", "Read as money that comes easily and leaves easily.", { extra: "M148 312L146 257L186 266" }], ["none", "No", "Saving is a habit you build and not a gift you are born with.", {}]]),
    Q("gap", "Hold your fingers together. Do you see gaps?", "Hold your hand up to the light.", [["none", "No gaps", "By tradition, careful with money.", {}], ["some", "Some gaps", "By tradition, generous and quick to spend.", {}]])] },
  "travel-line-palmistry": { line: "travel", d: bars(232, 206, [318, 336]), where: "Small lines on the outer edge of the palm, below the heart line and towards the wrist.", questions: [
    Q("number", "How many do you see?", "Count the clear ones on the edge.", [["none", "None", "Home is where you recharge. It does not stop you from travelling.", null], ["few", "One or two", "Read as a few journeys that change how you see things.", {}], ["many", "Three or more", "Read as a restless, curious streak and a love of new places.", { d: bars(232, 206, [306, 320, 334, 348]) }]]),
    Q("length", "How long are they?", "See if any reach the fate line.", [["short", "Short", "Short breaks and nearby places suit you.", {}], ["long", "Long", "Read as long stays, or a life in more than one place.", { d: "M232 318C205 316 175 312 148 306M232 336L200 334" }]])] },
  "bracelet-lines-palmistry": { line: "bracelet", d: "M96 384Q155 393 214 384", where: "The lines across the inside of your wrist, also called rascettes.", questions: [
    Q("number", "How many full lines do you see?", "Bend your wrist slightly towards you.", [["one", "One", "You take life a day at a time.", {}], ["two", "Two", "Read as a steady, comfortable middle path.", { d: "M96 384Q155 393 214 384M97 392Q155 401 213 392" }], ["three", "Three or more", "Read as good fortune and long-lasting energy. It does not measure years of life.", { d: "M96 382Q155 391 214 382M97 389Q155 398 213 389M98 396Q155 405 212 396" }]]),
    Q("look", "How does the top line look?", "The one closest to your palm.", [["clear", "Clear and even", "Read as good habits and balance.", { w: 5.5 }], ["chained", "Chained or broken", "Read as someone who gives a lot to others. It says nothing about health.", { dash: "7 5" }]])] },
};
// Lines that few hands have. One is picked at a time.
export const RARE = [
  { id: "simian", name: "Simian line", d: "M84 240C130 234 180 236 231 240", hide: ["heart", "head"], where: "One line straight across the palm in place of the heart and head lines.", means: "Intense focus: you feel and think as one, and give yourself fully to what you love.", note: "It is a normal variation that some people have on one or both hands." },
  { id: "girdle", name: "Girdle of Venus", d: "M118 204C134 234 176 234 197 206", where: "A half circle above the heart line, from between the index and middle fingers to between the ring and little fingers.", means: "Sensitivity, passion and a strong response to art and beauty." },
  { id: "solomon", name: "Ring of Solomon", d: "M81 214C90 230 108 228 116 206", where: "A curve around the base of the index finger.", means: "Insight into people, and a gift for teaching or advising." },
  { id: "saturn", name: "Ring of Saturn", d: "M120 206C128 224 148 224 157 206", where: "A curve around the base of the middle finger.", means: "A serious, private streak and a need for quiet." },
  { id: "intuition", name: "Intuition line", d: "M212 352C190 320 192 270 214 240", where: "A curve on the outer half of the palm, from near the wrist towards the little finger.", means: "Strong gut feelings and a good memory for dreams." },
  { id: "mars", name: "Mars line", d: "M90 256C126 270 142 314 118 356", where: "A second line just inside the life line, nearer the thumb.", means: "Extra stamina, courage and support when life is hard." },
  { id: "via", name: "Via Lasciva", d: "M232 344C206 338 178 346 156 360", where: "A line low on the palm, from the outer edge towards the thumb.", means: "A lively imagination and a taste for excitement, so breaks and routine help." },
  { id: "healer", name: "Healer's marks", d: "M205 232V218M211 233V219M217 233V219", where: "Three or more small upright lines under the little finger.", means: "Sympathy, and an interest in caring for others." },
];
export const MARKS = [
  ["cross", "Cross", "M-8 -8L8 8M8 -8L-8 8", "a turning point or an obstacle that teaches you something", "test"], ["star", "Star", "M-9 0H9M-5 -8L5 8M5 -8L-5 8", "a sudden highlight or a surprise", "good"], ["triangle", "Triangle", "M0 -9L9 7H-9Z", "talent used well and a clear head", "good"], ["square", "Square", "M-8 -8H8V8H-8Z", "protection in a hard time", "good"],
  ["island", "Island", "M-11 0C-6 -8 6 -8 11 0C6 8 -6 8 -11 0Z", "a stretch when your energy is divided", "test"], ["grille", "Grille", "M-8 -4H8M-8 4H8M-4 -8V8M4 -8V8", "scattered energy that needs a focus", "test"], ["circle", "Circle", "M8 0A8 8 0 1 1 -8 0A8 8 0 1 1 8 0", "a rare mark: attention on this side of you", "good"], ["trident", "Trident", "M0 10V-9M0 0C-8 0 -8 -4 -8 -9M0 0C8 0 8 -4 8 -9", "success from several directions at once", "good"],
].map(([id, name, d, means, tone]) => ({ id, name, d, means, tone }));
export const PLACES = { jupiter: ["the mount of Jupiter (under the index finger)", "ambition and leadership"], saturn: ["the mount of Saturn (under the middle finger)", "duty, patience and work"], apollo: ["the mount of Apollo (under the ring finger)", "creativity and recognition"], mercury: ["the mount of Mercury (under the little finger)", "speech, trade and learning"], venus: ["the mount of Venus (base of the thumb)", "love, family and comfort"], moon: ["the mount of the Moon (outer edge)", "imagination, travel and dreams"] };

/** Hand type from three measurements in the same unit: palm length, palm width and middle finger length. */
export function handShape(palmLength, palmWidth, finger) {
  if (![palmLength, palmWidth, finger].every((x) => Number.isFinite(x) && x > 0)) return null;
  const palm = palmLength / palmWidth, fingers = finger / palmLength, long = palm >= 1.1, longer = fingers >= 0.85;
  return { palm, fingers, long, longer, close: Math.abs(palm - 1.1) < 0.03 || Math.abs(fingers - 0.85) < 0.02, ...ELEMENTS[`${long ? "long" : "square"}-${longer ? "longer" : "short"}`] };
}
export const FINGER_Q = [
  Q("ratio", "Which is longer, your ring finger or your index finger?", "Hold the hand flat and compare the tips.", [["ring", "The ring finger", "Read as a taste for risk, style and being noticed."], ["index", "The index finger", "Read as confidence and a wish to lead."], ["same", "About the same", "Read as a balance of ambition and enjoyment."]]),
  Q("little", "How far does your little finger reach?", "Compare it with the top joint of the ring finger.", [["past", "Past the top joint", "Read as a gift for words and persuasion."], ["to", "Up to the joint", "Read as clear, everyday communication."], ["below", "Below the joint", "Read as a listener who chooses words with care."]]),
  Q("gap", "Relax your hand. Where is the widest gap?", "Do not spread your fingers on purpose.", [["thumb", "Thumb and index", "Open and generous, and at ease with new people."], ["im", "Index and middle", "You like to think for yourself."], ["mr", "Middle and ring", "You live in the present and plan lightly."], ["rl", "Ring and little", "You need freedom and time of your own."], ["even", "They stay close together", "Careful, private and loyal to a small circle."]]),
  Q("tip", "What shape are your fingertips?", "Look at the flesh and not the nail.", [["square", "Square", "Orderly and practical."], ["round", "Rounded", "Adaptable and friendly."], ["cone", "Pointed", "Artistic and dreamy."], ["wide", "Wider at the end", "Active, inventive and hands-on."]]),
];
export const THUMB_Q = [
  Q("angle", "Open your hand. How wide is the angle of your thumb?", "Look at the gap between thumb and index finger.", [["narrow", "Narrow (under 45°)", "Careful with trust and with money."], ["mid", "About 45° to 80°", "Balanced: open, with good limits."], ["wide", "90° or more", "Generous, bold and fond of freedom."]]),
  Q("flex", "Does the tip bend backwards?", "Push it back gently, and stop if it hurts.", [["flex", "Yes, easily", "Flexible. You adapt to people and plans."], ["stiff", "No, it stays straight", "Determined, and hard to talk out of a decision."]]),
  Q("part", "Which part of the thumb is longer?", "Compare the part with the nail and the part below it.", [["top", "The nail part", "Will comes first: you act and then work out the details."], ["low", "The lower part", "Reason comes first: you like to know why."], ["same", "They are equal", "Will and reason work well together."]]),
  Q("length", "Lay the thumb beside the index finger. How far does it reach?", "Compare it with the lowest part of the index finger.", [["long", "Past the middle of that part", "Read as strong drive and leadership."], ["short", "Below the middle", "Read as someone who leads with the heart."]]),
];
const PRINT = { loop: "Loops are the most common pattern. They are read as friendliness and going with the flow.", whorl: "Whorls are read as focus, independence and strong opinions.", arch: "Arches are the rarest. They are read as being practical, loyal and good with your hands." };
/** Reads fingerprint counts on ten fingers. */
export function fingerprints(whorls, arches) {
  const loops = 10 - whorls - arches;
  if (loops < 0 || whorls < 0 || arches < 0) return null;
  const n = { loop: loops, whorl: whorls, arch: arches }, top = Math.max(loops, whorls, arches), lead = Object.keys(n).filter((k) => n[k] === top);
  return { counts: n, lead, texts: Object.keys(n).filter((k) => n[k] > 0).map((k) => PRINT[k]) };
}
const PAIR = { "Air-Air": [80, "Endless talk and shared ideas. Someone has to remember the shopping."], "Air-Earth": [58, "One plans and one dreams. It works when you respect each other's pace."], "Air-Fire": [88, "Ideas meet energy. You spur each other on."], "Air-Water": [62, "Head meets heart. Say what you feel, and ask before you fix."], "Earth-Earth": [84, "Calm, loyal and practical. Plan some surprises."], "Earth-Fire": [60, "Steadiness meets speed. Agree on when to wait and when to jump."], "Earth-Water": [90, "Safety and tenderness. You help each other grow."], "Fire-Fire": [76, "Plenty of spark and plenty of opinions. Take turns to lead."], "Fire-Water": [56, "Boldness meets feeling. Go gently, and give each other space."], "Water-Water": [82, "Deep understanding without many words. Keep some time for friends."] };
export function handMatch(a, b) { const [score, text] = PAIR[[a, b].sort().join("-")]; return { score, text }; }
export const HANDS = Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [v.name.split(" ")[0], { ...v, long: k.startsWith("long"), short: k.endsWith("short") }]));

// Things the quiz can point at on the hand.
export const QUIZ = [
  ["Heart line", "feelings and love", { lines: [line("heart", HEART)] }], ["Head line", "thinking and decisions", { lines: [line("head", HEAD)] }], ["Life line", "energy and life changes", { lines: [line("life", LIFE)] }], ["Fate line", "career and direction", { lines: [line("fate", FATE)] }], ["Sun line", "creativity and recognition", { lines: [line("sun", SUN)] }],
  ["Marriage lines", "close relationships", { lines: [line("marriage", bars(232, 208, [224, 234]))] }], ["Travel lines", "journeys and restlessness", { lines: [line("travel", bars(232, 206, [306, 320, 334]))] }], ["Bracelet lines", "balance and good fortune", { lines: [line("bracelet", "M96 384Q155 393 214 384M97 392Q155 401 213 392")] }],
  ...RARE.slice(0, 5).map((r) => [r.name, r.means.split(/[,:.]/)[0].toLowerCase(), { lines: [line("rare", r.d)] }]),
  ...[["jupiter", "Jupiter", "ambition and leadership"], ["saturn", "Saturn", "duty and patience"], ["apollo", "Apollo", "charm and creativity"], ["mercury", "Mercury", "wit and business"], ["venus", "Venus", "warmth and affection"], ["moon", "the Moon", "imagination and dreams"]].map(([id, n, m]) => [`Mount of ${n}`, m, { mounts: [id] }]),
].map(([name, means, show]) => ({ name, means, show }));
export function palmQuestion(rng = Math.random, last = "") {
  const pool = QUIZ.filter((q) => q.name !== last), item = pool[Math.floor(rng() * pool.length)], kind = rng() < 0.5 ? "name" : "means", same = item.show.mounts ? "mounts" : "lines";
  const rest = QUIZ.filter((q) => q !== item && q.show[same]), options = [];
  while (options.length < 3) options.push(...rest.splice(Math.floor(rng() * rest.length), 1));
  options.splice(Math.floor(rng() * 4), 0, item);
  return { item, kind, options };
}
