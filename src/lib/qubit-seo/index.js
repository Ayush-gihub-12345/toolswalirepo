// Search and sharing details for QubitTools: the live address, page titles, category intros, each tool's steps and
// questions, and the structured data (schema.org JSON-LD) that tells search engines what a page is.
// Everything here is also shown on the page. The titles and lines made for search results are in titles.js.
import { isCalculator } from "../qubit/loader-scene.js";
import { verbOf } from "../qubit/verb.js";
import { TOOL_CATEGORIES, toolById } from "@/lib/qubit-tools";
import { allTools } from "@/lib/qubit-tools-all";
import { calcSeo } from "./calc";
import { QT_ORIGIN } from "./origin";
import { DOC_SEO } from "./tools-docs";
import { CALC_SEO } from "./tools-calc";
import { WEB_SEO } from "./tools-web";
import { LIFE_SEO } from "./tools-life";
import { DATA_SEO } from "./tools-data";
import { STATS_SEO } from "./tools-stats";
import { PROB_SEO } from "./tools-prob";
import { SIM_SEO } from "./tools-sim";
import { LAND_SEO } from "./tools-land";
import { NICHE_SEO } from "./tools-niche";
import { MOON_SEO } from "./tools-moon";
import { VLAB_SEO } from "./tools-vlab";
import { ASTRO_SEO } from "./tools-astro";
import { CHART_SEO } from "./tools-charts";
import { TAROT_SEO } from "./tools-tarot";
import { PALM_SEO } from "./tools-palm";
import { HORO_SEO } from "./tools-horoscope";
import { FAITH_SEO } from "./tools-faith";
import { LAB_SEO } from "./tools-lab";
import { WORLD_SEO } from "./tools-world";
import { DIST_SEO } from "./tools-dist";
import { CSV_SEO } from "./tools-csv";
import { MORE_SEO } from "./tools-more";
import { CREATOR_SEO } from "./tools-creator.js";
import { SEO_TOOLS_TEXT } from "./tools-seo.js";
import { WEB_CAT_SEO, WEB_TOOLS_TEXT } from "./tools-sites.js";
import { homeMeta } from "./titles.js";
import { KIT_CAT_SEO, kitSeo } from "./kits.js";
import { KIT_CAT_SEO2, kitSeo2 } from "./kits2.js";
import { KIT_CAT_SEO3, kitSeo3 } from "./kits3.js";
import { KIT_CAT_SEO4, kitSeo4 } from "./kits4.js";
import { KIT_CAT_SEO5, kitSeo5 } from "./kits5.js";
import { KIT_CAT_SEO6, kitSeo6 } from "./kits6.js";

export { QT_ORIGIN };
export const QT_NAME = "QubitTools";
// The icons and the sharing image load from the same address as the page. Google picks a site's favicon from its own
// domain, so a picture served from another address (the Worker's workers.dev name) is not used for the search result.
export const QT_ICONS = "/icons/qubittools";
export const QT_OG_IMAGE = `${QT_ORIGIN}/icons/qubittools/og.png`;
// When the tools or this copy last changed: the sitemap's lastmod. Move it forward when either changes.
export const CONTENT_UPDATED = "2026-12-24";

const TOOL_SEO = { ...DOC_SEO, ...CALC_SEO, ...WEB_SEO, ...LIFE_SEO, ...DATA_SEO, ...STATS_SEO, ...PROB_SEO, ...DIST_SEO, ...SIM_SEO, ...MOON_SEO, ...NICHE_SEO, ...LAND_SEO, ...VLAB_SEO, ...ASTRO_SEO, ...CHART_SEO, ...TAROT_SEO, ...PALM_SEO, ...HORO_SEO, ...FAITH_SEO, ...LAB_SEO, ...WORLD_SEO, ...CSV_SEO, ...MORE_SEO, ...CREATOR_SEO, ...SEO_TOOLS_TEXT, ...WEB_TOOLS_TEXT };

// Every page's main address is the English one: the other language copies show the same English text.
export const qtUrl = (path = "") => `${QT_ORIGIN}${path || "/"}`;

