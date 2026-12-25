// Generators: random picks from lists, made-up test data, background patterns and retail barcodes.
import { range, rows } from "./make.js";

// what is picked | the choices
export const PICKS = rows(`
animal|Lion,Tiger,Elephant,Giraffe,Zebra,Monkey,Panda,Koala,Kangaroo,Dolphin,Whale,Shark,Eagle,Owl,Penguin,Peacock,Fox,Wolf,Bear,Deer,Rabbit,Horse,Camel,Otter,Crocodile,Turtle,Frog,Octopus,Butterfly,Hedgehog
bird|Sparrow,Crow,Pigeon,Parrot,Peacock,Eagle,Hawk,Owl,Kingfisher,Woodpecker,Swan,Duck,Flamingo,Pelican,Penguin,Ostrich,Hummingbird,Myna,Cuckoo,Heron
fruit|Apple,Banana,Mango,Orange,Grapes,Pineapple,Papaya,Guava,Watermelon,Strawberry,Cherry,Peach,Pear,Plum,Kiwi,Pomegranate,Lychee,Fig,Coconut,Apricot
vegetable|Potato,Tomato,Onion,Carrot,Spinach,Cauliflower,Cabbage,Brinjal,Okra,Peas,Capsicum,Cucumber,Pumpkin,Radish,Beetroot,Broccoli,Beans,Garlic,Ginger,Mushroom
dish|Biryani,Masala dosa,Pizza,Pasta,Sushi,Tacos,Ramen,Paneer butter masala,Fried rice,Burger,Falafel,Pad thai,Risotto,Chole bhature,Dumplings,Paella,Kebab,Soup and bread,Salad bowl,Khichdi
country|India,Japan,France,Brazil,Canada,Egypt,Kenya,Italy,Spain,Mexico,Australia,Norway,Peru,Thailand,Vietnam,Greece,Turkey,Nepal,Morocco,Chile,Portugal,Iceland,Argentina,Indonesia,Germany
city|Mumbai,Delhi,Tokyo,Paris,London,New York,Cairo,Istanbul,Rome,Sydney,Toronto,Dubai,Singapore,Bangkok,Seoul,Nairobi,Lisbon,Prague,Jaipur,Kyoto,Vienna,Amsterdam,Cape Town,Lima,Hanoi
colour|Red,Orange,Yellow,Green,Blue,Indigo,Violet,Pink,Brown,Black,White,Grey,Turquoise,Maroon,Gold,Silver,Teal,Coral,Lavender,Olive
sport|Cricket,Football,Hockey,Badminton,Tennis,Table tennis,Basketball,Volleyball,Kabaddi,Chess,Swimming,Athletics,Boxing,Wrestling,Archery,Golf,Rugby,Baseball,Cycling,Squash
hobby|Reading,Gardening,Painting,Photography,Cooking,Hiking,Cycling,Knitting,Chess,Birdwatching,Journaling,Origami,Dancing,Singing,Woodwork,Astronomy,Coding,Pottery,Swimming,Learning a language
film genre|Action,Comedy,Drama,Thriller,Horror,Romance,Science fiction,Fantasy,Animation,Documentary,Mystery,Adventure,Biography,Musical,Western,Crime
school subject|Mathematics,Physics,Chemistry,Biology,History,Geography,English,Hindi,Computer science,Economics,Art,Music,Physical education,Civics,Accountancy,Sanskrit
boy name|Aarav,Vivaan,Aditya,Arjun,Kabir,Rohan,Ishaan,Ayaan,Liam,Noah,Oliver,Elijah,Lucas,Ethan,Omar,Yusuf,Kenji,Mateo,Leo,Hugo,Arthur,Dev,Nikhil,Samar,Vihaan
girl name|Aadhya,Ananya,Diya,Isha,Kavya,Meera,Saanvi,Zara,Olivia,Emma,Ava,Sophia,Mia,Amelia,Fatima,Aisha,Sakura,Lucia,Elena,Chloe,Riya,Tara,Nisha,Ira,Anika
surname|Sharma,Verma,Patel,Singh,Kumar,Gupta,Reddy,Nair,Iyer,Das,Khan,Smith,Johnson,Brown,Garcia,Martin,Müller,Rossi,Tanaka,Silva,Chen,Wang,Kim,Nguyen,Haddad
pet name|Bruno,Coco,Max,Bella,Luna,Charlie,Milo,Simba,Oreo,Tiger,Sheru,Moti,Daisy,Rocky,Ginger,Pepper,Buddy,Loki,Nala,Biscuit
superpower|Flight,Invisibility,Time travel,Telepathy,Super strength,Super speed,Healing,Weather control,Teleportation,Shape shifting,Talking to animals,Breathing underwater,X-ray vision,Freezing things,Perfect memory,Controlling plants
team name|Night Owls,Code Warriors,Blue Falcons,Quiet Storm,The Outliers,Rocket Squad,Iron Lions,Silver Sharks,Bright Sparks,Thunder Hawks,The Pathfinders,Red Pandas,Quantum Leap,Summit Seekers,Wild Cards,The Navigators
yes or no|Yes,No
truth question|What is a fear you have never told anyone?,What was your most embarrassing moment?,Who do you admire most and why?,What is one thing you would change about yourself?,What is the last lie you told?,What is your happiest childhood memory?,What do you pretend to understand?,What is a habit you want to stop?,Which compliment do you still remember?,What would you do with one free year?
dare|Sing the chorus of your favourite song,Do ten jumping jacks,Speak in rhyme for one minute,Draw a cat with your eyes closed,Imitate a news reader,Hold a tree pose for thirty seconds,Say the alphabet backwards,Tell a joke without laughing,Dance with no music for twenty seconds,Give everyone here a compliment
writing prompt|A letter arrives twenty years late,The last library on Earth,A town where nobody can lie,You wake up able to hear plants,A map that changes overnight,The robot that wanted a birthday,A door appears in your kitchen wall,Two strangers share one umbrella,The day the clocks ran backwards,A recipe that brings back memories
drawing prompt|A house on a turtle's back,Your breakfast as a landscape,A robot gardener,A city in a teacup,An animal that does not exist,Your shoes,A lighthouse in a desert,A dragon reading a book,The view from your window,A clock made of fruit
icebreaker question|What was your first job?,What food could you eat every day?,What skill would you love to have?,What is the best advice you got?,Where would you travel tomorrow?,What song do you never skip?,What did you want to be as a child?,What small thing made you happy this week?,Are you a morning or night person?,What book or film do you recommend?
exercise|Push-ups,Squats,Lunges,Plank,Jumping jacks,Burpees,Mountain climbers,Sit-ups,High knees,Glute bridge,Wall sit,Skipping,Arm circles,Leg raises,Side plank,Step-ups
chore|Wash the dishes,Sweep the floor,Water the plants,Take out the rubbish,Fold the laundry,Clean the bathroom,Make the beds,Dust the shelves,Cook dinner,Buy groceries,Wipe the table,Feed the pet
dinner idea|Vegetable pulao,Dal and rice,Stir-fried noodles,Stuffed paratha,Tomato pasta,Omelette and toast,Vegetable soup,Grilled sandwich,Curd rice,Fried rice,Rajma chawal,Upma
`).map(([what, list]) => ({ what, list: list.split(",") }));

