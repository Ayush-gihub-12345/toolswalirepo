// The headings on a category page (/qubittools/physics). One line per heading, in the order they are shown:
//   id: "Heading"                        the tools whose own `sub` is that id
//   id: ["Heading", "one-tool other"]    those, plus the tools named here (without -calculator or -converter)
// A tool that is under no heading goes last, under "More". tests/qubit-more.test.js checks that every id exists.
import { subsIn } from "./qubit-tools.js";
import { allToolsIn } from "./qubit-tools-all.js";
import { kitSubs } from "./qubit-tools-kits.js";
import { kitSubs2 } from "./qubit-tools-kits2.js";
import { kitSubs3 } from "./qubit-tools-kits3.js";
import { kitSubs4 } from "./qubit-tools-kits4.js";
import { kitSubs5 } from "./qubit-tools-kits5.js";
import { kitSubs6 } from "./qubit-tools-kits6.js";
import { KIT_COUNTS, KIT_COUNTS2, KIT_COUNTS3, KIT_COUNTS4, KIT_COUNTS5, KIT_COUNTS6 } from "./qubit-tools-kits-count.js";

// A kit set gives up its headings only once it is built, and building one costs up to a tenth of a second, so the
// counts written by scripts/build-kits.mjs decide which sets are asked at all: a kind that no set holds costs nothing,
// and a kind one set holds costs only that set, which allToolsIn has built already.
const KIT_SUBS = [[kitSubs, KIT_COUNTS], [kitSubs2, KIT_COUNTS2], [kitSubs3, KIT_COUNTS3], [kitSubs4, KIT_COUNTS4], [kitSubs5, KIT_COUNTS5], [kitSubs6, KIT_COUNTS6]];
const kitHeadings = (cat) => KIT_SUBS.filter(([, counts]) => counts[cat]).flatMap(([subs]) => subs().filter((x) => x.cat === cat));

