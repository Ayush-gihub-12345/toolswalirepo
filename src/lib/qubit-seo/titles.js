import { SEARCH_WORDS } from "./search-words.js";
import { PLAIN_WORDS } from "./plain-words.js";

// What people see in a search result: a title and a line of text for every page, each with the word "free" in it.
// The home page, the categories and the most used tools have their own words. Every other tool gets them from its own facts.
// The headings and text on the pages themselves come from index.js and the tool lists.

// The home page starts with the site's name, so a search for "qubittools" finds the name first.
export const homeMeta = (count) => {
  const many = `${(Math.floor(count / 100) * 100).toLocaleString("en-US")}+`;
  return {
    title: `QubitTools: ${many} Free Online Tools and Calculators`,
    description: `QubitTools has ${many} free online tools: PDF and image tools, calculators, converters, text and developer tools. Open one and use it, no sign-up needed.`,
  };
};
export const ABOUT_META = { title: "About QubitTools: one free toolbox, thousands of tools", description: "Meet the free toolbox behind the quick fix: every kind of tool on QubitTools, how many there are, and what each one can take off your to-do list." };

// Category: title | description
const CATS = `
sample-files | Free sample files: PDF, MP4, CSV, JPG and 70 more to test | Need a file that is exactly 5 MB? Download free sample files of every format, or make your own size, and see what your upload form is made of.
online-radio | Listen to Indian radio online free: FM, AIR, Vividh Bharati | Your grandmother's radio, minus the aerial. Listen free to Akashvani, Vividh Bharati and FM stations by language, state and town.
pdf | Free PDF tools: merge, split and shrink without the sighing | Too big, too many, wrong way round? These free PDF tools join, split, shrink, turn and convert your pages in a few clicks.
image | Free image tools: resize, compress and convert in a snap | Make photos smaller, just the right size or a whole new format. Free image tools for JPG, PNG and WebP, plus collages and favicons.
video | Free video tools: trim, join, caption, compress, record | Cut the boring part, add captions, make it vertical or record your screen. Free video tools, with no watermark.
seo | Free SEO tools: page checker, schema, sitemap, previews | Why is that page not ranking? Free SEO checks for titles, links, redirects and robots.txt, plus schema and sitemap makers.
backlinks | Free backlink tools: find, check and win more links | Who is talking about you? Free tools to find links, check they are still alive and see who links to your rivals but not to you.
website-research | Free website checker: rank, age, WHOIS and competitors | How big, how old, whose is it? Free website lookups for rank, domain age, history and what your competitors write about.
rankings | Free rank and trend tools: close keywords, seasons, clicks | So close to page one. Free tools to spot the keywords worth a push, clicks you miss and the month a topic takes off.
website-health | Free website health check: speed, security and phones | Is your page fit, or out of breath? Free checks for weight, blocking files, security, phones and accessibility.
content-marketing | Free content marketing tools: briefs, plans and headlines | Blank page, meet your match. Free tools for briefs, calendars, headlines and the old posts that need some love.
online-ads | Free ad tools: Google Ads texts, keywords and budgets | Make every click earn its keep. Free tools for ad texts, match types, negative keywords, budgets and break-even ROAS.
local-seo | Free local SEO tools: maps, reviews and opening hours | Be the first name in town. Free tools for local keywords, map links, reviews and opening hours Google can read.
social-media | Free social media tools: threads, sizes and calendars | Too long for X, too wide for Instagram? Free tools for post lengths, threads, picture sizes, hashtags and calendars.
email-marketing | Free email tools: SPF, DKIM, DMARC, subjects, signatures | Land in the inbox, not in spam. Free checks for SPF, DKIM and DMARC, plus subject lines, signatures and campaign maths.
structured-data | Free structured data generators: talk to Google in code | Prices, stars, recipes and events in your search results? Fill in a short form, copy the code and paste it in. Free, and no JSON headaches.
web-analytics | Free analytics and A/B testing tools: know what works | Did the button win, or was it luck? Free tools to size a test, find the leak in your funnel, fix campaign links and explain a traffic drop.
online-store | Free online store tools: titles, feeds, SKUs and profit | What is really left from that sale? Free tools to check product titles and feeds, make SKUs, and count fees, postage and returns.
copywriting | Free copywriting tools: say it better, sell it faster | Cut the waffle and keep the good bits. Free tools to find empty words and long sentences, and to write buttons, descriptions and press releases.
sfx | Free sound effects: generator, soundboard, whoosh, siren | Pew, whoosh, boing. Make your own free sound effects for games and videos, or play 58 of them on a soundboard.
dsa | Free DSA visualizer: sorting, trees, graphs and DP | Watch data structures and algorithms run step by step on your own data: sorting, stacks, queues, trees, graphs and dynamic programming. Free.
periodic-table | Free periodic table: 118 elements, trends and a quiz | Tap an element and watch its electrons spin. Free interactive periodic table with trends, a quiz and a page for each element.
countries | Free country tools: ID checks, holidays, plugs, postcodes | Is that number typed right? Free checks for ID, tax and bank numbers, plus holidays, plugs and postcodes by country.
text | Free text tools: count, clean and flip words in seconds | Word counts, wonky capitals, messy lists: sorted. Free text tools for essays, posts and everything you paste.
markdown | Free Markdown tools: write, preview and convert with ease | Write Markdown, watch it come alive, then turn it into HTML or a PDF. Free tools for tidy notes and tidier docs.
excel | Free Excel tools: open and convert sheets without Excel | Someone sent a spreadsheet and you have no Excel? Open, convert, merge or split it here with free tools.
powerpoint | Free PowerPoint tools: open, convert and merge PPTX | No PowerPoint? Read, convert, join, split and make presentations here, free and with your file staying put.
files | Free ZIP and file tools: unzip, encrypt, split, rename | Zip, unzip, lock, split and rename files here. Free file tools for your phone or computer, nothing to install.
word | Free Word tools: open and convert DOCX without Word | Read, convert and create Word files with no Word in sight. Free DOCX tools that simply open the thing.
calculators | Free calculators for everyday sums: percent, EMI, tip, age | Percentages, tips, loans, ages and more. Free everyday calculators for when your fingers run out.
finance | Free finance calculators: loans, pay, tax and savings | See what a loan really costs, what your pay really is and when your savings get there. Free finance calculators, plain answers.
health | Free health calculators: calories, BMI, sleep and due dates | Calories, body fat, heart rate, due dates and more. Free health calculators with clear answers, for information and not medical advice.
math | Free maths calculators: algebra, shapes, fractions and more | Stuck on question seven? Free maths calculators for equations, fractions, triangles, matrices and the rest of the homework.
education | Free study tools: grades, GPA, planners and citations | Find the grade you need, plan the week and cite the sources. Free study tools for getting more done before the deadline.
youtube | Free YouTube tools: titles, tags, stats and thumbnails | Better titles, smarter tags, sharper thumbnails and the numbers behind any channel. Free YouTube tools for creators who want the click.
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
simulators | Free simulators: orbits, pendulums, random walks and CPUs | Run a made-up world and watch it unfold. Free simulators for physics, chance, investing futures and computer science.
statistics | Free statistics calculators: odds, tests, charts and more | What are the chances? Free calculators for probability, averages, distributions, tests and charts that explain themselves.
data | Free data tools: JSON, XML, YAML and CSV converters | One wants JSON, the other wants XML. Keep the peace with free tools to convert, check and compare your data.
csv | Free CSV tools: open, fix, edit and convert CSV files | Broken rows, twin rows, wrong separator? Free CSV tools to view, repair, filter and convert the file.
numerology | Free numerology: life path, lucky and mobile numbers | What do your name, birthday and phone add up to? Free life path, Lo Shu grid, lucky number and Mulank calculators.
panchang | Free panchang today: tithi, Rahu Kaal and choghadiya | Which tithi is it, and when is Rahu Kaal? Free panchang for your own city, today, tomorrow or all month, with every Ekadashi.
horoscopes | Free horoscopes: daily, weekly, monthly and yearly | What is the sky up to for your sign? Free daily, weekly, monthly, love and money horoscopes from the real positions of the planets.
astrology | Free birth chart and astrology tools: transits and signs | Free birth chart, synastry, transits, retrogrades and Moon phases, worked out from the real sky, plus every pair of sun signs.
vedic-astrology | Free kundli and Vedic astrology: matching, dasha, nakshatra | Free janam kundli, guna milan, dashas, Sade Sati and Manglik check, plus a page for every rashi and nakshatra.
chinese-astrology | Free Chinese astrology: BaZi, zodiac animals, lucky days | Which animal and element are you? Free BaZi chart, compatibility, almanac and a page for all 60 years.
mayan-astrology | Free Mayan astrology: day sign, tone and Long Count | What is your Mayan day sign? Free Tzolkin, Haab' and Long Count calculators, with a page for every sign and tone.
vastu | Free vastu and feng shui tools: rooms, bed and bagua | Is the kitchen in the right corner? Free vastu room checker, home score, sleeping direction and bagua map.
tarot | Free tarot readings: draw your cards and see what they say | Ask a question, shuffle and turn your cards. Free love, career and yes or no tarot, all 78 card meanings, a quiz and a memory game.
palmistry | Free palm reading: what do the lines on your hand say? | Heart, head, life, fate and marriage lines. Free palm reading with a hand that follows your answers, a photo tracer and a quiz.
calendars | Free calendars: Hijri, Hindu and date converters | What is today in another calendar? Free Hijri dates, Hindu festivals, date converters and countdowns.
islamic | Free Islamic tools: prayer times, Qibla, Ramadan and zakat | Prayer times for any place, the Qibla direction, a Ramadan timetable, a zakat calculator and a tasbih counter, all free.
love | Free love calculator, FLAMES and days together counter | Is it fate or just spelling? Test two names with the free love calculator and FLAMES, then count your days together.
pets | Free pet calculators: dogs, cats, fish tanks and horses | How big will that puppy get? Free calculators for bowls, beds, cages, fish tanks, stables and vet dates. No fur on the keyboard.
food-calories | Free food calorie calculators: fruit, bread, meat, snacks | One banana or the whole bunch? Free calculators for calories, protein, carbs and fat in 200 everyday foods.
calories-burned | Free calories burned calculators: chores, gym, sports | Yes, vacuuming counts. Free calculators for the calories you burn at home, at the gym, in the pool and on the dance floor.
molar-masses | Free molar mass calculators for 190 common chemicals | Salt, sugar, caffeine or something that fizzes. Free calculators that turn grams into moles, one chemical at a time.
material-weights | Free material weight calculators: metal, wood and stone | Can the van take it? Free weight calculators for metals, woods, stone, plastics, liquids and loose loads.
material-properties | Free material property calculators: heat, light and sound | Metal grows, glass bends light, wires get warm. Free calculators that show by how much, for 80 materials.
appliance-costs | Free appliance running cost calculators for every room | Which one is eating your electricity bill? Free calculators for fridges, heaters, dryers, screens and chargers.
radioactive-isotopes | Free radioactive decay calculators for 80 isotopes | Half gone, then half again. Free decay and half-life calculators for the isotopes of medicine, nature and reactors.
countdowns | Free countdowns: how many days until the next holiday? | Are we there yet? Free day counters for Halloween, Thanksgiving, summer and plenty of other days worth waiting for.
civil-engineering | Free civil engineering calculators: beams, soil and roads | Will it hold? Free calculators for beams, concrete, foundations, slopes and road curves, with the steps shown.
electrical-engineering | Free electrical engineering calculators: wire, motor, solar | Watt could go wrong? Free calculators for cable size, voltage drop, motors, transformers and solar power.
radio-and-telecom | Free radio calculators: antennas, range and signal strength | Can you hear me now? Free calculators for antenna length, link budgets, path loss and signal strength.
heating-and-cooling | Free heating and cooling calculators: BTU, ducts and air | Too hot, too cold, just right. Free calculators for room BTU, duct size, air changes and running costs.
water-and-plumbing | Free plumbing and water calculators: pipes, pumps, flow | Go with the flow. Free calculators for pipe size, pump power, pressure loss, tanks and water treatment.
mechanical-engineering | Free mechanical engineering calculators: gears and springs | Shift your homework up a gear. Free calculators for gears, shafts, springs, bearings, bolts and vibration.
manufacturing | Free machining calculators: speeds, feeds and sheet metal | Free manufacturing calculators for milling, turning, feed rate, sheet metal bending, casting and welding, with the steps shown.
quality-and-logistics | Free quality and logistics calculators: stock and output | Right thing, right place, right time. Free calculators for quality, stock, pallets and factory output.
chemical-engineering | Free chemical engineering calculators: reactors and mixing | Big pots, big questions. Free calculators for reactors, mixing, heat exchangers and separation.
aviation | Free aviation calculators: crosswind, fuel and altitude | Seat belts on. Free calculators for crosswind, density altitude, fuel, descent and weight and balance.
boating-and-marine | Free boating calculators: hull speed, fuel and anchors | Ship shape sums. Free calculators for hull speed, boat fuel, anchor chain, propellers and sails.
surveying-and-maps | Free surveying calculators: distance, bearing and map scale | Know where you stand. Free calculators for distances, bearings, levels, land areas and map scales.
sewing-and-knitting | Free sewing and knitting calculators: fabric and yarn | Measure twice, cut once. Free calculators for fabric, quilts, curtains, knitting gauge and yarn.
woodworking | Free woodworking calculators: boards, cuts and joints | Less sawdust, fewer sighs. Free calculators for board feet, cuts, joints, shelves and finishes.
crafts | Free craft calculators: candles, soap, resin and beads | Glue gun ready? Free calculators for candle wax, soap lye, resin, clay, beads and paper crafts.
home-repair | Free home repair calculators: paint, walls and furniture | Fix it like a pro. Free calculators for paint, wallpaper, repairs, furniture and what fits in a room.
clothing-sizes | Free clothing size calculators: find the size that fits | No more changing room drama. Free calculators for clothes, hats, rings and gloves in any country's sizes.
gardening | Free gardening calculators: soil, seeds, lawns and water | Grow more, guess less. Free calculators for soil, compost, watering, lawns, hedges and trees.
farming | Free farming calculators: seed, fertiliser and harvest | Outstanding in your field. Free calculators for seed rate, fertiliser, spray, yield and farm machines.
kitchen-measures | Free kitchen converters: cups to grams for any recipe | A cup of flour is not a cup of honey. Free converters from cups and spoons to grams, by ingredient.
lab-results | Free lab result calculators: blood test units made clear | Free calculators and unit converters for cholesterol, glucose, iron, hormones and other blood tests.
medical-scores | Free medical score calculators, by part of the body | Free calculators for the clinical scores used for the heart, lungs, brain, kidneys, bones and children.
nursing | Free nursing calculators: drip rates, infusions and checks | Free calculators for drip rates, pump rates, infusion times, fluid balance and patient checks.
eyes-and-teeth | Free eye and dental calculators: glasses, lenses and teeth | Free calculators for glasses and contact lens numbers, vision scores, tooth measures and gum checks.
fitness | Free fitness calculators: lifting, running and training | Sweat now, sums later. Free calculators for lifting, running, training zones and body measurements.
vets | Free vet calculators: volumes, fluids and animal checks | Free calculators for vets and vet nurses: volumes from a dose you enter, fluids, energy and checks.
property-investing | Free property calculators: rental yield and cash flow | Is that house a gold mine or a money pit? Free calculators for rent, yield, cash flow and flips.
insurance | Free insurance calculators: cover, premiums and claims | Read the small print faster. Free calculators for cover, premiums, excess and what a claim would pay.
small-business | Free small business calculators: prices, profit and cash | Be your own boss, not your own accountant. Free calculators for costs, prices, profit and cash flow.
hr-and-payroll | Free HR and payroll calculators: pay, leave and overtime | Make payday easy. Free calculators for wages, overtime, leave, staff turnover and hiring costs.
personal-money | Free personal money calculators: budgets, bills and goals | Where did it all go? Free calculators for budgets, bills, debt and saving for the fun stuff.
trading | Free trading calculators: position size, profit and risk | Do the sums before the trade. Free calculators for position size, profit, margin and risk to reward.
sales-tax-and-vat | Free sales tax and VAT calculators for any place | The price on the tag is never the end. Free calculators to add or remove sales tax and VAT by place.
time-zones | Free time zone converters: what time is it over there? | Never call at 3 am again. Free converters between time zones, with daylight saving sorted for you.
science-units | Free science unit converters: motion, heat, light, flow | From pascal seconds to poise in a blink. Free converters for the units science class forgot to explain.
3d-printing | Free 3D printing calculators: filament, cost and time | No more spaghetti prints. Free calculators for filament length, print cost, print time, resin and printer settings.
astronomy | Free astronomy calculators: telescopes, stars and rockets | Look up. Free calculators for telescopes, star brightness, the Sun, the Moon, planets and rockets.
weather | Free weather calculators: feels like, rain, snow and wind | Small talk, but with numbers. Free calculators for wind chill, rain, snow, storms and how far lightning is.
earth-science | Free earth science calculators: quakes, rocks and oceans | Rock solid answers. Free calculators for earthquakes, rock ages, slopes, waves and sea water.
automation | Free automation tools: scripts, cron, macros, workflows | Let the machine do Mondays. Free scripts, schedules, macros, Dockerfiles and workflows, written from a few boxes you fill in.
personality | Free personality tests: Big Five, 16 types, Enneagram | Who are you before coffee? Free personality, career, love and money tests with honest results, and a few just for fun.
vehicles | Free vehicle tools: VIN decoder, fault codes, road signs | What is that light on the dash? Free VIN and fault code lookup, road signs, fuel costs, service plans and a mileage log.
keyboards | Free online keyboards in 62 languages and typing tests | Type namaste, get नमस्ते. Free keyboards for 62 languages, typing speed tests, lessons and a keyboard tester.
hindu | Free Hindu tools: Hanuman Chalisa, mantras, Gita, japa | Chalisa with meaning, a japa mala of 108, a Gita verse each day, puja lists and tithi birthdays. Free, and made with care.
religions | Free religion tools: Christian, Sikh, Jain, Buddhist, Jewish | Nine faiths, one calendar. Free holy days, prayer beads, reading plans, Hebrew dates and a guide to visiting any place of worship.
utility | Free utilities: JSON formatter, Base64, QR codes, passwords | Small tools, big relief. Format JSON, make QR codes, decode Base64 and get a strong password, all free.
share | Free file sharing: device to device, plus short links | Send a file across the room with a 6-digit code, or shrink a monster link. Free, with no account to make.
network | Free network tools: speed test, my IP, DNS and subnets | Is it the Wi-Fi or is it you? Test your speed, see your IP, look up DNS and work out subnets, all free.
audio | Free audio tools: trim, voice changer, EQ and recorder | Cut the silence, change a voice, boost the bass and tune the guitar. Free audio tools that play along.
sleep | Free sleep sounds: rain, waves, white noise and calm | Rain on the roof, waves on the shore. Mix free sleep sounds, set the timer and drift off.
music | Free online instruments: piano, guitar, synth and drums | No band? No problem. Play a free piano, guitar, synth or drum machine right on your screen and find any chord.
css | Free CSS generators: gradients, shadows, clamp and flexbox | Drag, tweak, copy. Free CSS tools for gradients, shadows, fluid type and flexbox that finally behaves.
code | Run code online free: JavaScript, Lua, SQL and more | Got an idea and no setup? Write code, press Run and see what happens. Free, in several languages.`;
export const CAT_META = Object.fromEntries(CATS.trim().split("\n").map((l) => { const [id, title, description] = l.split(" | "); return [id, { title, description }]; }));

