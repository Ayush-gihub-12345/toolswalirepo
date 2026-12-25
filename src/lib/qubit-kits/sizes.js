// Clothing, shoe and bra sizes, and how they compare from country to country.
import { range, rows, trim } from "./make.js";

/* ---------- shoes ---------- */
// Shoe sizes all come from the length of the foot. These are the usual trade scales.
export const SHOE_SYSTEMS = rows(`
uk|UK|British sizes, also used in India
us-men|US men|American men's sizes
us-women|US women|American women's sizes, one and a half sizes above UK
eu|EU|Continental Europe, also called Paris points
cm|Japan (cm)|The length of the foot in centimetres, as Japan and Korea mark it
mx|Mexico|Mexican sizes in centimetres
au-men|Australia men|The same as UK men
br|Brazil|Brazilian sizes
in|India|The same as the UK scale
`).map(([id, label, note]) => ({ id, label, note }));

/** The length of a foot in millimetres for a size on one of the scales above. */
export function footLength(system, size) {
  const s = Number(size);
  if (system === "uk" || system === "in" || system === "au-men") return (s + 23) * 25.4 / 3 + 1.5 * 25.4 / 3 - 8.47;
  if (system === "us-men") return footLength("uk", s - 1);
  if (system === "us-women") return footLength("uk", s - 2.5);
  if (system === "eu") return (s / 1.5) * 10 - 15;
  if (system === "cm" || system === "mx") return s * 10;
  if (system === "br") return footLength("uk", s - 1) - 5;
  return 0;
}
/** The size on one scale that matches a foot of this length in millimetres. */
export function shoeSize(system, mm) {
  const uk = (mm + 8.47 - 1.5 * 25.4 / 3) * 3 / 25.4 - 23;
  const round = (v) => trim(Math.round(v * 2) / 2, 1);
  if (system === "uk" || system === "in" || system === "au-men") return round(uk);
  if (system === "us-men") return round(uk + 1);
  if (system === "us-women") return round(uk + 2.5);
  if (system === "eu") return String(Math.round(((mm + 15) / 10) * 1.5 * 2) / 2);
  if (system === "cm" || system === "mx") return round(mm / 10);
  if (system === "br") return round(uk + 1 - 0.2);
  return "";
}
export const SHOE_RANGE = { uk: range(1, 15, 0.5), "us-men": range(2, 16, 0.5), "us-women": range(4, 13, 0.5), eu: range(33, 50, 0.5), cm: range(20, 32, 0.5), in: range(1, 15, 0.5) };
// Children's shoes: the scale is the same but the sizes are small, so they get their own list.
export const KID_SHOES = { uk: range(0, 13, 0.5), "us-men": range(1, 13, 0.5), eu: range(16, 32), cm: range(9, 20, 0.5) };

export const WIDTHS = rows(`
AAA|Very narrow|Much narrower than usual
AA|Narrow|A slim foot
A|Narrow|A slim foot
B|Medium (women)|The standard width for women
C|Medium|Slightly wider than B
D|Medium (men)|The standard width for men
E|Wide|A wide foot
EE|Extra wide|Wider still
EEE|Extra extra wide|For a very wide foot or swelling
EEEE|Widest|The widest made
`).map(([code, name, note]) => ({ code, name, note }));

/* ---------- clothes ---------- */
// Women's dress and top sizes. The numbers are the bust, waist and hip in inches.
export const WOMEN_SIZES = rows(`
XXS|0|2|30-32|23-24|33-34
XS|2|4|32-33|24-25|34-35
S|4|6|33-35|25-27|35-37
S|6|8|35-36|27-28|37-38
M|8|10|36-37|28-29|38-39
M|10|12|37-39|29-31|39-41
L|12|14|39-40|31-32|41-42
L|14|16|40-42|32-34|42-44
XL|16|18|42-44|34-36|44-46
XL|18|20|44-46|36-38|46-48
XXL|20|22|46-48|38-40|48-50
XXL|22|24|48-50|40-42|50-52
3XL|24|26|50-52|42-44|52-54
`).map(([letter, us, uk, bust, waist, hip]) => ({ letter, us: Number(us), uk: Number(uk), eu: Number(uk) + 28, it: Number(uk) + 32, fr: Number(uk) + 30, in: Number(uk) + 28, bust, waist, hip }));

// Men's shirts: collar in inches, and what each country calls it
export const MEN_SHIRTS = rows(`
XS|13.5|34|Chest 32-34 in
XS|14|35|Chest 34-35 in
S|14.5|37|Chest 35-37 in
S|15|38|Chest 37-38 in
M|15.5|39|Chest 38-40 in
M|16|41|Chest 40-42 in
L|16.5|42|Chest 42-44 in
L|17|43|Chest 44-46 in
XL|17.5|44|Chest 46-48 in
XL|18|46|Chest 48-50 in
XXL|18.5|47|Chest 50-52 in
XXL|19|48|Chest 52-54 in
`).map(([letter, collar, eu, chest]) => ({ letter, collar: Number(collar), eu: Number(eu), chest }));

