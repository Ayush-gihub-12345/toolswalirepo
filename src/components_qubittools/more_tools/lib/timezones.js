// Popular time zones for the World Clock and Meeting Time Planner: [IANA id, readable name]. The browser's own time
// zone data does the maths (including daylight saving), so nothing here is an offset typed by hand.
export const TIME_ZONES = [
  ['Pacific/Honolulu', 'Honolulu'],
  ['America/Anchorage', 'Anchorage'],
  ['America/Los_Angeles', 'Los Angeles (US Pacific)'],
  ['America/Vancouver', 'Vancouver'],
  ['America/Denver', 'Denver (US Mountain)'],
  ['America/Chicago', 'Chicago (US Central)'],
  ['America/Mexico_City', 'Mexico City'],
  ['America/New_York', 'New York (US Eastern)'],
  ['America/Toronto', 'Toronto'],
  ['America/Bogota', 'Bogota'],
  ['America/Sao_Paulo', 'Sao Paulo'],
  ['America/Argentina/Buenos_Aires', 'Buenos Aires'],
  ['Atlantic/Reykjavik', 'Reykjavik'],
  ['UTC', 'UTC'],
  ['Europe/London', 'London'],
  ['Europe/Dublin', 'Dublin'],
  ['Europe/Lisbon', 'Lisbon'],
  ['Europe/Paris', 'Paris'],
  ['Europe/Berlin', 'Berlin'],
  ['Europe/Madrid', 'Madrid'],
  ['Europe/Rome', 'Rome'],
  ['Europe/Amsterdam', 'Amsterdam'],
  ['Europe/Stockholm', 'Stockholm'],
  ['Europe/Athens', 'Athens'],
  ['Europe/Istanbul', 'Istanbul'],
  ['Europe/Moscow', 'Moscow'],
  ['Africa/Lagos', 'Lagos'],
  ['Africa/Cairo', 'Cairo'],
  ['Africa/Johannesburg', 'Johannesburg'],
  ['Africa/Nairobi', 'Nairobi'],
  ['Asia/Dubai', 'Dubai'],
  ['Asia/Karachi', 'Karachi'],
  ['Asia/Kolkata', 'India (Mumbai, Delhi, Bengaluru)'],
  ['Asia/Dhaka', 'Dhaka'],
  ['Asia/Bangkok', 'Bangkok'],
  ['Asia/Jakarta', 'Jakarta'],
  ['Asia/Singapore', 'Singapore'],
  ['Asia/Hong_Kong', 'Hong Kong'],
  ['Asia/Shanghai', 'Shanghai (China)'],
  ['Asia/Manila', 'Manila'],
  ['Asia/Seoul', 'Seoul'],
  ['Asia/Tokyo', 'Tokyo'],
  ['Australia/Perth', 'Perth'],
  ['Australia/Sydney', 'Sydney'],
  ['Pacific/Auckland', 'Auckland'],
];

export const zoneLabel = (id) => (TIME_ZONES.find(([tz]) => tz === id) || [id, id.split('/').pop().replace(/_/g, ' ')])[1];

// Browsers sometimes report an older name for a zone (Chrome says Asia/Calcutta for India). Map those to the current id.
const ALIASES = {
  'Asia/Calcutta': 'Asia/Kolkata',
  'Asia/Saigon': 'Asia/Ho_Chi_Minh',
  'Asia/Katmandu': 'Asia/Kathmandu',
  'Asia/Rangoon': 'Asia/Yangon',
  'Europe/Kiev': 'Europe/Kyiv',
  'America/Buenos_Aires': 'America/Argentina/Buenos_Aires',
  'Atlantic/Faeroe': 'Atlantic/Faroe',
  'Pacific/Samoa': 'Pacific/Pago_Pago',
  'Etc/UTC': 'UTC',
  'Etc/GMT': 'UTC',
};

/** The visitor's own zone, if the browser knows it. */
export function localZone() {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    return ALIASES[zone] || zone;
  } catch {
    return 'UTC';
  }
}

/** Time and short date in a zone, for example "14:05" and "Tue 3 Dec". */
export function zoneNow(timeZone, date = new Date(), hour12 = false) {
  const time = new Intl.DateTimeFormat(undefined, { timeZone, hour: '2-digit', minute: '2-digit', hour12 }).format(date);
  const day = new Intl.DateTimeFormat(undefined, { timeZone, weekday: 'short', day: 'numeric', month: 'short' }).format(date);
  return { time, day };
}