// The tools most people look for. id | title
const TOP = `
cm-to-in-converter | Free cm to inches converter with a full chart
in-to-cm-converter | Free inches to cm converter with a full chart
kg-to-lbs-converter | Free kg to lbs converter: kilos to pounds chart
lbs-to-kg-converter | Free lbs to kg converter: pounds to kilos chart
celsius-to-fahrenheit-converter | Free Celsius to Fahrenheit converter and chart
fahrenheit-to-celsius-converter | Free Fahrenheit to Celsius converter and chart
ft-to-m-converter | Free feet to metres converter with a full chart
meters-to-feet-converter | Free metres to feet converter with a full chart
g-to-oz-converter | Free grams to ounces converter with a full chart
l-to-gal-converter | Free litres to gallons converter with a full chart
mm-to-inches-converter | Free mm to inches converter with a full chart
emi-calculator | Free EMI calculator: monthly payment for home and car loans
sip-calculator | Free SIP calculator: what a monthly SIP grows to
gst-calculator | Free GST calculator: add or remove 5%, 18% or 40%
compound-interest-calculator | Free compound interest calculator with a growth chart
pdf-editor | Free PDF editor: change text, sign, draw and add pictures
image-editor | Free image editor: crop, add text, draw and blur faces
html-to-pdf | Free HTML to PDF converter: from a file or pasted code
word-to-pdf | Free Word to PDF converter: DOCX to PDF online
all-india-radio-live | All India Radio live: listen to AIR stations online free
vividh-bharati | Vividh Bharati live: listen online free, all day
fm-gold-delhi | AIR FM Gold Delhi live: listen online free
hindi-fm-radio | Hindi FM radio live: listen to 100+ stations online free
mortgage-calculator | Free mortgage calculator: payment, tax and insurance
auto-loan-calculator | Free auto loan calculator: monthly car payment
calorie-calculator | Free calorie calculator: how much do you need a day?
fraction-calculator | Free fraction calculator: add, subtract, multiply, divide
word-counter | Free word counter: words, characters and reading time
qr-code | Free QR code generator for links, text and Wi-Fi
percentage-calculator | Free percentage calculator: percent of, change, add, off
bmi-calculator | Free BMI calculator: your BMI and healthy weight range
au-to-km-converter | Free AU to km converter: 1 AU = 149,597,870.7 km
stopwatch | Free online stopwatch with lap times
decision-wheel | Free decision wheel: spin to pick from your own list
robots-txt-generator | Free robots.txt generator: allow or block any bot
youtube-monetization-checker | Free YouTube monetization checker: subs and watch hours
isosceles-triangle-a-calculator | Free isosceles triangle calculator: find the top angle`;
const OWN = Object.fromEntries(TOP.trim().split("\n").map((l) => l.split(" | ")));

