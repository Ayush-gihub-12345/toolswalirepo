// What people see in a search result: a title and a line of text for every page, each with the word "free" in it.
// The home page, the categories and the most used tools have their own words. Every other tool gets a line that fits its subject.
// The headings and text on the pages themselves come from index.js and the tool lists.

export const homeMeta = (count) => {
  const many = `${(Math.floor(count / 100) * 100).toLocaleString("en-US")}+`;
  return {
    title: `${many} free tools that do the boring bit for you | QubitTools`,
    description: `Shrink a PDF, split a bill, plan a loan, name a channel or settle a bet. ${many} free tools and calculators, ready when you are. No sign-up, just answers.`,
  };
};
export const ABOUT_META = { title: "About QubitTools: one free toolbox, thousands of tools", description: "Meet the free toolbox behind the quick fix: every kind of tool on QubitTools, how many there are, and what each one can take off your to-do list." };

// Category: title | description
const CATS = `
pdf | Free PDF tools: merge, split and shrink without the sighing | Too big, too many, wrong way round? These free PDF tools join, split, shrink, turn and convert your pages in a few clicks.
image | Free image tools: resize, compress and convert in a snap | Make photos smaller, just the right size or a whole new format. Free image tools for JPG, PNG and WebP, plus collages and favicons.
video | Free video tools: trim, crop, make GIFs and grab frames | Cut the boring part, crop for Shorts, turn the best bit into a GIF. Free video tools that need no editing degree.
text | Free text tools: count, clean and flip words in seconds | Word counts, wonky capitals, messy lists: sorted. Free text tools for essays, posts and everything you paste.
markdown | Free Markdown tools: write, preview and convert with ease | Write Markdown, watch it come alive, then turn it into HTML or a PDF. Free tools for tidy notes and tidier docs.
excel | Free Excel tools: open and convert sheets without Excel | Someone sent a spreadsheet and you have no Excel? Open, convert, merge or split it here with free tools.
word | Free Word tools: open and convert DOCX without Word | Read, convert and create Word files with no Word in sight. Free DOCX tools that simply open the thing.
calculators | Free calculators for everyday sums: percent, EMI, tip, age | Percentages, tips, loans, ages and more. Free everyday calculators for when your fingers run out.
finance | Free finance calculators: loans, pay, tax and savings | See what a loan really costs, what your pay really is and when your savings get there. Free finance calculators, plain answers.
health | Free health calculators: calories, BMI, sleep and due dates | Calories, body fat, heart rate, due dates and more. Free health calculators with clear answers, for information and not medical advice.
math | Free maths calculators: algebra, shapes, fractions and more | Stuck on question seven? Free maths calculators for equations, fractions, triangles, matrices and the rest of the homework.
education | Free study tools: grades, GPA, planners and citations | Find the grade you need, plan the week and cite the sources. Free study tools for getting more done before the deadline.
youtube | Free YouTube tools: titles, tags, stats and thumbnails | Better titles, smarter tags, sharper thumbnails and the numbers behind any channel. Free YouTube tools for creators who want the click.
seo | Free SEO tools: check pages, find keywords, get found | Why is that page stuck on page two? Free SEO tools that check your pages, dig up keywords and write the tags Google likes to read.
productivity | Free productivity tools: timers, lists and planners | Start the timer, tick the list, win the day. Free tools for focus, meetings, deadlines and that thing you keep putting off.
gaming | Free gaming calculators: FPS, sensitivity and drop rates | Match your aim, check your frames and learn the true odds of that rare drop. Free gaming calculators, no grinding.
developer | Free developer tools: UUID, SQL, cURL and meta tags | Format it, generate it, convert it, ship it. Free developer tools for the small jobs that eat your afternoon.
conversion | Free unit converters: any unit to any other in a blink | Feet to metres, cups to grams, Celsius to Fahrenheit. Free converters for every "how much is that in..." moment.
physics | Free physics calculators: motion, circuits, heat and space | From falling apples to orbiting moons. Free physics calculators that pick your units and solve for any value.
construction | Free construction calculators: concrete, roofs and tiles | Buy the right amount the first time. Free calculators for concrete, gravel, bricks, paint, stairs, roofs and fences.
ecology | Free ecology calculators: carbon, water and clean energy | How heavy is your footprint? Free calculators for flights, food, water, solar panels and the living world.
everyday | Free everyday calculators: dates, ages, cars and clothes | How many days until? How old in weeks? What does the kettle cost? Free calculators for life's small questions.
food | Free food calculators: baking, coffee, pizza and parties | Scale the cake, nail the coffee and order enough pizza. Free food calculators for hungry people with maths to do.
sports | Free sports calculators: pace, power, lifts and match stats | Find your pace, your one-rep max or your batting average. Free sports calculators for before, during and after the game.
photography | Free photo and screen calculators: focus, ratio and PPI | Blurry background or sharp mountains? Free calculators for depth of field, exposure, aspect ratios, pixels and prints.
electronics | Free electronics calculators: PCB, battery, binary, network | Size the trace, stretch the battery, flip the bits. Free calculators for makers, students and people who own a soldering iron.
biology | Free biology calculators: pets, plants, genes and the lab | Dog years, tomato spacing, Punnett squares and dilutions. Free biology calculators for the garden, the barn and the bench.
chemistry | Free chemistry calculators: moles, pH and equations | Balance it, dilute it, weigh it out. Free chemistry calculators for moles, pH, gases and stubborn equations.
statistics | Free statistics calculators: odds, tests, charts and more | What are the chances? Free calculators for probability, averages, distributions, tests and charts that explain themselves.
data | Free data tools: JSON, XML, YAML and CSV converters | One wants JSON, the other wants XML. Keep the peace with free tools to convert, check and compare your data.
csv | Free CSV tools: open, fix, edit and convert CSV files | Broken rows, twin rows, wrong separator? Free CSV tools to view, repair, filter and convert the file.
numerology | Free numerology calculators: life path and name numbers | What do your name and birthday add up to? Free calculators for life path, name number, Mulank and Bhagyank.
astrology | Free astrology tools: sun sign, moon sign and matches | Find your sun sign, moon sign, nakshatra and tonight's moon, then see how two signs get along. Free and fun to share.
tarot | Free tarot readings: draw your cards and see what they say | Ask a question, turn a card. Free tarot spreads, a card of the day and the meaning of all 78 cards.
palmistry | Free palm reading: what do the lines on your hand say? | Heart line, head line, life line. Read your own palm with a free guide to every line and mount.
calendars | Free calendars: Hijri, panchang and Hindu date converters | What is today in another calendar? Free Hijri dates, daily panchang, Hindu festivals and date converters.
islamic | Free Islamic tools: prayer times, Qibla, Ramadan and zakat | Prayer times for any place, the Qibla direction, a Ramadan timetable, a zakat calculator and a tasbih counter, all free.
love | Free love calculator, FLAMES and days together counter | Is it fate or just spelling? Test two names with the free love calculator and FLAMES, then count your days together.
pets | Free pet calculators: dog years, cat years and dinner size | How old is your dog, really? Free calculators for pet ages in human years and how much should go in the bowl.
automation | Free automation tools: cron builder and mail merge | Let the machine do Mondays. Build cron schedules in plain English and turn one template into many messages, free.
utility | Free utilities: JSON formatter, Base64, QR codes, passwords | Small tools, big relief. Format JSON, make QR codes, decode Base64 and get a strong password, all free.
share | Free file sharing: device to device, plus short links | Send a file across the room with a 6-digit code, or shrink a monster link. Free, with no account to make.
network | Free network tools: speed test, my IP, DNS and subnets | Is it the Wi-Fi or is it you? Test your speed, see your IP, look up DNS and work out subnets, all free.
audio | Free audio tools: trim, join, tune up and find the BPM | Cut the silence, join the clips, find the beat and tune the guitar. Free audio tools that play along.
sleep | Free sleep sounds: rain, waves, white noise and calm | Rain on the roof, waves on the shore. Mix free sleep sounds, set the timer and drift off.
music | Free online instruments: piano, guitar, synth and drums | No band? No problem. Play a free piano, guitar, synth or drum machine right on your screen and find any chord.
css | Free CSS generators: gradients, shadows, clamp and flexbox | Drag, tweak, copy. Free CSS tools for gradients, shadows, fluid type and flexbox that finally behaves.
code | Run code online free: JavaScript, Lua, SQL and more | Got an idea and no setup? Write code, press Run and see what happens. Free, in several languages.`;
export const CAT_META = Object.fromEntries(CATS.trim().split("\n").map((l) => { const [id, title, description] = l.split(" | "); return [id, { title, description }]; }));

