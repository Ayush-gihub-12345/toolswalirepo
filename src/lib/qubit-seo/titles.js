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
dsa | Free DSA visualizers: sorting, trees, graphs, DP | See algorithms move. Free step-by-step visualizers for sorting, trees, graphs, recursion and dynamic programming, with your own data.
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
manufacturing | Free manufacturing calculators: speeds, feeds and welding | Make it once, make it right. Free calculators for cutting speed, feeds, casting, sheet metal and welding.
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
emi-calculator | Free EMI calculator with a chart for home and car loans
sip-calculator | Free SIP calculator: what a monthly SIP can become
gst-calculator | Free GST calculator: add or remove 5%, 18% or 40%
compound-interest-calculator | Free compound interest calculator with a growth chart
pdf-editor | Free PDF editor: fix the typo, sign it, send it
image-editor | Free image editor: crop, write, draw and hide faces
csv-excel-cleaner | Free CSV and Excel cleaner: tame messy names and dates
pdf-to-word | PDF to Word converter free: a DOCX you can really edit
pdf-to-excel | PDF to Excel converter free: get those tables out
pdf-to-powerpoint | PDF to PowerPoint free: every page becomes a slide
html-to-pdf | HTML to PDF converter free: code in, PDF out
protect-pdf | Protect PDF free: put a password on it
unlock-pdf | Unlock PDF free: remove a password you know
sign-pdf | Sign PDF free: draw your name, no printer needed
repair-pdf | Repair PDF free: bring a broken file back
jpg-to-pdf | JPG to PDF free: turn pictures into one PDF
pdf-to-jpg | PDF to JPG free: every page as a picture
word-to-pdf | Word to PDF converter free: DOCX in, PDF out
remove-pages | Remove PDF pages free: delete the ones you don't need
mortgage-calculator | Free mortgage calculator: payment, tax and insurance
auto-loan-calculator | Free auto loan calculator: what will the car cost a month?
calorie-calculator | Free calorie calculator: how much do you need a day?
fraction-calculator | Free fraction calculator: add, subtract, multiply, divide
random-number-generator | Free random number generator: pick a number, any number
dummy-file-generator | Free dummy file generator: a test file of any size
all-india-radio-live | All India Radio live: listen to AIR stations online free
vividh-bharati | Vividh Bharati live: listen online free, all day
fm-gold-delhi | AIR FM Gold Delhi live: listen online free
hindi-fm-radio | Hindi FM radio live: listen to 100+ stations online free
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
meta-tag-checker | Free meta tag checker: what does Google read?
broken-link-checker | Free broken link checker: hunt down the dead ends
redirect-checker | Free redirect checker: where does this link really go?
robots-txt-tester | Free robots.txt tester: who gets past the door?
sitemap-checker | Free sitemap checker: is your map any good?
indexability-checker | Free indexability checker: can Google see me now?
website-technology-checker | Free website technology checker: what's under the hood?
page-seo-comparison | Free page SEO comparison: you versus them
subdomain-finder | Free subdomain finder: the doors behind the domain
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
  "online-radio": ["listen live online free", "live radio, free", "listen live, free", "live, free"],
  "sample-files": ["free test files to download", "free downloads", "free download"],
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
  music: ["free, and always in tune", "free, hit the right note", "play it free, right here"],
  productivity: ["free, get it done today", "free, tick it off the list", "less fuss, more done, free"],
  developer: ["free, ship it sooner", "free, works on every machine", "free, and no config"],
  css: ["free, copy and paste ready", "tweak it, copy it, free"],
  network: ["free, find out right now", "free answers, no jargon"],
  tarot: ["free, what will you draw?"], astrology: ["free, written in the stars"], horoscopes: ["free, for your sign"], "vedic-astrology": ["free, the Jyotish way"], "chinese-astrology": ["free, year by year"], "mayan-astrology": ["free, day by day"], panchang: ["free, for your city"], vastu: ["free, room by room"], numerology: ["free, what's your number?"], palmistry: ["free, take a closer look"], calendars: ["free, for any date"],
  seo: ["free, no login wall", "free, see what Google sees"],
  backlinks: ["free, no login wall", "free, link by link"], "website-research": ["free, no login wall", "free, know your rivals"], rankings: ["free, climb a little higher", "free, up we go"], "website-health": ["free check-up for your site", "free, find the slow bits"], "content-marketing": ["free, beat the blank page", "free, plan it and write it"], "online-ads": ["free, spend a little smarter", "free, make clicks count"], "local-seo": ["free, get found nearby", "free, be the talk of the town"], "social-media": ["free, post with ease", "free, ready to post"], "email-marketing": ["free, straight to the inbox", "free, dodge the spam folder"], "structured-data": ["free, copy and paste ready", "free, let Google read it"], "web-analytics": ["free, trust the numbers", "free, no guessing"], "online-store": ["free, for busy sellers", "free, ring up more sales"], copywriting: ["free, words that work", "free, write it better"],
  sfx: ["free, make some noise", "free, ready to drop in"], dsa: ["free, step by step", "free, watch it work"], "periodic-table": ["free, elementary", "free chemistry facts"], countries: ["free, checked in seconds", "free, wherever you are"], video: ["free, no watermark", "free, ready to post"],
  sleep: ["free, close your eyes"], audio: ["free, sounds good already", "free, loud and clear"], pets: ["free, tail wags included"], love: ["free, just for fun"],
  "": ["free, quick and easy", "free, done in a few clicks", "free and fuss-free", "free, and that's the job done", "sorted in seconds, free"],
};
const SHORT = ["free and quick", "free and easy", "free, in a tap"];

const hash = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const turn = (list, n) => list.map((_, i) => list[(i + n) % list.length]);
const calm = (t) => CALM.test(`${t.id} ${t.name} ${t.about}`) || ["islamic", "health", "medical-scores", "lab-results", "nursing", "eyes-and-teeth", "vets"].includes(t.cat);
const FITS = 60;

export function toolTitle(t) {
  if (OWN[t.id]) return OWN[t.id];
  const n = hash(t.id), lines = [...turn(calm(t) ? CALM_LINES : LINES[t.cat] || LINES[""], n), ...turn(SHORT, n)];
  const line = lines.find((x) => t.name.length + 2 + x.length <= FITS);
  // Two long unit names leave no room for "converter".
  return line ? `${t.name}: ${line}` : `${t.name.length > 62 ? t.name.replace(/ converter$/, "") : t.name}, free`;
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
// Radio and sample file pages are not things to work out, so they end on their own lines.
const OWN_CLOSE = {
  "online-radio": [() => "Free to listen, no app, no sign-up.", () => "Free, live and no aerial to wiggle.", () => "Listen free on your phone or computer."],
  "sample-files": [() => "Free test files, no sign-up.", () => "Free to use in tests, demos and lessons.", () => "Free downloads with links that stay put."],
};
const upTo = 160;

export function toolDescription(t, steps = []) {
  const n = hash(`${t.id}.`), noun = ([...t.name.matchAll(NOUN)].at(-1)?.[1] || "tool").toLowerCase(), close = OWN_CLOSE[t.cat] || (calm(t) ? CALM_CLOSE : CLOSE), end = close[n % close.length](noun);
  const about = /[.!?]$/.test(t.about) ? t.about : `${t.about}.`, step = steps[0] && `${about} ${steps[0]} ${end}`;
  if (step && step.length <= upTo) return step;
  return about.length + 1 + end.length <= upTo + 5 ? `${about} ${end}` : `${about} Free to use.`;
}
