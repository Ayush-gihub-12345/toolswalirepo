// The tools on QubitTools (qubittools.bookqubit.com), laid out like iLovePDF. Every tool runs in the visitor's browser:
// files are never uploaded. `icon` is a name from components/Icon, `tone` the card colour.
import { MORE_TOOLS } from "./qubit-tools-more.js";
import { SIM_TOOLS } from "./qubit-tools-sim.js";
import { ASTRO_TOOLS, ASTRO_SUBS } from "./qubit-tools-astro.js";
import { CHART_TOOLS, CHART_SUBS } from "./qubit-tools-charts.js";
import { TAROT_TOOLS, TAROT_SUBS } from "./qubit-tools-tarot.js";
import { PALM_TOOLS, PALM_SUBS } from "./qubit-tools-palm.js";
import { HORO_TOOLS, HORO_SUBS, NUM_SUBS } from "./qubit-tools-horoscope.js";
import { FAITH_TOOLS, FAITH_SUBS } from "./qubit-tools-faith.js";
import { LAB_TOOLS, LAB_SUBS } from "./qubit-tools-lab.js";
import { WORLD_TOOLS, WORLD_SUBS } from "./qubit-tools-world.js";
import { WEB_CATEGORIES, WEB_SUBS } from "./qubit-tools-web.js";

export const TOOL_CATEGORIES = [
  { id: "pdf", label: "PDF", about: "Merge, split, compress and edit PDFs" },
  { id: "image", label: "Image", about: "Compress, resize and convert pictures, make collages and favicons" },
  { id: "video", label: "Video tools", about: "Trim, join, speed up, caption, compress and record videos in your browser" },
  { id: "seo", label: "SEO tools", about: "Page checks, structured data, sitemaps, redirects, previews and keywords", icon: "search", tone: "#2563eb" },
  ...WEB_CATEGORIES,
  { id: "sfx", label: "Sound effects", about: "Make lasers, whooshes, sirens and footsteps, or play 58 sounds on a board", icon: "zap", tone: "#db2777" },
  { id: "dsa", label: "DSA visualizers", about: "Watch searches, sorts, trees, graphs and dynamic programming step by step", icon: "share", tone: "#7c3aed" },
  { id: "periodic-table", label: "Periodic table", about: "An interactive table, trends, a quiz and a page for every element", icon: "grid", tone: "#0d9488" },
  { id: "countries", label: "Country tools", about: "ID and tax number checks for 30 countries, holidays, plugs, postcodes and facts", icon: "globe", tone: "#0369a1" },
  { id: "text", label: "Text", about: "Count, clean and convert text" },
  { id: "markdown", label: "Markdown", about: "Write, preview and convert Markdown and HTML" },
  { id: "excel", label: "Excel tools", about: "Open, convert, merge and split spreadsheets" },
  { id: "word", label: "Word tools", about: "Read Word files, convert them, and make new ones" },
  { id: "calculators", label: "Calculators", about: "Percentages, loans and scientific maths" },
  { id: "finance", label: "Finance", about: "Loans, mortgages, savings, retirement, tax and business money" },
  { id: "health", label: "Health", about: "Calories, body measurements, fitness, pregnancy and daily intake" },
  { id: "math", label: "Maths", about: "Fractions, algebra, geometry, roots, factors and number systems" },
  { id: "education", label: "Education", about: "Grades, GPA, exams, study plans, citations and student costs" },
  { id: "youtube", label: "YouTube tools", about: "Video and channel stats, thumbnails, tags, chapters, links and earnings" },
  { id: "productivity", label: "Productivity", about: "Timers, to-do lists, planners, time tracking and work estimates" },
  { id: "gaming", label: "Gaming", about: "FPS, sensitivity, storage, downloads, drop rates and game costs" },
  { id: "developer", label: "Developer tools", about: "Generators, formatters, lookups and keys for building websites and apps" },
  { id: "conversion", label: "Conversion", about: "Units, number bases, Roman numerals, colours, time zones and cooking measures" },
  { id: "biology", label: "Biology", about: "DNA sequences and genetics" },
  { id: "chemistry", label: "Chemistry", about: "Molar mass, pH and equation balancing" },
  { id: "physics", label: "Physics", about: "Motion, forces, electricity, heat, light, space and materials", icon: "zap", tone: "#0369a1" },
  { id: "construction", label: "Construction", about: "Concrete, roofing, fencing, flooring, stairs, metal and garden materials", icon: "building", tone: "#b45309" },
  { id: "ecology", label: "Ecology", about: "Carbon footprint, water use, waste and clean energy", icon: "treePine", tone: "#15803d" },
  { id: "everyday", label: "Everyday life", about: "Dates and ages, time, cars, clothes sizes, sewing and running costs", icon: "calendar", tone: "#7c3aed" },
  { id: "food", label: "Food", about: "Baking, coffee, pizza, party amounts and cooking times", icon: "flame", tone: "#dc2626" },
  { id: "sports", label: "Sports", about: "Running, cycling, lifting, cricket, baseball and other sports numbers", icon: "trophy", tone: "#0f766e" },
  { id: "photography", label: "Photo, screens and print", about: "Depth of field, exposure, aspect ratios, screens and print sizes", icon: "eye", tone: "#9333ea" },
  { id: "electronics", label: "Electronics and computing", about: "Circuit boards, batteries, networks, binary codes and ciphers", icon: "hash", tone: "#334155" },
  { id: "numerology", label: "Numerology", about: "Life path, name, mobile and lucky numbers, the Lo Shu grid and a page for every number" },
  { id: "panchang", label: "Panchang", about: "Today's tithi, nakshatra, Rahu Kaal, hora and choghadiya, with fasts and good days all year", icon: "calendar", tone: "#c2410c" },
  { id: "horoscopes", label: "Horoscopes", about: "Daily, weekly, monthly and yearly readings for every sign, and the year ahead", icon: "star", tone: "#d97706" },
  { id: "astrology", label: "Astrology", about: "Birth charts, transits, Moon calendars, sun signs and every pair of signs", icon: "compass", tone: "#7c3aed" },
  { id: "vedic-astrology", label: "Vedic astrology", about: "Kundli, matching, dashas and doshas, plus every rashi, nakshatra and graha", icon: "grid", tone: "#ea580c" },
  { id: "chinese-astrology", label: "Chinese astrology", about: "BaZi, lucky days and the almanac, plus the 12 animals and all 60 years", icon: "flame", tone: "#dc2626" },
  { id: "mayan-astrology", label: "Mayan astrology", about: "Tzolkin, Haab' and Long Count calculators, day signs, tones and months", icon: "layers", tone: "#0d9488" },
  { id: "vastu", label: "Vastu and feng shui", about: "Room directions, a home score, sleeping direction, the bagua map and your Kua number", icon: "home", tone: "#0f766e" },
  { id: "tarot", label: "Tarot", about: "Tarot readings with cards you turn over, a page for all 78 cards, a quiz and a memory game" },
  { id: "palmistry", label: "Palmistry", about: "Read your palm line by line, with a drawn hand that follows your answers, a photo tracer and a quiz" },
  { id: "calendars", label: "Calendars", about: "Hijri and Hindu calendars, date converters and countdowns" },
  { id: "islamic", label: "Islamic tools", about: "Prayer times, Qibla, zakat, tasbih, the 99 names, duas and holidays" },
  { id: "love", label: "Love", about: "Love percentage, FLAMES, friendship, name match and days together" },
  { id: "pets", label: "Pets", about: "Dogs, cats, small pets, birds, aquariums and horses" },
  { id: "automation", label: "Automation", about: "Schedules, scripts, macros, workflows and settings files, written for you", icon: "refresh", tone: "#0891b2" },
  { id: "personality", label: "Personality tests", about: "Big Five, 16 types, Enneagram, careers, love and quizzes for fun", icon: "user", tone: "#7c3aed" },
  { id: "vehicles", label: "Vehicle tools", about: "VIN and fault codes, road signs, running costs, service plans and fuel sums", icon: "gauge", tone: "#b91c1c" },
  { id: "keyboards", label: "Keyboards and typing", about: "Keyboards of 62 languages, typing tests, lessons and key testers", icon: "languages", tone: "#4f46e5" },
  { id: "hindu", label: "Hindu tools", about: "Hanuman Chalisa, mantras, japa mala, the Gita, puja lists and tithi dates", icon: "bell", tone: "#c2410c" },
  { id: "religions", label: "Other religions", about: "Christian, Sikh, Jain, Buddhist and Jewish calendars, prayers and guides", icon: "globe", tone: "#0f766e" },
  { id: "utility", label: "Utilities", about: "JSON, Base64, QR codes and passwords" },
  { id: "csv", label: "CSV tools", about: "View, check, clean, edit and convert CSV files" },
  { id: "statistics", label: "Statistics", about: "Probability, distributions, charts, dice, coins, risk, ANOVA and Bayes' theorem" },
  { id: "data", label: "Data tools", about: "Convert JSON, XML, YAML, TOML and CSV, decode tokens, hash text and compare texts" },
  { id: "share", label: "Share", about: "Send files and links without an account" },
  { id: "network", label: "Network", about: "Speed, IP, DNS and subnet tools" },
  { id: "audio", label: "Audio tools", about: "Trim, join and clean up sound, change voices, add effects, record, tune and keep time" },
  { id: "sleep", label: "Sleep sounds", about: "Rain, ocean, noise, binaural beats, lullaby music box and breathing guide with a sleep timer" },
  { id: "music", label: "Music instruments", about: "Piano, synthesizer, drum machine, guitar, chord player, scale finder and theremin" },
  { id: "css", label: "CSS tools", about: "Gradients, shadows, border radius, fluid type, unit converter, minifier and flexbox" },
  { id: "code", label: "Code", about: "Write and run code in your browser" },
  { id: "simulators", label: "Simulators", about: "Random walks, Game of Life, orbits, pendulums, investing futures and CPU, memory and sorting simulators", icon: "activity", tone: "#0891b2" },
  { id: "civil-engineering", label: "Civil engineering", about: "Beams, concrete, steel, soil, roads and loads", icon: "building", tone: "#b45309" },
  { id: "electrical-engineering", label: "Electrical engineering", about: "Motors, transformers, wiring, power and solar", icon: "zap", tone: "#ca8a04" },
  { id: "radio-and-telecom", label: "Radio and telecom", about: "Antennas, link budgets, noise and signal strength", icon: "activity", tone: "#7c3aed" },
  { id: "heating-and-cooling", label: "Heating and cooling", about: "Heat loads, air flow, ducts and running costs", icon: "flame", tone: "#dc2626" },
  { id: "water-and-plumbing", label: "Water and plumbing", about: "Pipes, pumps, tanks, rivers and water treatment", icon: "droplet", tone: "#0284c7" },
  { id: "mechanical-engineering", label: "Mechanical engineering", about: "Gears, shafts, springs, bearings, bolts and vibration", icon: "settings", tone: "#475569" },
  { id: "manufacturing", label: "Manufacturing", about: "Machining, casting, forming, moulding and welding", icon: "layers", tone: "#9333ea" },
  { id: "quality-and-logistics", label: "Quality and logistics", about: "Quality control, stock, shipping and factory output", icon: "check", tone: "#0f766e" },
  { id: "3d-printing", label: "3D printing", about: "Filament, resin, print cost, time and settings", icon: "layers", tone: "#0891b2" },
  { id: "chemical-engineering", label: "Chemical engineering", about: "Reactors, mixing, heat exchangers and separation", icon: "droplet", tone: "#be185d" },
  { id: "aviation", label: "Aviation", about: "Wind, fuel, altitude, weight and balance", icon: "compass", tone: "#0369a1" },
  { id: "boating-and-marine", label: "Boating and marine", about: "Hull speed, fuel, anchors, sails and tides", icon: "compass", tone: "#0e7490" },
  { id: "surveying-and-maps", label: "Surveying and maps", about: "Distances, bearings, levels, areas and map scales", icon: "globe", tone: "#15803d" },
  { id: "sewing-and-knitting", label: "Sewing and knitting", about: "Fabric, quilts, gauge, yarn and crochet", icon: "crop", tone: "#db2777" },
  { id: "woodworking", label: "Woodworking", about: "Boards, cuts, joints, shelves and finishes", icon: "ruler", tone: "#92400e" },
  { id: "crafts", label: "Crafts", about: "Candles, soap, resin, clay, beads and paper", icon: "palette", tone: "#c026d3" },
  { id: "home-repair", label: "Home repair", about: "Paint, walls, fixing, furniture and room sizes", icon: "home", tone: "#ea580c" },
  { id: "clothing-sizes", label: "Clothing sizes", about: "Clothes, bras, rings, hats, gloves and shoes", icon: "user", tone: "#be123c" },
  { id: "gardening", label: "Gardening", about: "Soil, beds, water, lawns and trees", icon: "treePine", tone: "#16a34a" },
  { id: "farming", label: "Farming", about: "Seeds, spray, fertiliser, water, harvest and machines", icon: "snowflake", tone: "#65a30d" },
  { id: "kitchen-measures", label: "Kitchen measures", about: "Cups, spoons and grams for everyday ingredients", icon: "scale", tone: "#d97706" },
  { id: "lab-results", label: "Lab results", about: "Blood test units and what lab numbers work out to", icon: "droplet", tone: "#e11d48" },
  { id: "medical-scores", label: "Medical scores", about: "Heart, lung, brain, kidney and other clinical scores", icon: "activity", tone: "#b91c1c" },
  { id: "nursing", label: "Nursing", about: "Drip rates, infusion times and patient checks", icon: "heart", tone: "#0d9488" },
  { id: "eyes-and-teeth", label: "Eyes and teeth", about: "Glasses, lenses, vision and dental numbers", icon: "eye", tone: "#0891b2" },
  { id: "fitness", label: "Fitness", about: "Lifting, running, body shape and training plans", icon: "trophy", tone: "#f97316" },
  { id: "vets", label: "Vet tools", about: "Doses, fluids and checks for animals", icon: "shieldCheck", tone: "#4d7c0f" },
  { id: "property-investing", label: "Property investing", about: "Rent, yield, cash flow and flips", icon: "building", tone: "#1d4ed8" },
  { id: "insurance", label: "Insurance", about: "Cover, premiums, excess and claims", icon: "shield", tone: "#0f766e" },
  { id: "small-business", label: "Small business", about: "Start-up costs, prices, profit and cash", icon: "briefcase", tone: "#7c2d12" },
  { id: "hr-and-payroll", label: "HR and payroll", about: "Pay, leave, overtime, hiring and staff numbers", icon: "users", tone: "#4338ca" },
  { id: "personal-money", label: "Personal money", about: "Budgets, bills, debt and saving goals", icon: "dollar", tone: "#059669" },
  { id: "trading", label: "Trading", about: "Position size, profit, risk and options sums", icon: "trendingUp", tone: "#16a34a" },
  { id: "sales-tax-and-vat", label: "Sales tax and VAT", about: "Add or remove sales tax and VAT by place", icon: "receipt", tone: "#a16207" },
  { id: "time-zones", label: "Time zones", about: "Change a time from one zone to another", icon: "clock", tone: "#6366f1" },
  { id: "science-units", label: "Science units", about: "Units for motion, heat, light, flow and electricity", icon: "ruler", tone: "#0ea5e9" },
  { id: "astronomy", label: "Astronomy", about: "Telescopes, stars, the Sun, the Moon and spaceflight", icon: "star", tone: "#4f46e5" },
  { id: "weather", label: "Weather", about: "How it feels, rain, snow, wind and storms", icon: "snowflake", tone: "#0284c7" },
  { id: "earth-science", label: "Earth science", about: "Earthquakes, rocks, land and oceans", icon: "globe", tone: "#854d0e" },
];

