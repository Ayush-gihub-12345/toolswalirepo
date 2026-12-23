// SEO tools, sound effects, newer audio and video tools, country tools, the periodic table and the DSA visualizers.
// Names only: the code is in components_qubittools/{seo,sfx,audio,video,country,element,dsa}_tools and lib/qubit.
import { ELEMENTS } from "./qubit/chem.js";

export const LAB_SUBS = [
  ["seo", "seo-page", "Check a page or a site", "Titles, headings, links, redirects and sitemaps of a live page", "search"], ["seo", "seo-make", "Make the code", "Structured data, sitemaps, share tags and redirect rules", "code"], ["seo", "seo-words", "Keywords and text", "Ideas, groups and a check for your text", "quote"],
  ["periodic-table", "pt-tools", "Tables and tools", "The interactive table, trends, a quiz and more", "grid"], ["periodic-table", "pt-pages", "Every element", "A page with facts for each of the 118 elements", "sparkles"],
  ["dsa", "dsa-search", "Searching and arrays", "Search, two pointers and sliding windows", "search"], ["dsa", "dsa-sort", "Sorting", "Merge, quick, heap, counting and radix sort", "barChart"], ["dsa", "dsa-list", "Lists, stacks, queues and hashing", "How the simple structures store things", "layers"], ["dsa", "dsa-tree", "Trees and heaps", "Search trees, AVL, heaps, tries and sets", "share"], ["dsa", "dsa-graph", "Graphs and paths", "Walks, shortest ways, spanning trees and mazes", "compass"], ["dsa", "dsa-dp", "Recursion, dynamic programming and backtracking", "Tables, call trees and puzzles", "grid"],
  ["countries", "ct-look", "Look up a country", "Facts, plugs, holidays, calling codes and formats", "globe"], ["countries", "ct-asia", "India and Asia", "ID, tax and postal codes", "shieldCheck"], ["countries", "ct-europe", "Europe", "ID, tax and postal codes", "shieldCheck"], ["countries", "ct-america", "North and South America", "ID, tax and postal codes", "shieldCheck"], ["countries", "ct-other", "Africa, the Middle East and Oceania", "ID, tax and postal codes", "shieldCheck"],
].map(([cat, id, label, about, icon]) => ({ id, cat, label, about, icon }));