export const HEADINGS = {
  files: {
    zip: ["ZIP", "zip-creator zip-extractor zip-viewer zip-editor zip-merge zip-splitter"],
    archives: ["7z, RAR and more", "7z-creator 7z-extractor rar-extractor archive-extractor archive-converter"],
    squeeze: ["Compress", "gzip-compress gzip-decompress tar-extractor"],
    protect: ["Protect", "file-encryptor file-decryptor file-checksum"],
    manage: ["File tools", "file-splitter file-joiner duplicate-file-finder bulk-file-rename file-type-checker file-to-base64"],
  },
  powerpoint: {
    view: ["Present and view", "powerpoint-presenter powerpoint-viewer powerpoint-stats powerpoint-find-replace"],
    turn: ["Convert", "powerpoint-to-text powerpoint-to-markdown powerpoint-to-pdf text-to-powerpoint images-to-powerpoint"],
    edit: ["Combine and edit", "powerpoint-merge powerpoint-split powerpoint-slide-organiser powerpoint-extract-images powerpoint-case-changer"],
    templates: ["Templates", "powerpoint-template-business-pitch powerpoint-template-project-report powerpoint-template-lesson-plan powerpoint-template-portfolio powerpoint-template-meeting-agenda"],
  },
  word: {
    view: ["View and check", "word-viewer word-stats word-find-replace word-compare"],
    turn: ["Convert", "word-to-text word-to-html word-to-markdown text-to-word word-to-pdf markdown-to-word html-to-word"],
    edit: ["Combine and edit", "word-merge word-remove-pages word-case-changer word-extract-images"],

    templates: ["Templates", "word-template-resume word-template-cover-letter word-template-letter word-template-invoice word-template-meeting-minutes word-template-report"],
  },
  excel: {
    edit: ["View, edit and print", "excel-viewer excel-editor excel-case-changer excel-data-cleaner excel-fit-to-a4"],
    turn: ["Convert", "excel-to-csv csv-to-excel excel-to-json json-to-excel excel-to-pdf excel-to-html excel-to-xml excel-to-sql excel-to-markdown xls-to-xlsx"],
    join: ["Combine and split", "merge-excel split-excel"],
    query: ["Power Query and pivot", "excel-pivot-table excel-append excel-merge-tables excel-unpivot excel-group-by excel-filter-clean"],
    templates: ["Templates", "excel-template-invoice excel-template-budget excel-template-attendance excel-template-salary-slip excel-template-stock-list excel-template-sales-report excel-template-todo-list"],
  },
  pdf: {
    pages: ["Pages", "merge-pdf split-pdf remove-pages rotate-pdf reverse-pdf-pages reorder-pdf-pages insert-blank-pages-pdf crop-pdf pdf-page-size-resizer pdf-pages-per-sheet"],
    turn: ["Convert", "jpg-to-pdf pdf-to-jpg pdf-to-text"],
    edit: ["Edit and mark", "pdf-editor number-pages watermark-pdf pdf-header-footer redact-pdf flatten-pdf-forms grayscale-pdf pdf-brightness-contrast compress-pdf"],
    look: ["Check and compare", "compare-pdf pdf-word-counter pdf-metadata-editor"],
  },
  image: {
    turn: ["Convert", "convert-image image-convert-hub png-to-jpg jpg-to-png webp-to-png base64-to-image image-to-base64"],
    size: ["Resize, crop and compress", "resize-image compress-image compress-image-to-size image-cropper passport-photo-resizer social-media-image-cropper circle-crop-image round-image-corners make-image-square image-splitter-grid rotate-image"],
    edit: ["Edit and decorate", "image-editor image-studio remove-image-background-color add-background-to-transparent-image add-watermark-to-image add-border-to-image blur-pixelate-image black-and-white-photo collage-maker meme-maker favicon-generator"],
    look: ["Colours and details", "color-picker-from-image image-color-palette-extractor image-exif-viewer-remover image-print-size-dpi"],
  },
  text: {
    count: ["Count and measure", "word-counter character-counter reading-time syllable-counter letter-frequency-counter word-frequency-counter readability-score-checker text-similarity-checker anagram-checker"],
    clean: ["Clean and change", "case line-tools whitespace-remover find-and-replace remove-html-tags word-wrap-tool text-truncator text-reverser text-repeater text-scrambler text-censor-tool slug-generator html-entity-encoder text-summarizer"],
    fonts: ["Fonts and fancy letters", "fancy-text-generator small-text-generator zalgo-text-generator ascii-art-text-generator"],
    make: ["Make and translate", "lorem-ipsum-generator acronym-generator random-quote-generator passphrase-generator text-to-speech text-to-morse-code nato-phonetic-alphabet pig-latin-translator leetspeak text-emoji-translator"],
  },
  csv: {
    view: ["View and clean", "csv-viewer csv-editor csv-excel-cleaner csv-formatter csv-validator csv-duplicate-remover csv-empty-row-remover csv-filter"],
    turn: ["Convert", "csv-to-json json-to-csv csv-to-xml xml-to-csv csv-to-yaml yaml-to-csv csv-to-sql sql-to-csv csv-to-tsv csv-to-markdown-table"],
  },
  data: {
    turn: ["Convert", "json-xml json-yaml json-toml json-csv json-to-typescript-interface url-encoder"],
    look: ["Check and explore", "json-query json-diff-checker json-schema-generator yaml-formatter jwt-decoder hash-generator regex-tester text-diff"],
  },
  css: {
    looks: ["Looks", "css-gradient box-shadow border-radius css-triangle-generator css-animation-generator color-palette-generator contrast-checker"],
    layout: ["Layout and code", "flexbox-playground css-grid-generator css-clamp css-units css-minifier css-specificity"],
  },
  developer: {
    make: ["Generators", "uuid-generator random-string-generator rsa-key-generator curl-command-generator lorem-json-generator html-table-generator html-boilerplate-generator git-commit-message-generator gitignore-generator http-basic-auth-generator"],
    look: ["Format, decode and look up", "html-minifier-beautifier sql-formatter timestamp character-code-lookup semver-parser base32-encoder-decoder http-method-reference mime-type-lookup env-file"],
  },
  network: {
    check: ["Check your connection", "speed-test my-ip ping-test network-info connection-test user-agent"],
    look: ["Look up", "dns-lookup port-lookup http-status mac-address url-parser"],
    ip: ["IP addresses and subnets", "subnet ip ip-range-cidr ip-in-cidr cidr-merge transfer-time"],
  },
  productivity: {
    timers: ["Timers and clocks", "stopwatch countdown-timer pomodoro-timer world-clock time-tracker timesheet-hours meeting-time-planner"],
    plan: ["Plan and organise", "todo-list habit-tracker notepad kanban-board eisenhower-matrix time-block-planner weekly-time-budget focus-hours long-weekend-planner staff-rota-maker"],
    decide: ["Decide and rank", "decision-wheel decision-matrix rice-score ice-score time-value"],
    projects: ["Projects and meetings", "meeting-cost task-estimate working-days project-deadline sprint-capacity project-progress-forecaster email-time-cost name-badge-maker"],
    words: ["Typing and speaking", "words-per-minute speaking-time"],
  },
  education: {
    print: ["Worksheets and games to print", "maths-worksheet-maker handwriting-sheet-maker word-search-maker bingo-card-maker graph-paper-maker"],
    grades: ["Grades and GPA", "final-grade class-attendance weighted-grade letter-grade grade-curve semester-gpa-planner cumulative-gpa class-rank-percentile test-score-percentage sat-act-score percentile-rank grade-distribution-analyzer exam-difficulty-index multiple-choice-guessing"],
    study: ["Study and homework", "exam-time-per-question spaced-repetition-scheduler study-time-planner pomodoro-study-session homework-time-estimator study-break language-fluency-hours-estimator flashcard-daily-goal vocabulary-quiz-generator credit-hour-study-time semester-weeks-remaining class-schedule-conflict-checker"],
    writing: ["Essays and notes", "word-count-to-pages essay-word-count-planner citation-generator essay-typing-time-estimator lecture-note-taking-speed"],
    subjects: ["Class helpers", "mean-median-mode linear-equation-solver significant-figures matrix-determinant classroom-seating-chart-generator"],
    costs: ["School costs", "student-loan-repayment-estimator scholarship-budget textbook-cost campus-meal-plan-cost"],
  },
  calculators: {
    main: ["Most used", "percentage emi scientific basic age bmi discount tip simple-interest"],
    "home-life": "Home, weather and daily life",
    random: "Pickers and number fun",
  },
  audio: {
    edit: ["Edit and clean", "audio-trimmer audio-joiner silence-remover audio-leveler vocal-remover bleep-censor audio-to-wav-converter audio-speed-changer audio-pitch-changer"],
    fx: ["Effects", "voice-changer slowed-reverb-maker audio-equalizer bass-booster 8d-audio-maker reverb-and-echo"],
    make: ["Record, play and measure", "voice-recorder audio-visualizer tone-generator metronome tap-tempo instrument-tuner note-frequency"],
  },
  video: {
    edit: ["Edit", "video-trimmer video-merger video-crop-resize video-speed-changer rotate-video reverse-video loop-video mute-video compress-video vertical-video-maker"],
    add: ["Add to a video", "add-text-to-video add-subtitles-to-video add-music-to-video add-logo-to-video video-filters"],
    make: ["Record and make", "screen-recorder webcam-recorder photo-slideshow-maker audio-visualizer-video-maker video-collage-maker teleprompter"],
    save: ["Save parts and convert", "video-to-screenshot video-to-gif video-to-audio subtitle-converter"],
  },
  calendars: {
    see: ["Calendars", "calendar hijri-calendar hindu-calendar"],
    days: ["Days and countdowns", "date event-countdown leap-year-checker age-difference days-until-birthday travel-time"],
  },
  physics: {
    motion: "How things move",
    forces: "Forces",
    work: "Work, energy and momentum",
    rotation: "Rotation",
    swings: "Swings and vibrations",
    machines: "Machines and engines",
    flight: "Flight, boats and shooting",
    circuits: "Circuits and resistors",
    electric: "Electric power and wiring",
    capacitors: "Capacitors, coils and filters",
    charge: "Charge and electric fields",
    magnetism: "Magnetism",
    chips: "Diodes, transistors and converters",
    radio: "Radio and signals",
    heat: "Heat and gases",
    air: "Air and weather",
    fluids: "Liquids and flow",
    materials: "Materials and strength",
    waves: "Waves and sound",
    light: "Light and lenses",
    atoms: "Atoms and quantum",
    space: "Space, stars and relativity",
  },
  conversion: {
    length: ["Length", "length resolution paper-size"],
    area: ["Area", "area"],
    volume: ["Volume", "volume cooking"],
    weight: ["Weight", "weight density"],
    substances: "Volume and weight of ingredients and materials",
    temperature: ["Temperature", "temperature"],
    time: ["Time", "time-duration-unit time-zone frequency"],
    speed: ["Speed and flow", "speed flow-rate angular-velocity fuel-economy"],
    pressure: ["Pressure", "pressure"],
    force: ["Force and torque", "force torque"],
    energy: ["Energy", "energy"],
    power: ["Power", "power"],
    data: ["Data", "data-storage data-transfer-rate"],
    angle: ["Angles", "angle"],
    numbers: ["Number systems", "number-base roman-numerals number-to-words metric-prefix conversion-calculator measurement"],
    codes: ["Colours, codes and sizes", "color shoe-size clothing-size unit"],
  },
  chemistry: {
    amounts: ["Moles and amounts", "molar-mass molecular-weight"],
    solutions: "Solutions and concentration",
    acids: ["Acids and bases", "ph"],
    reactions: ["Reactions and atoms", "equation-balancer"],
    energy: "Energy and gases",
  },
  construction: {
    concrete: "Concrete and cement",
    ground: "Ground, gravel and paving",
    walls: "Walls, bricks and paint",
    floors: "Floors, tiles and stairs",
    roof: "Roofs",
    wood: "Wood and boards",
    fence: "Fences and decks",
    strength: "Beams and strength",
    metal: "Metal and pipes",
    services: "Heating, cooling and water",
  },
  food: { baking: "Baking", pizza: "Pizza", coffee: "Coffee and tea", drinks: "Drinks", cooking: "Cooking and conversions", party: "Parties and portions" },
  pets: {
    "puppies-and-dogs": "Puppies and dogs",
    cats: "Cats",
    "any-pet": ["Any pet", "pet-age pet-feeding"],
    "small-pets": "Rabbits, hamsters and other small pets",
    "birds-and-reptiles": "Birds, hens and reptiles",
    aquariums: "Fish and aquariums",
    horses: "Horses",
  },
  "civil-engineering": { "beams": "Beams", "concrete": "Concrete", "steel": "Steel", "soil": "Soil", "roads": "Roads", "loads": "Loads" },
  "electrical-engineering": { "wire-gauges": "Wire gauges", "motors": "Motors", "transformers": "Transformers", "wiring": "Wiring", "power": "Power", "solar": "Solar" },
  "radio-and-telecom": { "antennas": "Antennas", "links": "Links" },
  "heating-and-cooling": { "loads": "Loads", "air": "Air" },
  "water-and-plumbing": { "pipes": "Pipes", "treatment": "Treatment", "rivers": "Rivers" },
  "mechanical-engineering": { "gears": "Gears", "drives": "Drives", "bearings": "Bearings", "springs": "Springs", "shafts": "Shafts", "fasteners": "Fasteners", "vibration": "Vibration", "strength": "Strength", "power": "Power" },
  "manufacturing": { "machining": "Machining", "forming": "Forming", "joining": "Joining", "casting": "Casting" },
  "3d-printing": { prints: "3D prints" },
  "quality-and-logistics": { "quality": "Quality", "logistics": "Logistics" },
  "chemical-engineering": { "process": "Process" },
  "aviation": { "flight": "Flight" },
  "boating-and-marine": { "boats": "Boats" },
  "surveying-and-maps": { "land": "Land" },
  "sewing-and-knitting": { "sewing": "Sewing", "knitting-and-crochet": "Knitting and crochet" },
  "woodworking": { "lumber-sizes": "Lumber sizes", "wood": "Wood" },
  "crafts": { "candles-and-soap": "Candles and soap", "resin-and-clay": "Resin and clay", "beads-and-paper": "Beads and paper" },
  "home-repair": { "rooms-and-walls": "Rooms and walls", "fixing": "Fixing", "furniture-and-space": "Furniture and space" },
  "clothing-sizes": { "clothes": "Clothes" },
  "gardening": { "vegetables-and-herbs": "Vegetables and herbs", "soil-and-beds": "Soil and beds", "water-and-light": "Water and light", "lawn-and-trees": "Lawn and trees" },
  "farming": { "seeds-and-planting": "Seeds and planting", "spray-and-feed": "Spray and feed", "water": "Water", "harvest": "Harvest", "machines": "Machines" },
  "kitchen-measures": { "flour-and-baking": "Flour and baking", "sugar": "Sugar", "butter-and-oil": "Butter and oil", "milk-and-cheese": "Milk and cheese", "grains-and-beans": "Grains and beans", "nuts-and-seeds": "Nuts and seeds", "fruit-and-vegetables": "Fruit and vegetables", "sauces-and-salt": "Sauces and salt" },
  "lab-results": { "units": "Units", "blood": "Blood" },
  "medical-scores": { "heart": "Heart", "lungs": "Lungs", "brain": "Brain", "stomach": "Stomach", "infection": "Infection", "bones": "Bones", "kidneys": "Kidneys", "kids": "Kids", "women": "Women", "cancer": "Cancer" },
  "nursing": { "drips": "Drips", "checks": "Checks" },
  "eyes-and-teeth": { "eyes": "Eyes", "teeth": "Teeth" },
  "fitness": { "strength": "Strength", "running": "Running", "body": "Body" },
  "vets": { "dose": "Dose" },
  "property-investing": { "rentals": "Rentals" },
  "insurance": { "cover": "Cover" },
  "small-business": { "start": "Start" },
  "hr-and-payroll": { "pay": "Pay" },
  "personal-money": { "plans": "Plans" },
  "trading": { "trades": "Trades" },
  "sales-tax-and-vat": { "united-states": "United States", "europe": "Europe", "other-countries": "Other countries", "canada": "Canada" },
  "time-zones": { "north-america": "Within North America", "from-us-time": "From US time", "from-gmt-and-uk-time": "From GMT and UK time", "from-europe-time": "From Europe time", "from-asia-time": "From Asia time", "from-pacific-time": "From Australia and Pacific time" },
  "science-units": { "flow": "Flow", "density": "Density", "electricity": "Electricity", "radiation": "Radiation", "light": "Light", "fluids": "Fluids", "amounts": "Amounts", "heat": "Heat", "motion": "Motion" },
  "astronomy": { "telescopes": "Telescopes", "stars": "Stars", "sun-and-moon": "Sun and moon", "spaceflight": "Spaceflight" },
  "weather": { "how-it-feels": "How it feels", "rain-and-snow": "Rain and snow", "wind-and-storms": "Wind and storms" },
  "earth-science": { "earthquakes": "Earthquakes", "rocks-and-land": "Rocks and land", "oceans": "Oceans" },
  "food-calories": { "fruit": "Fruit", "vegetables": "Vegetables", "bread-rice-and-pasta": "Bread, rice and pasta", "meat-fish-and-eggs": "Meat, fish and eggs", "beans-nuts-and-seeds": "Beans, nuts and seeds", "milk-and-cheese": "Milk and cheese", "snacks-and-sweets": "Snacks, sweets and meals", "drinks-and-sauces": "Drinks and sauces" },
  "calories-burned": { "at-home": "At home and in the garden", "gym": "Gym and classes", "sports-and-games": "Sports and games", "outdoors": "Outdoors, water and snow", "running-swimming-and-cycling": "Running, swimming and cycling", "dance": "Dance" },
  "molar-masses": { "acids-and-bases": "Acids and bases", "salts": "Salts", "gases-and-oxides": "Gases and oxides", "fuels-and-solvents": "Fuels and solvents", "food-body-and-medicine": "Food, body and medicine" },
  "material-weights": { "metals": "Metals", "woods": "Woods", "stone-and-glass": "Stone, glass and ceramic", "plastics-and-more": "Plastics, rubber and foam", "liquids": "Liquids", "loose-materials": "Loose materials" },
  "appliance-costs": { "kitchen": "Kitchen", "laundry-and-cleaning": "Laundry and cleaning", "heating-and-cooling": "Heating and cooling", "screens-and-office": "Screens and office", "personal-outdoor-and-lights": "Personal, outdoor and lights" },
  "radioactive-isotopes": { "used-in-medicine": "Used in medicine", "found-in-nature": "Found in nature", "made-in-reactors": "Made in reactors and industry" },
  "material-properties": { "expansion": "Heat expansion", "heating": "Heat to warm a material", "light": "Light in a material", "sound": "Sound in a material", "resistance": "Wire resistance" },
  "countdowns": { "holidays": "Holidays and special days", "months-and-seasons": "Months and seasons" },
  ecology: { "food-carbon": "Carbon footprint of food", "water-footprint": "Water footprint", footprint: "Carbon and waste", energy: "Clean energy", water: "Water", nature: "Nature" },
  sports: { fixtures: ["Fixtures", "round-robin-schedule-maker"], running: "Running", cycling: "Cycling", triathlon: "Swimming and triathlon", strength: "Strength", heart: "Heart rate and fitness", calories: "Calories burned", outdoor: "Outdoor and water sports", stats: "Scores and statistics" },
  everyday: { time: "Time", dates: ["Dates, trips and countdowns", "schengen-90-180 packing-list-maker"], age: "Age and birthdays", home: ["Home", "chore-rota-maker online-ruler"], shopping: "Shopping and prices", sizes: "Clothes and body sizes", sewing: "Sewing and crafts", reading: "Reading, screens and tests", work: "Work and shipping", fun: ["Seasons, nature and fun", "secret-santa-generator raffle-ticket-maker family-relationship-finder"] },
  health: {
    body: ["Body measurements", "blood-pressure-category-checker"],
    nutrition: "Food and energy",
    fitness: "Fitness",
    sleep: "Sleep",
    pregnancy: "Pregnancy and cycle",
    babies: "Babies",
    children: "Children",
    heart: "Heart scores",
    circulation: "Blood pressure and the heart",
    lungs: "Lung and clot scores",
    breathing: "Breathing and oxygen",
    brain: "Mind, nerves and habits",
    blood: "Blood tests",
    sugar: "Blood sugar",
    fats: "Cholesterol",
    salts: "Salts and fluids",
    kidneys: "Kidneys, bladder and hormones",
    digestion: "Liver and digestion",
    conditions: "Skin, joints and other conditions",
    emergency: "Emergency and intensive care",
    care: "Care and recovery",
    medicine: "Medicine, drips and scans",
    studies: "Vaccines and health studies",
    safety: "Safety",
  },
  gaming: { setup: "Screen, mouse and PC", "network-storage": "Downloads, data and storage", play: "Play and progress", worlds: "Building, worlds and shooters", tabletop: "Dice, cards and tabletop", spend: "Game costs" },
  biology: { dogs: "Dogs", cats: "Cats", animals: "Farm animals and other pets", garden: "Garden and lawn", crops: "Crops, trees and wood", genetics: ["DNA and genetics", "dna-sequence-tool punnett-square"], lab: "Lab and cells" },
  math: {
    arithmetic: ["Arithmetic and rounding", "average rounding factorial big-number long-division half-life"],
    percent: ["Percentages", "percentage-change percent-error"],
    fractions: ["Fractions, ratios and factors", "fraction ratio gcf-lcm lcm gcf factor common-factor prime-checker"],
    roots: ["Powers, roots and logarithms", "exponent root log"],
    notation: ["Number formats", "scientific-notation"],
    binary: ["Binary, hex and other bases", "binary hex"],
    sequences: ["Sequences", "number-sequence"],
    sets: "Sets, logic and functions",
    equations: ["Equations and algebra", "quadratic-equation-solver"],
    coordinates: ["Lines and coordinates", "slope distance"],
    trigonometry: "Trigonometry",
    triangles: ["Triangles", "pythagorean triangle-area right-triangle"],
    angles: "Angles",
    circles: ["Circles", "circle"],
    quads: "Squares, rectangles and other four-sided shapes",
    polygons: ["Polygons and areas", "area"],
    solids: ["Solids: volume and surface", "volume surface-area"],
    conics: "Parabolas, ellipses and hyperbolas",
    complex: "Complex numbers",
    vectors: "Vectors",
    matrices: ["Matrices", "matrix"],
    calculus: "Calculus",
    numerical: "Estimates and errors",
    theory: "Primes and number theory",
    counting: "Counting and combinations",
    puzzles: "Puzzles and famous problems",
  },
  statistics: {
    describe: ["Averages and spread", "standard-deviation statistics z-score"],
    tests: ["Tests and sample sizes", "p-value sample-size"],
    relation: ["Correlation and regression", "regression-forecast-analyzer"],
    errors: "Errors and uncertainty",
    probability: "Probability and paradoxes",
    odds: "Odds and counting",
    distributions: "Distributions and plots",
  },
  finance: {
    homes: ["Homes and mortgages", "rent-receipt-generator mortgage amortization mortgage-calculator-uk mortgage-amortization mortgage-payoff canadian-mortgage fha-loan va-mortgage home-equity-loan heloc house-affordability down-payment refinance rent rent-vs-buy real-estate rental-property"],
    loans: ["Loans, cars and cards", "auto-lease lease cash-back-or-low-interest"],
    saving: ["Saving and retirement", "savings-goal compound-interest interest finance present-value future-value retirement 401k roth-ira ira rmd pension social-security annuity annuity-payout cd monte-carlo-retirement-simulator college-cost inflation budget"],
    stocks: ["Investing and shares", "investment cagr average-return mutual-fund sip roi"],
    options: ["Bonds, options and currency", "bond currency"],
    metals: "Gold, silver and coins",
    pay: ["Pay and work", "salary take-home-paycheck"],
    tax: "Tax",
    profit: ["Prices, costs and profit", "margin commission depreciation group-expense-settler"],
    growth: "Growth, customers and marketing",
    ratios: "Company ratios",
    value: ["Company value and cash flow", "irr payback-period"],
    stock: "Stock, projects and safety",
    economy: "Economics",
  },
  photography: { "print-sizes": "Paper and photo sizes", "tv-sizes": "TV and monitor sizes", camera: "Cameras and lenses", screens: "Screens and picture sizes", video: "Video and 3D" },
  electronics: { circuits: "Circuits and signals", boards: "Circuit boards and batteries", networks: "Networks and computers", codes: "Codes and bits" },
  music: { theory: "Notes, chords and rhythm", play: ["Instruments", "*"] },
};