// The tools most people look for. id | title
const TOP = `
merge-pdf | Merge PDF free: many files in, one tidy PDF out
split-pdf | Split PDF free: keep the pages you want, lose the rest
compress-pdf | Compress PDF free: small enough to send at last
compress-image | Compress images free: smaller files, same good looks
resize-image | Resize an image free: exact pixels, no squashed faces
convert-image | Convert images free: JPG, PNG and WebP, any way round
word-counter | Free word counter: are you there yet?
case-converter | Free case converter: rescue text FROM CAPS LOCK
qr-code | Free QR code generator: make it, scan it, share it
password-generator | Free password generator: strong enough to forget
percentage-calculator | Free percentage calculator: what percent is that?
age-calculator | Free age calculator: how old are you, to the day?
bmi-calculator | Free BMI calculator: your number in two taps
emi-calculator | Free EMI calculator: what will the loan cost a month?
tip-calculator | Free tip calculator: split the bill, stay friends
scientific-calculator | Free scientific calculator: all the buttons, no batteries
json-formatter | Free JSON formatter: from one long line to lovely
speed-test | Free internet speed test: is it the Wi-Fi or you?
coin-flipper | Flip a coin online free: heads or tails, settled
dice-roller | Free dice roller: any dice, any number, no lost ones
random-name-picker | Free random name picker: spin, stop, we have a winner
decision-wheel | Free decision wheel: can't choose? Let it spin
love-calculator | Free love calculator: what do your names say?
stopwatch | Free online stopwatch: ready, steady, go
countdown-timer | Free countdown timer: big numbers, loud finish
typing-speed-test | Free typing speed test: how fast are your fingers?
youtube-thumbnail-downloader | Free YouTube thumbnail downloader: full size, one click
youtube-money-calculator | Free YouTube money calculator: what could views pay?
youtube-title-generator | Free YouTube title generator: titles worth the click
youtube-title-checker | Free YouTube title checker: will it get cut off?
youtube-tag-generator | Free YouTube tag generator: tags people really search
youtube-tag-extractor | Free YouTube tag extractor: peek at any video's tags
youtube-keyword-tool | Free YouTube keyword tool: what are people typing?
youtube-video-idea-generator | Free YouTube video ideas: never run dry again
youtube-channel-name-generator | Free YouTube channel name generator: find the one
youtube-subscriber-counter | Free YouTube subscriber counter: any channel, now
youtube-comment-picker | Free YouTube comment picker: and the winner is...
youtube-dislike-viewer | Free YouTube dislike viewer: see the hidden thumbs
youtube-monetization-checker | Free YouTube monetization checker: are you there yet?
youtube-thumbnail-tester | Free YouTube thumbnail tester: would you click it?
youtube-deleted-video-finder | Free deleted YouTube video finder: what was it called?
youtube-multi-view | Free YouTube multi view: nine videos, one screen
random-youtube-video | Random YouTube video, free: press it, see what you get
youtube-thumbnail-maker | Free YouTube thumbnail maker: stop the scroll
youtube-loop-player | Free YouTube loop player: play it again, and again
youtube-playlist-shuffler | Free YouTube playlist shuffler: properly shuffled
youtube-playlist-maker | Free YouTube playlist maker: many videos, one link
youtube-first-video-finder | Free first YouTube video finder: back to day one
youtube-most-viewed-videos-finder | Free most viewed videos finder: the greatest hits
youtube-watch-hours-calculator | Free 4,000 watch hours calculator: nearly there?
youtube-end-screen-maker | Free YouTube end screen maker: finish in style
youtube-shorts-safe-zone-checker | Free Shorts safe zone checker: mind the buttons
youtube-sponsorship-rate-calculator | Free sponsorship rate calculator: name your price
youtube-competitor-tag-finder | Free competitor tag finder: peek at the top videos
youtube-live-stream-finder | Free YouTube live stream finder: what's on right now?
video-to-gif | Free video to GIF converter: loop the best bit
video-trimmer | Free video trimmer: keep the good part
video-to-audio | Free video to audio converter: keep just the sound
seo-page-checker | Free SEO checker: what is holding this page back?
meta-tag-checker | Free meta tag checker: what does Google read?
broken-link-checker | Free broken link checker: hunt down the dead ends
redirect-checker | Free redirect checker: where does this link really go?
robots-txt-tester | Free robots.txt tester: who gets past the door?
sitemap-checker | Free sitemap checker: is your map any good?
open-graph-checker | Free Open Graph checker: how your link looks when shared
schema-markup-checker | Free schema markup checker: spot what is missing
indexability-checker | Free indexability checker: can Google see me now?
website-technology-checker | Free website technology checker: what's under the hood?
page-seo-comparison | Free page SEO comparison: you versus them
subdomain-finder | Free subdomain finder: the doors behind the domain
google-keyword-tool | Free Google keyword tool: what is everyone typing?
question-keyword-finder | Free question keyword finder: what do people ask?
related-keywords-finder | Free related keywords finder: six searches in one
amazon-keyword-tool | Free Amazon keyword tool: what are shoppers typing?
keyword-grouping-tool | Free keyword grouping tool: tame that giant list
google-snippet-preview | Free Google snippet preview: would you click it?
title-tag-generator | Free title tag generator: titles that beg a click
schema-markup-generator | Free schema markup generator: no code headache
xml-sitemap-generator | Free XML sitemap generator: show Google the way
meta-tag-generator | Free meta tag generator: say it right to Google
robots-txt-generator | Free robots.txt generator: house rules for bots
utm-link-builder | Free UTM link builder: who sent all these people?
google-review-link-generator | Free Google review link generator: ask in one tap
website-worth-calculator | Free website worth calculator: what is yours worth?
website-revenue-calculator | Free website revenue calculator: do clicks pay?
seo-roi-calculator | Free SEO ROI calculator: when does it pay off?
mm-to-inches-converter | MM to inches converter: free answer in a blink
isosceles-triangle-a-calculator | Isosceles triangle angle A calculator: free and quick`;
const OWN = Object.fromEntries(TOP.trim().split("\n").map((l) => l.split(" | ")));