// Category pages: the heading (up to the colon) and the short intro shown under it. Search titles are in titles.js.
export const CAT_SEO = {
  ...WEB_CAT_SEO,
  ...KIT_CAT_SEO,
  ...KIT_CAT_SEO2,
  ...KIT_CAT_SEO3,
  ...KIT_CAT_SEO4,
  ...KIT_CAT_SEO5,
  ...KIT_CAT_SEO6,
  "land-units": { title: "Land units: bigha, acre, katha, kanal and guntha by state", intro: "A bigha in Bihar is three times a bigha in Himachal Pradesh. Choose your state and convert bigha, biswa, katha, kanal, marla, guntha, cent and acre, measure an uneven plot, divide land into shares, or read British and American deeds." },
  "virtual-lab": { title: "Virtual lab: physics, chemistry and biology experiments online", intro: "Do the whole practical on screen. Choose your apparatus, carry out each step, read the instruments yourself, work out the result, answer viva questions and print your report." },
  moon: { title: "Moon tools: phase, moonrise, eclipses, photography and simulators", intro: "See the Moon's phase for any date, find moonrise where you live, plan a photograph, work out your weight up there, track eclipses and play with animated simulators. Positions are worked out in your browser." },
  simulators: { title: "Simulators: random walks, orbits, pendulums, investing futures and CPU scheduling", intro: "Run a made-up world and watch what happens. Let random walkers drift, throw darts to find pi, run Conway's Game of Life, swing a pendulum, launch a planet, try thousands of futures for your savings, and see how a CPU, memory and a disk handle their work." },
  pdf: { title: "PDF tools: merge, split, compress and convert PDFs online", intro: "Join PDFs, pull out pages, shrink files to email, add page numbers or a watermark, and turn pages into pictures and back." },
  image: { title: "Image tools: compress, resize and convert JPG, PNG and WebP", intro: "Make pictures smaller without changing how they look, set exact sizes, switch formats, turn or mirror photos, make photo collages and create favicons." },
  seo: { title: "SEO tools: page checker, schema, sitemaps and previews", intro: "Check any page for the things search engines read first, follow redirects, test robots.txt and find broken links. Then write the title, structured data, sitemap and tags, and sort your keywords." },
  sfx: { title: "Sound effects: generator, soundboard, whooshes and sirens", intro: "Every sound here is made from numbers in your browser, so you can use it in your own videos, games and apps. Press for a new one, shape it by hand, add echo or room, and save it as WAV." },
  dsa: { title: "DSA visualizers: algorithms and data structures step by step", intro: "Type your own values and watch what an algorithm does with them, one step at a time, with a plain sentence and the line of code for each step. Searches, sorts, lists, trees, graphs, dynamic programming and backtracking." },
  "periodic-table": { title: "Periodic table: all 118 elements, trends and quiz", intro: "Tap an element for its electrons, melting point and uses, colour the table by family or by state at any temperature, compare two elements, or test yourself with the quiz. Every element has a page of its own." },
  countries: { title: "Country tools: ID checks, holidays, plugs and postcodes", intro: "Check an ID, tax or bank number from more than 30 countries before you send a form. Look up holidays, plugs, calling codes and emergency numbers, and find the state behind a postcode." },
  text: { title: "Text tools: word counter, case converter and line sorter", intro: "Count words and characters, change text to UPPER, Title or camelCase, and sort or clean up lists." },
  markdown: { title: "Markdown tools: editor, Markdown to HTML and PDF", intro: "Write Markdown with a live preview, turn it into clean HTML or a PDF, or turn a web page back into Markdown." },
  video: { title: "Video tools: trim, join, caption, compress and record", intro: "Cut, join, speed up, turn, caption or compress a video, make it vertical for Shorts and Reels, record your screen, or turn photos and songs into a video." },
  csv: { title: "CSV tools: viewer, editor, validator and CSV converters", intro: "Open, search and edit CSV files, check them for broken rows, remove duplicates and blank rows, filter by value, and convert to and from JSON, XML, YAML and SQL." },
  statistics: { title: "Statistics tools: probability, distributions, charts, odds and tests", intro: "Work out probabilities and odds, flip coins and roll dice, find chances on the normal, binomial, Poisson and other distributions, draw histograms, box plots and pie charts, build frequency tables, test with chi-square, ANOVA and confidence intervals, and explore famous paradoxes with live simulations." },
  data: { title: "Data tools: JSON, XML, YAML, TOML and CSV converters", intro: "Convert between JSON and XML, YAML, TOML, CSV and query strings, decode JWT tokens, make hashes, test regular expressions and compare two texts." },
  excel: { title: "Excel tools: view, convert, merge and split spreadsheets", intro: "Open XLSX, ODS and CSV files without Excel, convert to and from CSV and JSON, and merge or split workbooks." },
  powerpoint: { title: "PowerPoint tools: open, convert, merge and split PPTX", intro: "Read presentations without PowerPoint, turn them into text, Markdown or PDF, join, split and reorder slides, and make new ones from an outline or a template." },
  files: { title: "ZIP and file tools: create, extract, encrypt, split and rename", intro: "Make and open ZIP, GZIP and TAR files, lock files with a password, split and join large files, find duplicates and rename in bulk." },
  word: { title: "Word tools: open, convert and create DOCX files", intro: "Read Word files without Word, turn them into text, HTML or Markdown, make a new .docx and count what's in it." },
  calculators: { title: "Online calculators: percentage, EMI, BMI, age and more", intro: "Everyday maths in one place: percentages, loan EMIs, discounts, tips, interest, age, BMI and a full scientific calculator." },
  finance: { title: "Finance calculators: loans, pay, tax, shares and business", intro: "Work out mortgages, loans and card debt, plan savings and retirement, check pay, overtime and tax, compare shares, bonds and options, and find the margins, ratios and value of a business. Amounts follow the currency of your country." },
  health: { title: "Health calculators: calories, body fat, due date and heart rate", intro: "Estimate calories, macros, body fat, ideal weight, heart rate zones, due dates and daily intake. These are estimates for information, not medical advice." },
  math: { title: "Maths calculators: algebra, geometry, fractions and matrices", intro: "Work with fractions, percentages, roots and number bases, solve equations and systems, find sides, angles, areas and volumes of any shape, and calculate with trigonometry, vectors, complex numbers and matrices." },
  education: { title: "Education tools: GPA, grades, study planner and citations", intro: "Work out grades and GPA, plan study time and exams, make citations, flashcard goals and seating charts, and check student costs." },
  youtube: { title: "YouTube tools: stats, thumbnails, tags, chapters and earnings", intro: "Look up any public video, channel or playlist, save thumbnails, check tags and chapters, build embeds and descriptions, and estimate earnings." },
  productivity: { title: "Productivity tools: timers, to-do list, planner and time tracker", intro: "A stopwatch, countdown and Pomodoro timer, lists, notes and boards and calculators for meetings, sprints and deadlines." },
  gaming: { title: "Gaming calculators: FPS, sensitivity, storage and drop rates", intro: "Convert mouse sensitivity and FOV, check frame times, plan downloads and storage, and work out win rates, drop chances and what your games really cost." },
  developer: { title: "Developer tools: UUID, SQL formatter, meta tags and more", intro: "Make UUIDs, meta tags, robots.txt, .gitignore and cURL commands, format SQL and HTML, convert timestamps and look up HTTP methods and MIME types." },
  conversion: { title: "Converters: units, number bases, colours, time zones and cooking", intro: "Convert units, number bases and Roman numerals, write numbers in words, switch colour formats and fuel economy, and plan across time zones." },
  physics: { title: "Physics calculators: motion, circuits, heat, light and space", intro: "Work out forces, motion, energy, circuits, pressure, heat, waves, orbits and the strength of materials. Pick your own units, and solve most formulas for any value." },
  construction: { title: "Construction calculators: concrete, roofing, fencing and flooring", intro: "Find how much concrete, gravel, brick, tile, paint or timber a job needs, lay out stairs, roofs and fences, and work out metal weights and cutting speeds." },
  ecology: { title: "Ecology calculators: carbon footprint, water use and clean energy", intro: "See the footprint of flights, food, plastic and driving, size solar panels and wind turbines, and measure biodiversity." },
  everyday: { title: "Everyday calculators: dates, ages, time, cars and clothes sizes", intro: "Count days and hours, find ages and birthdays, plan fuel and journeys, convert clothes and ring sizes, and see what things around the home cost to run." },
  food: { title: "Food calculators: baking, coffee, pizza, party amounts and cooking times", intro: "Scale recipes, swap cups for grams, find the right coffee or bread ratio, and plan food and drink for any number of guests." },
  sports: { title: "Sports calculators: running pace, cycling, lifting and match statistics", intro: "Plan running and cycling, estimate calories and training zones, and work out cricket, baseball, basketball and other sports figures." },
  photography: { title: "Photo, screen and print calculators: depth of field, aspect ratio, PPI", intro: "Work out depth of field, exposure, field of view, aspect ratios, pixel density, file sizes and print sizes." },
  electronics: { title: "Electronics and computing calculators: PCB, battery, network, binary", intro: "Size circuit board traces, estimate battery life and transfer times, check parity and Hamming codes, and use classic ciphers." },
  biology: { title: "Biology calculators: pets, garden, crops, DNA and the lab", intro: "Find your dog or cat's age, food and due date, plan lawns, seeds, fertilizer and trees, look after farm animals, cross genes in a Punnett square, and work out cell counts, dilutions and DNA amounts in the lab." },
  chemistry: { title: "Chemistry tools: molar mass, pH and equation balancer", intro: "Find the molar mass of any formula, move between pH, pOH and concentrations, and balance chemical equations." },
  numerology: { title: "Numerology calculators: life path, name number, Lo Shu grid and lucky numbers", intro: "What do your birthday, name, phone or house number add up to? Work it out here, then read what every life path, mulank, bhagyank, personal year and angel number is said to mean." },
  panchang: { title: "Panchang today: tithi, nakshatra, Rahu Kaal and more", intro: "The five parts of the day, sunrise and moonrise, good times and times to avoid, all worked out for your own place. Look at today, tomorrow or a whole month, and find the dates of Ekadashi, Purnima, Pradosh, Sankashti and Sankranti." },
  horoscopes: { title: "Horoscopes: today, this week, this month and the year ahead", intro: "Pick your sign and a date. The readings come from where the Moon and planets really are, by Western or Vedic sign. The pages for the coming year move on by themselves every December." },
  astrology: { title: "Astrology: birth charts, transits and sun signs", intro: "Draw your birth chart, lay two charts over each other, and look up transits, returns, retrogrades, eclipses and Moon phases. Then read about every sun sign and every pair of signs. Vedic, Chinese and Mayan astrology have their own sections." },
  "vedic-astrology": { title: "Vedic astrology: kundli, matching, dashas and nakshatras", intro: "Make a kundli, match two charts, and find your nakshatra, dasha, Sade Sati or Ishta Devata. Then read a page for every rashi, nakshatra, graha and mahadasha. The sidereal zodiac with the Lahiri ayanamsa is used throughout." },
  "chinese-astrology": { title: "Chinese astrology: BaZi, the 12 animals and lucky days", intro: "Work out your Four Pillars and five elements, compare two people, and look up the almanac, lucky days and solar terms. Then read about the twelve animals and all sixty animal and element years." },
  "mayan-astrology": { title: "Mayan astrology: day signs, tones and calendars", intro: "Turn any date into a Tzolkin day, a Haab' date or a Long Count, and write numbers the Mayan way. Then read about the 20 day signs, the 13 tones and the months of the Haab' year." },
  vastu: { title: "Vastu and feng shui: rooms, directions and the bagua map", intro: "See which direction tradition gives to each room, score your home, turn the bed, lay the bagua over a room and find your Kua number. Old customs of home design, with light, air and safety first." },
  tarot: { title: "Tarot online: card readings, card of the day and all 78 meanings", intro: "Shuffle the deck, turn over your cards and read them: love, career, yes or no, the week or the year ahead. Then meet all 78 cards one by one, or learn them with a quiz and a memory game." },
  palmistry: { title: "Palmistry: palm reader and guide to the lines of the hand", intro: "Look at your own hand and pick what you see: the drawn palm follows along and your reading builds as you go. Take it line by line, check your hand shape, fingers and mounts, trace a photo or try the quiz." },
  calendars: { title: "Calendars: Hijri, Hindu calendar and date converters", intro: "Today's Hijri date, a Hindu calendar with festivals, conversions between calendars, a date calculator and countdowns. The daily panchang has a section of its own." },
  islamic: { title: "Islamic tools: prayer times, Ramadan timetable, Qibla and zakat", intro: "Prayer times for any place and method, a printable Ramadan timetable, the Qibla direction, a zakat calculator, a tasbih counter, the 99 names, daily duas and the holidays of any year." },
  love: { title: "Love tools: love calculator, FLAMES and friendship", intro: "A love percentage, FLAMES, friendship and name match for two names, just for fun, and a counter for the days since you got together." },
  pets: { title: "Pet calculators: dogs, cats, aquariums and horses", intro: "Guess how big a puppy will get, plan food and vet dates, size cages, tanks and stables, and keep aquarium water healthy." },
  "food-calories": { title: "Calories in food: fruit, meat, bread, snacks and drinks", intro: "Pick a food and an amount to see its calories, protein, carbs, fat and fibre, and the walk that burns it." },
  "calories-burned": { title: "Calories burned by activity: chores, gym, sports and dance", intro: "Enter your weight and the time to see the energy an activity uses, from mopping to mountain biking." },
  "molar-masses": { title: "Molar mass of acids, salts, gases, fuels and more", intro: "Turn grams of a chemical into moles, find its concentration and see how much of each element it holds." },
  "material-weights": { title: "Material weight calculators: metal, wood, stone and liquids", intro: "Find the weight of a sheet, bar, pipe, pile or tank of a material before you lift, ship or order it." },
  "material-properties": { title: "Material properties: expansion, heat, light and sound", intro: "Find how much a material grows with heat, the energy to warm it, how it bends light and how fast sound crosses it." },
  "appliance-costs": { title: "Appliance running costs: kitchen, heating, laundry and more", intro: "Enter the power, hours and price of electricity to see what an appliance costs a month and a year." },
  "radioactive-isotopes": { title: "Radioactive decay calculators by isotope", intro: "Find how much of an isotope is left after some time, and how long it takes to fade." },
  "countdowns": { title: "Countdowns: days until holidays, months and seasons", intro: "See how many days, weeks and weekends are left until a holiday, a month or a season." },
  "civil-engineering": { title: "Civil engineering calculators: beams, concrete, soil and roads", intro: "Work out beam loads, concrete mixes, soil pressure, road curves and the steel a structure needs." },
  "electrical-engineering": { title: "Electrical engineering calculators: wiring, motors and solar", intro: "Size cables, breakers, motors, transformers and solar panels, and check voltage drop and power factor." },
  "radio-and-telecom": { title: "Radio and telecom calculators: antennas and links", intro: "Work out antenna lengths, path loss, signal strength, noise and how far a radio link can reach." },
  "heating-and-cooling": { title: "Heating and cooling calculators: loads, ducts and air", intro: "Find the heating or cooling a room needs, size ducts and fans, and see what they cost to run." },
  "water-and-plumbing": { title: "Water and plumbing calculators: pipes, pumps and tanks", intro: "Size pipes and pumps, find pressure loss and flow, and plan tanks, drains and water treatment." },
  "mechanical-engineering": { title: "Mechanical engineering calculators: gears, shafts and springs", intro: "Design gears, belts, shafts, springs, bearings and bolts, and check their strength and vibration." },
  "manufacturing": { title: "Manufacturing calculators: machining, casting and welding", intro: "Find cutting speeds, feeds, machine power, mould and casting sizes, bend lengths and weld needs." },
  "quality-and-logistics": { title: "Quality and logistics calculators: stock, output and shipping", intro: "Check process quality and factory output, and plan stock, orders, pallets and shipping." },
  "3d-printing": { title: "3D printing calculators: filament, cost, time and settings", intro: "Find how much filament or resin a print needs, what it costs, how long it takes and which settings to use." },
  "chemical-engineering": { title: "Chemical engineering calculators: reactors, mixing and heat", intro: "Work out reactors, mixing, heat exchangers, distillation and flow through process equipment." },
  "aviation": { title: "Aviation calculators: wind, fuel, altitude and balance", intro: "Plan a flight with crosswind, density altitude, fuel, descent and weight and balance sums." },
  "boating-and-marine": { title: "Boating calculators: speed, fuel, anchors and sails", intro: "Find hull speed, fuel for a trip, anchor chain, sail size and propeller numbers." },
  "surveying-and-maps": { title: "Surveying calculators: distance, bearing, levels and scale", intro: "Work out land areas, levels, bearings, distances between places and map scales." },
  "sewing-and-knitting": { title: "Sewing and knitting calculators: fabric, gauge and yarn", intro: "Find how much fabric or yarn to buy, change the gauge of a pattern and plan quilts." },
  "woodworking": { title: "Woodworking calculators: boards, cuts, joints and shelves", intro: "Plan boards, cuts, joints, shelf strength and the finish a project needs." },
  "crafts": { title: "Craft calculators: candles, soap, resin, beads and paper", intro: "Get the right amounts for candles, soap, resin and clay, and plan beads, frames and paper." },
  "home-repair": { title: "Home repair calculators: paint, walls, furniture and rooms", intro: "Find what to buy for a room, compare repairs with new things and see what furniture fits." },
  "clothing-sizes": { title: "Clothing size calculators: clothes, rings, hats and gloves", intro: "Turn your measurements into sizes and change sizes between countries." },
  "gardening": { title: "Gardening calculators: soil, beds, water, lawns and trees", intro: "Work out soil, compost, seeds, water and lawn care, and see how old or big a tree is." },
  "farming": { title: "Farming calculators: seeds, spray, harvest and machines", intro: "Plan seed rates, fertiliser, spray, watering, harvest and the work of farm machines." },
  "kitchen-measures": { title: "Kitchen converters: cups, spoons and grams by ingredient", intro: "Turn cups and spoons of flour, sugar, butter, rice and more into grams, because each one weighs something else." },
  "lab-results": { title: "Lab result calculators: blood tests and units", intro: "Change blood test results between units and work out the numbers a lab report leaves to you." },
  "medical-scores": { title: "Medical score calculators for heart, lungs, brain and more", intro: "Add up common clinical scores from their published points, by part of the body." },
  "nursing": { title: "Nursing calculators: drip rates, infusions and checks", intro: "Work out drip rates, infusion times, fluid balance and patient checks from the numbers you enter." },
  "eyes-and-teeth": { title: "Eye and teeth calculators: glasses, lenses and dental care", intro: "Change glasses and contact lens numbers, check vision scores and work out dental measures." },
  "fitness": { title: "Fitness calculators: lifting, running and body shape", intro: "Plan lifts, runs and training, and follow your body measurements." },
  "vets": { title: "Vet calculators: doses, fluids and checks", intro: "Work out volumes from a dose your vet gives, plus fluids, energy needs and checks for animals." },
  "property-investing": { title: "Property investing calculators: rent, yield and cash flow", intro: "See if a rental pays, with yield, cash flow, cap rate, repairs and the price to offer." },
  "insurance": { title: "Insurance calculators: cover, premiums and claims", intro: "Work out how much cover you need, compare plans and see what a claim would pay." },
  "small-business": { title: "Small business calculators: prices, profit and cash", intro: "Plan start-up costs, set prices, find your break-even point and watch your cash." },
  "hr-and-payroll": { title: "HR and payroll calculators: pay, leave and hiring", intro: "Work out pay, overtime, leave, staff turnover and what hiring someone costs." },
  "personal-money": { title: "Personal money calculators: budgets, bills and goals", intro: "Plan a budget, share bills, clear debt and reach saving goals." },
  "trading": { title: "Trading calculators: position size, profit and risk", intro: "Do the sums behind a trade: position size, profit and loss, margin and risk against reward." },
  "sales-tax-and-vat": { title: "Sales tax and VAT calculators by state and country", intro: "Add tax to a price or take it off, for US states, Canada, Europe and other countries." },
  "time-zones": { title: "Time zone converters: one place to another", intro: "See what time it is in another zone, with daylight saving taken into account." },
  "science-units": { title: "Science unit converters: motion, heat, light and flow", intro: "Change the units used in science and engineering, one pair at a time." },
  "astronomy": { title: "Astronomy calculators: telescopes, stars and spaceflight", intro: "Find what a telescope shows, how bright and far stars are, and how rockets reach orbit." },
  "weather": { title: "Weather calculators: feels like, rain, snow and wind", intro: "Find how hot or cold it feels, how much rain or snow falls and how strong the wind is." },
  "earth-science": { title: "Earth science calculators: earthquakes, rocks and oceans", intro: "Compare earthquakes, date rocks, measure land and slopes, and work out waves and sea water." },
  automation: { title: "Automation tools: scripts, schedules, macros and workflows", intro: "Let the computer do the dull part. Build a schedule, rename a thousand files, sort a folder, send mail from a sheet, or get a ready Dockerfile, GitHub workflow or Kubernetes file. Fill in a few boxes and copy the result." },
  personality: { title: "Personality tests: Big Five, 16 types, Enneagram and careers", intro: "Short, honest tests about how you think, love, lead and spend. Each one says how far it can be trusted." },
  vehicles: { title: "Vehicle tools: VIN decoder, fault codes, road signs and running costs", intro: "Read a chassis number or a fault code, learn the lights and signs, compare petrol, diesel, CNG and electric, plan the next service and keep a fuel log. The car, fuel and engine calculators are here too." },
  keyboards: { title: "Keyboards and typing: 62 languages, typing tests and lessons", intro: "Type Hindi, Tamil, Arabic, Russian or Korean on screen or with your own keys, or write with English letters and get the right script. Then measure your speed, learn touch typing or test your keyboard and mouse." },
  hindu: { title: "Hindu tools: Hanuman Chalisa, mantras, Gita and puja lists", intro: "Read the Hanuman Chalisa with its meaning, count your japa, take a verse of the Gita each day, and find tithi birthdays, puja lists, fasting food and names. The panchang and calendars have sections of their own." },
  religions: { title: "Religion tools: Christian, Sikh, Jain, Buddhist and Jewish", intro: "Holy days of nine faiths in one calendar, prayer beads and bells, reading plans, converters for the Hebrew and Nanakshahi calendars, and how to be a good guest in any place of worship." },
  utility: { title: "Utilities: JSON formatter, Base64, QR codes and passwords", intro: "Format and check JSON, encode and decode Base64 and URLs, make QR codes and create strong passwords." },
  share: { title: "Share tools: send files between devices and short links", intro: "Send files straight from one device to another with a 6-digit code, and make short links without an account." },
  network: { title: "Network tools: speed test, IP, DNS, ping and subnet calculator", intro: "Test your connection, see your IP, look up DNS records, and work with subnets, CIDR blocks, ports and HTTP status codes." },
  audio: { title: "Audio tools: trim, voice changer, equalizer, recorder and tuner", intro: "Cut and join audio files, remove silence or vocals, change a voice, slow a song down, add reverb or bass, record your microphone, keep time with a metronome and tune your instrument." },
  sleep: { title: "Sleep sounds: rain, ocean, white noise and binaural beats", intro: "Mix rain, waves and noise with a sleep timer, play binaural beats or a gentle music box, and follow a calm breathing guide." },
  music: { title: "Music tools: virtual piano, guitar, synth and drum machine", intro: "Play a piano, guitar, synthesizer or theremin on screen, make a beat, hear chord progressions and find any scale." },
  css: { title: "CSS tools: gradient, box shadow, clamp() and flexbox generators", intro: "Make gradients, shadows and rounded corners, fluid font sizes with clamp(), convert CSS units, minify CSS and try flexbox live." },
  code: { title: "Run code online: JavaScript, Lua, SQL and more", intro: "Write and run code in several languages." },
};

