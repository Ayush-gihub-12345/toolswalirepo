// The panchang pages, the vastu and feng shui tools, and the name games for two people. Only names live here; the sums are
// in lib/qubit/panchang-day.js, vastu.js and name-match.js. The lists of dates (Ekadashi and so on) are in qubit-tools-charts.js.
export const FAITH_SUBS = [
  { id: "pn-today", cat: "panchang", label: "Today", about: "The panchang of the day and each of its parts, with a live clock", icon: "clock" },
  { id: "pn-dates", cat: "panchang", label: "Dates and calendars", about: "Fasts, full Moons, Sankrantis, good days and a month at a glance", icon: "calendar" },
];
// category | sub | id | name | about | icon | tone | keywords
const LIST = `
panchang | pn-today | today-panchang | Today's panchang | Tithi, nakshatra, yoga, karana, sunrise, Rahu Kaal and good times for today at your place. | calendar | #c2410c | aaj ka panchang today panchang hindu calendar tithi today panchangam
panchang | pn-today | tomorrow-panchang | Tomorrow's panchang | The full panchang for tomorrow, so you can plan the day ahead. | calendar | #b45309 | kal ka panchang tomorrow panchang tithi
panchang | pn-today | rahu-kaal-today | Rahu Kaal today | Rahu Kaal, Yamaganda and Gulika for today and the week, from your own sunrise. | x | #b91c1c | rahu kalam rahukaal rahu kaal time yamagandam gulika kaal
panchang | pn-today | tithi-today | Tithi today | Which tithi it is now, when it ends and what it is said to suit. | moon | #4f46e5 | aaj ki tithi lunar day today tithi shukla krishna paksha
panchang | pn-today | vaar-today | Vaar today | The Hindu weekday, its planet, deity and colour, from sunrise to sunrise. | star | #d97706 | aaj ka vaar var weekday hindu day ravivar somvar
panchang | pn-today | hora-today | Hora today | The planet of this hour, how long it lasts and all 24 horas of the day. | clock | #0369a1 | hora timing shubh hora planetary hour aaj ka hora
panchang | pn-today | karana-today | Karana today | The karana running now, with a warning when it is Bhadra. | layers | #0f766e | karan today bava balava vishti bhadra half tithi
panchang | pn-today | yoga-today | Yoga of the day | Which of the 27 yogas of the panchang runs now and whether it is a good one. | sparkles | #7c3aed | yog today nitya yoga panchang siddhi vyatipata vaidhriti
panchang | pn-today | nakshatra-today | Nakshatra today | The nakshatra the Moon is in now, when it changes and what it stands for. | star | #be185d | aaj ka nakshatra today star moon nakshatra
panchang | pn-today | abhijit-muhurat-today | Abhijit Muhurat today | The good time around noon at your place, for today and the next six days. | check | #15803d | abhijeet muhurat today shubh muhurat noon
panchang | pn-today | brahma-muhurta-today | Brahma Muhurta time today | When Brahma Muhurta starts and ends before your sunrise. | eye | #6d28d9 | brahma muhurat time today early morning meditation
vastu | - | vastu-room-direction-checker | Vastu room direction checker | Pick a room and tap where it is to see what vastu says, with an easy step. | compass | #0f766e | vastu shastra kitchen bedroom pooja room toilet direction main door
vastu | - | vastu-score-calculator | Vastu score calculator | Say where each room of your home is and get a score out of 100. | gauge | #b45309 | vastu check home house flat plan score vastu shastra
vastu | - | vastu-sleeping-direction | Best sleeping direction | Turn the bed and read what tradition says about each direction for your head. | moon | #4f46e5 | vastu sleep direction bed head north south east west
vastu | - | feng-shui-bagua-map | Feng shui bagua map | Lay the nine areas of the bagua over your room from the door. | grid | #be123c | feng shui wealth corner bagua room layout
love | - | friendship-calculator | Friendship calculator | A friendship percentage for two names, with the letters that make it. | users | #0891b2 | friend match friendship test bff percentage dosti
love | - | name-compatibility-calculator | Name compatibility calculator | How two names go together by their numbers, shared letters and sound. | heart | #e11d48 | name match naam milan couple names love compatibility by name
numerology | num-tools | lucky-name-numerology-calculator | Lucky name numerology calculator | Check a name against a birthday and see small spelling changes that fit better. | user | #c026d3 | name correction lucky name spelling chaldean name change numerology
`;
export const FAITH_TOOLS = LIST.trim().split("\n").map((l) => { const [cat, sub, id, name, about, icon, tone, keywords] = l.split(" | "); return { id, cat, ...(sub === "-" ? {} : { sub }), name, about, icon, tone, keywords }; });
export const PANCHANG_PAGES = FAITH_TOOLS.filter((t) => t.sub === "pn-today").map((t) => t.id);