// Subjects where a joke would be out of place.
const CALM = /pregnan|miscarr|due date|ovulat|fertil|ivf|birth|bab(y|ies)|child|infant|preterm|cancer|tumou?r|death|dying|mortal|surviv|funeral|suicid|depress|anxiety|alcohol|drink|bac\b|drug|dose|dosage|medic|stroke|cardiac|heart|kidney|renal|liver|blood|sepsis|diabet|insulin|hiv|covid|disease|risk|score|scale|index|alimony|divorce|bankrupt|debt|foreclos|payday|disab|benefit|prayer|zakat|qibla|ramadan|islam|hijri|tasbih|quran|inherit|weapon|rifle|bullet|recoil|smok|weight|bmi|fat\b/i;
const CALM_LINES = ["free, clear and quick", "a free and clear answer", "free, with plain answers", "free and simple to use", "free answer in seconds", "free and easy to read"];
const LINES = {
  finance: ["free, no spreadsheet needed", "free, so the sums are on us", "free money maths, plain answers", "see where the money goes, free", "free numbers before you sign", "free, quick and jargon-light"],
  math: ["free, minus the headache", "free help for question seven", "free answer, happy homework", "free maths without the tears", "free, fast and always awake", "check your working, free"],
  physics: ["free, Newton would approve", "free answers at light speed", "free, any unit you like", "free physics, no lab coat", "solve it free, skip the algebra", "heavy maths made light, free"],
  conversion: ["free answer in a blink", "free, no mental maths", "type it, done, free", "free and quicker than guessing", "free, fast and spot on"],
  statistics: ["what are the odds? Free answer", "free stats without the snooze", "free, no textbook needed", "free answers with confidence", "free, far from average"],
  construction: ["free, measure twice, buy once", "free sums before you dig", "free, for a job done right", "buy enough, not too much, free", "free help for the big build"],
  everyday: ["free answer to a small mystery", "free, for real life", "free, quick and handy", "settle it now, free", "free, because life has sums"],
  food: ["free and best served fresh", "free help for hungry people", "free recipe for good maths", "free, taste not included", "get it just right, free"],
  sports: ["free, no warm-up needed", "free numbers, no sweat", "free stats for your best game", "free, on your marks", "beat your best, free"],
  biology: ["free, lab coat optional", "free science, naturally", "free answers from nature's maths", "free help, from seed to cell"],
  chemistry: ["free, with a good reaction", "free, no explosions", "free, all the right elements", "solve it free, spill nothing"],
  photography: ["free, picture perfect maths", "free, get the shot right", "free, sharp answers", "focus on the photo, free"],
  electronics: ["free, no smoke escapes", "free and well connected", "free, bright-spark maths", "free answers, fully charged"],
  ecology: ["free, kind to the planet", "free, for a greener guess", "small steps, free sums"],
  education: ["free, and no homework", "free help before the bell", "free, top marks for effort", "study smarter, free"],
  gaming: ["free, no loot boxes", "free, no grinding", "level up your maths, free", "free, press start"],
  youtube: ["free for every creator", "free, and made for more views", "free help for your channel", "free, no subscribe needed", "free, lights, camera, go"],
  seo: ["free, climb a little higher", "free help to get found", "free, Google will notice", "free, no guru needed", "free, page one says hello"],
  music: ["free, and always in tune", "free, hit the right note", "play it free, right here"],
  productivity: ["free, get it done today", "free, tick it off the list", "less fuss, more done, free"],
  developer: ["free, ship it sooner", "free, works on every machine", "free, and no config"],
  css: ["free, copy and paste ready", "tweak it, copy it, free"],
  network: ["free, find out right now", "free answers, no jargon"],
  tarot: ["free, what will you draw?"], astrology: ["free, written in the stars"], numerology: ["free, what's your number?"], palmistry: ["free, take a closer look"], calendars: ["free, for any date"],
  sleep: ["free, close your eyes"], audio: ["free, sounds good already"], pets: ["free, tail wags included"], love: ["free, just for fun"],
  "": ["free, quick and easy", "free, done in a few clicks", "free and fuss-free", "free, and that's the job done", "sorted in seconds, free"],
};
const SHORT = ["free and quick", "free and easy", "free, in a tap"];