export const categoryById = (id) => TOOL_CATEGORIES.find((c) => c.id === id) || null;

// The tab and search-result title. Google shows about 60 characters, so a long title goes without the site name.
export const pageTitle = (title) => (title.length + 13 <= 65 ? `${title} | ${QT_NAME}` : title);

// A tool's title, three steps and questions. A tool without its own copy still gets a sensible title and steps.
const LIVE = /, which (updates|changes) as you type(, and copy it)?/;
/** Calculators work the answer out when their button is pressed, so their steps say so. */
const pressed = (t, seo) => (isCalculator(t) && seo.steps.some((s) => LIVE.test(s)) ? { ...seo, steps: seo.steps.map((s) => (LIVE.test(s) ? `Press ${verbOf(t)}, or Enter in the last box. ${s.replace(LIVE, " and copy it")}` : s)) } : seo);

export function toolSeo(t) {
  const own = TOOL_SEO[t.id];
  if (own) return pressed(t, own);
  if (t.file) return calcSeo(t);
  if (t.kit) return kitSeo6(t) || kitSeo5(t) || kitSeo4(t) || kitSeo3(t) || kitSeo2(t) || kitSeo(t);
  // A second name of an older tool: the same steps and questions under its own name.
  if (t.like && TOOL_SEO[t.like]) return pressed(t, { ...TOOL_SEO[t.like], title: `${t.name} online` });
  return {
    title: `${t.name} online`,
    steps: [`Open ${t.name}.`, "Add your file or type what you need.", "Copy or download the result."],
    faq: [],
  };
}