// id | name of the field
export const FIELDS = rows(`
full-name|Full name
first-name|First name
email|Email address (example.com)
username|Username
phone|Phone number (fictional)
address|Street address
city|City
country|Country
company|Company name
job-title|Job title
date|Date
time|Time
datetime|ISO date and time
birthday|Date of birth
integer|Whole number
decimal|Decimal number
price|Price
boolean|True or false
colour|Hex colour
ipv4|IPv4 address (documentation range)
ipv6|IPv6 address (documentation range)
mac|MAC address
url|Web address (example.com)
domain|Domain name (.example)
uuid|UUID version 4
sku|Product SKU
order-id|Order ID
invoice-number|Invoice number
latitude|Latitude
longitude|Longitude
percentage|Percentage
word|Word
sentence|Sentence
paragraph|Paragraph
zip|Postal code
otp|Six-digit code
`).map(([id, name]) => ({ id, name }));
const WORDS = "amber river stone cloud maple quiet bright paper garden signal window copper orbit meadow pixel harbour lantern summit willow ember".split(" ");
const list = (what) => PICKS.find((p) => p.what === what).list;
/** One made-up value. `r(lo, hi)` gives a whole number; nothing here belongs to a real person. */
export function fake(id, r) {
  const one = (l) => l[r(0, l.length - 1)], name = () => one([...list("boy name"), ...list("girl name")]), pad = (n, w = 2) => String(n).padStart(w, "0"), hex = (n) => range(1, n).map(() => "0123456789abcdef"[r(0, 15)]).join(""), day = (from, to) => `${r(from, to)}-${pad(r(1, 12))}-${pad(r(1, 28))}`, sentence = () => { const s = range(1, r(6, 11)).map(() => one(WORDS)).join(" "); return `${s[0].toUpperCase()}${s.slice(1)}.`; };
  return ({
    "full-name": () => `${name()} ${one(list("surname"))}`, "first-name": name, email: () => `${name().toLowerCase()}.${r(1, 999)}@example.com`, username: () => `${one(WORDS)}_${one(WORDS)}${r(1, 99)}`,
    phone: () => `+1-202-555-01${pad(r(0, 99))}`, address: () => `${r(1, 999)} ${one(["Lake", "Park", "Hill", "Station", "Market", "Temple", "Garden", "River"])} ${one(["Road", "Street", "Lane", "Avenue"])}`,
    city: () => one(list("city")), country: () => one(list("country")), company: () => `${one(["Blue", "North", "Bright", "Green", "Silver", "Prime"])} ${one(["Peak", "Leaf", "Wave", "Forge", "Bridge", "Nest"])} ${one(["Labs", "Traders", "Works", "Studio", "Foods"])}`,
    "job-title": () => `${one(["Junior", "Senior", "Lead", "Associate"])} ${one(["Engineer", "Designer", "Analyst", "Accountant", "Teacher", "Manager"])}`,
    date: () => day(2020, 2030), time: () => `${pad(r(0, 23))}:${pad(r(0, 59))}`, datetime: () => `${day(2020, 2030)}T${pad(r(0, 23))}:${pad(r(0, 59))}:${pad(r(0, 59))}Z`, birthday: () => day(1950, 2012),
    integer: () => String(r(0, 100000)), decimal: () => (r(0, 1000000) / 1000).toFixed(3), price: () => (r(99, 999999) / 100).toFixed(2), boolean: () => (r(0, 1) ? "true" : "false"), colour: () => `#${hex(6)}`,
    ipv4: () => `${one(["192.0.2", "198.51.100", "203.0.113"])}.${r(1, 254)}`, ipv6: () => `2001:db8:${hex(4)}:${hex(4)}::${hex(4)}`, mac: () => [`02`, ...range(1, 5).map(() => hex(2))].join(":"),
    url: () => `https://www.example.com/${one(WORDS)}/${one(WORDS)}`, domain: () => `${one(WORDS)}-${one(WORDS)}.example`, uuid: () => `${hex(8)}-${hex(4)}-4${hex(3)}-${"89ab"[r(0, 3)]}${hex(3)}-${hex(12)}`,
    sku: () => `${one(["TS", "MG", "BK", "EL", "HM"])}-${r(1000, 9999)}-${one(["RED", "BLU", "GRN", "BLK"])}`, "order-id": () => `ORD-${r(2024, 2030)}-${pad(r(1, 999999), 6)}`, "invoice-number": () => `INV/${r(2024, 2030)}/${pad(r(1, 9999), 4)}`,
    latitude: () => ((r(-900000, 900000)) / 10000).toFixed(4), longitude: () => ((r(-1800000, 1800000)) / 10000).toFixed(4), percentage: () => `${(r(0, 1000) / 10).toFixed(1)}%`,
    word: () => one(WORDS), sentence, paragraph: () => range(1, r(3, 5)).map(sentence).join(" "), zip: () => String(r(10000, 99999)), otp: () => pad(r(0, 999999), 6),
  }[id] || (() => ""))();
}