const hash = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const turn = (list, n) => list.map((_, i) => list[(i + n) % list.length]);
const calm = (t) => CALM.test(`${t.id} ${t.name} ${t.about}`) || t.cat === "islamic" || t.cat === "health";
const FITS = 60;

export function toolTitle(t) {
  if (OWN[t.id]) return OWN[t.id];
  const n = hash(t.id), lines = [...turn(calm(t) ? CALM_LINES : LINES[t.cat] || LINES[""], n), ...turn(SHORT, n)];
  const line = lines.find((x) => t.name.length + 2 + x.length <= FITS);
  return line ? `${t.name}: ${line}` : `${t.name}, free`;
}

const NOUN = /\b(calculator|converter|generator|checker|finder|counter|maker|planner|roller|extractor|formatter|editor|viewer|solver|timer|tracker|analyzer|translator|picker|builder|cleaner|tester)\b(?!')/gi;
const CLOSE = [
  (x) => `Free ${x}, no sign-up, no fuss.`,
  (x) => `Give this free ${x} a go, it does the hard part.`,
  (x) => `A free ${x} that gets straight to the point.`,
  (x) => `Free ${x}, ready when you are. Your brain can take five.`,
  (x) => `Try the free ${x} now and get on with your day.`,
  (x) => `One free ${x}, zero sign-ups, one less thing to do.`,
];
const CALM_CLOSE = [(x) => `Free ${x} with clear steps. No sign-up.`, (x) => `A free ${x} that is simple to use. No sign-up.`, (x) => `Use this free ${x} and get a clear answer. No sign-up.`];
const upTo = 160;

export function toolDescription(t, steps = []) {
  const n = hash(`${t.id}.`), noun = ([...t.name.matchAll(NOUN)].at(-1)?.[1] || "tool").toLowerCase(), close = calm(t) ? CALM_CLOSE : CLOSE, end = close[n % close.length](noun);
  const about = /[.!?]$/.test(t.about) ? t.about : `${t.about}.`, step = steps[0] && `${about} ${steps[0]} ${end}`;
  if (step && step.length <= upTo) return step;
  return about.length + 1 + end.length <= upTo + 5 ? `${about} ${end}` : `${about} Free to use.`;
}
