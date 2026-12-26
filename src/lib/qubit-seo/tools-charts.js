// Search copy for the chart calculators. id | the end of the title | a question people ask | its answer
import { CHART_TOOLS } from "../qubit-tools-charts.js";

const COPY = `
birth-chart-calculator | planets, houses and aspects | What do I need for a birth chart? | Your date, exact time and place of birth. Without the time you still get the planets in their signs, but not the rising sign or the houses.
rising-sign-calculator | your Ascendant to the degree | Why does the rising sign need the birth time? | The whole zodiac rises over the horizon once a day, so the rising sign changes about every two hours.
sun-moon-rising-calculator | your big three | What are the big three in astrology? | The Sun sign for your core self, the Moon sign for your feelings and the rising sign for the first impression you make.
venus-mars-sign-calculator | how you love and act | Can my Venus sign be different from my Sun sign? | Yes. Venus is never more than about 47 degrees from the Sun, so it is in the same sign or one of the two on either side.
current-planetary-positions | the sky now | Which zodiac does it use? | The tropical zodiac, the one used in Western astrology, where 0° Aries is the Sun's place at the March equinox.
transit-chart-calculator | today's sky on your chart | What is a transit? | It is a planet in the sky today making an angle to a point in your birth chart.
transit-forecast-calculator | exact dates ahead | Why does the same transit show up three times? | Slow planets turn back for part of each year, so they can cross the same degree forwards, backwards and forwards again.
synastry-chart-calculator | two charts on one wheel | What does synastry show? | It lists the angles between one person's planets and the other's, such as Venus to Mars or Moon to Moon.
composite-chart-calculator | the chart of a couple | How is a composite chart made? | Each point is the midpoint of the same two points in both birth charts, taken along the shorter side.
davison-chart-calculator | the midpoint in time and place | How is it different from a composite chart? | A Davison chart is for a real moment and place halfway between the two births. A composite is made from averaged positions.
solar-return-calculator | your year ahead | When is a solar return? | When the Sun is back at the exact degree it had at your birth, on your birthday or a day either side.
lunar-return-calculator | your month ahead | How often is a lunar return? | About every 27.3 days, so there are 13 or so every year.
saturn-return-calculator | dates and ages | At what age is the Saturn return? | Around 29, 58 and 88, because Saturn takes about 29.5 years to go round the zodiac.
secondary-progressions-calculator | a day for a year | How do secondary progressions work? | The sky 30 days after your birth describes the year you are 30, and so on, one day for each year.
solar-arc-calculator | directions for any date | How far does a chart move by solar arc? | About one degree for each year of life, the same distance the progressed Sun has moved.
sidereal-chart-calculator | the zodiac of the stars | Why is my sidereal sign different? | The two zodiacs have drifted about 24 degrees apart, so most people move back one sign.
draconic-chart-calculator | counted from the North Node | What is a draconic chart? | It is the same chart with the Moon's North Node set to 0° Aries. Some astrologers read it as a picture of the soul.
relocation-chart-calculator | your chart in a new city | Do my planets change signs if I move? | No. The birth moment stays the same, so only the rising sign, Midheaven and houses change.
house-calculator | four systems side by side | Which house system should I use? | Placidus is the most common in Western charts and whole sign is the oldest. Near the poles only whole sign and equal houses work well.
north-node-calculator | sign, house and meaning | What does the North Node mean? | It is where the Moon's path crosses the Sun's path going north. In astrology it is read as the direction you grow towards.
black-moon-lilith-calculator | sign and house | Is Black Moon Lilith a planet? | No. It is the point of the Moon's orbit that is farthest from the Earth.
part-of-fortune-calculator | with seven more lots | How is the Part of Fortune worked out? | For a day birth it is Ascendant plus Moon minus Sun. For a night birth the Sun and Moon swap places.
dominant-planet-calculator | with element and mode | How is the dominant planet chosen? | By points for the signs it rules, for sitting in house 1, 4, 7 or 10, and for the number of aspects it makes.
astrology-midpoint-calculator | every pair and picture | What is a midpoint in astrology? | It is the degree halfway between two planets. A third planet there links all three.
harmonic-chart-calculator | from the 2nd to the 180th | What does the fifth harmonic show? | It turns planets that are a fifth of a circle apart into conjunctions, and is linked with talent and creativity.
fixed-stars-calculator | Regulus, Spica, Algol and more | Do fixed stars move? | Seen against the tropical zodiac they shift about one degree every 72 years, so their place is worked out for your birth year.
astrology-aspect-calculator | orb and midpoint too | How do I write a degree as a number? | Count 30 for each sign from Aries. 15° Taurus is 30 + 15 = 45.
ephemeris-table | every planet, every day | What is an ephemeris? | It is a table that lists where the planets are on each day.
retrograde-calendar | dates for every planet | How often is Mercury retrograde? | Three times in most years, and now and then four, for about three weeks each time.
planet-sign-change-calendar | every ingress of the year | What is an ingress? | It is the moment a planet moves from one sign into the next.
astrology-aspects-calendar | exact times by month | Are aspects to the Moon in the list? | No, because the Moon makes about 150 a month. Its four main phases are shown.
void-of-course-moon-calculator | times for the month | How long is the Moon void of course? | From a few minutes to more than a day. It happens every two to three days, before the Moon changes sign.
lunar-calendar | phase and sign by day | How long does the Moon stay in a sign? | About two and a half days.
eclipse-calendar | three years of dates | How many eclipses are there in a year? | At least four and at most seven, counting solar and lunar ones.
planetary-hours-calculator | the hora of the moment | How long is a planetary hour? | One twelfth of the time from sunrise to sunset by day, and from sunset to sunrise by night, so it is rarely 60 minutes.
planet-degree-search | dates by zodiac degree | How far does the search go? | It covers any span of up to 100 years between 1800 and 2199.
kundli-calculator | North or South Indian chart | Which ayanamsa does it use? | Lahiri (Chitra Paksha), the one used by most Indian almanacs, with whole sign houses.
kundli-matching-calculator | guna milan out of 36 | How many gunas are needed for marriage? | Tradition asks for at least 18 out of 36. Families also look at Manglik, Nadi and the rest of both charts.
lagna-calculator | lord and all 12 houses | How fast does the Lagna change? | It moves through one sign in about two hours, so the birth time matters.
divisional-chart-calculator | D1 to D60 | What is the Navamsa chart for? | The D9 is read for marriage and for the inner strength of each planet.
vimshottari-dasha-calculator | your life in periods | How long is the full dasha cycle? | 120 years, shared by nine planets from 6 years for the Sun to 20 for Venus.
yogini-dasha-calculator | the 36-year cycle | Who are the eight yoginis? | Mangala, Pingala, Dhanya, Bhramari, Bhadrika, Ulka, Siddha and Sankata, with periods of 1 to 8 years.
manglik-dosha-calculator | from Lagna, Moon and Venus | Which houses make a person Manglik? | Mars in the 1st, 2nd, 4th, 7th, 8th or 12th house. Some regions leave out the 2nd.
sade-sati-calculator | every phase with dates | How long does Sade Sati last? | About seven and a half years, while Saturn crosses the sign before, of and after your Moon sign.
kaal-sarp-dosha-calculator | Rahu and Ketu check | When does Kaal Sarp dosha form? | When all seven planets from the Sun to Saturn are on one side of the line between Rahu and Ketu.
kundli-yoga-calculator | about 20 combinations | What is Gajakesari yoga? | Jupiter in the 1st, 4th, 7th or 10th from the Moon. It is linked with a good name and good sense.
ashtakavarga-calculator | bindus sign by sign | What is a good Ashtakavarga score? | The average is 28. A sign with 30 or more is read as strong and one under 25 as weak.
atmakaraka-calculator | seven Jaimini karakas | What is the Atmakaraka? | The planet that has moved farthest through its sign at your birth. Jaimini astrology reads it as the soul's planet.
gand-mool-nakshatra-calculator | the six Gand Mool stars | Which nakshatras are Gand Mool? | Ashwini, Ashlesha, Magha, Jyeshtha, Mula and Revati, the six ruled by Ketu and Mercury. Three sit at the start of a sign and three at the end.
arudha-lagna-calculator | all twelve arudha padas | What is the Arudha Lagna? | The sign Jaimini astrology reads for the life other people see. Count from the Lagna to its lord, then as far again from the lord.
pitra-dosh-calculator | the four checks | What is Pitra dosh? | A reading of the Sun, Saturn, Rahu, Ketu and the 9th house as the weight of the line before you. The oldest classical texts do not name it.
bhava-chalit-calculator | houses from your rising degree | How is Bhava Chalit different from the Rashi chart? | The Rashi chart puts a planet in the house of its sign. Bhava Chalit measures the houses from the rising degree, so a planet near the edge of a sign can move a house.
gochar-calculator | nine grahas from your Moon | Why count from the Moon sign? | Indian transit reading starts from the Moon sign, because the Moon stands for the mind.
tara-bala-chandra-bala-calculator | 30 days for your star | What is Tara bala? | It counts from your birth nakshatra to the day's nakshatra in groups of nine. The 3rd, 5th and 7th are avoided.
baby-name-letter-calculator | nakshatra and pada | How is the first letter chosen? | Each nakshatra has four padas with one sound each. The Moon's pada at birth gives the sound.
muhurat-finder | dates by panchang | Is this enough to fix a wedding date? | No. It is a first filter by weekday, nakshatra, tithi and the Sun. Ask your priest to confirm the day and hour.
choghadiya-calculator | day and night times | Which choghadiya are good? | Amrit, Shubh and Labh are good, and Char is fine for travel. Udveg, Kaal and Rog are avoided.
panchak-calculator | start and end times | What is Panchak? | The five days or so when the Moon is in Kumbha and Meena, each month.
nakshatra-calculator | your birth star and pada | How is the nakshatra found? | From the place of the Moon at birth. The zodiac is cut into 27 equal parts, and the part the Moon stands in is your nakshatra.
ishta-devata-calculator | from your Navamsa | How is the Ishta Devata found? | Find the planet farthest along its sign, look up its sign in the Navamsa, and read the 12th sign from there. The planet in that sign, or its lord, points to the deity.
nakshatra-matching-calculator | 36 points from two stars | Is it the same as kundli matching? | It gives the same guna milan. Manglik and the rest of the chart need the birth date, time and place, so use Kundli matching for those.
rashi-by-name-calculator | from the first sound | Is the rashi by name the same as my birth rashi? | Only if your name was chosen from your birth star. Otherwise the rashi from your birth time is the one that counts.
monthly-panchang | tithi and nakshatra day by day | Which tithi is shown for a day? | The one that is running at sunrise at your place, which is the usual rule. The next column shows when it ends.
ekadashi-dates | every fast of the year | Why do two calendars show different days? | Smarta and Vaishnava rules differ when the tithi touches two sunrises, and the sunrise is not the same everywhere.
purnima-amavasya-dates | with exact times | Is Purnima the same as the full Moon? | The Purnima tithi ends at the exact full Moon and starts about a day before it.
pradosh-vrat-dates | with puja time | What is Soma Pradosh? | A Pradosh that falls on a Monday. Each weekday gives the fast its own name.
sankashti-chaturthi-dates | with moonrise | When is the fast broken? | After seeing the Moon and offering a prayer, so the moonrise time at your place matters.
sankranti-dates | when the Sun changes sign | Why is Makar Sankranti in the middle of January and not at the solstice? | The sidereal zodiac is fixed to the stars and has moved about 24 days away from the seasons.
bhadra-kaal-dates | start and end times | Why is Bhadra avoided? | Bhadra is the karana called Vishti. Tradition keeps weddings, Rakhi and new work out of it.
sunrise-sunset-times | for 30 days at your place | Why is the sunrise different from my weather app? | By a minute at most, for a flat horizon. Height and hills change what you see.
bazi-calculator | eight characters and luck | When does the BaZi year start? | At Li Chun, around 4 February, and not at Chinese New Year.
five-elements-calculator | what your chart is short of | What if an element is missing? | It is common and not bad in itself. The balance around the Day Master matters more than a full set.
bazi-compatibility-calculator | pillar by pillar | Which animals clash? | Animals six places apart: Rat and Horse, Ox and Goat, Tiger and Monkey, Rabbit and Rooster, Dragon and Dog, Snake and Pig.
chinese-almanac | day officer and lucky hours | What are the twelve day officers? | A cycle of twelve names, such as Establish, Success and Open, that says what each day suits.
chinese-lucky-day-finder | weddings, moves and openings | Which days are left out? | Days with an unsuitable officer, days that clash with the year and days that clash with the animals you pick.
solar-terms-calendar | exact times by year | What are the solar terms? | They cut the Sun's yearly path into 24 steps of 15 degrees, and have guided farming in China for over 2,000 years.
kua-number-calculator | your eight directions | Why is there no Kua number 5? | When the sum gives 5, men use 2 and women use 8.
chinese-name-generator | meanings and pinyin | How are the names picked? | It finds the two lightest elements in your birth chart and joins characters whose meanings belong to them.
matrix-of-destiny-calculator | all 22 energies on a star | How is the Matrix of Destiny worked out? | The day, month and digits of the year give three corners. The rest are sums of those, reduced to 22 or less.
karmic-tail-calculator | three numbers from your date | How do I find my karmic tail? | Add day, month and year numbers for the end of the tail, add the centre for the nearest number, then add those two for the middle.
matrix-of-destiny-compatibility | one star for two people | How are two matrices joined? | Each outer point of one is added to the same point of the other, and the sum is reduced to 22 or less.
arcana-of-the-year-calculator | your number for any year | How is the year's energy found? | Birth day plus birth month plus the digits of the year, reduced to 22 or less.
tarot-birth-card-calculator | your major arcana pair | Can I have more than one birth card? | Yes. A number above 9 is reduced again, so most people have two cards and a few have one or three.
`;
const BY = Object.fromEntries(COPY.trim().split("\n").map((l) => { const [id, tail, q, a] = l.split(" | "); return [id, { tail, q, a }]; }));
const STEPS = {
  birth: ["Enter the birth date, time and place.", "Read the result, the chart and the tables.", "Copy it, or download the table or the picture."],
  two: ["Enter the birth details of both people.", "Read the result and the links between the two.", "Copy it, or download the table."],
  sky: ["Pick the date, month or year, and your place.", "Read the times, which are in the place's own time zone.", "Copy the list or download it as a CSV file."],
  date: ["Enter the birth date.", "Look at the numbers and what each one stands for.", "Check how they were made in the notes below."],
};
const OWN_STEPS = { "nakshatra-matching-calculator": ["Pick the nakshatra and pada of both people.", "Read the total out of 36.", "Look at the eight kootas one by one."], "rashi-by-name-calculator": ["Type the name.", "Read the rashi, nakshatra and pada.", "Check the other close sounds."] };
const PAIR = /synastry|composite|davison|matching|bazi-compat/, SKY = /current-planet|almanac|lucky-day|solar-terms|muhurat|choghadiya|panchak|aspect-calculator/;
export const CHART_SEO = Object.fromEntries(CHART_TOOLS.map((t) => {
  const c = BY[t.id], steps = OWN_STEPS[t.id] || t.id === "astrology-aspect-calculator" ? ["Enter two degrees from 0 to 360.", "Read the aspect and its orb.", "Change either degree to compare."] : ["astro-matrix", "tarot-learn"].includes(t.sub) ? STEPS.date : PAIR.test(t.id) ? STEPS.two : ["astro-sky", "pn-dates"].includes(t.sub) || SKY.test(t.id) ? STEPS.sky : STEPS.birth;
  return [t.id, { title: `${t.name}: ${c.tail}`, steps, faq: [[c.q, c.a], ["How far can I trust it?", t.sub === "astro-sky" ? "The positions come from an open astronomy library and are good to about a minute of arc from 1800 to 2199." : "The dates and positions are worked out with care, but what they are said to mean is tradition and not science."]] }];
}));
