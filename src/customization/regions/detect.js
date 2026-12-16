import { COUNTRY_CODES } from "./countries";
import { ZONES_BY_COUNTRY } from "./zones";

// Best guess of the reader's country from the browser. First the time zone (the most reliable signal a browser gives
// without asking for location), then the region part of the browser language ("en-IN" is India). Returns an ISO
// country code, or null when nothing matches.

let byZone = null;
const zoneMap = () => {
  if (!byZone) {
    byZone = new Map();
    for (const [code, zones] of Object.entries(ZONES_BY_COUNTRY)) for (const z of zones.split("|")) byZone.set(z, code);
  }
  return byZone;
};

export function regionFromZone(zone) {
  return (zone && zoneMap().get(zone)) || null;
}

export function regionFromLanguages(languages) {
  for (const tag of languages || []) {
    const m = /^[a-z]{2,3}-([A-Za-z]{2})\b/.exec(String(tag));
    const code = m && m[1].toUpperCase();
    if (code && COUNTRY_CODES.includes(code)) return code;
  }
  return null;
}

export function detectRegion() {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return regionFromZone(zone) || regionFromLanguages(navigator.languages?.length ? navigator.languages : [navigator.language]);
  } catch {
    return null;
  }
}