export const PATTERNS = "stripes diagonal polka checks grid zigzag waves triangles hexagons circles crosses diamonds scales bricks stars confetti rings dashes arrows herringbone".split(" ");
/** A tile that repeats. Returns the inside of an SVG and its size. */
export function tile(kind, size, fg) {
  const s = size, h = s / 2, q = s / 4, w = Math.max(1, s / 10), path = (d, fill) => `<path d="${d}" ${fill ? `fill="${fg}"` : `fill="none" stroke="${fg}" stroke-width="${w}"`}/>`, dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fg}"/>`, box = (x, y, a, b) => `<rect x="${x}" y="${y}" width="${a}" height="${b}" fill="${fg}"/>`;
  const art = {
    stripes: box(0, 0, h, s), diagonal: path(`M0 ${s} L${s} 0 M${-q} ${q} L${q} ${-q} M${3 * q} ${s + q} L${s + q} ${3 * q}`), polka: dot(q, q, s / 7) + dot(3 * q, 3 * q, s / 7), checks: box(0, 0, h, h) + box(h, h, h, h),
    grid: path(`M0 0 H${s} M0 0 V${s}`), zigzag: path(`M0 ${3 * q} L${h} ${q} L${s} ${3 * q}`), waves: path(`M0 ${h} Q${q} ${q} ${h} ${h} T${s} ${h}`), triangles: path(`M${q} ${3 * q} L${h} ${q} L${3 * q} ${3 * q} Z`, true),
    hexagons: path(`M${q} ${s * 0.07} H${3 * q} L${s} ${h} L${3 * q} ${s * 0.93} H${q} L0 ${h} Z`), circles: `<circle cx="${h}" cy="${h}" r="${s * 0.35}" fill="none" stroke="${fg}" stroke-width="${w}"/>`, crosses: path(`M${h} ${q} V${3 * q} M${q} ${h} H${3 * q}`),
    diamonds: path(`M${h} ${s * 0.1} L${s * 0.8} ${h} L${h} ${s * 0.9} L${s * 0.2} ${h} Z`, true), scales: path(`M0 ${h} A${h} ${h} 0 0 0 ${s} ${h} M${-h} ${s} A${h} ${h} 0 0 0 ${h} ${s} A${h} ${h} 0 0 0 ${s + h} ${s}`), bricks: path(`M0 0 H${s} M0 ${h} H${s} M${q} 0 V${h} M${3 * q} ${h} V${s}`),
    stars: path(`M${h} ${s * 0.15} L${s * 0.59} ${s * 0.39} L${s * 0.85} ${s * 0.4} L${s * 0.64} ${s * 0.57} L${s * 0.72} ${s * 0.82} L${h} ${s * 0.68} L${s * 0.28} ${s * 0.82} L${s * 0.36} ${s * 0.57} L${s * 0.15} ${s * 0.4} L${s * 0.41} ${s * 0.39} Z`, true),
    confetti: path(`M${s * 0.1} ${s * 0.2} l${s * 0.18} ${s * 0.06} M${s * 0.6} ${s * 0.15} l${-s * 0.05} ${s * 0.2} M${s * 0.3} ${s * 0.65} l${s * 0.12} ${s * 0.15} M${s * 0.75} ${s * 0.6} l${s * 0.17} ${-s * 0.04}`), rings: `<circle cx="0" cy="0" r="${h * 0.8}" fill="none" stroke="${fg}" stroke-width="${w}"/><circle cx="${s}" cy="${s}" r="${h * 0.8}" fill="none" stroke="${fg}" stroke-width="${w}"/>`,
    dashes: path(`M0 ${q} H${h} M${h} ${3 * q} H${s}`), arrows: path(`M${q} ${h} L${h} ${q} L${3 * q} ${h} M${h} ${q} V${3 * q}`), herringbone: path(`M0 ${q} L${h} ${3 * q} L${s} ${q}`) + path(`M${h} 0 V${s}`),
  }[kind];
  return art;
}

