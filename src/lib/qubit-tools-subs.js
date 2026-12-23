// The headings on a category page (/qubittools/physics). One line per heading, in the order they are shown:
//   id: "Heading"                        the tools whose own `sub` is that id
//   id: ["Heading", "one-tool other"]    those, plus the tools named here (without -calculator or -converter)
// A tool that is under no heading goes last, under "More". tests/qubit-more.test.js checks that every id exists.
import { subsIn } from "./qubit-tools.js";
import { allToolsIn } from "./qubit-tools-all.js";

export const HEADINGS = {
  pdf: {
    pages: ["Pages", "merge-pdf split-pdf remove-pages rotate-pdf reverse-pdf-pages reorder-pdf-pages insert-blank-pages-pdf crop-pdf pdf-page-size-resizer pdf-pages-per-sheet"],
    turn: ["Convert", "jpg-to-pdf pdf-to-jpg pdf-to-text"],
    edit: ["Edit and mark", "number-pages watermark-pdf pdf-header-footer redact-pdf flatten-pdf-forms grayscale-pdf pdf-brightness-contrast compress-pdf"],
    look: ["Check and compare", "compare-pdf pdf-word-counter pdf-metadata-editor"],
  },
  image: {
    turn: ["Convert", "convert-image image-convert-hub png-to-jpg jpg-to-png webp-to-png base64-to-image image-to-base64"],
    size: ["Resize, crop and compress", "resize-image compress-image compress-image-to-size image-cropper passport-photo-resizer social-media-image-cropper circle-crop-image round-image-corners make-image-square image-splitter-grid rotate-image"],
    edit: ["Edit and decorate", "image-studio remove-image-background-color add-background-to-transparent-image add-watermark-to-image add-border-to-image blur-pixelate-image black-and-white-photo collage-maker meme-maker favicon-generator"],
    look: ["Colours and details", "color-picker-from-image image-color-palette-extractor image-exif-viewer-remover image-print-size-dpi"],
  },
  text: {
    count: ["Count and measure", "word-counter character-counter reading-time syllable-counter letter-frequency-counter word-frequency-counter keyword-density-checker readability-score-checker text-similarity-checker anagram-checker"],
    clean: ["Clean and change", "case line-tools whitespace-remover find-and-replace remove-html-tags word-wrap-tool text-truncator text-reverser text-repeater text-scrambler text-censor-tool slug-generator html-entity-encoder text-summarizer"],
    fonts: ["Fonts and fancy letters", "fancy-text-generator small-text-generator zalgo-text-generator ascii-art-text-generator"],
    make: ["Make and translate", "lorem-ipsum-generator acronym-generator random-quote-generator passphrase-generator text-to-speech text-to-morse-code nato-phonetic-alphabet pig-latin-translator leetspeak text-emoji-translator"],
  },
  csv: {
    view: ["View and clean", "csv-viewer csv-editor csv-formatter csv-validator csv-duplicate-remover csv-empty-row-remover csv-filter"],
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
    plan: ["Plan and organise", "todo-list habit-tracker notepad kanban-board eisenhower-matrix time-block-planner weekly-time-budget focus-hours"],
    decide: ["Decide and rank", "decision-wheel decision-matrix rice-score ice-score time-value"],
    projects: ["Projects and meetings", "meeting-cost task-estimate working-days project-deadline sprint-capacity project-progress-forecaster email-time-cost"],
    words: ["Typing and speaking", "words-per-minute speaking-time"],
  },
  education: {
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
    make: ["Record and make", "screen-recorder webcam-recorder photo-slideshow-maker audio-visualizer-video-maker video-collage-maker"],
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
    pressure: ["Pressure and force", "pressure force torque"],
    energy: ["Energy and power", "energy power"],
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
  ecology: { footprint: "Carbon and waste", energy: "Clean energy", water: "Water", nature: "Nature" },
  sports: { running: "Running", cycling: "Cycling", triathlon: "Swimming and triathlon", strength: "Strength", heart: "Heart rate and fitness", calories: "Calories burned", outdoor: "Outdoor and water sports", stats: "Scores and statistics" },
  everyday: { time: "Time", dates: "Dates and countdowns", age: "Age and birthdays", home: "Home", shopping: "Shopping and prices", sizes: "Clothes and body sizes", sewing: "Sewing and crafts", reading: "Reading, screens and tests", work: "Work and shipping", fun: "Seasons, nature and fun" },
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
    homes: ["Homes and mortgages", "mortgage amortization mortgage-calculator-uk mortgage-amortization mortgage-payoff canadian-mortgage fha-loan va-mortgage home-equity-loan heloc house-affordability down-payment refinance rent rent-vs-buy real-estate rental-property"],
    loans: ["Loans, cars and cards", "auto-lease lease cash-back-or-low-interest"],
    saving: ["Saving and retirement", "savings-goal compound-interest interest finance present-value future-value retirement 401k roth-ira ira rmd pension social-security annuity annuity-payout cd monte-carlo-retirement-simulator college-cost inflation budget"],
    stocks: ["Investing and shares", "investment cagr average-return mutual-fund sip roi"],
    options: ["Bonds, options and currency", "bond currency"],
    metals: "Gold, silver and coins",
    pay: ["Pay and work", "salary take-home-paycheck"],
    tax: "Tax",
    profit: ["Prices, costs and profit", "margin commission depreciation"],
    growth: "Growth, customers and marketing",
    ratios: "Company ratios",
    value: ["Company value and cash flow", "irr payback-period"],
    stock: "Stock, projects and safety",
    economy: "Economics",
  },
  photography: { camera: "Cameras and lenses", screens: "Screens and picture sizes", video: "Video and 3D" },
  electronics: { boards: "Circuit boards and batteries", networks: "Networks and computers", codes: "Codes and bits" },
  music: { theory: "Notes, chords and rhythm", play: ["Instruments", "*"] },
};

const short = (id) => id.replace(/-(calculator|converter)$/, "");

/** The headings of a category with their tools in A to Z order. A category without headings gives one list with no name. */
export function headingsIn(cat, off = []) {
  const tools = allToolsIn(cat).filter((t) => !off.includes(t.id)).sort((a, b) => a.name.localeCompare(b.name, "en"));
  const rows = HEADINGS[cat] ? Object.entries(HEADINGS[cat]).map(([id, v]) => ({ id, label: [v].flat()[0], ids: [v].flat()[1] || "" })) : subsIn(cat).map((x) => ({ id: x.id, label: x.label, ids: "" }));
  const left = new Set(tools);
  const groups = rows.map(({ id, label, ids }) => {
    const named = new Set(ids.split(" "));
    const mine = tools.filter((t) => left.has(t) && (named.size && named.has(short(t.id)) || named.has(t.id) || t.sub === id || (ids === "*" && !t.sub)));
    mine.forEach((t) => left.delete(t));
    return { id, label, tools: mine };
  }).filter((g) => g.tools.length);
  if (left.size) groups.push({ id: "more", label: groups.length ? "More" : "", tools: [...left] });
  return groups;
}