const crumb = (items) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
});

const KIND = { calculators: "UtilitiesApplication", conversion: "UtilitiesApplication", music: "MultimediaApplication", audio: "MultimediaApplication", sleep: "MultimediaApplication", network: "UtilitiesApplication", code: "DeveloperApplication", css: "DeveloperApplication", utility: "DeveloperApplication", automation: "DeveloperApplication", data: "DeveloperApplication", statistics: "UtilitiesApplication", simulators: "UtilitiesApplication", moon: "EducationalApplication", "land-units": "UtilitiesApplication", "virtual-lab": "EducationalApplication", sfx: "MultimediaApplication", seo: "DeveloperApplication", dsa: "EducationalApplication", paint: "MultimediaApplication", biotech: "EducationalApplication", worksheets: "EducationalApplication", "cyber-security": "SecurityApplication", "periodic-table": "EducationalApplication", countries: "UtilitiesApplication", csv: "DeveloperApplication", video: "MultimediaApplication", finance: "FinanceApplication", health: "HealthApplication", math: "EducationalApplication", education: "EducationalApplication", youtube: "MultimediaApplication", gaming: "GameApplication", developer: "DeveloperApplication" };

// The site and who runs it are described in full on the home page. Every other page points back to them by @id.
const SITE_REF = { "@type": "WebSite", "@id": `${QT_ORIGIN}/#website`, name: QT_NAME, url: QT_ORIGIN };
const ORG_REF = { "@type": "Organization", "@id": `${QT_ORIGIN}/#organization`, name: QT_NAME, url: QT_ORIGIN };

