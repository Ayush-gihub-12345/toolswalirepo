// Internet radio: the countries and kinds of station worth a page of their own, and the pieces the player needs.
// Station lists come from the Radio Browser directory, asked for by the visitor's own browser; the sound then plays
// straight from the station. Nothing is held or passed on by this site.
import { rows } from "./make.js";

/** Where the directory lives, and what it asks of anyone using it. */
export const DIRECTORY = {
  api: "https://de1.api.radio-browser.info/json",
  name: "Radio Browser",
  site: "https://www.radio-browser.info",
  note: "A community directory of station addresses, given away freely. The stations themselves belong to whoever runs them.",
};

// Countries with enough stations to be worth their own page. code | name | stations when this was written
export const RADIO_COUNTRIES = rows(`
US|the United States|12579
DE|Germany|6867
FR|France|3210
BR|Brazil|2859
CN|China|2655
GB|the United Kingdom|2462
RU|Russia|2462
GR|Greece|2098
MX|Mexico|1915
IT|Italy|1830
ES|Spain|1795
AU|Australia|1729
CA|Canada|1705
CO|Colombia|1412
NL|the Netherlands|1352
AR|Argentina|1242
PL|Poland|1046
IN|India|944
RO|Romania|935
TR|Türkiye|800
CL|Chile|752
CH|Switzerland|723
PH|the Philippines|698
AE|the United Arab Emirates|663
ID|Indonesia|660
BE|Belgium|604
PT|Portugal|552
PE|Peru|501
VE|Bolivarian Republic Of Venezuela|492
RS|Serbia|486
AT|Austria|443
BG|Bulgaria|385
HU|Hungary|380
UY|Uruguay|352
UA|Ukraine|343
CZ|Czechia|325
EC|Ecuador|319
HR|Croatia|307
DK|Denmark|298
SE|Sweden|268
ZA|South Africa|240
NZ|New Zealand|239
IE|Ireland|238
KW|Kuwait|209
UG|Uganda|199
NO|Norway|196
BA|Bosnia And Herzegovina|178
GH|Ghana|178
IL|Israel|174
TW|Taiwan, Republic Of China|173
LV|Latvia|167
DO|the Dominican Republic|165
NP|Nepal|157
FI|Finland|156
SK|Slovakia|153
BO|Bolivia|148
PY|Paraguay|143
TH|Thailand|143
HN|Honduras|142
JP|Japan|142
KE|Kenya|142
SI|Slovenia|141
EE|Estonia|130
LB|Lebanon|129
`).map(([code, name, stations]) => ({ code, name, stations: Number(stations) }));

// The kinds of station people look for. tag used by the directory | what to call it | what you will hear
export const RADIO_GENRES = rows(`
pop|Pop|The current charts and the ones everyone knows
rock|Rock|Guitars, from classic to current
news|News|Rolling news and current affairs
talk|Talk|Phone-ins, interviews and discussion
dance|Dance|Club music, house and its cousins
jazz|Jazz|Standards, bebop and the modern side
classical|Classical|Orchestral, chamber and opera
oldies|Oldies|The hits of decades past
hits|Top 40|Whatever is selling this week
country|Country|Nashville and everything around it
electronic|Electronic|Beats made with machines
chillout|Chillout|Slow, easy listening for working to
metal|Metal|Loud guitars, in all its forms
hip hop|Hip hop|Rap, beats and the turntable
reggae|Reggae|Roots, dub and dancehall
blues|Blues|Twelve bars and a hard story
folk|Folk|Songs passed down and newly written
soul|Soul|Motown, funk and the voice
latin|Latin|Salsa, cumbia, reggaeton and more
indie|Indie|Guitar bands off the main road
80s|1980s|Synths, big drums and bigger hair
90s|1990s|Grunge, britpop and early dance
70s|1970s|Disco, prog and glam
60s|1960s|Beat groups and the first wave
christian|Christian|Worship, teaching and gospel
gospel|Gospel|Choirs and praise
bollywood|Bollywood|Hindi film songs, old and new
devotional|Devotional|Bhajans, kirtan and prayer
classic hits|Classic hits|The songs that stayed
lounge|Lounge|Easy listening and cocktail hour
ambient|Ambient|Long, quiet soundscapes
sports|Sports|Commentary, scores and phone-ins
public radio|Public radio|Stations paid for by their listeners
community radio|Community radio|Run by and for a town or a group
`).map(([tag, name, about]) => ({ tag, name, about }));