// > category | heading | colour starts a group; then id | name | about | icon | keywords
const LIST = `
> seo | seo-page | #2563eb
on-page-seo-checker | On-page SEO checker | Check the title, description, headings, pictures and more of any page. | search | seo audit website analyzer meta title description h1 checker score
indexability-checker | Indexability checker | See if anything stops Google or an AI bot from indexing a page. | eye | noindex checker google index robots canonical gptbot
heading-structure-checker | Heading structure checker | See the H1 to H6 outline of any page. | list | h1 h2 heading tags outline checker
image-alt-text-checker | Image alt text checker | Find the pictures on a page that have no alt text. | image | alt tag checker accessibility images
broken-link-checker | Broken link checker | Test the links on a page and find the dead ones. | x | dead links 404 checker website
link-extractor | Link extractor | List every link on a page, inside and outside the site. | share | extract urls from website get all links
redirect-checker | Redirect checker | Follow an address through every redirect to the end. | arrowRight | 301 302 redirect chain checker url tracer
http-header-checker | HTTP header checker | See the answer, the headers and the security headers of a page. | code | response headers status code security headers
robots-txt-tester | robots.txt tester | Test which paths a robot may visit, by Google's rules. | shield | robots txt validator checker googlebot blocked
sitemap-checker | Sitemap checker | Read an XML sitemap and find doubled or broken addresses. | layers | xml sitemap validator tester
schema-markup-validator | Schema markup validator | Check the JSON-LD of a page or your own code. | check | structured data testing tool json-ld validator
> seo | seo-make | #7c3aed
google-snippet-preview | Google snippet preview | See your title and description as a search result, with pixel widths. | search | serp preview simulator meta title length checker
social-share-preview | Social share preview | See the card that shows up when a link is shared, and get the tags. | share | open graph preview facebook whatsapp twitter card og image checker
schema-markup-generator | Schema markup generator | Make JSON-LD for FAQs, products, recipes, events and more. | code | structured data generator json-ld faq schema
xml-sitemap-generator | XML sitemap generator | Turn a list of pages into a sitemap.xml. | layers | sitemap maker create sitemap
hreflang-tag-generator | Hreflang tag generator | Make the language tags for a site in several languages. | globe | hreflang checker international seo alternate
utm-link-builder | UTM link builder | Add campaign tags to a link the right way. | share | campaign url builder google analytics tracking link
redirect-rule-generator | Redirect rule generator | Turn a list of old and new pages into rules for Apache, Nginx or Next.js. | arrowRight | bulk 301 redirects nginx apache cloudflare next.js
llms-txt-generator | llms.txt generator | Write an llms.txt file with your main pages for AI tools. | sparkles | llms txt ai seo geo aeo
> seo | seo-words | #0f766e
keyword-suggestion-tool | Keyword suggestion tool | Get the phrases people type, from Google's own suggestions. | lightbulb | keyword research tool autocomplete long tail ideas
keyword-combiner | Keyword combiner | Mix two or three lists into every phrase. | plus | keyword mixer merge words ppc
keyword-grouping-tool | Keyword grouping tool | Sort a long list of keywords into groups by shared words. | grid | keyword clustering cluster tool
seo-text-checker | SEO text checker | Check a text for a search word, sentence length and repeated words. | copy | content analyzer keyword density seo writing
seo-friendly-url-checker | SEO-friendly URL checker | Check an address and get a cleaner one. | check | url structure checker slug
> sfx | - | #db2777
sound-effect-generator | Sound effect generator | Make coins, lasers, jumps and explosions, then shape them by hand. | zap | sfx generator sfxr bfxr 8 bit retro game sounds maker
soundboard | Soundboard | 58 sound effects on pads: buttons, nature, cartoon, alarms, film and applause. | grid | sound board buttons sfx free sound effects download funny sounds
whoosh-and-riser-generator | Whoosh and riser generator | Make whooshes, risers and impacts for videos and trailers. | trendingUp | whoosh sound effect transition riser impact cinematic
alarm-and-siren-generator | Alarm and siren generator | Make police sirens, alarms and old air raid sirens. | bell | siren sound effect alarm sound police ambulance
footstep-sound-generator | Footstep sound generator | Steps on wood, gravel, snow, grass, tiles or in puddles. | activity | footsteps sound effect foley walking
engine-sound-generator | Engine sound generator | Cars, motorbikes, trucks and planes that speed up or slow down. | gauge | car engine sound effect motorbike vehicle
ui-sound-generator | UI sound generator | Taps, switches, success and error sounds for apps. | bell | app sounds notification sound button click maker
game-sound-pack-generator | Game sound pack generator | 24 matching game sounds in one ZIP. | download | game audio pack free sfx zip
sound-logo-maker | Sound logo maker | A short tune for your channel, app or podcast. | sparkles | audio logo sonic branding intro sound jingle maker
> audio | - | #4f46e5
voice-recorder | Voice recorder | Record your microphone and save it as WAV. | headphones | online mic recorder record audio dictaphone
voice-changer | Voice changer | Turn a voice into a robot, a monster, a chipmunk or an old radio. | user | voice modulator robot deep voice effects
audio-speed-changer | Audio speed changer | Make a recording faster or slower without changing the pitch. | gauge | change tempo slow down music speed up podcast
audio-pitch-changer | Audio pitch changer | Move a song or a voice up or down by semitones. | trendingUp | pitch shifter key changer transpose
slowed-reverb-maker | Slowed and reverb maker | Slow a song down and add reverb, or speed it up. | moon | slowed reverb generator nightcore lofi sped up
audio-equalizer | Audio equalizer | Ten bands to make a recording brighter, warmer or clearer. | settings | online eq graphic equalizer
bass-booster | Bass booster | Lift the low end of any song. | activity | bass boost online increase bass
vocal-remover | Vocal remover | Take the singer out of a stereo song for karaoke. | ghost | karaoke maker remove voice from song instrumental
silence-remover | Silence remover | Cut the pauses out of a recording. | crop | remove silence from audio podcast trim gaps
8d-audio-maker | 8D audio maker | Make a song walk round your head on headphones. | headphones | 8d converter surround auto pan
reverb-and-echo | Add reverb and echo | Put a recording in a room, a hall or a canyon. | layers | reverb online echo effect audio
bleep-censor | Bleep censor | Cover words with a beep or silence. | eyeOff | censor beep audio swear words mute
audio-leveler | Audio leveler | Make quiet and loud parts of speech even. | scale | normalize audio volume compressor podcast louder
audio-to-wav-converter | Audio to WAV converter | Turn MP3, M4A, OGG or FLAC files into WAV. | download | mp3 to wav m4a to wav converter sample rate mono
audio-visualizer | Audio visualizer | Watch music or your voice move as bars, rings or waves. | barChart | music visualizer spectrum analyzer mic
> video | - | #0ea5e9
video-speed-changer | Video speed changer | Make a video slower or faster, from a quarter to four times. | gauge | slow motion speed up video timelapse
compress-video | Video compressor | Make a video smaller by its size, quality and frames. | download | reduce video size mb whatsapp email
vertical-video-maker | Vertical video maker | Fit a wide video into 9:16 with a blurred background. | monitor | shorts reels tiktok 9:16 converter resize video blur background
video-merger | Video merger | Join several clips into one video. | plus | combine videos merge clips online joiner
add-text-to-video | Add text to a video | Write a title or a caption on a video. | quote | video text caption overlay
add-subtitles-to-video | Add subtitles to a video | Burn an SRT or VTT file into the picture. | list | hardcode subtitles srt to video burn captions
add-music-to-video | Add music to a video | Put a song or a voice under a video. | headphones | add audio to video background music
add-logo-to-video | Add a logo to a video | Put a watermark or a picture on every frame. | image | watermark video logo overlay
mute-video | Mute a video | Take the sound out of a video, or make it louder. | eyeOff | remove audio from video volume booster
rotate-video | Rotate and flip a video | Turn a video that lies on its side, or mirror it. | refresh | rotate video 90 degrees flip mirror
video-filters | Video filters | Give a clip a warm, old, vivid or black and white look. | palette | video effects brightness contrast sepia colour
reverse-video | Reverse a video | Play a clip backwards, with its sound. | refresh | backwards video rewind
loop-video | Loop a video | Repeat a clip up to 20 times in one file. | refresh | repeat video looper
photo-slideshow-maker | Photo slideshow maker | Turn pictures into a video with slow zooms and music. | image | photos to video slideshow with music
audio-visualizer-video-maker | Audio to video maker | Turn a song or a podcast into a video with moving bars. | barChart | audio to video converter music visualizer spectrum mp3 to mp4 waveform
screen-recorder | Screen recorder | Record your screen, a window or a tab, with sound. | monitor | record screen online no watermark capture
webcam-recorder | Webcam recorder | Record yourself with your camera and microphone. | eye | camera recorder online video selfie
subtitle-converter | Subtitle converter and fixer | Turn SRT into VTT or text, and move subtitles in time. | switch | srt to vtt shift subtitles sync delay
> periodic-table | pt-tools | #0d9488
interactive-periodic-table | Interactive periodic table | All 118 elements by family, block or state at any temperature. | grid | periodic table of elements chart chemistry
periodic-table-trends | Periodic table trends | See electronegativity, radius, density and more as colours and a graph. | trendingUp | electronegativity chart atomic radius ionization energy trend
compare-elements | Compare elements | Put two elements side by side, with the kind of bond they make. | gitCompare | element comparison bond type electronegativity difference
electron-shell-calculator | Electron shell and orbital calculator | Shells, orbitals and unpaired electrons of any atom or ion. | sparkles | electronic configuration orbital diagram bohr model ion
periodic-table-quiz | Periodic table quiz | Learn the symbols, or find elements in an empty table. | trophy | element symbols quiz game practice
spell-with-elements | Spell with elements | Write your name with chemical symbols and save the picture. | quote | periodic table name generator words breaking bad
printable-periodic-table | Printable periodic table | Save the table as a large picture, in colour or black and white. | download | periodic table png pdf print blank
> dsa | dsa-search | #2563eb
linear-search-visualizer | Linear search visualizer | Check numbers one by one until the right one turns up. | search | sequential search animation
binary-search-visualizer | Binary search visualizer | Halve a sorted list at each step. | search | binary search animation low mid high
two-pointers-visualizer | Two pointers visualizer | Find a pair with a given sum from both ends. | gitCompare | two sum sorted array technique
sliding-window-visualizer | Sliding window visualizer | Move a window along a list and keep its sum. | layers | fixed window maximum sum subarray
maximum-subarray-visualizer | Kadane's algorithm visualizer | Find the run of numbers with the biggest sum. | trendingUp | maximum subarray kadane dynamic
kmp-string-search-visualizer | KMP string search visualizer | Find a pattern without starting over after a miss. | quote | knuth morris pratt pattern matching lps
big-o-complexity-chart | Big O complexity chart | See how the work grows, from O(1) to O(n!). | barChart | time complexity graph big o notation cheat sheet
> dsa | dsa-sort | #7c3aed
merge-sort-visualizer | Merge sort visualizer | Split the list, then merge the halves in order. | barChart | merge sort animation divide and conquer
quick-sort-visualizer | Quick sort visualizer | Watch the pivot find its place. | barChart | quicksort animation partition pivot
heap-sort-visualizer | Heap sort visualizer | The list as a tree, with the biggest number on top. | barChart | heapsort animation heapify
counting-sort-visualizer | Counting sort visualizer | Sort by counting, without comparing. | barChart | counting sort animation
radix-sort-visualizer | Radix sort visualizer | Sort digit by digit with ten buckets. | barChart | radix sort animation bucket lsd
> dsa | dsa-list | #0891b2
linked-list-visualizer | Linked list visualizer | Insert, delete, find and reverse, link by link. | share | singly linked list animation reverse insert delete node
stack-visualizer | Stack visualizer | Push and pop, or check if brackets match. | layers | lifo push pop balanced parentheses
queue-visualizer | Queue visualizer | Plain, circular and priority queues. | list | fifo enqueue dequeue circular queue priority
hash-table-visualizer | Hash table visualizer | See clashes, chaining and probing. | hash | hash map collision linear probing chaining
> dsa | dsa-tree | #15803d
binary-search-tree-visualizer | Binary search tree visualizer | Insert, find and delete in a search tree. | share | bst animation insert delete
avl-tree-visualizer | AVL tree visualizer | Watch rotations keep the tree in balance. | scale | self balancing tree rotation animation
heap-visualizer | Heap visualizer | Min and max heaps, as a tree and a list. | trendingUp | binary heap priority queue min heap max heap
tree-traversal-visualizer | Tree traversal visualizer | Inorder, preorder, postorder and level order. | list | inorder preorder postorder bfs tree
trie-visualizer | Trie visualizer | Store words letter by letter in a prefix tree. | quote | prefix tree autocomplete
union-find-visualizer | Union-find visualizer | Join groups and find their roots. | users | disjoint set union dsu
> dsa | dsa-graph | #ea580c
bfs-visualizer | Breadth-first search visualizer | Visit a graph ring by ring with a queue. | compass | bfs graph traversal animation
dfs-visualizer | Depth-first search visualizer | Follow one way to its end, then go back. | compass | dfs graph traversal recursion
dijkstra-visualizer | Dijkstra's algorithm visualizer | Find the shortest way on your own graph. | target | shortest path weighted graph
bellman-ford-visualizer | Bellman-Ford visualizer | Shortest ways when lengths can be negative. | target | negative cycle shortest path
floyd-warshall-visualizer | Floyd-Warshall visualizer | Shortest ways between all pairs, in a table. | grid | all pairs shortest path matrix
minimum-spanning-tree-visualizer | Minimum spanning tree visualizer | Kruskal and Prim on the same graph. | share | mst kruskal prim
topological-sort-visualizer | Topological sort visualizer | Put tasks in an order that respects what comes first. | list | kahn algorithm dag order
pathfinding-visualizer | Pathfinding visualizer | Draw walls and mud, and race A*, Dijkstra, BFS and DFS. | compass | a star algorithm maze path finder grid
maze-generator-visualizer | Maze generator and solver | Dig a new maze and watch it being solved. | grid | maze maker solver algorithm random maze
> dsa | dsa-dp | #be123c
recursion-tree-visualizer | Recursion tree visualizer | See every call of Fibonacci, with and without memory. | share | fibonacci recursion memoization call stack
knapsack-visualizer | Knapsack visualizer | Fill the table of the 0/1 knapsack problem. | briefcase | 0/1 knapsack dynamic programming table
longest-common-subsequence-visualizer | Longest common subsequence visualizer | Fill the table and read the answer back. | copy | lcs dynamic programming
edit-distance-visualizer | Edit distance visualizer | Count the edits from one word to another. | quote | levenshtein distance dynamic programming
coin-change-visualizer | Coin change visualizer | Make an amount with the fewest coins. | dollar | minimum coins dynamic programming
n-queens-visualizer | N-queens visualizer | Place queens, get stuck and go back. | award | n queens backtracking animation chess
tower-of-hanoi-visualizer | Tower of Hanoi visualizer | Watch the discs move in the fewest steps. | layers | tower of hanoi solver recursion animation
sudoku-solver-visualizer | Sudoku solver visualizer | Solve any sudoku and see each try. | grid | sudoku solver backtracking step by step
> countries | ct-look | #0369a1
country-facts-finder | Country facts finder | Capital, money, languages, plugs and more for any country. | globe | country information capital currency language
country-calling-code-finder | Country calling code finder | Find the code of a country, or the country of a number. | bell | dialing code phone code isd code +91 which country
travel-plug-adapter-finder | Travel plug adapter finder | See if your plugs and voltage fit where you travel. | zap | plug type by country socket voltage adapter
public-holidays-by-country | Public holidays by country | The holidays of 18 countries for any year. | calendar | bank holidays federal holidays list 2027
emergency-numbers-by-country | Emergency numbers by country | Police, ambulance and fire numbers for a trip. | bell | 911 112 999 emergency phone number
driving-side-by-country | Driving side by country | Which side of the road each country drives on. | arrowRight | left hand traffic right hand drive countries
number-and-date-format-by-country | Number and date format by country | How each country writes numbers, money and dates. | hash | locale format decimal comma date format
iban-validator | IBAN validator | Check an IBAN from any country before you pay. | shieldCheck | iban checker bank account international
> countries | ct-asia | #ea580c
india-income-tax-calculator | India income tax calculator | Old and new regime side by side for tax year 2026-27. | calculator | income tax calculator india new regime old regime slab 2026-27 fy ay
aadhaar-number-validator | Aadhaar number validator | Check the form and the check digit of an Aadhaar number. | shieldCheck | aadhar card number check verhoeff india
pan-number-validator | PAN validator | Check a PAN and see what kind of holder it is for. | shieldCheck | pan card number check india
gst-number-validator | GST number validator | Check a GSTIN and read its state and PAN. | shieldCheck | gstin checker verify gst number india
ifsc-code-checker | IFSC code checker | Check the form of an IFSC and read the bank. | shieldCheck | bank ifsc india branch code
pin-code-state-finder | PIN code state finder | Find the state and district of an Indian PIN code. | compass | pincode finder india post
vehicle-number-state-finder | Vehicle number state finder | See which state and office an Indian number plate is from. | compass | rto code finder number plate india car
cnic-number-checker | CNIC number checker | Read the region of a Pakistani CNIC. | shieldCheck | pakistan id card nadra
chinese-id-validator | Chinese ID validator | Check a resident ID and its check digit. | shieldCheck | china resident identity card 身份证
hong-kong-id-validator | Hong Kong ID validator | Check the digit in brackets of an HKID. | shieldCheck | hkid check digit
singapore-nric-validator | Singapore NRIC validator | Check the last letter of an NRIC or FIN. | shieldCheck | nric fin checksum singapore
malaysia-mykad-checker | MyKad number checker | Read the birth date and state in a MyKad number. | shieldCheck | malaysia ic number state code
indonesia-nik-checker | NIK number checker | Read the province and birth date in an Indonesian NIK. | shieldCheck | ktp nik indonesia
> countries | ct-europe | #4f46e5
uk-postcode-finder | UK postcode area finder | Find the area of a British postcode. | compass | postcode lookup area united kingdom
national-insurance-number-checker | National Insurance number checker | Check the form of a UK National Insurance number. | shieldCheck | ni number format uk nino
nhs-number-checker | NHS number checker | Check the check digit of an NHS number. | shieldCheck | nhs number validator modulus 11
uk-number-plate-age-checker | UK number plate age checker | See when and where a British car was first registered. | compass | car registration year reg plate age
german-tax-id-validator | German tax ID validator | Check a Steuer-ID and its check digit. | shieldCheck | steueridentifikationsnummer steuer id germany
germany-postcode-finder | German postcode region finder | Find the region of a Postleitzahl. | compass | plz postleitzahl deutschland
french-social-security-number-validator | French social security number validator | Check a numéro de sécurité sociale and its key. | shieldCheck | nir insee numero securite sociale cle france
siret-siren-validator | SIRET and SIREN validator | Check a French company number and get its VAT number. | shieldCheck | siret siren verification tva france
dni-nie-validator | DNI and NIE validator | Check the letter of a Spanish DNI or NIE. | shieldCheck | letra dni nie calculadora spain
codice-fiscale-validator | Codice fiscale validator | Check an Italian tax code and read it. | shieldCheck | codice fiscale verifica italy tax code
partita-iva-validator | Partita IVA validator | Check an Italian VAT number. | shieldCheck | partita iva verifica italy vat
bsn-validator | BSN validator | Check a Dutch citizen service number. | shieldCheck | burgerservicenummer elfproef netherlands
portugal-nif-validator | Portuguese NIF validator | Check a Portuguese tax number. | shieldCheck | nif contribuinte portugal
pesel-validator | PESEL validator | Check a Polish PESEL and read the birth date. | shieldCheck | pesel sprawdz poland
personnummer-validator | Personnummer validator | Check a Swedish personal number. | shieldCheck | personnummer kontrollsiffra sweden
finnish-hetu-validator | Finnish personal ID validator | Check a henkilötunnus. | shieldCheck | henkilotunnus hetu tarkistus finland
norway-fodselsnummer-validator | Norwegian fødselsnummer validator | Check a Norwegian birth number and its two digits. | shieldCheck | fodselsnummer d-nummer norway
turkish-id-validator | Turkish ID validator | Check a TC Kimlik number. | shieldCheck | tc kimlik no dogrulama turkey
> countries | ct-america | #15803d
zip-code-state-finder | ZIP code state finder | Find the state of any US ZIP code. | compass | zip code lookup which state usa
us-routing-number-checker | US routing number checker | Check an ABA routing number. | shieldCheck | aba routing number validator bank
sin-number-validator | SIN validator | Check a Canadian Social Insurance Number. | shieldCheck | social insurance number canada luhn
canada-postal-code-finder | Canada postal code finder | Find the province of a Canadian postal code. | compass | postal code lookup province
cpf-validator | CPF validator | Check a Brazilian CPF. | shieldCheck | validador cpf brazil receita
cnpj-validator | CNPJ validator | Check a Brazilian CNPJ, with the new ones that hold letters. | shieldCheck | validador cnpj alfanumerico brazil
curp-validator | CURP validator | Check a Mexican CURP and read it. | shieldCheck | curp mexico verificar
chile-rut-validator | RUT validator | Check the last digit of a Chilean RUT. | shieldCheck | validador rut chile digito verificador
argentina-cuit-validator | CUIT and CUIL validator | Check an Argentine CUIT or CUIL. | shieldCheck | cuit cuil validador argentina
> countries | ct-other | #b45309
abn-validator | ABN validator | Check an Australian Business Number. | shieldCheck | abn lookup check australia
acn-validator | ACN validator | Check an Australian Company Number. | shieldCheck | acn check digit australia
tfn-validator | TFN validator | Check an Australian Tax File Number. | shieldCheck | tax file number check australia
australia-postcode-finder | Australian postcode finder | Find the state of an Australian postcode. | compass | postcode lookup australia state
south-african-id-validator | South African ID validator | Check an ID number and read the birth date. | shieldCheck | sa id number check south africa
israeli-id-validator | Israeli ID validator | Check a Teudat Zehut number. | shieldCheck | teudat zehut israel id check
emirates-id-validator | Emirates ID validator | Check the form of an Emirates ID number. | shieldCheck | uae id number check 784
`;
const TITLES = [];
let at = null; // the group that the lines below a ">" belong to
for (const l of LIST.trim().split("\n")) { const p = l.split(" | "); if (l.startsWith(">")) { at = [p[0].slice(2), p[1], p[2]]; continue; } const [id, name, about, icon, keywords] = p; TITLES.push({ id, cat: at[0], ...(at[1] === "-" ? {} : { sub: at[1] }), name, about, icon, tone: at[2], keywords }); }
export const ELEMENT_TOOLS = ELEMENTS.map((e) => ({ id: `${e.name.toLowerCase()}-element`, cat: "periodic-table", sub: "pt-pages", name: `${e.name} (${e.symbol})`, about: `Element ${e.number}: ${e.name.toLowerCase()} with its weight, electrons, melting point and uses.`, icon: "sparkles", tone: "#0d9488", keywords: `${e.symbol} ${e.number} ${{ Aluminium: "aluminum", Caesium: "cesium", Sulfur: "sulphur" }[e.name] || ""} element atomic number periodic table` }));
export const LAB_MAIN = TITLES;
export const LAB_TOOLS = [...TITLES, ...ELEMENT_TOOLS];
export const idsOf = (cat) => TITLES.filter((t) => t.cat === cat).map((t) => t.id);