// Every other title is made from what the page really holds: the answers a calculator gives, its worked example, or the
// title written for the page. No filler. Google rewrites or drops wording that repeats from page to page, and rewrites
// titles least between 51 and 60 letters (developers.google.com/search/docs/appearance/title-link, zyppy.com title study).
const FITS = 60, LINE = 158;
const list = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`);
const small = (s) => s.replace(/^[A-Z](?=[a-z])/, (x) => x.toLowerCase());
const plain = new Set(PLAIN_WORDS.split(" "));
const sayFree = (s) => {
  if (/\bfree\b/i.test(s)) return s;
  if (s.endsWith("?")) return `${s} Free`; // never "which works better?, free"
  const first = s.split(/[\s:,]/)[0];
  return first !== "The" && plain.has(first.toLowerCase()) && /^[A-Z][a-z'-]*$/.test(first) ? `Free ${small(s)}` : /^[A-Z]{2,}\b|^[a-z]/.test(first) ? `Free ${s}` : `${s}, free`;
};
const VAGUE = /^(you\b|result$|weight$|mass$|answer$|add$|angle$|date$|amount$|total$|value$|normal from)/i; // says too little alone
const STOCK = /install|selector|load example|fill in the fields|press play|press calculate|read the answer/i; // the same on many pages
const DOSE = /dose|dosage|infusion|insulin|opioid|heparin|pump-rate/; // no amounts for these in a search result
/** Long decimals cut to two: 107.143 mL is 107.14 mL. */
const short = (s) => s.replace(/\d{2,}\.\d{3,}/g, (x) => { const r = String(Number(Number(x).toFixed(2))); return r.split(".")[0] === x.split(".")[0] ? r : x; });
/** "90 min = 1.5 h", for a converter with one box. */
function pair(t, f) {
  if (!f?.example || f.in.length !== 1 || t.cat !== "conversion" && t.cat !== "science-units" && t.cat !== "kitchen-measures") return "";
  const [a, b] = f.example, from = a.startsWith(`${f.in[0]} `) && a.slice(f.in[0].length + 1), to = f.all[0] && b.startsWith(`${f.all[0]} `) && b.slice(f.all[0].length + 1).split(" and ")[0];
  return from && to && /[^\d.,\s-]/.test(from) && /[^\d.,\s-]/.test(to) ? `${from} = ${to}` : "";
}

/** The title of a tool's page in a search result. seo is what loadToolSeo gives for it. */
export function toolTitle(t, seo = {}) {
  const asked = SEARCH_WORDS[t.id];
  if (asked) return asked.title;
  if (OWN[t.id]) return OWN[t.id];
  const f = seo.facts, own = !f && seo.title && !/ online$/.test(seo.title) ? seo.title : "", example = pair(t, f), about = small(t.about.replace(/\.$/, ""));
  const outs = f?.out.filter((o, i, all) => !/^(you\b|in |result$|meaning$|speed$|normal from)| (is|every|takes)$/i.test(o) && (all.length > 1 || !VAGUE.test(o))) || [], more = !t.name.includes(":");
  const tries = [own, more && example && `${t.name}: ${example}`, ...[3, 2, 1].map((n) => more && outs.length >= n && !(n === 1 && VAGUE.test(outs[0])) && `${t.name}: ${list(outs.slice(0, n))}`), more && !/\. /.test(about) && `${t.name}: ${about}`, t.name].filter(Boolean);
  return tries.map(sayFree).find((x) => x.length <= FITS) || `${t.name.length > 54 ? t.name.replace(/ converter$/, "") : t.name}, free`;
}

/** The line under it: what the tool does, then a real example, what to type or an answer from the page. */
export function toolDescription(t, seo = {}) {
  if (SEARCH_WORDS[t.id]) return SEARCH_WORDS[t.id].description;
  const f = seo.facts, about = /[.!?]$/.test(t.about) ? t.about : `${t.about}.`, end = t.cat === "online-radio" ? "Free to listen, no sign-up." : "Free, no sign-up.", eq = pair(t, f), tries = [];
  if (eq) tries.push(`${eq}. ${about}`);
  if (f?.example && !DOSE.test(t.id)) for (const out of [f.example[1], f.example[1].split(" and ")[0]]) tries.push(`${about} Example: ${f.example[0]} gives ${short(out).replace(/^you (get|need) /, "")}.`);
  if (f?.in.length && f.all.length) for (const n of [4, 3, 2]) if (f.in.length <= n) tries.push(`${about} Enter ${list(f.in)} to get the ${list(f.all.slice(0, 2))}.`);
  if (f) for (const n of [5, 4, 3, 2]) if (f.all.length >= n) tries.push(`${about} Shows the ${list(f.all.slice(0, n))}.`);
  if (f) for (const n of [4, 3, 2, 1]) if (f.in.length >= n) tries.push(`${about} Works from the ${list(f.in.slice(0, n))}.`);
  if (t.cat === "online-radio") tries.push(`${t.name}: ${small(about)}`);
  for (const [q, a] of seo.faq || []) if (!STOCK.test(q + a) && !/^[A-Z][\w ]*: /.test(a)) tries.push(`${about} ${q} ${a}`);
  const steps = (seo.steps || []).filter((x) => !STOCK.test(x));
  if (steps.length) tries.push(`${about} ${steps.join(" ")}`, `${about} ${steps[0]}`);
  if (t.about.length < 45) tries.push(`${t.name}: ${small(about)}`);
  const best = tries.map((x) => x.replace(/\s+/g, " ")).find((x) => x.length + 1 + end.length <= LINE);
  return `${best || (about.length + 1 + end.length <= LINE ? about : about.slice(0, about.lastIndexOf(" ", LINE - end.length - 3)).replace(/[,;:]$/, "…"))} ${end}`.replace(/([^.…!?]) Free,/, "$1… Free,");
}