export const GARMENTS = rows(`
dress|Dresses|women
top|Tops and blouses|women
jeans-women|Jeans (women)|women
skirt|Skirts|women
coat-women|Coats and jackets (women)|women
shirt|Shirts (men)|men
trousers|Trousers (men)|men
suit|Suits and blazers (men)|men
tshirt|T-shirts|all
kids|Children's clothes|kids
baby|Baby clothes|kids
socks|Socks|all
gloves|Gloves|all
hats|Hats and caps|all
rings|Rings|all
belts|Belts|all
`).map(([id, label, who]) => ({ id, label, who }));

// Children's clothes by age: age | height cm | US | UK | EU
export const KID_SIZES = rows(`
0-3 months|62|3M|0-3|62
3-6 months|68|6M|3-6|68
6-9 months|74|9M|6-9|74
9-12 months|80|12M|9-12|80
12-18 months|86|18M|12-18|86
18-24 months|92|24M (2T)|18-24|92
2-3 years|98|3T|2-3|98
3-4 years|104|4T|3-4|104
4-5 years|110|5|4-5|110
5-6 years|116|6|5-6|116
6-7 years|122|7|6-7|122
7-8 years|128|8|7-8|128
8-9 years|134|10|8-9|134
9-10 years|140|12|9-10|140
10-11 years|146|14|10-11|146
11-12 years|152|16|11-12|152
12-13 years|158|18|12-13|158
13-14 years|164|20|13-14|164
`).map(([age, height, us, uk, eu]) => ({ age, height: Number(height), us, uk, eu }));

/* ---------- bras ---------- */
// The cup letter for the difference between bust and band, in inches, on each scale.
export const CUPS = {
  "uk-us": ["AA", "A", "B", "C", "D", "DD", "E / DDD", "F", "FF", "G", "GG", "H", "HH", "J"],
  eu: ["AA", "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M"],
  au: ["AA", "A", "B", "C", "D", "DD", "E", "F", "FF", "G", "GG", "H", "HH", "J"],
};
export const BAND_SIZES = range(28, 50, 2);
/** The band and cup for a set of measurements in inches. */
export function braSize(under, bust, scale = "uk-us") {
  const band = Math.round(under / 2) * 2, step = Math.max(0, Math.round(bust - band));
  const cups = CUPS[scale] || CUPS["uk-us"];
  return { band, cup: cups[Math.min(step, cups.length - 1)], eu: band + 10, fr: band + 15, it: (band - 26) / 2, step };
}
/** The same bra in a nearby band, so the cup still fits (sister sizing). */
export const sisterSizes = (band, cupIndex, scale = "uk-us") => {
  const cups = CUPS[scale] || CUPS["uk-us"];
  return [-4, -2, 0, 2, 4].map((d) => ({ band: band + d, cup: cups[Math.min(Math.max(cupIndex - d / 2, 0), cups.length - 1)] })).filter((s) => s.band >= 26 && s.band <= 54);
};

/* ---------- making clothes ---------- */
// Measurements a tailor takes for Indian clothes. garment | what to measure
export const TAILOR = rows(`
Blouse (saree)|Bust, waist, shoulder, sleeve length, sleeve round, armhole, blouse length, front and back neck depth
Salwar kameez|Bust, waist, hip, shoulder, kameez length, sleeve length and round, salwar length, bottom round
Anarkali|Bust, waist, shoulder, sleeve, full length, flare and front neck depth
Lehenga|Waist, hip, lehenga length, blouse measurements and dupatta length
Kurti|Bust, waist, hip, shoulder, length, sleeve length and round
Churidar|Waist, hip, thigh, knee, length and ankle round
Palazzo|Waist, hip, length and bottom round
Saree petticoat|Waist and length
Men's kurta|Chest, shoulder, length, sleeve, neck and bottom round
Sherwani|Chest, waist, shoulder, length, sleeve and neck
Men's shirt|Neck, chest, shoulder, sleeve, length and cuff
Men's trousers|Waist, hip, thigh, knee, inseam, outseam and bottom
Nehru jacket|Chest, shoulder, length and armhole
Gown|Bust, waist, hip, shoulder, full length, sleeve and flare
Blazer (women)|Bust, waist, shoulder, sleeve and length
Dhoti|Waist and length
`).map(([garment, measures]) => ({ garment, measures }));

/** Cloth needed for a garment, in metres, for the usual 44 inch width. */
export const CLOTH = rows(`
Blouse (saree)|0.8|Cut on the cross for a better fit
Salwar kameez|3.5|Kameez 2.5 m and salwar 1 m
Anarkali|4.5|More for a wide flare
Lehenga|5|Depends on the number of panels
Kurti|2.5|Add 0.5 m for long sleeves
Churidar|2.5|Cut on the cross so it stretches
Palazzo|2.5|Add 0.5 m for a wide leg
Saree petticoat|2|
Men's kurta|2.5|
Sherwani|3.5|Plus lining
Men's shirt|2|1.6 m for short sleeves
Men's trousers|1.5|
Nehru jacket|1.5|Plus lining
Gown|4|Depends on the flare
Baby frock|1|
Cushion cover (16 in)|0.6|For a pair
Single bed sheet|2.7|
Double bed sheet|5.5|
Curtain (7 ft)|2.5|Per panel, twice for gathering
`).map(([garment, metres, note]) => ({ garment, metres: Number(metres), note }));