/* ---------- India, where FM radio is looked for state by state and language by language ---------- */
// Only the states, languages and networks the directory really holds stations for; the counts were checked against it.
// name as the directory spells it | what to call it | stations when this was written
export const INDIA_STATES = rows(`
Tamil Nadu|Tamil Nadu|47
Maharashtra|Maharashtra|45
Andhra Pradesh|Andhra Pradesh|21
Karnataka|Karnataka|19
Kerala|Kerala|19
Rajasthan|Rajasthan|19
Madhya Pradesh|Madhya Pradesh|17
Uttar Pradesh|Uttar Pradesh|15
West Bengal|West Bengal|15
Delhi|Delhi|13
Gujarat|Gujarat|13
Odisha|Odisha|11
Punjab|Punjab|10
Telangana|Telangana|10
Assam|Assam|9
Jharkhand|Jharkhand|9
Chhattisgarh|Chhattisgarh|8
Bihar|Bihar|7
Jammu and Kashmir|Jammu and Kashmir|6
Meghalaya|Meghalaya|5
Uttarakhand|Uttarakhand|5
Haryana|Haryana|4
Himachal Pradesh|Himachal Pradesh|4
Goa|Goa|3
Nagaland|Nagaland|3
Tripura|Tripura|3
`).map(([state, name, stations]) => ({ state, name, stations: Number(stations) }));

// language as the directory spells it | what to call it | where it is spoken | stations when this was written
export const INDIA_LANGUAGES = rows(`
hindi|Hindi|the north and the centre, and film music everywhere|200
tamil|Tamil|Tamil Nadu, Puducherry and the Tamil diaspora|167
malayalam|Malayalam|Kerala and the Gulf|75
english|English|the cities, and the news and pop stations|63
kannada|Kannada|Karnataka|31
telugu|Telugu|Andhra Pradesh and Telangana|26
punjabi|Punjabi|Punjab, Haryana and the Punjabi diaspora|25
marathi|Marathi|Maharashtra and Goa|20
bengali|Bengali|West Bengal and Tripura|10
gujarati|Gujarati|Gujarat and Mumbai|6
bhojpuri|Bhojpuri|eastern Uttar Pradesh and Bihar|5
`).map(([language, name, where, stations]) => ({ language, name, where, stations: Number(stations) }));

// The networks with enough stations in the directory to fill a page. search term | what to call it | what it is
export const INDIA_NETWORKS = rows(`
akashvani|Akashvani (All India Radio)|the national broadcaster, city by city and language by language
fm rainbow|AIR FM Rainbow|All India Radio's city FM channels, music and talk together
fm gold|AIR FM Gold|All India Radio's news and talk channel in the big cities
vividh bharati|Vividh Bharati|All India Radio's film-song service, carried from dozens of cities
mirchi|Radio Mirchi|Bollywood hits on 98.3 FM, with Mirchi Love and the 90s channel
`).map(([search, name, about]) => ({ search, name, about }));

// Cities whose own stations carry the city's name. search term | what to call it | the state it is in
export const INDIA_CITIES = rows(`
chennai|Chennai|Tamil Nadu
mumbai|Mumbai|Maharashtra
kolkata|Kolkata|West Bengal
hyderabad|Hyderabad|Telangana
`).map(([search, name, state]) => ({ search, name, state }));
