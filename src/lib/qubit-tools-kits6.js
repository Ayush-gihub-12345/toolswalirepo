// The sixth set of kit tools: internet radio, and sample files of every format. Station lists are asked for by the visitor's own browser and the sound
// plays straight from each station, so this site neither holds nor passes on any audio.
// After changing this list run node scripts/build-kits.mjs
import { rows, slug } from "./qubit-kits/make.js";
import { INDIA_CITIES, INDIA_LANGUAGES, INDIA_NETWORKS, INDIA_STATES, RADIO_COUNTRIES, RADIO_GENRES } from "./qubit-kits/radio.js";
import { SAMPLE_EDGE, SAMPLE_FORMATS } from "./qubit-kits/samples.js";
import { ALIASES } from "./qubit-tools-alias.js";
import { CALC_IDS } from "./qubit-tools-ids.js";
import { KIT_CATEGORIES6 } from "./qubit-tools-kit-cats6.js";

export { KIT_CATEGORIES6 };

let made = null;
export const skipped6 = [];
function build() {
  const tools = [], subs = new Map(), LOOK = Object.fromEntries(KIT_CATEGORIES6.map((c) => [c.id, c]));
  const TAKEN = new Set([...CALC_IDS, ...Object.keys(ALIASES)]);
  function add(cat, sub, subLabel, kit, name, about, p, keywords = "", id = slug(name)) {
    if (TAKEN.has(id)) { skipped6.push(id); return; }
    const key = `${cat}-${sub}`, c = LOOK[cat];
    if (sub && !subs.has(key)) subs.set(key, { id: key, cat, label: subLabel, about: c.about, icon: c.icon });
    tools.push({ id, cat, ...(sub ? { sub: key } : {}), name, about, icon: c.icon, tone: c.tone, keywords, kit, p });
  }
  // One player: the most-played stations, listed so they can be started with a tap.
  add("radio", "player", "The player", "radioList", "Online radio player", "Pick a station from the list and it starts playing. Search by name, keep the ones you like and set a sleep timer.", {}, "online radio player live fm stations list click play free internet radio", "online-radio-player");
  for (const c of RADIO_COUNTRIES) {
    const where = c.name.replace(/^the /, "");
    add("radio", "countries", "By country", "radioList", `Radio stations in ${where}`, `Listen to live radio from ${c.name}: music, news and talk, with a search box and your own list of stations.`, { country: c.code }, `${where.toLowerCase()} radio online live fm stations listen`, `radio-stations-in-${slug(where)}`);
  }
  for (const g of RADIO_GENRES) add("radio", "kinds", "By kind of station", "radioList", `${g.name} radio stations`, `Live ${g.name.toLowerCase()} radio from around the world. ${g.about}, with a search box and your own list.`, { tag: g.tag }, `${g.name.toLowerCase()} radio online live stations listen`, `${slug(g.name)}-radio-stations`);
  // India, where people look for FM radio by state, by language, by network and by city.
  for (const x of INDIA_STATES) add("radio", "india-states", "India, by state", "radioList", `FM radio stations in ${x.name}`, `Live FM and internet radio from ${x.name}: about ${x.stations} stations, with film music, news and talk. Tap one to listen.`, { country: "IN", state: x.state }, `${x.name.toLowerCase()} fm radio online live stations india listen`, `fm-radio-stations-in-${slug(x.name)}`);
  for (const x of INDIA_LANGUAGES) add("radio", "india-languages", "India, by language", "radioList", `${x.name} radio stations online`, `Live radio in ${x.name}, spoken in ${x.where}. About ${x.stations} stations of songs, news and talk, ready to play.`, { country: "IN", language: x.language }, `${x.name.toLowerCase()} radio online fm live stations india listen`, `${slug(x.name)}-radio-stations-online`);
  for (const x of INDIA_NETWORKS) add("radio", "india-networks", "India, by network", "radioList", `${x.name} stations online`, `Listen to ${x.name}: ${x.about}. Tap a station and it starts.`, { country: "IN", name: x.search }, `${x.name.toLowerCase()} online fm radio live listen india`, `${slug(x.name)}-stations-online`);
  for (const x of INDIA_CITIES) add("radio", "india-cities", "India, by city", "radioList", `FM radio stations in ${x.name}`, `Radio stations named after ${x.name}, in ${x.state}: All India Radio channels and city FM, played straight from the station.`, { country: "IN", name: x.search }, `${x.name.toLowerCase()} fm radio online live stations listen`, `fm-radio-stations-in-${slug(x.name)}`);
  // Sample and test files, all in one kind of tool, sorted into sub-sections. Every file is built in the browser when
  // the button is pressed, from the options on the page.
  const SUBS = { Documents: ["documents", "Documents, sheets and slides"], Spreadsheets: ["documents", "Documents, sheets and slides"], Slides: ["documents", "Documents, sheets and slides"], Images: ["pictures", "Pictures"], Audio: ["sound", "Sound and video"], Video: ["sound", "Sound and video"], Data: ["data", "Data and code"], Code: ["data", "Data and code"], Archives: ["archives", "Archives"], Maps: ["models", "Maps, CAD and 3D"], "CAD and 3D": ["models", "Maps, CAD and 3D"], Other: ["other", "Calendars, contacts and subtitles"] };
  const PACKS = rows(`
documents|document|Nine documents, four spreadsheets and a slide deck
pictures|picture|Eight pictures: PNG, JPG, WebP, GIF, BMP, icon, SVG and PSD
sound|sound and video|A WAV, an MP3 and a short WebM video
data|data and code|Seven data formats and three source files
archives|archive|A ZIP, a TAR, a gzip file and a 7z archive
models|map and model|Map, CAD and 3D files: GeoJSON, KML, GPX, DXF, STL, OBJ and PLY
other|calendar and contact|Calendar, contact and subtitle files, plus an env file
`);
  for (const f of SAMPLE_FORMATS) {
    const EXT = f.ext.toUpperCase(), [sub, subLabel] = SUBS[f.group];
    add("sample-files", sub, subLabel, "sampleFile", `Sample ${EXT} file`, `A ${f.name.toLowerCase()} to test with: ${f.holds.toLowerCase()}. Set the options you want, then build and save it.`, { ext: f.ext }, `sample ${f.ext} file test dummy example download ${f.name.toLowerCase()}`, `sample-${slug(f.ext)}-file`);
  }
  for (const [pack, what, holds] of PACKS) {
    add("sample-files", "packs", "Packs of files", "samplePack", `Sample ${what} pack`, `${holds}, zipped into one download for filling a test folder or testing a converter.`, { pack }, `sample ${what} pack zip test files bundle every format`, `sample-${slug(what)}-pack`);
  }
  add("sample-files", "packs", "Packs of files", "samplePack", "Every sample file in one ZIP", "All fifty-two sample formats in a single archive, each one built in your browser, for testing a converter, a viewer or a backup.", { pack: "all" }, "every sample file zip all formats test pack download", "every-sample-file-in-one-zip");
  for (const e of SAMPLE_EDGE) {
    add("sample-files", "tricky", "Awkward files, to break things with", "sampleEdge", e.name, `${e.holds}. Software that copes with tidy files often trips over this one.`, { edge: e.id }, `${e.name.toLowerCase()} test file edge case awkward broken encoding`);
  }
  return { tools, subs: [...subs.values()] };
}
const once = () => (made ??= build());
export const kitTools6 = () => once().tools;
export const kitSubs6 = () => once().subs;