// A group inside one kind of tool. Its tools carry `sub: "<id>"`, and the kind's page shows each group under its own heading.
export const SUB_CATEGORIES = [
  { id: "probability", cat: "statistics", label: "Probability theory and odds calculators", about: "Chances, odds, dice, coins, lotteries, risk, test results and the famous paradoxes", icon: "dice" },
  { id: "distributions", cat: "statistics", label: "Distributions and plots calculators", about: "Normal, binomial, Poisson and other distributions, plus histograms, box plots, frequency tables and tests", icon: "barChart" },
  { id: "loans", cat: "finance", label: "Loans and mortgages", about: "Payments, schedules, payoff plans and the real cost of borrowing", icon: "building" },
  { id: "invest", cat: "finance", label: "Savings, investing and retirement", about: "Growth, returns, pensions and what your money could become", icon: "trendingUp" },
  { id: "tax", cat: "finance", label: "Tax and pay", about: "Sales tax, VAT, GST, income tax and take-home pay", icon: "receipt" },
  { id: "money", cat: "finance", label: "Budget and business", about: "Budgets, rent, margins, commission and property", icon: "briefcase" },
  { id: "body", cat: "health", label: "Body measurements", about: "Weight, body fat, body shape and health checks", icon: "user" },
  { id: "nutrition", cat: "health", label: "Food and drink", about: "Calories, protein, carbs, water and daily limits", icon: "flame" },
  { id: "fitness", cat: "health", label: "Fitness", about: "Heart rate, pace, strength and calories burned", icon: "activity" },
  { id: "pregnancy", cat: "health", label: "Pregnancy and cycle", about: "Due dates, conception, weight gain and periods", icon: "heart" },
  { id: "home-life", cat: "calculators", label: "Home, weather and daily life", about: "Paint, concrete, bills, travel, weather and household jobs", icon: "home" },
  { id: "random", cat: "calculators", label: "Pickers and number fun", about: "Teams, names, lucky numbers and quick decisions", icon: "dice" },
  { id: "yt-video", cat: "youtube", label: "Videos", about: "Views, likes, chapters, categories and checks for any public video", icon: "play" },
  { id: "yt-channel", cat: "youtube", label: "Channels and playlists", about: "Growth, uploads, feeds and lookups for channels and playlists", icon: "users" },
  { id: "yt-comments", cat: "youtube", label: "Comments", about: "Search, save, pick and check comments", icon: "message" },
  { id: "yt-words", cat: "youtube", label: "Keywords, tags and ranking", about: "Find keywords and tags, and see where a video ranks", icon: "search" },
  { id: "yt-write", cat: "youtube", label: "Titles, text and planning", about: "Titles, descriptions, scripts, citations and upload plans", icon: "penSquare" },
  { id: "yt-pictures", cat: "youtube", label: "Thumbnails, banners and pictures", about: "Make, resize, test and save channel pictures", icon: "image" },
  { id: "yt-links", cat: "youtube", label: "Links and embeds", about: "Short links, codes, embeds and link pages", icon: "external" },
  { id: "yt-watch", cat: "youtube", label: "Watch and listen", about: "Watch several videos, step through frames and find music", icon: "skipNext" },
  { id: "yt-money", cat: "youtube", label: "Earnings and watch time", about: "Estimate earnings, rates and watch time", icon: "dollar" },
  { id: "seo-money", cat: "seo", label: "Traffic and earnings", about: "What a site is worth, earns and may gain from search", icon: "dollar" },
  { id: "setup", cat: "gaming", label: "Screen, mouse and PC", about: "Frame rates, sensitivity, screens, power and recording", icon: "monitor" },
  { id: "network-storage", cat: "gaming", label: "Downloads, data and storage", about: "Install sizes, download times, ping and data use", icon: "download" },
  { id: "play", cat: "gaming", label: "Play and progress", about: "Win rates, damage, drop chances, grind time and planning", icon: "trophy" },
  { id: "spend", cat: "gaming", label: "Game costs", about: "Sales, bundles, subscriptions, pulls and prize pools", icon: "cart" },
  { id: "sim-chance", cat: "simulators", label: "Chance and maths", about: "Random walks, Game of Life, darts that find pi and waiting lines", icon: "dice" },
  { id: "sim-physics", cat: "simulators", label: "Physics", about: "Throws, pendulums, planets and collisions", icon: "zap" },
  { id: "sim-money", cat: "simulators", label: "Money", about: "Thousands of made-up futures for investing, share prices and paying off debt", icon: "trendingUp" },
  { id: "sim-cs", cat: "simulators", label: "Computer science", about: "CPU scheduling, page replacement and disk scheduling, step by step", icon: "gauge" },
  ...FAITH_SUBS,
  ...LAB_SUBS,
  ...WORLD_SUBS,
  ...WEB_SUBS,
  ...HORO_SUBS,
  ...CHART_SUBS,
  ...ASTRO_SUBS,
  ...NUM_SUBS,
  ...TAROT_SUBS,
  ...PALM_SUBS,
];
export const subsIn = (cat) => SUB_CATEGORIES.filter((x) => x.cat === cat);

