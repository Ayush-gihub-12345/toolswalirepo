// The chart calculators: birth charts, forecasts, sky calendars, kundli, BaZi, the Matrix of Destiny and lists of Hindu dates. Only names live
// here; the sums are in lib/qubit/charts-*.js and are read when a tool is opened.
// letter: heading, colour, category
const SUB = { w: ["astro-charts", "#7c3aed", "astrology"], s: ["astro-sky", "#0369a1", "astrology"], v: ["astro-vedic", "#ea580c", "vedic-astrology"], c: ["astro-chinese", "#dc2626", "chinese-astrology"], m: ["astro-matrix", "#be185d", "astrology"], t: ["tarot-learn", "#6d28d9", "tarot"], n: ["pn-today", "#c2410c", "panchang"], p: ["pn-dates", "#b45309", "panchang"], f: [null, "#0f766e", "vastu"] };
export const CHART_SUBS = [
  { id: "astro-charts", cat: "astrology", label: "Birth charts and forecasts", about: "Natal charts, transits, synastry, returns, progressions and more from your birth details", icon: "compass" },
  { id: "astro-sky", cat: "astrology", label: "Sky calendars", about: "Ephemeris, retrogrades, eclipses, Moon phases, void Moon and planetary hours", icon: "calendar" },
  { id: "astro-matrix", cat: "astrology", label: "Matrix of Destiny", about: "The 22 energies, the karmic tail and the shared matrix of a couple", icon: "sparkles" },
];
// group | id | name | about | icon | keywords
const LIST = `
w | birth-chart-calculator | Birth chart calculator | Your natal chart wheel with planets, houses and aspects from your birth date, time and place. | compass | natal chart horoscope wheel astro kundli western
w | rising-sign-calculator | Rising sign calculator | Your Ascendant, its exact degree and the clock times that sign was rising. | trendingUp | ascendant asc lagna rising sign
w | sun-moon-rising-calculator | Sun, Moon and rising signs | Your big three signs in one go, with what each one stands for. | star | big three big 3 sun moon ascendant
w | venus-mars-sign-calculator | Venus, Mars and Mercury signs | The signs behind how you love, act and talk. | heart | venus sign mars sign mercury sign love
w | current-planetary-positions | Current planetary positions | Where every planet is right now, or on any date, with a chart of the sky. | eye | planets today sky now chart of the moment horary
w | transit-chart-calculator | Transit chart calculator | How the planets on any day touch your birth chart, on a double wheel. | refresh | transits today personal horoscope
w | transit-forecast-calculator | Transit forecast calculator | Exact dates when the slow planets touch your chart in the months ahead. | trendingUp | transit dates forecast yearly horoscope
w | synastry-chart-calculator | Synastry chart calculator | Lay two birth charts over each other and see every link between them. | users | relationship compatibility couple partner chart
w | composite-chart-calculator | Composite chart calculator | One chart for a relationship, made from the midpoints of two birth charts. | gitCompare | relationship midpoint couple chart
w | davison-chart-calculator | Davison chart calculator | A relationship chart for the moment and place halfway between two births. | gitCompare | relationship chart time space midpoint
w | solar-return-calculator | Solar return chart calculator | The chart of your birthday for any year and any place. | calendar | birthday chart yearly solar return
w | lunar-return-calculator | Lunar return chart calculator | When the Moon next comes back to its birth place, with the chart for that month. | moon | monthly chart moon return
w | saturn-return-calculator | Saturn return calculator | The dates of your Saturn return, and of Jupiter, Mars and other returns. | refresh | saturn return jupiter return planetary return age 29
w | secondary-progressions-calculator | Secondary progressions calculator | Your progressed Sun, Moon and planets for any date, a day for a year. | trendingUp | progressed chart progressed moon
w | solar-arc-calculator | Solar arc directions calculator | Move your whole chart by the solar arc and see what it touches. | trendingUp | solar arc directions predictive
w | sidereal-chart-calculator | Sidereal birth chart calculator | Your birth chart in the zodiac of the stars, beside the tropical signs. | compass | sidereal zodiac lahiri western sidereal
w | draconic-chart-calculator | Draconic chart calculator | Your chart counted from the Moon's North Node, compared with your birth chart. | sparkles | draconic zodiac soul chart
w | relocation-chart-calculator | Relocation chart calculator | See how your rising sign and houses change if you move to another place. | compass | astrocartography relocated chart move city
w | house-calculator | Astrology house calculator | The house of every planet in four house systems, side by side. | grid | placidus whole sign equal porphyry houses cusps
w | north-node-calculator | North Node calculator | Your North and South Node signs and houses, and what they are said to mean. | target | lunar nodes south node destiny
w | black-moon-lilith-calculator | Black Moon Lilith calculator | The sign and house of mean Black Moon Lilith in your chart. | moon | lilith sign mean apogee
w | part-of-fortune-calculator | Part of Fortune calculator | Your Part of Fortune and seven more Arabic parts, for day and night births. | target | arabic parts lots pars fortuna spirit
w | dominant-planet-calculator | Dominant planet calculator | The planet, sign, element and mode that stand out in your chart. | barChart | dominant sign element modality chart ruler
w | astrology-midpoint-calculator | Astrology midpoint calculator | Every midpoint in your chart, and the planets that sit on them. | target | midpoints 90 degree dial cosmobiology ebertin
w | harmonic-chart-calculator | Harmonic chart calculator | Turn your birth chart into any harmonic from 2 to 180. | layers | harmonics 5th 7th 9th harmonic
w | fixed-stars-calculator | Fixed stars in your birth chart | Which bright stars, like Regulus, Spica or Algol, sit on your planets. | star | regulus spica algol sirius conjunction
w | astrology-aspect-calculator | Astrology aspect calculator | The aspect, orb and midpoint between any two degrees of the zodiac. | gitCompare | aspect orb trine square degrees
s | ephemeris-table | Ephemeris table | Every planet's position for every day of a month, tropical or sidereal. | grid | ephemeris planet positions table 1800 2199
s | retrograde-calendar | Retrograde calendar | When each planet turns retrograde and direct in any year, with the shadow dates. | refresh | mercury retrograde dates shadow period
s | planet-sign-change-calendar | Planet sign change calendar | Every time the Sun and planets enter a new sign in a year, to the minute. | calendar | ingress ingresses equinox solstice
s | astrology-aspects-calendar | Astrology aspects calendar | The exact aspects between planets for any month, with the Moon phases. | calendar | aspects transits monthly astro calendar
s | void-of-course-moon-calculator | Void of course Moon calculator | When the Moon is void of course this month, and whether it is right now. | moon | voc moon void moon calendar
s | lunar-calendar | Lunar calendar with Moon signs | The Moon's phase, light and sign for every day of a month. | moon | moon calendar full moon new moon dates
s | eclipse-calendar | Eclipse calendar | Solar and lunar eclipses for three years, with the time and zodiac degree. | eye | solar eclipse lunar eclipse dates
s | planetary-hours-calculator | Planetary hours calculator | The ruling planet of every hour of the day and night at your place. | list | hora planetary hour chaldean
s | planet-degree-search | Planet at a degree finder | Search the dates when a planet stands at any degree of the zodiac. | target | ephemeris search conjunction degree
v | kundli-calculator | Kundli calculator | Your janam kundli in North or South Indian style, with planets and nakshatras. | grid | janam kundali birth chart vedic lahiri horoscope
v | kundli-matching-calculator | Kundli matching calculator | Guna milan out of 36 for marriage, koota by koota, with Manglik and Nadi checks. | heart | gun milan kundali matching ashtakoota marriage
v | lagna-calculator | Lagna calculator | Your Vedic rising sign, its lord and the sign on each of the twelve houses. | trendingUp | ascendant lagna lord vedic
v | divisional-chart-calculator | Navamsa and divisional charts | D9 Navamsa, D10 Dasamsa and fourteen more varga charts from your birth details. | layers | navamsa d9 d10 dasamsa varga shodashvarga
v | vimshottari-dasha-calculator | Vimshottari dasha calculator | Your mahadasha and antardasha dates, and which one is running now. | list | dasha timeline mahadasha antardasha
v | yogini-dasha-calculator | Yogini dasha calculator | The eight Yogini periods of your life with their dates. | list | yogini dasha mangala pingala
v | manglik-dosha-calculator | Manglik dosha calculator | Check Mangal dosha from the Lagna, the Moon and Venus. | flame | mangal dosha kuja dosha mars marriage
v | sade-sati-calculator | Sade Sati calculator | Every Sade Sati and small panoti of your life, with the dates. | refresh | shani sade sati saturn dhaiya
v | kaal-sarp-dosha-calculator | Kaal Sarp dosha calculator | See if all your planets fall on one side of Rahu and Ketu. | gitCompare | kalsarp yog rahu ketu
v | kundli-yoga-calculator | Yogas in your kundli | Find Gajakesari, Budhaditya, raja yogas and other combinations in your chart. | sparkles | raj yoga dhana yoga gajakesari
v | ashtakavarga-calculator | Ashtakavarga calculator | The bindus of every sign in your chart, planet by planet. | barChart | sarvashtakavarga bindu transit strength
v | atmakaraka-calculator | Atmakaraka calculator | Your Jaimini chara karakas, from Atmakaraka to Darakaraka. | user | jaimini karaka darakaraka soul planet
v | gand-mool-nakshatra-calculator | Gand Mool nakshatra calculator | See whether the birth star is one of the six Gand Mool nakshatras, and which pada. | star | gandmool mool dosha shanti ashlesha jyeshtha revati
v | arudha-lagna-calculator | Arudha Lagna and Upapada | All twelve arudha padas of your chart, with the Arudha Lagna and the Upapada. | eye | arudha pada upapada jaimini al ul dara
v | pitra-dosh-calculator | Pitra dosh calculator | The four checks most schools share, and which of them your own chart meets. | users | pitru dosh shradh ancestors sun rahu ninth house
v | bhava-chalit-calculator | Bhava Chalit chart | Houses measured from your rising degree, set beside the houses by sign. | grid | chalit sripati bhava cusp house chart porphyry
v | gochar-calculator | Gochar (Vedic transits) | Where the nine grahas are now, counted from your Moon sign. | refresh | gochar rashifal transit moon sign
v | tara-bala-chandra-bala-calculator | Tara bala and Chandra bala | Good and weak days for you over the next 30 days, from your birth star. | calendar | tarabalam chandrabalam lucky days
v | baby-name-letter-calculator | Baby name letter by nakshatra | The first letter for a baby's name from the time and place of birth. | user | namkaran rashi letter naksha naming
p | muhurat-finder | Shubh muhurat finder | Days that pass the panchang checks for marriage, a new home, a car and more. | calendar | vivah muhurat griha pravesh vehicle auspicious date
n | choghadiya-calculator | Choghadiya today | Good and bad choghadiya for the day and night at your place. | list | shubh labh amrit char choghadiya
p | panchak-calculator | Panchak dates | When Panchak starts and ends all year, and whether it is on now. | calendar | panchak calendar moon kumbha meena
v | nakshatra-calculator | Nakshatra calculator | Your birth star and pada, with its ruler, deity, symbol, gana, nadi and name sounds. | star | janma nakshatra birth star pada find my nakshatra by date of birth
v | ishta-devata-calculator | Ishta Devata calculator | The deity that Jaimini astrology links with your chart, from the Karakamsa in the Navamsa. | sparkles | ishta devta isht dev kuldevta karakamsa favourite god by date of birth
v | nakshatra-matching-calculator | Nakshatra matching for marriage | Guna milan out of 36 from two birth stars and padas, when you do not have the birth times. | heart | star matching nakshatra porutham gun milan by nakshatra marriage
v | rashi-by-name-calculator | Rashi by name calculator | The rashi and nakshatra that go with the first sound of a name. | user | naam rashi name se rashi moon sign by name
p | monthly-panchang | Monthly panchang | Tithi, nakshatra, yoga, sunrise and Rahu Kaal for every day of a month, as a table you can save. | grid | panchang calendar month tithi list hindu calendar pdf csv
p | ekadashi-dates | Ekadashi dates | Every Ekadashi of the year with its name and the time the tithi starts and ends. | calendar | ekadashi vrat list gyaras fasting dates nirjala devshayani
p | purnima-amavasya-dates | Purnima and Amavasya dates | Full Moon and new Moon days of the year with exact start and end times. | moon | purnima amavasya list full moon new moon somvati
p | pradosh-vrat-dates | Pradosh Vrat dates | Every Pradosh of the year with its weekday name and the puja time from sunset. | calendar | pradosham shiva vrat trayodashi som pradosh shani pradosh
p | sankashti-chaturthi-dates | Sankashti Chaturthi dates | Every Sankashti Chaturthi with the moonrise time at your place. | moon | sankashti ganesh chaturthi moonrise angarki chauth
p | sankranti-dates | Sankranti dates | The moment the Sun enters each sign, with Makar and Mesha Sankranti. | refresh | makar sankranti date time surya gochar sun transit pongal
p | bhadra-kaal-dates | Bhadra Kaal timings | When Bhadra starts and ends in any month, and whether it is on now. | bell | bhadra time vishti karana rakhi raksha bandhan muhurat
p | sunrise-sunset-times | Sunrise and sunset times | Sunrise, sunset, day length, moonrise and moonset for the next 30 days at any place. | eye | sunrise time today sunset time moonrise moonset day length
c | bazi-calculator | BaZi calculator (Four Pillars) | Your eight characters with Ten Gods, hidden stems, elements and luck pillars. | grid | four pillars of destiny ba zi 八字 day master
c | five-elements-calculator | Chinese five elements balance | How much Wood, Fire, Earth, Metal and Water your birth chart holds. | barChart | wu xing five elements missing element
c | bazi-compatibility-calculator | BaZi compatibility calculator | Compare two people pillar by pillar: harmonies, clashes and Day Masters. | heart | chinese marriage match he hun
c | chinese-almanac | Chinese almanac (Tong Shu) | The day pillar, day officer, clash animal and lucky hours for any date. | bookOpen | tong shu huang li 黄历 almanac today
c | chinese-lucky-day-finder | Chinese lucky day finder | Suitable dates for a wedding, a move or an opening by the day officers. | calendar | auspicious dates wedding date selection
c | solar-terms-calendar | 24 solar terms calendar | The exact start of each of the 24 Chinese solar terms in any year. | calendar | jieqi li chun 节气 winter solstice
f | kua-number-calculator | Kua number calculator | Your feng shui Kua number with its four good and four weak directions. | compass | feng shui ming gua lucky direction
c | chinese-name-generator | Chinese name generator by element | Given name ideas that add the elements your birth chart is short of. | user | chinese names baby name suggestions wu xing
m | matrix-of-destiny-calculator | Matrix of Destiny calculator | Your 22-energy star with love, money, family lines and purpose. | sparkles | destiny matrix ladini 22 arcana chart
m | karmic-tail-calculator | Karmic tail calculator | The three numbers of your karmic tail, how they are made and what they say. | sparkles | karmic tail destiny matrix past life
m | matrix-of-destiny-compatibility | Matrix of Destiny compatibility | The shared matrix of two people from their birth dates. | heart | destiny matrix couple love
m | arcana-of-the-year-calculator | Arcana of the year calculator | The energy from 1 to 22 that goes with each year for you. | calendar | year energy destiny matrix forecast
t | tarot-birth-card-calculator | Tarot birth card calculator | The major arcana cards that belong to your date of birth. | layers | tarot card birthday soul card personality card
`;
export const CHART_TOOLS = LIST.trim().split("\n").map((l) => { const [g, id, name, about, icon, keywords] = l.split(" | "); return { id, cat: SUB[g][2], ...(SUB[g][0] ? { sub: SUB[g][0] } : {}), name, about, icon, tone: SUB[g][1], keywords }; });
export const CHART_IDS = CHART_TOOLS.map((t) => t.id);
