// Planners and printables that few sites have. Names only: the screens are in components_qubittools/tools/niche_tools and
// the sums in lib/qubit/niche.js. `live` tools work as you type, so they take no Calculate button.
// id | category | name | what it does | icon | colour | search words
const LIST = `
schengen-90-180-calculator | everyday | Schengen 90/180 day calculator | Add your stays and see how many days are left and how long you may stay. | globe | #1d4ed8 | visa free europe tourist days overstay short stay
round-robin-schedule-maker | sports | Round robin schedule maker | Fixtures where every team plays every other, with home, away and rest rounds. | trophy | #0f766e | league fixtures generator tournament cricket football
secret-santa-generator | everyday | Secret Santa generator | Draw names for a gift swap and keep couples apart. | gift | #be123c | name draw kris kringle gift exchange picker
chore-rota-maker | everyday | Chore rota maker | Share the housework fairly, week by week, on a sheet for the fridge. | home | #b45309 | chore chart family flatmates cleaning schedule roster
staff-rota-maker | productivity | Weekly staff rota maker | Set days off and staff needed, and get a fair week with gaps shown. | users | #0369a1 | employee schedule roster shift planner shop restaurant
long-weekend-planner | productivity | Long weekend planner | Find where a few days of leave give the longest breaks. | calendar | #7c3aed | annual leave holidays bridge days vacation optimiser
group-expense-settler | finance | Group expense settler | Enter who paid for what and see who should pay whom. | users | #059669 | split trip costs friends owe settle up flatmates
rent-receipt-generator | finance | Rent receipt generator | Make monthly rent receipts for an HRA claim, ready to print. | receipt | #4338ca | hra india landlord pan house rent slip format
bingo-card-maker | education | Bingo card maker | Number or word bingo cards, each one different, ready to print. | grid | #db2777 | housie tambola classroom vocabulary game printable
word-search-maker | education | Word search maker | Turn your own words into a puzzle with an answer key. | search | #0891b2 | puzzle generator printable vocabulary spelling classroom
maths-worksheet-maker | education | Maths worksheet maker | Practice sums at the level you choose, with answers on their own page. | calculator | #ea580c | addition subtraction multiplication division printable kids math
handwriting-sheet-maker | education | Handwriting practice sheet maker | Turn any words into tracing lines with guides. | penSquare | #9333ea | tracing worksheet letters name writing printable kids
graph-paper-maker | education | Graph paper maker | Print squared, dotted, isometric, lined or music paper at true size. | grid | #475569 | printable grid millimetre dot isometric staff manuscript
teleprompter | video | Teleprompter | Scroll your script at speaking speed, with mirror and full screen. | monitor | #111827 | autocue script reader speech video recording
wifi-card-maker | utility | Wi-Fi card maker | A printable card with a QR code that joins guests to your Wi-Fi. | share | #2563eb | wifi qr code password sign guest cafe airbnb
online-ruler | everyday | On-screen ruler | A true-size ruler in cm and inches, set with a bank card. | ruler | #ca8a04 | actual size measure screen mm inch
packing-list-maker | everyday | Packing list maker | A list with amounts for your trip, weather and days. | briefcase | #0d9488 | travel holiday luggage checklist suitcase
raffle-ticket-maker | everyday | Raffle ticket maker | Numbered tickets with stubs to print and cut. | award | #c026d3 | printable numbered tickets lucky draw fundraiser event
name-badge-maker | productivity | Name badge maker | Paste a list of names and print badges for an event. | user | #0f766e | name tag conference label printable lanyard
family-relationship-finder | everyday | Family relationship finder | What to call a relative, such as a second cousin once removed. | share | #b91c1c | cousin chart kinship great aunt genealogy family tree
`;
export const NICHE_TOOLS = LIST.trim().split("\n").map((l) => {
  const [id, cat, name, about, icon, tone, keywords] = l.split(" | ");
  return { id, cat, ...(cat === "finance" && { sub: "money" }), name, about, icon, tone, keywords, live: true };
});
