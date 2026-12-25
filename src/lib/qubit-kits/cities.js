// Cities for the world clock and the sunrise pages: the name people search for, its time zone, and where it is.
// name | country | IANA time zone | latitude | longitude
import { rows } from "./make.js";

export const CITIES = rows(`
New York|United States|America/New_York|40.7128|-74.0060
Los Angeles|United States|America/Los_Angeles|34.0522|-118.2437
Chicago|United States|America/Chicago|41.8781|-87.6298
Houston|United States|America/Chicago|29.7604|-95.3698
Phoenix|United States|America/Phoenix|33.4484|-112.0740
Denver|United States|America/Denver|39.7392|-104.9903
Seattle|United States|America/Los_Angeles|47.6062|-122.3321
San Francisco|United States|America/Los_Angeles|37.7749|-122.4194
Boston|United States|America/New_York|42.3601|-71.0589
Washington DC|United States|America/New_York|38.9072|-77.0369
Miami|United States|America/New_York|25.7617|-80.1918
Atlanta|United States|America/New_York|33.7490|-84.3880
Dallas|United States|America/Chicago|32.7767|-96.7970
Las Vegas|United States|America/Los_Angeles|36.1699|-115.1398
Honolulu|United States|Pacific/Honolulu|21.3069|-157.8583
Anchorage|United States|America/Anchorage|61.2181|-149.9003
Toronto|Canada|America/Toronto|43.6532|-79.3832
Vancouver|Canada|America/Vancouver|49.2827|-123.1207
Montreal|Canada|America/Toronto|45.5017|-73.5673
Calgary|Canada|America/Edmonton|51.0447|-114.0719
Mexico City|Mexico|America/Mexico_City|19.4326|-99.1332
Guadalajara|Mexico|America/Mexico_City|20.6597|-103.3496
Bogota|Colombia|America/Bogota|4.7110|-74.0721
Lima|Peru|America/Lima|-12.0464|-77.0428
Santiago|Chile|America/Santiago|-33.4489|-70.6693
Buenos Aires|Argentina|America/Argentina/Buenos_Aires|-34.6037|-58.3816
Sao Paulo|Brazil|America/Sao_Paulo|-23.5505|-46.6333
Rio de Janeiro|Brazil|America/Sao_Paulo|-22.9068|-43.1729
Caracas|Venezuela|America/Caracas|10.4806|-66.9036
Havana|Cuba|America/Havana|23.1136|-82.3666
Panama City|Panama|America/Panama|8.9824|-79.5199
San Juan|Puerto Rico|America/Puerto_Rico|18.4655|-66.1057
London|United Kingdom|Europe/London|51.5074|-0.1278
Manchester|United Kingdom|Europe/London|53.4808|-2.2426
Dublin|Ireland|Europe/Dublin|53.3498|-6.2603
Edinburgh|United Kingdom|Europe/London|55.9533|-3.1883
Paris|France|Europe/Paris|48.8566|2.3522
Madrid|Spain|Europe/Madrid|40.4168|-3.7038
Barcelona|Spain|Europe/Madrid|41.3851|2.1734
Lisbon|Portugal|Europe/Lisbon|38.7223|-9.1393
Berlin|Germany|Europe/Berlin|52.5200|13.4050
Munich|Germany|Europe/Berlin|48.1351|11.5820
Frankfurt|Germany|Europe/Berlin|50.1109|8.6821
Amsterdam|Netherlands|Europe/Amsterdam|52.3676|4.9041
Brussels|Belgium|Europe/Brussels|50.8503|4.3517
Zurich|Switzerland|Europe/Zurich|47.3769|8.5417
Geneva|Switzerland|Europe/Zurich|46.2044|6.1432
Vienna|Austria|Europe/Vienna|48.2082|16.3738
Rome|Italy|Europe/Rome|41.9028|12.4964
Milan|Italy|Europe/Rome|45.4642|9.1900
Athens|Greece|Europe/Athens|37.9838|23.7275
Istanbul|Turkey|Europe/Istanbul|41.0082|28.9784
Stockholm|Sweden|Europe/Stockholm|59.3293|18.0686
Oslo|Norway|Europe/Oslo|59.9139|10.7522
Copenhagen|Denmark|Europe/Copenhagen|55.6761|12.5683
Helsinki|Finland|Europe/Helsinki|60.1699|24.9384
Reykjavik|Iceland|Atlantic/Reykjavik|64.1466|-21.9426
Warsaw|Poland|Europe/Warsaw|52.2297|21.0122
Prague|Czechia|Europe/Prague|50.0755|14.4378
Budapest|Hungary|Europe/Budapest|47.4979|19.0402
Bucharest|Romania|Europe/Bucharest|44.4268|26.1025
Kyiv|Ukraine|Europe/Kyiv|50.4501|30.5234
Moscow|Russia|Europe/Moscow|55.7558|37.6173
Saint Petersburg|Russia|Europe/Moscow|59.9311|30.3609
Dubai|United Arab Emirates|Asia/Dubai|25.2048|55.2708
Abu Dhabi|United Arab Emirates|Asia/Dubai|24.4539|54.3773
Doha|Qatar|Asia/Qatar|25.2854|51.5310
Riyadh|Saudi Arabia|Asia/Riyadh|24.7136|46.6753
Jeddah|Saudi Arabia|Asia/Riyadh|21.4858|39.1925
Kuwait City|Kuwait|Asia/Kuwait|29.3759|47.9774
Muscat|Oman|Asia/Muscat|23.5880|58.3829
Manama|Bahrain|Asia/Bahrain|26.2285|50.5860
Tehran|Iran|Asia/Tehran|35.6892|51.3890
Baghdad|Iraq|Asia/Baghdad|33.3152|44.3661
Jerusalem|Israel|Asia/Jerusalem|31.7683|35.2137
Tel Aviv|Israel|Asia/Jerusalem|32.0853|34.7818
Amman|Jordan|Asia/Amman|31.9454|35.9284
Beirut|Lebanon|Asia/Beirut|33.8938|35.5018
Cairo|Egypt|Africa/Cairo|30.0444|31.2357
Casablanca|Morocco|Africa/Casablanca|33.5731|-7.5898
Tunis|Tunisia|Africa/Tunis|36.8065|10.1815
Algiers|Algeria|Africa/Algiers|36.7538|3.0588
Lagos|Nigeria|Africa/Lagos|6.5244|3.3792
Abuja|Nigeria|Africa/Lagos|9.0765|7.3986
Accra|Ghana|Africa/Accra|5.6037|-0.1870
Nairobi|Kenya|Africa/Nairobi|-1.2921|36.8219
Addis Ababa|Ethiopia|Africa/Addis_Ababa|9.0320|38.7469
Dar es Salaam|Tanzania|Africa/Dar_es_Salaam|-6.7924|39.2083
Kampala|Uganda|Africa/Kampala|0.3476|32.5825
Johannesburg|South Africa|Africa/Johannesburg|-26.2041|28.0473
Cape Town|South Africa|Africa/Johannesburg|-33.9249|18.4241
Durban|South Africa|Africa/Johannesburg|-29.8587|31.0218
Delhi|India|Asia/Kolkata|28.6139|77.2090
Mumbai|India|Asia/Kolkata|19.0760|72.8777
Bengaluru|India|Asia/Kolkata|12.9716|77.5946
Hyderabad|India|Asia/Kolkata|17.3850|78.4867
Chennai|India|Asia/Kolkata|13.0827|80.2707
Kolkata|India|Asia/Kolkata|22.5726|88.3639
Pune|India|Asia/Kolkata|18.5204|73.8567
Ahmedabad|India|Asia/Kolkata|23.0225|72.5714
Jaipur|India|Asia/Kolkata|26.9124|75.7873
Lucknow|India|Asia/Kolkata|26.8467|80.9462
Kochi|India|Asia/Kolkata|9.9312|76.2673
Chandigarh|India|Asia/Kolkata|30.7333|76.7794
Karachi|Pakistan|Asia/Karachi|24.8607|67.0011
Lahore|Pakistan|Asia/Karachi|31.5204|74.3587
Islamabad|Pakistan|Asia/Karachi|33.6844|73.0479
Dhaka|Bangladesh|Asia/Dhaka|23.8103|90.4125
Kathmandu|Nepal|Asia/Kathmandu|27.7172|85.3240
Colombo|Sri Lanka|Asia/Colombo|6.9271|79.8612
Kabul|Afghanistan|Asia/Kabul|34.5553|69.2075
Tashkent|Uzbekistan|Asia/Tashkent|41.2995|69.2401
Almaty|Kazakhstan|Asia/Almaty|43.2220|76.8512
Bangkok|Thailand|Asia/Bangkok|13.7563|100.5018
Hanoi|Vietnam|Asia/Ho_Chi_Minh|21.0278|105.8342
Ho Chi Minh City|Vietnam|Asia/Ho_Chi_Minh|10.8231|106.6297
Singapore|Singapore|Asia/Singapore|1.3521|103.8198
Kuala Lumpur|Malaysia|Asia/Kuala_Lumpur|3.1390|101.6869
Jakarta|Indonesia|Asia/Jakarta|-6.2088|106.8456
Bali|Indonesia|Asia/Makassar|-8.3405|115.0920
Manila|Philippines|Asia/Manila|14.5995|120.9842
Hong Kong|Hong Kong|Asia/Hong_Kong|22.3193|114.1694
Macau|Macau|Asia/Macau|22.1987|113.5439
Taipei|Taiwan|Asia/Taipei|25.0330|121.5654
Beijing|China|Asia/Shanghai|39.9042|116.4074
Shanghai|China|Asia/Shanghai|31.2304|121.4737
Shenzhen|China|Asia/Shanghai|22.5431|114.0579
Guangzhou|China|Asia/Shanghai|23.1291|113.2644
Seoul|South Korea|Asia/Seoul|37.5665|126.9780
Tokyo|Japan|Asia/Tokyo|35.6762|139.6503
Osaka|Japan|Asia/Tokyo|34.6937|135.5023
Sydney|Australia|Australia/Sydney|-33.8688|151.2093
Melbourne|Australia|Australia/Melbourne|-37.8136|144.9631
Brisbane|Australia|Australia/Brisbane|-27.4698|153.0251
Perth|Australia|Australia/Perth|-31.9505|115.8605
Adelaide|Australia|Australia/Adelaide|-34.9285|138.6007
Auckland|New Zealand|Pacific/Auckland|-36.8485|174.7633
Wellington|New Zealand|Pacific/Auckland|-41.2865|174.7762
Fiji|Fiji|Pacific/Fiji|-18.1248|178.4501
`).map(([name, country, zone, lat, lon]) => ({ name, country, zone, lat: Number(lat), lon: Number(lon), id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-") }));

/** The offset of a zone from UTC, in minutes, on a given date (so summer time is taken into account). */
export function offsetOf(zone, date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: zone, timeZoneName: "longOffset" }).formatToParts(date);
  const text = parts.find((p) => p.type === "timeZoneName")?.value || "GMT+00:00";
  const m = /GMT([+-])(\d{1,2}):?(\d{2})?/.exec(text);
  if (!m) return 0;
  return (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] || 0));
}
/** How far the second zone is ahead of the first, in minutes. */
export const difference = (from, to, date = new Date()) => offsetOf(to, date) - offsetOf(from, date);
/** The short name a zone goes by on a date, such as IST or EST. */
export function zoneName(zone, date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: zone, timeZoneName: "short" }).formatToParts(date);
  return parts.find((p) => p.type === "timeZoneName")?.value || "";
}
/** Does this zone put its clocks forward at some point in the year? */
export function hasSummerTime(zone, year = new Date().getUTCFullYear()) {
  const jan = offsetOf(zone, new Date(Date.UTC(year, 0, 15)));
  const jul = offsetOf(zone, new Date(Date.UTC(year, 6, 15)));
  return jan !== jul;
}
export const clockAt = (minutes) => `${String(Math.floor(((minutes % 1440) + 1440) % 1440 / 60)).padStart(2, "0")}:${String(Math.round(((minutes % 60) + 60) % 60)).padStart(2, "0")}`;
/** The hours of the working day that two places share, as minutes after midnight in the first place. */
export function overlap(gap, dayStart = 540, dayEnd = 1020) {
  const start = Math.max(dayStart, dayStart - gap), end = Math.min(dayEnd, dayEnd - gap);
  return end > start ? { start, end, hours: (end - start) / 60 } : null;
}