export const QUBIT_TOOLS = [
  // ─── PDF ─────────────────────────────────────────────────────────────
  { id: "merge-pdf", cat: "pdf", name: "Merge PDF", about: "Combine PDFs in the order you want.", icon: "layers", tone: "#e5484d", keywords: "join combine" },
  { id: "split-pdf", cat: "pdf", name: "Split PDF", about: "Pull out pages, or split into one file per page.", icon: "layers", tone: "#f26a1b", keywords: "extract pages separate" },
  { id: "compress-pdf", cat: "pdf", name: "Compress PDF", about: "Shrink a PDF to a size you can email.", icon: "zap", tone: "#0e9f6e", keywords: "reduce size smaller" },
  { id: "rotate-pdf", cat: "pdf", name: "Rotate PDF", about: "Turn all or some pages the right way up.", icon: "refresh", tone: "#8b5cf6", keywords: "turn flip" },
  { id: "remove-pages", cat: "pdf", name: "Remove pages", about: "Delete the pages you do not need.", icon: "x", tone: "#dc2626", keywords: "delete" },
  { id: "number-pages", cat: "pdf", name: "Add page numbers", about: "Number every page, your way.", icon: "hash", tone: "#2563eb", keywords: "pagination footer" },
  { id: "watermark-pdf", cat: "pdf", name: "Watermark PDF", about: "Stamp text across every page.", icon: "penSquare", tone: "#0891b2", keywords: "stamp confidential draft" },
  { id: "jpg-to-pdf", cat: "pdf", name: "Image to PDF", about: "Put JPG, PNG or WebP pictures into one PDF.", icon: "palette", tone: "#d97706", keywords: "jpg png picture photo" },
  { id: "pdf-to-jpg", cat: "pdf", name: "PDF to JPG", about: "Save every page as a sharp image.", icon: "eye", tone: "#c026d3", keywords: "image picture convert" },

  // ─── Image ───────────────────────────────────────────────────────────
  { id: "compress-image", cat: "image", name: "Compress image", about: "Smaller JPG, PNG and WebP, same look.", icon: "zap", tone: "#16a34a", keywords: "reduce size optimize" },
  { id: "resize-image", cat: "image", name: "Resize image", about: "Set exact pixels, or scale by percent.", icon: "grid", tone: "#e5484d", keywords: "scale dimensions" },
  { id: "convert-image", cat: "image", name: "Convert image", about: "Switch between JPG, PNG and WebP.", icon: "switch", tone: "#7c3aed", keywords: "format jpeg webp png" },
  { id: "rotate-image", cat: "image", name: "Rotate and flip image", about: "Rotate by 90° steps, or mirror a picture.", icon: "refresh", tone: "#ea580c", keywords: "mirror turn" },
  { id: "favicon-generator", cat: "image", name: "Favicon generator", about: "Make a site icon in every size, plus favicon.ico, from letters, an emoji or a picture.", icon: "sparkles", tone: "#4b45d6", keywords: "favicon icon ico apple touch icon website tab logo png 16x16 32x32 192 512 emoji" },
  { id: "collage-maker", cat: "image", name: "Photo collage maker", about: "Put pictures in a grid, bento, masonry, polaroid or endless wall and save the collage.", icon: "grid", tone: "#db2777", keywords: "collage photo grid layout bento masonry polaroid mosaic frame combine pictures png jpg" },

  // ─── Text ────────────────────────────────────────────────────────────
  { id: "word-counter", cat: "text", name: "Word counter", about: "Words, characters, sentences and reading time.", icon: "feather", tone: "#6366f1", keywords: "count characters length" },
  { id: "case-converter", cat: "text", name: "Case converter", about: "UPPER, Title, camelCase, snake_case and more.", icon: "languages", tone: "#f59e0b", keywords: "uppercase lowercase" },
  { id: "line-tools", cat: "text", name: "Sort and dedupe lines", about: "Sort, reverse and remove duplicate lines.", icon: "list", tone: "#0ea5e9", keywords: "duplicates unique alphabetical" },

  // ─── Markdown ────────────────────────────────────────────────────────
  { id: "markdown-editor", cat: "markdown", name: "Markdown editor", about: "Write Markdown and see the result as you type.", icon: "penSquare", tone: "#0969da", keywords: "md preview write readme live editor" },
  { id: "markdown-to-html", cat: "markdown", name: "Markdown to HTML", about: "Turn Markdown into clean HTML you can copy or download.", icon: "switch", tone: "#8250df", keywords: "md convert html code converter" },
  { id: "html-to-markdown", cat: "markdown", name: "HTML to Markdown", about: "Paste a web page or HTML and get Markdown back.", icon: "refresh", tone: "#1a7f37", keywords: "convert turndown paste web page md" },
  { id: "markdown-to-pdf", cat: "markdown", name: "Markdown to PDF", about: "Make a tidy PDF from Markdown, with page size and style options.", icon: "book", tone: "#cf222e", keywords: "md pdf print save document export" },

  // ─── Calculators ─────────────────────────────────────────────────────
  { id: "percentage-calculator", cat: "calculators", name: "Percentage calculator", about: "Percent of a number, percent change, and add or subtract a percent.", icon: "gauge", tone: "#0ea5e9", keywords: "percent percentage discount increase decrease change markup gst vat tip" },
  { id: "emi-calculator", cat: "calculators", name: "EMI and loan calculator", about: "Monthly EMI, total interest and a full repayment schedule.", icon: "trendingUp", tone: "#16a34a", keywords: "emi loan home loan car loan mortgage interest repayment amortization schedule" },
  { id: "scientific-calculator", cat: "calculators", name: "Scientific calculator", about: "Trig, logs, powers, roots, factorials, with DEG/RAD, memory and history.", icon: "gauge", tone: "#8b5cf6", keywords: "scientific calculator trigonometry sin cos tan log ln sqrt power factorial deg rad memory history" },
  { id: "basic-calculator", cat: "calculators", name: "Basic calculator", about: "Add, subtract, multiply and divide with a simple keypad.", icon: "gauge", tone: "#0ea5e9", keywords: "basic calculator add subtract multiply divide arithmetic" },
  { id: "age-calculator", cat: "calculators", name: "Age calculator", about: "Exact age in years, months and days from a birth date, with totals and next birthday.", icon: "calendar", tone: "#db2777", keywords: "age birthday years months days date of birth how old" },
  { id: "unit-converter", cat: "conversion", name: "Unit converter", about: "Length, weight, temperature, area, volume, speed, time and data.", icon: "switch", tone: "#0ea5e9", keywords: "unit convert length weight temperature area volume speed time metric imperial" },
  { id: "bmi-calculator", cat: "calculators", name: "BMI calculator", about: "Body mass index from height and weight, with the category and a healthy weight range.", icon: "gauge", tone: "#16a34a", keywords: "bmi body mass index weight height health underweight overweight obese" },
  { id: "discount-calculator", cat: "calculators", name: "Discount calculator", about: "Final price and amount saved from a percent off, with optional stacked discount.", icon: "percent", tone: "#f59e0b", keywords: "discount sale percent off price save deal" },
  { id: "tip-calculator", cat: "calculators", name: "Tip calculator", about: "Tip amount, total and split between people.", icon: "percent", tone: "#e11d48", keywords: "tip gratuity split bill restaurant service charge" },
  { id: "simple-interest", cat: "calculators", name: "Simple interest calculator", about: "Interest and total from principal, rate and time.", icon: "trendingUp", tone: "#16a34a", keywords: "simple interest principal rate time finance loan" },

  // ─── Biology ─────────────────────────────────────────────────────────
  { id: "dna-sequence-tool", cat: "biology", name: "DNA and RNA sequence tool", about: "Complement, reverse complement, GC content, mRNA and protein translation.", icon: "refresh", tone: "#059669", keywords: "dna rna sequence gc content complement reverse complement transcription translation codon protein fasta primer melting temperature" },
  { id: "punnett-square", cat: "biology", name: "Punnett square", about: "Cross two parents and see the genotype and phenotype ratios.", icon: "grid", tone: "#65a30d", keywords: "punnett square genetics cross monohybrid dihybrid mendel dominant recessive genotype phenotype heredity" },

  // ─── Chemistry ───────────────────────────────────────────────────────
  { id: "molar-mass-calculator", cat: "chemistry", name: "Molar mass calculator", about: "Molar mass of any formula, with mass percent and grams to moles.", icon: "barChart", tone: "#7c3aed", keywords: "molar mass molecular weight formula mole grams moles composition periodic table atomic mass stoichiometry" },
  { id: "ph-calculator", cat: "chemistry", name: "pH calculator", about: "Switch between pH, pOH, [H+] and [OH-].", icon: "flame", tone: "#e11d48", keywords: "ph poh hydrogen ion concentration hydroxide acid base alkaline neutral" },
  { id: "equation-balancer", cat: "chemistry", name: "Chemical equation balancer", about: "Balance a chemical equation with whole-number coefficients.", icon: "gitCompare", tone: "#0891b2", keywords: "balance chemical equation reaction coefficients stoichiometry redox combustion" },

  // ─── Numerology ──────────────────────────────────────────────────────
  { id: "numerology-calculator", cat: "numerology", sub: "num-tools", name: "Numerology calculator", about: "Life path, expression, soul urge and personal year from your name and birthday.", icon: "hash", tone: "#7c3aed", keywords: "numerology life path destiny number birth date numerologist ank jyotish" },
  { id: "name-number", cat: "numerology", sub: "num-tools", name: "Name number calculator", about: "Find the number of any name, with the Pythagorean or Chaldean chart.", icon: "user", tone: "#c026d3", keywords: "name numerology expression soul urge personality chaldean pythagorean baby name" },
  { id: "mulank-bhagyank", cat: "numerology", sub: "num-tools", name: "Mulank and Bhagyank", about: "Your birth number and destiny number, the Indian way.", icon: "calendar", tone: "#ea580c", keywords: "mulank bhagyank moolank ank jyotish birth number destiny number indian numerology" },

  // ─── Astrology ───────────────────────────────────────────────────────
  { id: "zodiac-sign", cat: "astrology", sub: "astro-western", name: "Zodiac sign finder", about: "Your sun sign and Chinese zodiac animal from your birthday.", icon: "star", tone: "#f59e0b", keywords: "zodiac sun sign horoscope aries leo chinese animal year dragon rashi" },
  { id: "moon-sign", cat: "vedic-astrology", sub: "astro-vedic", name: "Moon sign and nakshatra", about: "Find your Vedic moon sign (Rashi) and nakshatra from your birth time.", icon: "moon", tone: "#4f46e5", keywords: "rashi nakshatra vedic moon sign janma rashi lahiri sidereal jyotish kundli moon sign calculator rashi calculator" },
  { id: "moon-phase", cat: "panchang", sub: "pn-today", name: "Moon phase and tithi", about: "The moon phase, tithi and the next new and full moon for any date.", icon: "moon", tone: "#0ea5e9", keywords: "moon phase full moon new moon purnima amavasya tithi paksha lunar calendar" },
  { id: "zodiac-compatibility", cat: "astrology", sub: "astro-western", name: "Zodiac compatibility", about: "How well two sun signs get along, in a light-hearted guide.", icon: "heart", tone: "#e11d48", keywords: "love match compatibility zodiac signs relationship horoscope gun milan" },

  // ─── Conversion ──────────────────────────────────────────────────────
  { id: "number-base-converter", cat: "conversion", name: "Number base converter", about: "Binary, octal, decimal, hex and any base from 2 to 36, for numbers of any size.", icon: "hash", tone: "#0891b2", keywords: "binary hex octal decimal base converter base 2 base 16 base 36 number system bitwise programmer" },
  { id: "roman-numerals", cat: "conversion", name: "Roman numeral converter", about: "Turn numbers into Roman numerals and back, from 1 to 3999.", icon: "award", tone: "#b45309", keywords: "roman numerals converter xiv mcmxciv number to roman roman to number year clock" },
  { id: "number-to-words", cat: "conversion", name: "Number to words", about: "Write any number in words, with lakh and crore or million and billion, and cheque-style rupees.", icon: "quote", tone: "#16a34a", keywords: "number to words amount in words cheque rupees lakh crore million billion spell number numeral" },
  { id: "color-converter", cat: "conversion", name: "Colour converter", about: "Convert HEX, RGB, HSL and CMYK, and check text contrast on the colour.", icon: "palette", tone: "#db2777", keywords: "color converter colour hex rgb hsl cmyk picker contrast wcag css code" },
  { id: "fuel-economy-converter", cat: "conversion", name: "Fuel economy converter", about: "Convert km/l, litres per 100 km, and miles per gallon (US and UK).", icon: "gauge", tone: "#ea580c", keywords: "fuel mileage converter kmpl km per litre l/100km mpg miles per gallon car bike economy" },
  { id: "cooking-converter", cat: "conversion", name: "Cooking converter", about: "Cups, spoons, millilitres and grams for common ingredients, plus oven temperatures.", icon: "flame", tone: "#d97706", keywords: "cooking converter cup grams tablespoon teaspoon ml flour sugar butter oven temperature gas mark baking recipe" },
  { id: "time-zone-converter", cat: "conversion", name: "Time zone converter", about: "Turn a time in one place into the time in other cities, with daylight saving.", icon: "globe", tone: "#4f46e5", keywords: "time zone converter world clock ist utc est pst gmt meeting planner timezone offset difference" },

  // ─── Tarot and palmistry ─────────────────────────────────────────────
  { id: "tarot-reading", cat: "tarot", sub: "tarot-read", name: "Tarot card reading", about: "Draw one, three, five or ten cards for your question and read what each one means.", icon: "layers", tone: "#6d28d9", keywords: "tarot reading cards spread celtic cross three card past present future love relationship free online draw" },
  { id: "daily-tarot", cat: "tarot", sub: "tarot-read", name: "Tarot card of the day", about: "A tarot card for today, the same all day, with the meaning upright or reversed.", icon: "sparkles", tone: "#7c3aed", keywords: "daily tarot card of the day today horoscope free reading one card" },
  { id: "tarot-card-meanings", cat: "tarot", sub: "tarot-learn", name: "Tarot card meanings", about: "All 78 tarot cards with upright and reversed meanings, searchable by name or theme.", icon: "bookOpen", tone: "#4338ca", keywords: "tarot card meanings major arcana minor arcana wands cups swords pentacles upright reversed list guide" },
  { id: "palm-reader", cat: "palmistry", sub: "palm-read", name: "Palm reader", about: "Look at your own palm, answer a few questions and get a palmistry reading.", icon: "eye", tone: "#be185d", keywords: "palm reading palmistry hand reader heart line head line life line fate line hast rekha free" },
  { id: "palmistry-guide", cat: "palmistry", sub: "palm-learn", name: "Palmistry guide", about: "A picture of the main lines and mounts of the palm, and what each one traditionally means.", icon: "feather", tone: "#a21caf", keywords: "palmistry guide palm lines chart mounts jupiter saturn apollo mercury venus moon hand types hast rekha shastra" },

  // ─── Calendars ───────────────────────────────────────────────────────
  { id: "hijri-calendar", cat: "calendars", name: "Hijri (Islamic) calendar", about: "Today's Hijri date, a month view, converter and Islamic dates like Ramadan and Eid.", icon: "calendar", tone: "#0d9488", keywords: "hijri islamic calendar ramadan eid muharram umm al-qura date converter urdu arabic" },
  { id: "vedic-panchang", cat: "panchang", sub: "pn-today", name: "Vedic panchang", about: "Tithi, nakshatra, yoga, karana, Rahu Kalam and sunrise for any date and place.", icon: "star", tone: "#ea580c", keywords: "panchang panchangam tithi nakshatra yoga karana rahu kalam muhurat sunrise vedic hindu daily" },
  { id: "hindu-calendar", cat: "calendars", name: "Hindu calendar and festivals", about: "A month calendar with tithi, ekadashi, purnima, amavasya and major Hindu festivals.", icon: "calendar", tone: "#dc2626", keywords: "hindu calendar festivals diwali holi navratri ekadashi purnima amavasya vikram samvat shaka" },
  { id: "calendar-converter", cat: "calendars", name: "Calendar converter", about: "One date in Hijri, Hindu, Persian, Hebrew, Chinese, Japanese, Buddhist and more.", icon: "switch", tone: "#7c3aed", keywords: "calendar converter hijri hindu hebrew persian chinese japanese buddhist coptic ethiopian shaka date" },
  { id: "date-calculator", cat: "calendars", name: "Date calculator", about: "Days between two dates, add or subtract time, ISO week and day of the year.", icon: "clock", tone: "#2563eb", keywords: "date calculator days between dates add subtract weeks months age week number day of year" },

  // ─── Islamic tools ───────────────────────────────────────────────────
  { id: "prayer-times", cat: "islamic", name: "Prayer times", about: "Fajr, Dhuhr, Asr, Maghrib and Isha for any date and place, with your choice of method.", icon: "clock", tone: "#0f766e", keywords: "prayer times namaz salah salat azan adhan fajr dhuhr zuhr asr maghrib isha timetable islamic hanafi shafi" },
  { id: "ramadan-timetable", cat: "islamic", name: "Ramadan timetable", about: "Sehri and Iftar times for every day of Ramadan, ready to print.", icon: "moon", tone: "#7c3aed", keywords: "ramadan timetable calendar sehri suhoor iftar sehr fasting roza timing schedule print" },
  { id: "qibla-direction", cat: "islamic", name: "Qibla direction", about: "The direction and distance to the Kaaba from any place, on a compass dial.", icon: "compass", tone: "#15803d", keywords: "qibla direction finder kaaba makkah mecca compass kiblah namaz bearing" },
  { id: "zakat-calculator", cat: "islamic", name: "Zakat calculator", about: "Work out zakat on cash, gold, silver, investments and business stock against the nisab.", icon: "gift", tone: "#b45309", keywords: "zakat calculator nisab gold silver wealth charity 2.5 percent islamic zakah" },
  { id: "tasbih-counter", cat: "islamic", name: "Tasbih counter", about: "A digital tasbih with 33, 99 and 100 counts, rounds and vibration.", icon: "hash", tone: "#0369a1", keywords: "tasbih counter dhikr zikr tally subhanallah alhamdulillah allahu akbar istighfar digital rosary misbaha" },

  // ─── Love ────────────────────────────────────────────────────────────
  { id: "love-calculator", cat: "love", name: "Love calculator", about: "A love percentage and FLAMES result for two names. Just for fun.", icon: "heart", tone: "#e11d48", keywords: "love calculator flames crush match compatibility names percentage relationship" },
  { id: "days-together", cat: "love", name: "Days together counter", about: "Days, weeks and years since your date, with the next anniversary and milestones.", icon: "calendar", tone: "#db2777", keywords: "days together anniversary relationship counter since date milestone 100 days 1000 days countdown" },

  // ─── Pets ────────────────────────────────────────────────────────────
  { id: "pet-age-calculator", cat: "pets", name: "Pet age calculator", about: "Dog or cat years in human years, with the life stage.", icon: "clock", tone: "#d97706", keywords: "dog years cat years pet age human years puppy kitten senior life stage" },
  { id: "pet-feeding-calculator", cat: "pets", name: "Pet feeding calculator", about: "Daily calories and grams of food for a dog or cat.", icon: "gauge", tone: "#16a34a", keywords: "dog food cat food feeding calories kcal grams portion rer daily amount weight" },

  // ─── Automation ──────────────────────────────────────────────────────
  { id: "cron-builder", cat: "automation", sub: "au-time", name: "Cron expression builder", about: "Explain a cron schedule in plain English and see the next run times.", icon: "refresh", tone: "#2563eb", keywords: "cron crontab schedule expression job explain next run linux github actions every minute daily weekly" },
  { id: "mail-merge", cat: "automation", sub: "au-office", name: "Template filler (mail merge)", about: "Fill a text template from a pasted table, one message per row.", icon: "penSquare", tone: "#7c3aed", keywords: "mail merge template fill placeholders csv spreadsheet bulk messages personalize email whatsapp sms" },

  // ─── Utility ─────────────────────────────────────────────────────────
  { id: "json-formatter", cat: "utility", name: "JSON formatter", about: "Beautify, minify and validate JSON.", icon: "gauge", tone: "#10b981", keywords: "pretty print validate" },
  { id: "base64", cat: "utility", name: "Base64 and URL encoder", about: "Encode and decode Base64 or URL text.", icon: "switch", tone: "#8b5cf6", keywords: "decode encode percent" },
  { id: "qr-code", cat: "utility", name: "QR code generator", about: "Make a QR code for a link or text.", icon: "grid", tone: "#111827", keywords: "link url scan" },
  { id: "password-generator", cat: "utility", name: "Password generator", about: "Make strong random passwords of any length.", icon: "shieldCheck", tone: "#059669", keywords: "random secure" },

  // ─── Share ───────────────────────────────────────────────────────────
  { id: "send-files", cat: "share", name: "Send files (device to device)", about: "Send files to another device with a 6-digit code. No account needed.", icon: "share", tone: "#0ea5e9", keywords: "send anywhere transfer share p2p webrtc airdrop" },
  { id: "url-shortener", cat: "share", name: "URL shortener", about: "Make short links, and long ones that work anywhere.", icon: "external", tone: "#0ea5e9", keywords: "short link shorten url bitly tinyurl redirect" },

  // ─── Network ─────────────────────────────────────────────────────────
  { id: "speed-test", cat: "network", name: "Speed test", about: "Check your download, upload and delay, like fast.com.", icon: "gauge", tone: "#16a34a", keywords: "fast.com speedtest internet bandwidth mbps broadband wifi" },
  { id: "my-ip", cat: "network", name: "What is my IP", about: "See your public IP address and approximate location.", icon: "globe", tone: "#0ea5e9", keywords: "ip address location isp vpn" },
  { id: "ping-test", cat: "network", name: "Ping test", about: "Measure delay, jitter and lost packets to a server.", icon: "clock", tone: "#f59e0b", keywords: "latency lag jitter packet loss gaming" },
  { id: "network-info", cat: "network", name: "Network info", about: "Online status, connection type and what your browser knows.", icon: "info", tone: "#6366f1", keywords: "online offline wifi 4g effective type downlink" },
  { id: "subnet-calculator", cat: "network", name: "Subnet calculator", about: "Network, broadcast, hosts and masks from an IP and prefix.", icon: "grid", tone: "#8b5cf6", keywords: "cidr netmask ipv4 hosts wildcard split" },
  { id: "ip-converter", cat: "network", name: "IP address converter", about: "Switch between dotted, number, hex, binary and IPv6.", icon: "gitCompare", tone: "#e5484d", keywords: "ipv4 ipv6 decimal hex binary reverse dns expand compress" },
  { id: "mac-address", cat: "network", name: "MAC address formatter", about: "Reformat a MAC address, read its flags, or make a random one.", icon: "hash", tone: "#0891b2", keywords: "mac oui ethernet hardware address format" },
  { id: "dns-lookup", cat: "network", name: "DNS lookup", about: "Look up A, MX, TXT, NS and other records for a domain.", icon: "search", tone: "#2563eb", keywords: "dns records mx txt nameserver domain dig nslookup" },
  { id: "port-lookup", cat: "network", name: "Port number lookup", about: "Find what a network port is used for.", icon: "list", tone: "#d97706", keywords: "tcp udp port ssh http database service" },
  { id: "http-status", cat: "network", name: "HTTP status codes", about: "What 404, 301, 500 and the rest of the codes mean.", icon: "flag", tone: "#dc2626", keywords: "http error 404 500 redirect response code status" },
  { id: "url-parser", cat: "network", name: "URL parser", about: "Split a web address into parts and edit its query.", icon: "external", tone: "#7c3aed", keywords: "url query string parameters host path fragment" },
  { id: "transfer-time", cat: "network", name: "Download time calculator", about: "How long a file takes at a given speed.", icon: "clock", tone: "#059669", keywords: "file size download upload mbps bandwidth estimate" },
  { id: "connection-test", cat: "network", name: "Connection test", about: "Can your network connect device to device? Checks STUN and relay.", icon: "target", tone: "#0ea5e9", keywords: "webrtc stun turn nat p2p firewall video call" },
  { id: "user-agent", cat: "network", name: "User agent reader", about: "Read your browser, system and device details.", icon: "user", tone: "#16a34a", keywords: "browser os device ua screen" },
  { id: "ip-range-cidr", cat: "network", name: "IP range to CIDR", about: "Turn a first and last address into CIDR blocks.", icon: "compass", tone: "#c026d3", keywords: "cidr range block ipv4 summarize aggregate" },
  { id: "ip-in-cidr", cat: "network", name: "IP in CIDR checker", about: "Is an IP address inside your list of CIDR blocks? IPv4 and IPv6.", icon: "search", tone: "#0ea5e9", keywords: "ip cidr contains inside range allowlist firewall subnet membership acl whitelist" },
  { id: "cidr-merge", cat: "network", name: "CIDR merger", about: "Merge overlapping IP ranges into the fewest CIDR blocks.", icon: "layers", tone: "#2563eb", keywords: "cidr merge aggregate summarize supernet combine ip list firewall allowlist optimize" },

  // ─── Sleep sounds ────────────────────────────────────────────────────
  { id: "sleep-mixer", cat: "sleep", name: "Sleep sounds mixer", about: "Mix rain, waves, wind, fire, crickets and noise, then set a sleep timer that fades out.", icon: "moon", tone: "#4f46e5", keywords: "sleep sounds mixer relax white noise rain ocean wind fire crickets fan thunder timer fade out insomnia bedtime ambient" },
  { id: "noise-generator", cat: "sleep", name: "White, pink and brown noise", about: "Play steady white, pink or brown noise for sleep, focus or masking sound.", icon: "gauge", tone: "#64748b", keywords: "white noise pink noise brown noise generator sleep focus study baby tinnitus mask sound machine" },
  { id: "rain-sounds", cat: "sleep", name: "Rain sounds", about: "Gentle rain from drizzle to downpour, with optional distant thunder.", icon: "snowflake", tone: "#0ea5e9", keywords: "rain sounds sleep thunderstorm thunder drizzle downpour relax ambient rain generator" },
  { id: "ocean-waves", cat: "sleep", name: "Ocean waves", about: "Slow rolling waves with adjustable speed, surf and sea breeze.", icon: "globe", tone: "#0891b2", keywords: "ocean waves sounds sleep sea beach surf swell relax calm waves generator" },
  { id: "binaural-beats", cat: "sleep", name: "Binaural beats", about: "Delta, theta, alpha and beta beats for sleep and relaxing. Use headphones.", icon: "headphones", tone: "#7c3aed", keywords: "binaural beats generator delta theta alpha beta sleep relax meditation headphones brainwave" },
  { id: "lullaby-music-box", cat: "sleep", name: "Lullaby music box", about: "A soft music box that plays a new gentle tune that never repeats.", icon: "feather", tone: "#f59e0b", keywords: "lullaby music box sleep baby generative gentle melody relax bedtime soft piano bells" },
  { id: "breathing-478", cat: "sleep", name: "Sleep breathing guide", about: "A paced breathing circle for 4-7-8, box and slow breathing, with soft sounds.", icon: "heart", tone: "#10b981", keywords: "breathing exercise 4-7-8 box breathing sleep relax anxiety calm paced breathing guide" },

  // ─── Music instruments ───────────────────────────────────────────────
  { id: "virtual-piano", cat: "music", name: "Virtual piano", about: "Play a piano, electric piano, organ, bell or pad on screen or with your keyboard.", icon: "grid", tone: "#4f46e5", keywords: "piano keyboard virtual piano play online keys organ electric piano bell pad tone.js music instrument computer keyboard" },
  { id: "synthesizer", cat: "music", name: "Synthesizer", about: "A keyboard synth with wave, attack, decay, sustain, release, filter, echo and reverb.", icon: "zap", tone: "#c026d3", keywords: "synthesizer synth keyboard oscillator adsr envelope filter cutoff resonance delay reverb sound design tone.js" },
  { id: "drum-machine", cat: "music", name: "Drum machine", about: "Make a beat on a 16-step grid with kick, snare, hats and toms, then save it as WAV.", icon: "dice", tone: "#e11d48", keywords: "drum machine beat maker step sequencer 16 step kick snare hi-hat clap tom loop rhythm swing wav tone.js" },
  { id: "virtual-guitar", cat: "music", name: "Virtual guitar", about: "Pick a chord, strum it up or down, or pluck each string.", icon: "feather", tone: "#d97706", keywords: "guitar virtual guitar chords strum pluck strings chord chart diagram tone.js acoustic nylon" },
  { id: "chord-player", cat: "music", name: "Chord progression player", about: "Pick a key and a progression, hear it loop, and save it as a WAV file.", icon: "play", tone: "#0d9488", keywords: "chord progression player chords loop key pop blues jazz minor backing track songwriting wav tone.js" },
  { id: "scale-finder", cat: "music", name: "Scale and chord finder", about: "See the notes of any scale and chord on a keyboard, and hear them.", icon: "compass", tone: "#2563eb", keywords: "scale finder chord finder notes in key major minor pentatonic blues modes dorian mixolydian diatonic chords music theory tone.js" },
  { id: "theremin", cat: "music", name: "Theremin", about: "Move your finger or mouse across a pad to play an eerie, gliding instrument.", icon: "sparkles", tone: "#7c3aed", keywords: "theremin instrument glide pitch volume pad touch play sci-fi tone.js" },

  // ─── Audio ───────────────────────────────────────────────────────────
  { id: "audio-trimmer", cat: "audio", name: "Audio trimmer and editor", about: "Cut an audio file, add fades, change volume or speed, reverse it and save a WAV.", icon: "headphones", tone: "#7c3aed", keywords: "audio trimmer cutter editor cut trim mp3 wav fade in fade out volume normalize speed reverse mono waveform" },
  { id: "audio-joiner", cat: "audio", name: "Audio joiner", about: "Join several audio files into one WAV, with optional silence between them.", icon: "layers", tone: "#2563eb", keywords: "audio joiner merge combine mp3 wav files together concatenate" },
  { id: "tone-generator", cat: "audio", name: "Tone generator", about: "Play a pure tone at any frequency from 20 Hz to 20 kHz, or save it as a WAV file.", icon: "bellRing", tone: "#0891b2", keywords: "tone generator frequency hz sine square sawtooth triangle test tone sound signal" },
  { id: "metronome", cat: "audio", name: "Metronome", about: "A steady click with bar length, accent and eighth, triplet or sixteenth clicks.", icon: "clock", tone: "#ea580c", keywords: "metronome bpm tempo click beat practice time signature rhythm" },
  { id: "tap-tempo", cat: "audio", name: "Tap tempo", about: "Tap along to find the BPM of a song, and see note lengths in milliseconds.", icon: "target", tone: "#db2777", keywords: "tap tempo bpm beats per minute detector delay time note length milliseconds song" },
  { id: "instrument-tuner", cat: "audio", name: "Instrument tuner", about: "Tune a guitar, bass, ukulele or violin with your microphone, or hear each string.", icon: "gauge", tone: "#16a34a", keywords: "tuner guitar bass ukulele violin chromatic tune pitch microphone cents string note" },
  { id: "note-frequency", cat: "audio", name: "Note and frequency converter", about: "Switch between note names, MIDI numbers and frequencies, and hear the note.", icon: "hash", tone: "#d97706", keywords: "note frequency converter hz midi pitch a4 440 cents wavelength octave piano" },

  // ─── CSS ─────────────────────────────────────────────────────────────
  { id: "css-gradient", cat: "css", name: "Gradient generator", about: "Make linear, radial and conic CSS gradients with live preview and copy the code.", icon: "palette", tone: "#ec4899", keywords: "css gradient generator linear radial conic background colour stops repeating background-image" },
  { id: "box-shadow", cat: "css", name: "Box shadow generator", about: "Build layered CSS box shadows, inset or outer, and copy the code.", icon: "layers", tone: "#6366f1", keywords: "css box shadow generator box-shadow drop shadow inset glow layered soft" },
  { id: "border-radius", cat: "css", name: "Border radius generator", about: "Round corners one by one, or make a blob shape, and copy the CSS.", icon: "target", tone: "#0ea5e9", keywords: "css border radius generator border-radius rounded corners blob shape pill circle" },
  { id: "css-clamp", cat: "css", name: "Fluid type with clamp()", about: "Make a clamp() value that grows smoothly between two screen sizes.", icon: "gauge", tone: "#10b981", keywords: "css clamp generator fluid typography responsive font size rem vw calculator" },
  { id: "css-units", cat: "css", name: "CSS unit converter", about: "Convert px, rem, em, pt, vw, vh, percent, cm, mm and inches.", icon: "switch", tone: "#f59e0b", keywords: "css unit converter px to rem em pt vw vh percent cm mm inch" },
  { id: "css-minifier", cat: "css", name: "CSS minifier and beautifier", about: "Shrink CSS for production, or tidy messy CSS so it is easy to read.", icon: "zap", tone: "#8b5cf6", keywords: "css minifier minify beautify format prettify compress stylesheet" },
  { id: "flexbox-playground", cat: "css", name: "Flexbox playground", about: "Try flexbox settings on a live preview and copy the CSS.", icon: "grid", tone: "#ef4444", keywords: "css flexbox playground flex direction justify-content align-items wrap gap layout" },

  // ─── Excel ───────────────────────────────────────────────────────────
  { id: "excel-viewer", cat: "excel", name: "Excel viewer", about: "Open an Excel, ODS or CSV file and search it without installing anything.", icon: "eye", tone: "#107c41", keywords: "xlsx xls spreadsheet open read view table csv ods" },
  { id: "excel-to-csv", cat: "excel", name: "Excel to CSV", about: "Save a sheet, or every sheet, as CSV.", icon: "switch", tone: "#16a34a", keywords: "xlsx xls convert export comma separated spreadsheet tsv" },
  { id: "csv-to-excel", cat: "excel", name: "CSV to Excel", about: "Turn CSV files into an Excel workbook, one sheet per file.", icon: "grid", tone: "#0e7490", keywords: "xlsx convert import comma separated spreadsheet semicolon tab" },
  { id: "excel-to-json", cat: "excel", name: "Excel to JSON", about: "Turn a sheet into a JSON array you can copy or download.", icon: "list", tone: "#ca8a04", keywords: "xlsx convert api data rows objects spreadsheet" },
  { id: "json-to-excel", cat: "excel", name: "JSON to Excel", about: "Turn a JSON array into a tidy Excel sheet.", icon: "penSquare", tone: "#7c3aed", keywords: "xlsx convert api data table objects spreadsheet" },
  { id: "merge-excel", cat: "excel", name: "Merge Excel files", about: "Combine workbooks, or stack their rows into one sheet.", icon: "layers", tone: "#ea580c", keywords: "xlsx combine join append spreadsheet csv stack" },
  { id: "split-excel", cat: "excel", name: "Split Excel by sheet", about: "Save every sheet of a workbook as its own file.", icon: "refresh", tone: "#db2777", keywords: "xlsx separate extract sheets tabs workbook zip" },

  // ─── Word ────────────────────────────────────────────────────────────
  { id: "word-viewer", cat: "word", name: "Word viewer", about: "Read a .docx file without Word.", icon: "eye", tone: "#2b579a", keywords: "docx doc document open read view microsoft" },
  { id: "word-to-text", cat: "word", name: "Word to text", about: "Pull the plain text out of a Word file.", icon: "feather", tone: "#0ea5e9", keywords: "docx txt extract convert plain document copy" },
  { id: "word-to-html", cat: "word", name: "Word to HTML", about: "Turn a Word file into clean HTML.", icon: "switch", tone: "#e5484d", keywords: "docx convert web page code document" },
  { id: "word-to-markdown", cat: "word", name: "Word to Markdown", about: "Turn a Word file into Markdown with headings, lists and tables.", icon: "refresh", tone: "#8250df", keywords: "docx md convert document github readme" },
  { id: "text-to-word", cat: "word", name: "Text to Word", about: "Make a .docx from plain text or simple Markdown.", icon: "penSquare", tone: "#1d4ed8", keywords: "docx create write convert document markdown txt letter" },
  { id: "word-stats", cat: "word", name: "Word document statistics", about: "Words, pages, reading time and the words you use most.", icon: "gauge", tone: "#059669", keywords: "docx count words characters pages reading time analyse" },

  // ─── Data tools ──────────────────────────────────────────────────────
  { id: "json-xml", cat: "data", name: "JSON and XML converter", about: "Turn JSON into XML, or XML into JSON, with attributes kept.", icon: "switch", tone: "#f97316", keywords: "json xml convert converter attributes parse transform xml to json json to xml" },
  { id: "json-yaml", cat: "data", name: "JSON and YAML converter", about: "Turn JSON into YAML, or YAML into JSON, and sort the keys if you like.", icon: "refresh", tone: "#0ea5e9", keywords: "json yaml yml convert converter config kubernetes docker compose yaml to json json to yaml" },
  { id: "json-toml", cat: "data", name: "JSON and TOML converter", about: "Turn JSON into TOML, or TOML into JSON.", icon: "switch", tone: "#a16207", keywords: "json toml convert converter config cargo pyproject toml to json json to toml" },
  { id: "json-csv", cat: "data", name: "JSON and CSV converter", about: "Turn a JSON list into CSV, or CSV into JSON.", icon: "list", tone: "#16a34a", keywords: "json csv convert converter table rows spreadsheet comma tab semicolon csv to json json to csv" },
  { id: "json-query", cat: "data", name: "JSON and query string converter", about: "Turn a JSON object into a URL query string, or read a query string back into JSON.", icon: "external", tone: "#7c3aed", keywords: "json query string url parameters params convert querystring encode decode get request" },
  { id: "url-encoder", cat: "data", name: "URL encoder and decoder", about: "Percent-encode text for a link, or decode it back, for one value or a whole address.", icon: "globe", tone: "#2563eb", keywords: "url encode decode percent encoding uri component escape unescape link" },
  { id: "jwt-decoder", cat: "data", name: "JWT decoder", about: "Read a token's header and payload, see when it expires, and check its signature.", icon: "shield", tone: "#db2777", keywords: "jwt json web token decode bearer auth header payload claims expiry hmac hs256 verify" },
  { id: "hash-generator", cat: "data", name: "Hash generator", about: "MD5, SHA-1, SHA-256, SHA-384 and SHA-512 of any text or file, side by side.", icon: "hash", tone: "#0f766e", keywords: "hash md5 sha1 sha256 sha512 checksum digest file verify download integrity" },
  { id: "regex-tester", cat: "data", name: "Regex tester", about: "Try a regular expression on your text, see every match and groups, and replace.", icon: "search", tone: "#e5484d", keywords: "regex regexp regular expression test match replace groups javascript pattern flags" },
  { id: "text-diff", cat: "data", name: "Text compare", about: "Paste two texts and see which lines were added, removed or left alone.", icon: "gitCompare", tone: "#8250df", keywords: "diff compare text difference changes lines side by side files merge version" },

  // ─── CSV ──────────────────────────────────────────────────────────────
  { id: "csv-viewer", cat: "csv", name: "CSV viewer", about: "Open a CSV, search every cell and sort by any column.", icon: "eye", tone: "#0891b2", keywords: "csv viewer open view table search sort large file spreadsheet tsv" },
  { id: "csv-formatter", cat: "csv", name: "CSV formatter", about: "Tidy a CSV: one separator, steady quotes, clean line endings.", icon: "sparkles", tone: "#7c3aed", keywords: "csv formatter beautify clean normalize quotes delimiter line endings trim" },
  { id: "csv-validator", cat: "csv", name: "CSV validator", about: "Find rows with the wrong number of values, broken quotes and blank rows.", icon: "shield", tone: "#16a34a", keywords: "csv validator check errors broken rows quotes columns lint" },
  { id: "csv-editor", cat: "csv", name: "CSV editor", about: "Edit cells, rows and columns of a CSV, sort it and save it again.", icon: "penSquare", tone: "#d97706", keywords: "csv editor edit cells rows columns sort find replace online" },
  { id: "csv-to-json", cat: "csv", name: "CSV to JSON", about: "Turn a CSV into a JSON list you can copy or download.", icon: "switch", tone: "#e5484d", keywords: "csv to json convert objects array" },
  { id: "json-to-csv", cat: "csv", name: "JSON to CSV", about: "Turn a JSON list of objects into a CSV, with nested fields spread out.", icon: "switch", tone: "#0891b2", keywords: "json to csv convert flatten nested array objects" },
  { id: "csv-to-xml", cat: "csv", name: "CSV to XML", about: "Turn each CSV row into an XML element.", icon: "switch", tone: "#7c3aed", keywords: "csv to xml convert elements" },
  { id: "xml-to-csv", cat: "csv", name: "XML to CSV", about: "Turn the repeating records of an XML file into CSV rows.", icon: "switch", tone: "#16a34a", keywords: "xml to csv convert records attributes" },
  { id: "csv-to-yaml", cat: "csv", name: "CSV to YAML", about: "Turn a CSV into a YAML list.", icon: "switch", tone: "#d97706", keywords: "csv to yaml yml convert list" },
  { id: "yaml-to-csv", cat: "csv", name: "YAML to CSV", about: "Turn a YAML list into a CSV.", icon: "switch", tone: "#e5484d", keywords: "yaml to csv yml convert list" },
  { id: "csv-to-sql", cat: "csv", name: "CSV to SQL", about: "Make CREATE TABLE and INSERT statements for MySQL, PostgreSQL, SQLite or SQL Server.", icon: "switch", tone: "#0891b2", keywords: "csv to sql insert create table mysql postgres sqlite sql server import database" },
  { id: "sql-to-csv", cat: "csv", name: "SQL to CSV", about: "Turn the INSERT statements of a SQL dump into a CSV.", icon: "switch", tone: "#7c3aed", keywords: "sql to csv insert values dump export table" },
  { id: "csv-duplicate-remover", cat: "csv", name: "CSV duplicate remover", about: "Delete repeated rows, by the whole row or by chosen columns.", icon: "layers", tone: "#16a34a", keywords: "csv duplicate remover dedupe unique repeated rows remove" },
  { id: "csv-empty-row-remover", cat: "csv", name: "CSV empty row remover", about: "Delete blank rows, and blank columns, from a CSV.", icon: "minus", tone: "#d97706", keywords: "csv empty blank row remover delete columns clean" },
  { id: "csv-filter", cat: "csv", name: "CSV filter", about: "Keep or remove the rows that match your conditions.", icon: "search", tone: "#e5484d", keywords: "csv filter rows conditions contains greater than regex search" },

  // ─── Statistics ──────────────────────────────────────────────────────
  { id: "accuracy-calculator", cat: "statistics", sub: "probability", name: "Accuracy calculator", about: "Score a model's predictions: accuracy, precision, recall and F1, or error measures for numbers.", icon: "target", tone: "#0891b2", keywords: "accuracy precision recall f1 confusion matrix classification regression mae rmse r2 machine learning model score predictions" },
  { id: "anova-calculator", cat: "statistics", sub: "probability", name: "ANOVA calculator", about: "Test whether the averages of two or more groups differ, with the full table and pairwise checks.", icon: "barChart", tone: "#7c3aed", keywords: "anova one way analysis of variance f test groups means p value eta squared post hoc bonferroni" },
  { id: "bayes-theorem-calculator", cat: "statistics", sub: "probability", name: "Bayes' theorem calculator", about: "Update a probability after new evidence, for a yes or no question or for several hypotheses.", icon: "lightbulb", tone: "#d97706", keywords: "bayes theorem probability posterior prior likelihood sensitivity specificity false positive medical test bayes factor" },
  { id: "bertrand-box-paradox", cat: "statistics", sub: "probability", name: "Bertrand's box paradox", about: "Draw a gold coin from a box: how likely is the other coin gold too? See why it is 2/3.", icon: "dice", tone: "#e5484d", keywords: "bertrand box paradox gold silver coin probability conditional puzzle simulation" },
  { id: "bertrand-paradox", cat: "statistics", sub: "probability", name: "Bertrand's paradox", about: "Pick a random chord of a circle three ways and get 1/3, 1/2 and 1/4.", icon: "compass", tone: "#16a34a", keywords: "bertrand paradox random chord circle triangle probability geometric simulation 1/3 1/2 1/4" },
  { id: "birthday-paradox-calculator", cat: "statistics", sub: "probability", name: "Birthday paradox calculator", about: "How likely two people in a group share a birthday, and how many people you need for a chosen chance.", icon: "users", tone: "#db2777", keywords: "birthday paradox problem shared birthday probability group size 23 people pigeonhole" },
  { id: "boy-or-girl-paradox", cat: "statistics", sub: "probability", name: "Boy or girl paradox", about: "Two children, one is a boy: how likely are two boys? See why 1/3, 1/2 and 13/27 can all be right.", icon: "heart", tone: "#e11d48", keywords: "boy or girl paradox two children probability conditional tuesday boy 13/27 martin gardner" },
  { id: "chebyshev-theorem-calculator", cat: "statistics", sub: "probability", name: "Chebyshev's theorem calculator", about: "The least share of data within k standard deviations of the mean, for any shape of data.", icon: "barChart", tone: "#7c3aed", keywords: "chebyshev theorem inequality standard deviations k mean proportion within range bound" },
  { id: "coin-flipper", cat: "statistics", sub: "probability", name: "Coin flipper", about: "Flip one coin or thousands and keep a running count of heads and tails.", icon: "refresh", tone: "#ca8a04", keywords: "coin flip toss heads tails random coin flipper online virtual coin decide" },
  { id: "coin-flip-probability-calculator", cat: "statistics", sub: "probability", name: "Coin flip probability calculator", about: "Chance of exactly, at least or at most k heads in n flips, for a fair or a biased coin.", icon: "percent", tone: "#0891b2", keywords: "coin flip probability binomial heads tails n flips at least at most biased coin" },
  { id: "coin-toss-streak-calculator", cat: "statistics", sub: "probability", name: "Coin toss streak calculator", about: "How likely a run of heads, or of the same face, is somewhere in a number of flips.", icon: "flame", tone: "#ea580c", keywords: "coin toss streak run consecutive heads in a row probability longest run flips" },
  { id: "combination-calculator", cat: "statistics", sub: "probability", name: "Combination calculator", about: "Count the ways to choose r items from n when order does not matter, with or without repeats.", icon: "grid", tone: "#2563eb", keywords: "combination calculator nCr n choose r binomial coefficient combinations with repetition lottery poker hand" },
  { id: "conditional-probability-calculator", cat: "statistics", sub: "probability", name: "Conditional probability calculator", about: "The chance of A once you know B happened, from P(A and B) and P(B), or with Bayes' rule.", icon: "gitCompare", tone: "#9333ea", keywords: "conditional probability P(A|B) bayes rule joint probability given" },
  { id: "confusion-matrix-calculator", cat: "statistics", sub: "probability", name: "Confusion matrix calculator", about: "Turn true and false positives and negatives into accuracy, precision, recall, F1 and more.", icon: "layers", tone: "#0d9488", keywords: "confusion matrix tp fp fn tn accuracy precision recall f1 mcc specificity classification metrics" },
  { id: "dice-average-calculator", cat: "statistics", sub: "probability", name: "Dice average calculator", about: "The average, lowest and highest total for rolls like 2d6+3, with advantage or dropped dice.", icon: "dice", tone: "#e5484d", keywords: "dice average calculator expected roll 2d6 advantage disadvantage 4d6 drop lowest d20 average damage dnd" },
  { id: "dice-probability-calculator", cat: "statistics", sub: "probability", name: "Dice probability calculator", about: "Chance of any total with n dice, exactly, at most or at least, with the full table.", icon: "dice", tone: "#4f46e5", keywords: "dice probability calculator sum of dice two dice 7 3d6 chance total at least at most distribution" },
  { id: "dice-roller", cat: "statistics", sub: "probability", name: "Dice roller", about: "Roll dice such as 2d6+3 or 4d6 keep the highest 3, with every die shown.", icon: "dice", tone: "#dc2626", keywords: "dice roller virtual dice online d20 d6 roll 4d6kh3 advantage tabletop rpg" },
  { id: "expected-value-calculator", cat: "statistics", sub: "probability", name: "Expected value calculator", about: "The long-run average of a bet, game or decision from its outcomes and chances.", icon: "trendingUp", tone: "#16a34a", keywords: "expected value calculator ev mean variance standard deviation outcomes probabilities bet game decision" },
  { id: "false-positive-paradox-calculator", cat: "statistics", sub: "probability", name: "False positive paradox calculator", about: "Why a very accurate test on a rare condition gives mostly false alarms.", icon: "search", tone: "#d97706", keywords: "false positive paradox base rate fallacy medical test accuracy rare disease ppv" },
  { id: "implied-probability-calculator", cat: "statistics", sub: "probability", name: "Implied probability calculator", about: "Turn betting odds into the chance they imply, and find a bookmaker's margin.", icon: "percent", tone: "#2563eb", keywords: "implied probability calculator betting odds decimal fractional american overround margin vig fair odds" },
  { id: "joint-probability-calculator", cat: "statistics", sub: "probability", name: "Joint probability calculator", about: "The chance that several events all happen, for independent or dependent events.", icon: "layers", tone: "#be185d", keywords: "joint probability calculator independent events multiply dependent chain and probability" },
  { id: "lottery-calculator", cat: "statistics", sub: "probability", name: "Lottery calculator", about: "Jackpot and prize odds for lotto, Powerball, Mega Millions, EuroMillions or your own game.", icon: "gift", tone: "#c026d3", keywords: "lottery calculator odds jackpot lotto powerball mega millions euromillions 6/49 probability of winning" },
  { id: "monty-hall-problem-calculator", cat: "statistics", sub: "probability", name: "Monty Hall problem calculator", about: "See why switching doors wins 2/3 of the time, with any number of doors and a simulation.", icon: "flag", tone: "#0f766e", keywords: "monty hall problem switch or stay doors goat car probability paradox simulation" },
  { id: "odds-calculator", cat: "statistics", sub: "probability", name: "Odds calculator", about: "Convert between chance, odds for, odds against, decimal, fractional and American odds.", icon: "gauge", tone: "#059669", keywords: "odds calculator convert probability odds for against decimal fractional american 1 in n" },
  { id: "parrondo-paradox-calculator", cat: "statistics", sub: "probability", name: "Parrondo's paradox calculator", about: "Two games that each lose, but win when mixed. Play them and watch the money.", icon: "zap", tone: "#7c3aed", keywords: "parrondo paradox losing games winning combination simulation capital dependent game ratchet" },
  { id: "password-combination-calculator", cat: "statistics", sub: "probability", name: "Password combination calculator", about: "How many passwords are possible, how strong they are in bits, and how long they take to guess.", icon: "shieldCheck", tone: "#0f766e", keywords: "password combination calculator strength entropy bits brute force time to crack character set length" },
  { id: "permutation-calculator", cat: "statistics", sub: "probability", name: "Permutation calculator", about: "Count the ways to arrange r items out of n when order matters, with or without repeats.", icon: "list", tone: "#2563eb", keywords: "permutation calculator nPr arrangements ordered selection factorial pin code podium" },
  { id: "p-hat-calculator", cat: "statistics", sub: "probability", name: "P-hat calculator", about: "The sample proportion with its standard error, margin of error and confidence interval.", icon: "hash", tone: "#0ea5e9", keywords: "p hat calculator sample proportion standard error margin of error confidence interval wilson survey" },
  { id: "post-test-probability-calculator", cat: "statistics", sub: "probability", name: "Post-test probability calculator", about: "The chance of a condition after a positive or negative test, from the chance before it.", icon: "lightbulb", tone: "#ca8a04", keywords: "post test probability calculator pre test likelihood ratio sensitivity specificity bayes diagnostic" },
  { id: "probability-calculator", cat: "statistics", sub: "probability", name: "Probability calculator", about: "Chances for two events: and, or, neither, only one, and conditional.", icon: "percent", tone: "#7c3aed", keywords: "probability calculator two events a and b union intersection independent mutually exclusive neither conditional" },
  { id: "probability-of-3-events-calculator", cat: "statistics", sub: "probability", name: "Probability of 3 events calculator", about: "Chance that all, none, one or two of three events happen.", icon: "grid", tone: "#4f46e5", keywords: "probability of three events calculator a b c all none exactly one two independent exclusive" },
  { id: "quiz-dice-average-calculator", cat: "statistics", sub: "probability", name: "Quiz: dice average calculator", about: "Practise finding the average of dice rolls with new questions every time.", icon: "award", tone: "#f59e0b", keywords: "quiz dice average practice expected value dice rolls questions" },
  { id: "quiz-lottery-calculator", cat: "statistics", sub: "probability", name: "Quiz: lottery calculator", about: "Practise counting lottery tickets and matches with combinations.", icon: "trophy", tone: "#c026d3", keywords: "quiz lottery combinations practice odds tickets questions" },
  { id: "random-number-generator", cat: "statistics", sub: "probability", name: "Random number generator", about: "Random whole numbers or decimals in a range, with no repeats if you like.", icon: "sparkles", tone: "#4f46e5", keywords: "random number generator rng random integers between min max unique no repeats lottery picker draw" },
  { id: "relative-risk-calculator", cat: "statistics", sub: "probability", name: "Relative risk calculator", about: "Relative risk, risk difference and odds ratio with confidence intervals for two groups.", icon: "gauge", tone: "#e11d48", keywords: "relative risk calculator risk ratio odds ratio risk difference nnt confidence interval exposed unexposed cohort" },
  { id: "risk-calculator", cat: "statistics", sub: "probability", name: "Risk calculator", about: "Risk over repeated exposures, a relative risk applied to a baseline, or a risk as 1 in N.", icon: "alertTriangle", tone: "#b91c1c", keywords: "risk calculator cumulative risk repeated exposure at least once relative risk baseline 1 in n absolute risk" },
  { id: "roulette-payout-calculator", cat: "statistics", sub: "probability", name: "Roulette payout calculator", about: "Payout, win chance and house edge for any roulette bet on a European or American wheel.", icon: "star", tone: "#dc2626", keywords: "roulette payout calculator bet straight split street corner dozen column red black house edge odds" },
  { id: "sensitivity-and-specificity-calculator", cat: "statistics", sub: "probability", name: "Sensitivity and specificity calculator", about: "Sensitivity, specificity and predictive values from test counts, with confidence intervals.", icon: "thumbsUp", tone: "#0891b2", keywords: "sensitivity specificity calculator ppv npv likelihood ratio diagnostic test accuracy confidence interval" },
  { id: "two-envelopes-paradox-calculator", cat: "statistics", sub: "probability", name: "Two envelopes paradox calculator", about: "One envelope holds twice the other. Simulate keeping, swapping and a smarter rule.", icon: "gitCompare", tone: "#9333ea", keywords: "two envelopes paradox swap expected value switching simulation threshold strategy" },
  { id: "benfords-law-calculator", cat: "statistics", sub: "distributions", name: "Benford's law calculator", about: "Check whether the first digits of your numbers follow Benford's law, with a chart and a test.", icon: "barChart", tone: "#d97706", keywords: "benford law first digit leading digit fraud audit forensic accounting chi-square mad conformity" },
  { id: "beta-distribution-calculator", cat: "statistics", sub: "distributions", name: "Beta distribution calculator", about: "Chances, quantiles, mean and a curve for the beta distribution with shapes α and β.", icon: "trendingUp", tone: "#7c3aed", keywords: "beta distribution alpha beta pdf cdf quantile proportion probability bayesian prior mean variance" },
  { id: "binomial-distribution-calculator", cat: "statistics", sub: "distributions", name: "Binomial distribution calculator", about: "Chance of exactly, at most or at least k successes in n trials, with a chart and table.", icon: "barChart", tone: "#0891b2", keywords: "binomial distribution n p k successes trials probability pmf cdf at least at most exactly bernoulli" },
  { id: "box-plot-calculator", cat: "statistics", sub: "distributions", name: "Box plot calculator", about: "Five-number summary, quartiles, fences and outliers for your numbers, drawn as a box plot.", icon: "layers", tone: "#d97706", keywords: "box plot box and whisker five number summary quartile q1 q3 iqr outlier median fences boxplot" },
  { id: "central-limit-theorem-calculator", cat: "statistics", sub: "distributions", name: "Central limit theorem calculator", about: "Chance for a sample mean or total, plus a simulation that shows means turning bell-shaped.", icon: "trendingUp", tone: "#7c3aed", keywords: "central limit theorem clt sample mean sampling distribution standard error simulation normal approximation sum total" },
  { id: "chi-square-calculator", cat: "statistics", sub: "distributions", name: "Chi-square calculator", about: "Chi-square goodness of fit and independence tests with p-value, critical value and decision.", icon: "grid", tone: "#d97706", keywords: "chi square chi-square test goodness of fit independence contingency table p-value critical value cramer v expected counts" },
  { id: "class-width-calculator", cat: "statistics", sub: "distributions", name: "Class width calculator", about: "Class width and the class limits for a frequency table from the range and number of classes.", icon: "layers", tone: "#059669", keywords: "class width class interval class limits frequency table range bins number of classes midpoint" },
  { id: "confidence-interval-calculator", cat: "statistics", sub: "distributions", name: "Confidence interval calculator", about: "Confidence interval for a mean or a proportion, from a summary or from your own numbers.", icon: "target", tone: "#0891b2", keywords: "confidence interval mean proportion margin of error t z wilson wald standard error 95 percent sample" },
  { id: "continuity-correction-calculator", cat: "statistics", sub: "distributions", name: "Continuity correction calculator", about: "Compare the exact binomial or Poisson answer with the normal approximation, with and without correction.", icon: "gauge", tone: "#7c3aed", keywords: "continuity correction normal approximation binomial poisson half unit 0.5 yates exact probability" },
  { id: "dot-plot-calculator", cat: "statistics", sub: "distributions", name: "Dot plot calculator", about: "Draw a dot plot of your numbers, with a count at each value.", icon: "eye", tone: "#059669", keywords: "dot plot dotplot dot chart number line stacked dots frequency mode small data set" },
  { id: "effect-size-calculator", cat: "statistics", sub: "distributions", name: "Effect size calculator", about: "Cohen's d, Hedges' g, Glass's delta and the overlap of two groups from their means and spreads.", icon: "gitCompare", tone: "#0891b2", keywords: "effect size cohen d hedges g glass delta standardized mean difference overlap u3 small medium large" },
  { id: "empirical-rule-calculator", cat: "statistics", sub: "distributions", name: "Empirical rule calculator", about: "The 68-95-99.7 rule: ranges one, two and three standard deviations around the mean.", icon: "target", tone: "#7c3aed", keywords: "empirical rule 68 95 99.7 three sigma standard deviation bell curve normal ranges z-score" },
  { id: "exponential-distribution-calculator", cat: "statistics", sub: "distributions", name: "Exponential distribution calculator", about: "Waiting-time chances, quantiles and a curve for the exponential distribution.", icon: "zap", tone: "#d97706", keywords: "exponential distribution rate lambda waiting time memoryless pdf cdf survival mean quantile" },
  { id: "exponential-growth-prediction-calculator", cat: "statistics", sub: "distributions", name: "Exponential growth prediction calculator", about: "Predict a value after t periods of growth or decay, with doubling time and time to a target.", icon: "trendingUp", tone: "#059669", keywords: "exponential growth decay prediction doubling time half life compound rate percent per period continuous population" },
  { id: "frequency-distribution-calculator", cat: "statistics", sub: "distributions", name: "Frequency distribution calculator", about: "Frequency table with relative and cumulative frequency, for numbers in classes or for categories.", icon: "list", tone: "#0891b2", keywords: "frequency distribution table classes relative frequency cumulative frequency grouped data histogram categories tally" },
  { id: "frequency-polygon-calculator", cat: "statistics", sub: "distributions", name: "Frequency polygon calculator", about: "Draw a frequency polygon from your numbers, with the class midpoints and counts.", icon: "trendingUp", tone: "#7c3aed", keywords: "frequency polygon line graph class midpoint histogram overlay grouped data distribution shape" },
  { id: "geometric-distribution-calculator", cat: "statistics", sub: "distributions", name: "Geometric distribution calculator", about: "Chance the first success comes on trial k, or within k trials, with a chart.", icon: "zap", tone: "#d97706", keywords: "geometric distribution first success trial number probability waiting trials mean 1/p pmf cdf" },
  { id: "histogram-calculator", cat: "statistics", sub: "distributions", name: "Histogram calculator", about: "Histogram of your numbers with bin counts, relative frequencies and an optional normal curve.", icon: "barChart", tone: "#0891b2", keywords: "histogram bins bin width frequency distribution plot normal curve overlay data shape mean median standard deviation" },
  { id: "hypergeometric-distribution-calculator", cat: "statistics", sub: "distributions", name: "Hypergeometric distribution calculator", about: "Chance of k successes when drawing n items without replacement from a group.", icon: "layers", tone: "#7c3aed", keywords: "hypergeometric distribution without replacement sampling population successes draw lottery defective quality control" },
  { id: "inverse-normal-distribution-calculator", cat: "statistics", sub: "distributions", name: "Inverse normal distribution calculator", about: "Find the value and z-score for a given area under the normal curve.", icon: "search", tone: "#d97706", keywords: "inverse normal distribution quantile percentile z score critical value area probability invnorm cutoff" },
  { id: "lognormal-distribution-calculator", cat: "statistics", sub: "distributions", name: "Lognormal distribution calculator", about: "Chances, quantiles, mean and median for the lognormal distribution.", icon: "trendingUp", tone: "#059669", keywords: "lognormal distribution log normal mu sigma pdf cdf quantile mean median skewed incomes prices" },
  { id: "negative-binomial-distribution-calculator", cat: "statistics", sub: "distributions", name: "Negative binomial distribution calculator", about: "Chance that the r-th success comes on trial k, or after k failures.", icon: "zap", tone: "#0891b2", keywords: "negative binomial distribution r successes trials failures waiting pascal probability pmf cdf mean" },
  { id: "normal-distribution-calculator", cat: "statistics", sub: "distributions", name: "Normal distribution calculator", about: "Chance below, above, between or outside values on a bell curve, with z-scores and a shaded chart.", icon: "trendingUp", tone: "#7c3aed", keywords: "normal distribution bell curve z score probability area mean standard deviation cdf pdf between below above calculator" },
  { id: "normal-probability-sampling-distributions-calculator", cat: "statistics", sub: "distributions", name: "Normal probability calculator for sampling distributions", about: "Chance for a sample mean from a population, with the standard error and an optional finite population correction.", icon: "gauge", tone: "#d97706", keywords: "normal probability sampling distribution sample mean standard error sigma over root n finite population correction z score" },
  { id: "pie-chart-calculator", cat: "statistics", sub: "distributions", name: "Pie chart calculator", about: "Turn labels and values into percentages and angles, and draw the pie chart.", icon: "percent", tone: "#059669", keywords: "pie chart percentage angle degrees slices circle graph share of total labels values" },
  { id: "poisson-distribution-calculator", cat: "statistics", sub: "distributions", name: "Poisson distribution calculator", about: "Chance of exactly, at most or at least k events when they happen at an average rate.", icon: "zap", tone: "#0891b2", keywords: "poisson distribution lambda events rate count probability pmf cdf at least at most arrivals calls per hour" },
  { id: "rayleigh-distribution-calculator", cat: "statistics", sub: "distributions", name: "Rayleigh distribution calculator", about: "Chances, quantiles, mean and a curve for the Rayleigh distribution.", icon: "gauge", tone: "#7c3aed", keywords: "rayleigh distribution sigma scale wind speed pdf cdf quantile mean mode vector length" },
  { id: "relative-frequency-calculator", cat: "statistics", sub: "distributions", name: "Relative frequency calculator", about: "Count and share of each value or category, with cumulative relative frequency.", icon: "percent", tone: "#d97706", keywords: "relative frequency percentage count category tally survey share cumulative table bar chart" },
  { id: "sampling-distribution-sample-proportion-calculator", cat: "statistics", sub: "distributions", name: "Sampling distribution of the sample proportion calculator", about: "Chance for a sample proportion given the population proportion and the sample size.", icon: "gauge", tone: "#059669", keywords: "sampling distribution sample proportion p hat standard error normal approximation poll survey probability" },
  { id: "smpx-distribution-calculator", cat: "statistics", sub: "distributions", name: "SMp(x) distribution calculator", about: "Evaluate the six-parameter SMp(x) function, plot it and find its area, mean and chances.", icon: "sparkles", tone: "#7c3aed", keywords: "smpx smp(x) distribution six parameter statistical models project probability function pxmin xmax ml p1 p2 max" },
  { id: "stem-and-leaf-plot-calculator", cat: "statistics", sub: "distributions", name: "Stem and leaf plot calculator", about: "Build a stem and leaf plot from your numbers, with a key.", icon: "list", tone: "#0891b2", keywords: "stem and leaf plot stemplot stem leaf display data distribution key tens ones decimals" },
  { id: "uniform-distribution-calculator", cat: "statistics", sub: "distributions", name: "Uniform distribution calculator", about: "Chance, mean, variance and a chart for a value equally likely anywhere between a and b.", icon: "gauge", tone: "#d97706", keywords: "uniform distribution continuous a b equally likely probability mean variance rectangle random number" },
  { id: "upper-control-limit-calculator", cat: "statistics", sub: "distributions", name: "Upper control limit calculator", about: "Upper and lower control limits for X-bar, individuals, p, np, c and u control charts.", icon: "gauge", tone: "#059669", keywords: "upper control limit ucl lcl control chart spc x-bar r chart p chart c chart u chart np chart six sigma three sigma quality" },
  { id: "weibull-distribution-calculator", cat: "statistics", sub: "distributions", name: "Weibull distribution calculator", about: "Chances, quantiles, mean and failure rate for the Weibull distribution.", icon: "trendingUp", tone: "#7c3aed", keywords: "weibull distribution shape scale reliability failure rate hazard lifetime survival pdf cdf quantile mean" },

  // ─── Code ────────────────────────────────────────────────────────────
  { id: "code-runner", cat: "code", name: "Code runner", about: "Run JavaScript, Lua, SQL, Scheme, Prolog and WebAssembly text.", icon: "penSquare", tone: "#111827", keywords: "compiler interpreter run code javascript lua sql scheme prolog wasm wat playground" },



 // ─── Video ───────────────────────────────────────────────────────────
  { id: "video-to-screenshot", cat: "video", name: "Video screenshot taker", about: "Take one screenshot or one every few seconds from a video, as PNG or JPG, or a ZIP of them all.", icon: "eye", tone: "#7c3aed", keywords: "video screenshot taker frame capture thumbnail png jpg mp4 webm extract still frame extractor video to images zip interval" },
  { id: "video-collage-maker", cat: "video", name: "Video collage maker", about: "Play several clips and pictures in one frame and save the result as a new video.", icon: "layers", tone: "#ea580c", keywords: "video collage grid split screen combine clips mosaic side by side record webm mp4" },
  { id: "video-crop-resize", cat: "video", name: "Video crop and resize", about: "Cut the picture to a shape and size, such as 9:16 for Shorts, and trim the length.", icon: "target", tone: "#0891b2", keywords: "video crop resize aspect ratio trim 9:16 shorts reels instagram 1080 webm mp4 reframe" },
  ...SIM_TOOLS,
  ...HORO_TOOLS,
  ...FAITH_TOOLS,
  ...LAB_TOOLS,
  ...WORLD_TOOLS,
  ...CHART_TOOLS,
  ...TAROT_TOOLS,
  ...PALM_TOOLS,
  ...ASTRO_TOOLS,
  ...MORE_TOOLS,
];