const short = (id) => id.replace(/-(calculator|converter)$/, "");

/** The headings of a category with their tools in A to Z order. A category without headings gives one list with no name. */
export function headingsIn(cat, off = []) {
  // Tools made by kits are already in order of size; the rest are listed by name.
  const tools = allToolsIn(cat).filter((t) => !off.includes(t.id)).sort((a, b) => (a.kit && b.kit ? 0 : a.name.localeCompare(b.name, "en")));
  const rows = HEADINGS[cat] ? Object.entries(HEADINGS[cat]).map(([id, v]) => ({ id, label: [v].flat()[0], ids: [v].flat()[1] || "" })) : [...subsIn(cat), ...kitHeadings(cat)].map((x) => ({ id: x.id, label: x.label, ids: "" }));
  // Which heading each tool belongs to is worked out once per tool. Walking the whole list once per heading instead
  // would mean 274,000 steps for the world clock, which has 12,464 tools under 22 headings, and a Worker has only a
  // few hundred milliseconds to answer. A tool goes under the first heading that claims it, so the lowest row wins.
  const byName = new Map(); // a tool a heading asks for by name -> the first heading that asks
  const bySub = new Map();  // a heading id, for the tools whose own `sub` names it
  let star = Infinity;      // the first heading that takes everything with no `sub` of its own
  rows.forEach(({ id, ids }, i) => {
    if (!bySub.has(id)) bySub.set(id, i);
    if (ids === "*") star = Math.min(star, i);
    else for (const name of ids.split(" ")) if (name && !byName.has(name)) byName.set(name, i);
  });
  const at = (t) => Math.min(
    byName.get(short(t.id)) ?? Infinity,
    byName.get(t.id) ?? Infinity,
    t.sub ? bySub.get(t.sub) ?? Infinity : star,
  );
  const mine = rows.map(({ id, label }) => ({ id, label, tools: [] })), left = [];
  for (const t of tools) { const i = at(t); if (i === Infinity) left.push(t); else mine[i].tools.push(t); }
  const groups = mine.filter((g) => g.tools.length);
  if (left.length) groups.push({ id: "more", label: groups.length ? "More" : "", tools: left });
  return groups;
}

// How many tools one page of a kind shows. A kind can hold twelve thousand of them, and a Worker has a few hundred
// milliseconds of processor time to draw a page, so the rest wait on pages of their own. Twenty kinds are over this
// line; the other hundred and sixty never show a pager.
export const PER_PAGE = 600;

/** How many pages a kind of `n` tools needs. */
export const pageCount = (n) => Math.max(1, Math.ceil(n / PER_PAGE));

/** The page `at` of `pages`, as a number between 1 and `pages`, from whatever ?page= held. */
export const pageAt = (page, pages) => Math.min(Math.max(1, Math.floor(Number(page)) || 1), pages);

/**
 * The headings that fall inside one page, each cut down to the tools on it. Headings carry on across a page break, so
 * a heading can appear at the foot of one page and the head of the next.
 */
export function headingsOnPage(groups, from, to) {
  const out = [];
  let seen = 0;
  for (const g of groups) {
    const start = seen, end = seen + g.tools.length;
    seen = end;
    if (end <= from || start >= to) continue;
    out.push({ ...g, tools: g.tools.slice(Math.max(0, from - start), Math.min(g.tools.length, to - start)) });
  }
  return out;
}