const L = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
const R = L.map((x) => x.replace(/./g, (b) => 1 - b)), G = R.map((x) => [...x].reverse().join("")), PARITY = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"];
/** The last digit of a retail barcode, from all the others. */
export const checkDigit = (digits) => (10 - ([...digits].reverse().reduce((s, d, i) => s + Number(d) * (i % 2 ? 1 : 3), 0) % 10)) % 10;
export const BARCODES = { "EAN-13": 12, "UPC-A": 11, "EAN-8": 7, "ITF-14": 13 };
const ITF = ["00110", "10001", "01001", "11000", "00101", "10100", "01100", "00011", "10010", "01010"];
/** { text, bars } where bars is a string of 1 (black) and 0 (white), one per narrow width. */
export function barcode(kind, value) {
  const need = BARCODES[kind], v = String(value).replace(/\D/g, "");
  if (v.length !== need && !(v.length === need + 1 && checkDigit(v.slice(0, need)) === Number(v[need]))) return null;
  const text = v.slice(0, need) + checkDigit(v.slice(0, need)), d = [...text].map(Number);
  let bars;
  if (kind === "EAN-13" || kind === "UPC-A") {
    const e = kind === "UPC-A" ? [0, ...d] : d;
    bars = `101${e.slice(1, 7).map((x, i) => (PARITY[e[0]][i] === "L" ? L[x] : G[x])).join("")}01010${e.slice(7).map((x) => R[x]).join("")}101`;
  } else if (kind === "EAN-8") bars = `101${d.slice(0, 4).map((x) => L[x]).join("")}01010${d.slice(4).map((x) => R[x]).join("")}101`;
  else {
    bars = "1010";
    for (let i = 0; i < d.length; i += 2) for (let k = 0; k < 5; k++) bars += `${ITF[d[i]][k] === "1" ? "111" : "1"}${ITF[d[i + 1]][k] === "1" ? "000" : "0"}`;
    bars += "11101";
  }
  return { text, bars };
}