// Structured data for one tool page: what the tool is, the steps, the questions shown on the page and where it sits.
export function toolJsonLd(t, faq) {
  const cat = categoryById(t.cat);
  const seo = toolSeo(t);
  const url = qtUrl(`/${t.id}`);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: t.name,
        alternativeHeadline: seo.title,
        url,
        description: t.about,
        applicationCategory: KIND[t.cat] || "BusinessApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires a current web browser",
        inLanguage: "en",
        dateModified: CONTENT_UPDATED,
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        isPartOf: SITE_REF,
        publisher: ORG_REF,
      },
      {
        "@type": "HowTo",
        name: `How to use ${t.name}`,
        step: seo.steps.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
      },
      faq.length > 0 && {
        "@type": "FAQPage",
        mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
      crumb([["All tools", qtUrl()], [cat?.label || "Tools", qtUrl(`/${t.cat}`)], [t.name, url]]),
    ].filter(Boolean),
  };
}

// Structured data for a category page: a list of its tools and where it sits.
export function categoryJsonLd(cat, tools) {
  const seo = CAT_SEO[cat.id];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: seo?.title || cat.label,
        url: qtUrl(`/${cat.id}`),
        description: seo?.intro || cat.about,
        inLanguage: "en",
        dateModified: CONTENT_UPDATED,
        isPartOf: SITE_REF,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: tools.length,
          itemListElement: tools.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: qtUrl(`/${t.id}`) })),
        },
      },
      crumb([["All tools", qtUrl()], [cat.label, qtUrl(`/${cat.id}`)]]),
    ],
  };
}

// Structured data for the home page: the site, who runs it, and the search box.
export function homeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...SITE_REF,
        alternateName: ["Qubit Tools", "qubittools.bookqubit.com"],
        inLanguage: "en",
        description: homeMeta(allTools().length).description,
        publisher: ORG_REF,
      },
      {
        ...ORG_REF,
        logo: `${QT_ORIGIN}${QT_ICONS}/icon-512.png`,
        parentOrganization: { "@type": "Organization", name: "BookQubit", url: "https://www.bookqubit.com" },
      },
      {
        "@type": "ItemList",
        name: "Tool categories",
        itemListElement: TOOL_CATEGORIES.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, url: qtUrl(`/${c.id}`) })),
      },
    ],
  };
}

// Open Graph and Twitter details for a page, with the QubitTools sharing image.
export function shareMeta(title, description, url) {
  return {
    openGraph: { title, description, url, siteName: QT_NAME, type: "website", images: [{ url: QT_OG_IMAGE, width: 1200, height: 630, alt: QT_NAME }] },
    twitter: { card: "summary_large_image", title, description, images: [QT_OG_IMAGE] },
  };
}

export { toolById };