/* ---------- the Sun ---------- */
const rad = (d) => (d * Math.PI) / 180, deg = (r) => (r * 180) / Math.PI;
/** Sunrise, sunset and more for a place and a date, by the usual NOAA method. Times are minutes after midnight, UTC. */
export function sunTimes(lat, lon, date = new Date(), zenith = 90.833) {
  const day = Math.floor((Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - Date.UTC(date.getUTCFullYear(), 0, 1)) / 86400000) + 1;
  const out = {};
  for (const [key, rise] of [["sunrise", true], ["sunset", false]]) {
    const t = day + ((rise ? 6 : 18) - lon / 15) / 24;
    const M = 0.9856 * t - 3.289;
    let L = M + 1.916 * Math.sin(rad(M)) + 0.020 * Math.sin(rad(2 * M)) + 282.634;
    L = ((L % 360) + 360) % 360;
    let RA = deg(Math.atan(0.91764 * Math.tan(rad(L))));
    RA = ((RA % 360) + 360) % 360;
    RA += (Math.floor(L / 90) * 90 - Math.floor(RA / 90) * 90);
    RA /= 15;
    const sinDec = 0.39782 * Math.sin(rad(L)), cosDec = Math.cos(Math.asin(sinDec));
    const cosH = (Math.cos(rad(zenith)) - sinDec * Math.sin(rad(lat))) / (cosDec * Math.cos(rad(lat)));
    if (cosH > 1) { out[key] = null; out.note = "the Sun never rises here on this date"; continue; }
    if (cosH < -1) { out[key] = null; out.note = "the Sun never sets here on this date"; continue; }
    const H = (rise ? 360 - deg(Math.acos(cosH)) : deg(Math.acos(cosH))) / 15;
    out[key] = ((H + RA - 0.06571 * t - 6.622 - lon / 15) % 24 + 24) % 24 * 60;
  }
  if (out.sunrise != null && out.sunset != null) {
    let length = out.sunset - out.sunrise;
    if (length < 0) length += 1440;
    out.dayLength = length;
    out.noon = (out.sunrise + length / 2) % 1440;
  }
  return out;
}