export const toolById = (id) => QUBIT_TOOLS.find((t) => t.id === id) || null;
export const toolsIn = (cat) => (cat ? QUBIT_TOOLS.filter((t) => t.cat === cat) : QUBIT_TOOLS);
export const searchTools = (q) => {
  const s = String(q || "").trim().toLowerCase();
  if (!s) return QUBIT_TOOLS;
  return QUBIT_TOOLS.filter((t) => `${t.name} ${t.about} ${t.keywords} ${t.cat}`.toLowerCase().includes(s));
};

// Themes: tools gathered by who is using them, whatever kind they are. The list order is the order they are suggested in.
export const THEMES = [
  { id: "business", label: "Business", about: "Documents, money, schedules and links for running a small business", icon: "barChart", tone: "#0f766e",
    tools: ["merge-pdf", "compress-pdf", "split-pdf", "watermark-pdf", "number-pages", "jpg-to-pdf", "percentage-calculator", "discount-calculator", "emi-calculator", "simple-interest", "tip-calculator", "number-to-words", "time-zone-converter", "qr-code", "url-shortener", "mail-merge", "send-files", "password-generator", "excel-viewer", "excel-to-csv", "csv-to-excel", "merge-excel", "word-viewer", "text-to-word"] },
  { id: "students", label: "Students", about: "Calculators, science helpers and study aids for school and college", icon: "bookOpen", tone: "#2563eb",
    tools: ["scientific-calculator", "basic-calculator", "probability-calculator", "dice-probability-calculator", "combination-calculator", "permutation-calculator", "percentage-calculator", "unit-converter", "word-counter", "markdown-editor", "markdown-to-pdf", "merge-pdf", "compress-pdf", "pdf-to-jpg", "molar-mass-calculator", "ph-calculator", "equation-balancer", "punnett-square", "dna-sequence-tool", "number-base-converter", "roman-numerals", "date-calculator", "noise-generator", "rain-sounds", "text-to-word", "word-to-text", "word-stats", "accuracy-calculator", "anova-calculator", "bayes-theorem-calculator", "normal-distribution-calculator", "binomial-distribution-calculator", "histogram-calculator", "confidence-interval-calculator"] },
  { id: "developers", label: "Developers", about: "Formatters, encoders, network and CSS helpers, and a place to run code", icon: "hash", tone: "#111827",
    tools: ["json-formatter", "csv-viewer", "csv-to-json", "csv-to-sql", "base64", "code-runner", "cron-builder", "http-status", "url-parser", "user-agent", "dns-lookup", "subnet-calculator", "number-base-converter", "color-converter", "css-gradient", "box-shadow", "flexbox-playground", "css-minifier", "markdown-to-html", "html-to-markdown", "password-generator", "excel-to-json", "json-to-excel", "json-xml", "json-yaml", "json-toml", "json-csv", "json-query", "url-encoder", "jwt-decoder", "hash-generator", "regex-tester", "text-diff"] },
  { id: "creators", label: "Creators", about: "Write, tidy, resize and share your pictures, words and sound", icon: "palette", tone: "#c026d3",
    tools: ["word-counter", "case-converter", "line-tools", "markdown-editor", "markdown-to-html", "compress-image", "resize-image", "convert-image", "rotate-image", "qr-code", "url-shortener", "color-converter", "css-gradient", "audio-trimmer", "audio-joiner", "tone-generator", "metronome", "virtual-piano", "text-to-word", "word-to-markdown", "favicon-generator", "collage-maker", "video-to-screenshot", "video-collage-maker", "video-crop-resize"] },
  { id: "everyday", label: "Everyday life", about: "Health, cooking, dates, pets and family, for every day at home", icon: "home", tone: "#ea580c",
    tools: ["age-calculator", "bmi-calculator", "cooking-converter", "unit-converter", "tip-calculator", "date-calculator", "hindu-calendar", "calendar-converter", "pet-age-calculator", "pet-feeding-calculator", "days-together", "love-calculator", "zodiac-sign", "moon-phase", "sleep-mixer", "breathing-478"] },
];
export const themeById = (id) => THEMES.find((t) => t.id === id) || null;
/** The theme's tools as registry entries, in suggested order. Unknown ids are skipped. */
export const toolsForTheme = (id) => (themeById(id)?.tools || []).map(toolById).filter(Boolean);
