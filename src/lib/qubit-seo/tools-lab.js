// Search copy for the tools in lib/qubit-tools-lab.js. id | the end of the title | a question | its answer
// Steps come from the kind of tool. The number checks, the elements and the DSA pages are written from their own data.
import { ELEMENT_TOOLS, LAB_MAIN } from "../qubit-tools-lab.js";
import { IDS } from "../qubit/id-checks.js";
import { DSA } from "../qubit/dsa.js";
import { EL, factsOf, heat, lead } from "../qubit/elements.js";

const COPY = `
on-page-seo-checker | title, headings and tags of any page | What does the checker look at? | The answer of the server, the title and description, headings, canonical address, alt texts, language, phone setup, share picture and structured data.
indexability-checker | robots.txt, noindex and canonical | Why is my page not on Google? | A noindex tag, a rule in robots.txt or a canonical address that points elsewhere are the usual causes. If all is fine here, look at the page in Search Console.
heading-structure-checker | the H1 to H6 outline | Can a page have more than one H1? | Yes, it works. One clear main heading is still easier for readers and screen readers.
image-alt-text-checker | find pictures without words | What makes a good alt text? | A few words that say what the picture shows, as you would tell someone on the phone.
broken-link-checker | find dead links on a page | Why does a working link show 403? | Some sites turn away automatic visits. Open those by hand before you change them.
link-extractor | every link on a page as CSV | Does it follow the links? | No. It reads one page and lists the links in its code.
redirect-checker | follow every step of a chain | Are redirects bad for SEO? | One is fine. Long chains slow the page down, so point the first address straight at the last.
http-header-checker | status and security headers | Which headers matter most? | For safety: strict-transport-security, content-security-policy and x-content-type-options. For speed: cache-control.
robots-txt-tester | is this page blocked? | Which rule wins when two fit? | The longest one. When both are the same length, Allow wins.
sitemap-checker | doubled and broken addresses | How many pages can a sitemap hold? | Up to 50,000 in one file of at most 50 MB. Larger sites use an index of sitemaps.
schema-markup-validator | check JSON-LD of any page | Does valid markup give rich results? | It makes them possible. Google decides for each search.
google-snippet-preview | titles and descriptions to the pixel | How long can a title be? | About 580 pixels on a computer, which is near 55 to 60 letters.
social-share-preview | Open Graph card and tags | Why does an old picture show up? | Facebook and others keep a copy. Use their own debugger to fetch the page again.
schema-markup-generator | FAQ, product, recipe and more | Where do I put the code? | Anywhere in the head or body of the page that it describes.
xml-sitemap-generator | from a list of pages | Do I need a sitemap? | Small sites do well without one. It helps new and large sites to be found sooner.
hreflang-tag-generator | for sites in several languages | What is x-default? | The page for people whose language you do not have, often one with a language choice.
utm-link-builder | campaign links for Analytics | Does it matter if I use capital letters? | Yes. Email and email count as two sources, so stay with small letters.
redirect-rule-generator | Apache, Nginx, Next.js and more | When should I use 302? | Only when the old page comes back later. For a real move use 301.
llms-txt-generator | a short guide for AI tools | Does llms.txt help me rank? | There is no proof of that. It is a small file that some AI tools may read.
keyword-suggestion-tool | what people type into Google | Can I see the search volume? | No. Google does not give that away in its suggestions. Its Keyword Planner has rough figures.
keyword-combiner | mix lists into phrases | How many phrases can it make? | Up to 20,000 at a time.
keyword-grouping-tool | clusters by shared words | Should each group get its own page? | Often, yes. Phrases that ask for the same thing belong on one page.
seo-text-checker | search word, length and repeats | What keyword density is best? | There is no magic number. Write for people and use the word where it fits.
seo-friendly-url-checker | and a cleaner version | Should I change my old addresses? | Only with a good reason, and then with a 301 redirect.
sound-effect-generator | retro game sounds in one click | Can I use the sounds in my game? | Yes. They are made on your device from numbers, so there is no recording that belongs to someone.
soundboard | 58 sounds on pads | Can I play it with the keyboard? | Yes. The small letter on a pad is its key.
whoosh-and-riser-generator | for cuts and trailers | How do I make a riser that hits? | Choose Riser into impact. The rise ends exactly where the hit starts.
alarm-and-siren-generator | sirens, bells and pulses | May I play a police siren on the road? | No. In most countries that is an offence. Use it in films and games.
footstep-sound-generator | wood, gravel, snow and more | How do I match a person who walks in a video? | Count the steps in ten seconds, times six, and set that pace.
engine-sound-generator | cars, bikes, trucks and planes | How do I make it speed up? | Set a higher speed at the end than at the start.
ui-sound-generator | taps, switches and alerts | How long should a button sound be? | Short: under 0.2 seconds for a tap and under 1 second for an alert.
game-sound-pack-generator | 24 sounds in a ZIP | Can I get the same pack again? | Yes. Keep the pack number. It always gives the same sounds.
sound-logo-maker | a tune for your brand | How long should it be? | Two to three seconds, with two to five notes.
voice-recorder | microphone to WAV | How long can I record? | As long as your device has memory. For more than an hour, save in parts.
voice-changer | robot, monster and more | Can I use my microphone? | Yes. Record yourself on the page or open a file.
audio-speed-changer | with or without the pitch | Does it sound natural? | From about 0.7 to 1.6 times, speech stays clear. Beyond that you hear small echoes.
audio-pitch-changer | up or down by semitones | How many semitones are in an octave? | Twelve. Plus 12 is one octave up.
slowed-reverb-maker | slow it down, add a room | Which settings are typical? | A speed of 0.8 to 0.9 with 30 to 50% reverb. For a sped-up mix use 1.25 with no reverb.
audio-equalizer | ten bands and presets | Which bands make a voice clearer? | Turn down below 125 Hz and lift 2 to 4 kHz a little.
bass-booster | more low end | Why does it get quieter? | More bass needs room. The whole song is turned down a little, so nothing distorts.
vocal-remover | karaoke from a stereo song | Why can I still hear the singer? | Echo on the voice is spread to both sides, so it stays. Mono files cannot be split this way.
silence-remover | cut the pauses | What if it cuts into words? | Lower the limit or leave more at each side.
8d-audio-maker | music that moves around you | Do I need headphones? | Yes. On speakers both ears hear both sides, and the effect is lost.
reverb-and-echo | rooms, halls and canyons | What is the difference? | An echo is a copy that you hear on its own. Reverb is thousands of copies that melt together.
bleep-censor | beep over any word | How do I find the time of a word? | Play the original and note the time, then write a range such as 0:04.5 - 0:05.2.
audio-leveler | even out quiet and loud | Is it good for music? | Better for speech. Music loses some of its life when all is equally loud.
audio-to-wav-converter | MP3, M4A, OGG and FLAC | Does WAV sound better than the MP3? | No. What the MP3 left out does not come back. WAV is useful for editing.
audio-visualizer | bars, rings and waves | Is my microphone recorded? | No. The sound only moves the picture.
video-speed-changer | slow motion and time lapse | Can I keep the voice normal? | Yes. Choose to keep the pitch.
compress-video | for mail and chat | Why did my file get larger? | It was packed tightly before. Choose a smaller picture or quality, or keep the first file.
vertical-video-maker | 9:16 with a blurred background | Is part of my video cut off? | Not with the blurred copy. Only Cut to fill crops the sides.
video-merger | join clips in order | Do the clips need the same size? | No. Each one is fitted into the shape that you choose.
add-text-to-video | titles and captions | Can the text show for a few seconds only? | Yes. Set from when and until when.
add-subtitles-to-video | burn SRT or VTT in | Can viewers turn them off? | No. They become part of the picture. To keep them separate, upload the SRT file to the player.
add-music-to-video | a song under your clip | Can I keep the first sound? | Yes. Both have their own volume.
add-logo-to-video | a watermark on every frame | Which picture works best? | A PNG with a clear background.
mute-video | silence it or turn it up | Can I make a quiet video louder? | Yes, up to three times. Very loud parts can then distort.
rotate-video | turn and mirror | Why does my phone video lie on its side? | Some players ignore the note about its direction. This turns the picture itself.
video-filters | looks and colours | Can I set them by hand? | Yes. Brightness, contrast, colour and blur have sliders.
reverse-video | play it backwards | Why only 30 seconds? | All frames are held in memory at once.
loop-video | repeat a clip | Is there a gap between the rounds? | There can be a very short one, as the clip jumps back to its start.
photo-slideshow-maker | pictures, zooms and music | How long is each picture shown? | From 1 to 12 seconds, as you like.
audio-visualizer-video-maker | songs and podcasts as video | Can I add a cover picture? | Yes. It fills the background, and the bars move in front of it.
screen-recorder | screen, window or tab | Does it work on a phone? | No. Phones do not let web pages record the screen. Use the recorder of the phone.
webcam-recorder | camera and microphone | Is it mirrored? | You see yourself as in a mirror. The saved video is the right way round.
subtitle-converter | SRT, VTT and timing | My subtitles come 2 seconds late. What do I enter? | Move by -2.
interactive-periodic-table | families, blocks and states | Which elements are liquid at room temperature? | Bromine and mercury. Gallium and caesium melt on a warm day.
periodic-table-trends | radius, density and more | Why do atoms get smaller to the right? | Each step adds a proton that pulls the same shell in more tightly.
compare-elements | facts side by side | What does the electronegativity gap tell? | A large gap points to an ionic bond, a small one to a covalent bond.
electron-shell-calculator | atoms and ions | Why does iron lose 4s electrons first? | They are in the outermost shell, so they are the easiest to take.
periodic-table-quiz | learn the symbols | Where should I start? | With the first 20 elements. They are most of what school asks for.
spell-with-elements | your name in symbols | Why does my name not work? | No symbol uses the letter J, and Q is missing too. Try a nickname.
printable-periodic-table | a large picture to print | Which paper size fits? | A4 or A3 on its side. The picture is about 2,200 pixels wide.
big-o-complexity-chart | from O(1) to O(n!) | What does O(n) mean? | Twice as much data takes about twice as much work.
pathfinding-visualizer | A*, Dijkstra, BFS and DFS | Which method is best? | A* for one goal on a map. Dijkstra when you need the way to every place.
maze-generator-visualizer | dig and solve | How is the maze made? | From a full grid, by digging into new cells and turning back at dead ends, so there is one way between any two places.
country-facts-finder | capital, money, plugs and more | Are territories in the list? | Yes, such as Greenland and Hong Kong.
country-calling-code-finder | +91, +44 and all others | Why does +1 have many countries? | The United States, Canada and many Caribbean islands share one plan. The next three digits tell them apart.
travel-plug-adapter-finder | plugs and voltage | Do I need a voltage converter? | Not for chargers marked 100-240 V. You do for hair dryers and kettles when the voltage differs.
public-holidays-by-country | dates for any year | Are regional holidays in the list? | No, only those of the whole country.
emergency-numbers-by-country | police, ambulance and fire | Does 112 work everywhere? | In all of the EU, and on most mobile phones elsewhere. Learn the local number too.
driving-side-by-country | left or right | How many places drive on the left? | About a third of all countries, mostly former British ones, and also Japan, Thailand and Indonesia.
number-and-date-format-by-country | commas, points and dates | Why is 1.234 not always one thousand? | In Germany the point marks thousands. In the United States it marks decimals.
india-income-tax-calculator | new and old regime compared | Up to what income is there no tax? | In the new regime up to ₹12 lakh of taxable income, through the rebate. With a salary that is ₹12.75 lakh.
`;
const BY = Object.fromEntries(COPY.trim().split("\n").map((l) => { const [id, tail, q, a] = l.split(" | "); return [id, { tail, q, a }]; }));
const USED = { "linear-search-visualizer": "For short or unsorted lists.", "binary-search-visualizer": "Whenever the list is sorted: dictionaries, databases and guessing games.", "two-pointers-visualizer": "For pairs in sorted lists, and for checking words that read the same backwards.", "sliding-window-visualizer": "For sums and counts over a stretch of fixed length, such as a 7-day average.", "maximum-subarray-visualizer": "For the best run in a list of gains and losses.", "kmp-string-search-visualizer": "For finding text in long files, where starting over after each miss is slow.",
  "merge-sort-visualizer": "When equal items must keep their order, and for data that does not fit in memory.", "quick-sort-visualizer": "In many standard libraries, because it is fast in practice and needs little memory.", "heap-sort-visualizer": "When memory is tight and the worst case has to stay fast.", "counting-sort-visualizer": "For whole numbers in a small range, such as marks or ages.", "radix-sort-visualizer": "For long lists of numbers or codes with the same length.",
  "linked-list-visualizer": "When items are added and removed at the front all the time.", "stack-visualizer": "For undo, for function calls and for checking brackets.", "queue-visualizer": "For print jobs, messages and anything that waits its turn.", "hash-table-visualizer": "For looking things up by name: caches, sets and dictionaries.",
  "binary-search-tree-visualizer": "For data that must stay sorted while it changes.", "avl-tree-visualizer": "When there are far more searches than changes.", "heap-visualizer": "For priority queues and for finding the largest few items.", "tree-traversal-visualizer": "Inorder for sorted output, preorder to copy a tree, postorder to delete one.", "trie-visualizer": "For autocomplete, spell checks and address tables in routers.", "union-find-visualizer": "For groups that grow together, as in Kruskal's method.",
  "bfs-visualizer": "For the fewest steps in a maze, a map or a friend network.", "dfs-visualizer": "For finding loops, ordering tasks and solving mazes.", "dijkstra-visualizer": "In maps and networks, when no length is below zero.", "bellman-ford-visualizer": "When some lengths are negative, as in currency exchange.", "floyd-warshall-visualizer": "For small graphs when every pair is needed.", "minimum-spanning-tree-visualizer": "For joining places with the least cable or road.", "topological-sort-visualizer": "For build steps, course plans and spreadsheets.",
  "recursion-tree-visualizer": "To see why remembering answers saves so much work.", "knapsack-visualizer": "For choosing the best set under a limit of weight, time or money.", "longest-common-subsequence-visualizer": "For comparing files and DNA.", "edit-distance-visualizer": "For spell checkers and fuzzy search.", "coin-change-visualizer": "For making an amount with the fewest pieces.", "n-queens-visualizer": "As the classic lesson in trying, failing and going back.", "tower-of-hanoi-visualizer": "To learn how a big problem is solved by smaller copies of itself.", "sudoku-solver-visualizer": "For puzzles and timetables with strict rules." };
const S = {
  url: ["Paste the address of a page.", "Press the button.", "Read what is fine and what to fix."], write: ["Fill in the boxes.", "Check the notes under the result.", "Copy it or save it as a file."], words: ["Type or paste your words.", "Read the result.", "Copy it or save it."],
  sfx: ["Choose a kind of sound.", "Change the settings and listen.", "Save it as a WAV file."], audio: ["Open a sound file.", "Choose the settings and press the button.", "Listen, and save the result as WAV."], video: ["Open your video.", "Choose the settings and check the preview.", "Press the button and save the new file."],
  dsa: ["Type your own values, or keep the example.", "Press Play, or go step by step.", "Follow the sentence and the marked line of the steps."], look: ["Choose or type a country.", "Read the answer.", "Change the country to compare."], id: ["Type the number.", "See if the form and the check digit are right.", "Read what the number says."], table: ["Open the tool.", "Choose an element or a setting.", "Read the facts below."],
};
const OWN = { "voice-recorder": ["Press Start recording and allow the microphone.", "Press Stop.", "Listen, and save it as WAV or as a small file."], "audio-visualizer": ["Use the microphone or open a file.", "Choose a look and two colours.", "Open it on the full screen."], "screen-recorder": ["Choose if you want sound and your microphone.", "Press Start and pick a screen, a window or a tab.", "Press Stop and save the video."], "webcam-recorder": ["Allow the camera and the microphone.", "Press Start, and Stop when you are done.", "Watch it and save the video."], "subtitle-converter": ["Paste subtitles or open a file.", "Move them in time if they are early or late.", "Save as SRT, VTT or plain text."], "photo-slideshow-maker": ["Add your pictures and put them in order.", "Choose the shape, the time and the music.", "Make the slideshow and save it."], "video-merger": ["Add your clips and put them in order.", "Choose the shape.", "Join them and save the file."], "audio-visualizer-video-maker": ["Choose the sound file.", "Pick a look, colours and a title.", "Make the video and save it."], soundboard: ["Tap a pad, or press its key.", "Add echo or room if you like.", "Tick the box to save sounds instead."], "game-sound-pack-generator": ["Listen to the pads.", "Press New pack until you like it.", "Save the ZIP."], "sound-logo-maker": ["Pick a mood and an instrument.", "Change the notes and the key.", "Save it as WAV."], "india-income-tax-calculator": ["Type your income for the year.", "Add your deductions for the old regime.", "Compare the two regimes line by line."], "big-o-complexity-chart": ["Move the slider for the size.", "Tap a row to mark its line.", "Compare the number of steps."], "pathfinding-visualizer": ["Pick a method.", "Draw walls or mud on the grid.", "Press Find the way."], "maze-generator-visualizer": ["Press New maze.", "Pick a method.", "Press Find the way to solve it."], "interactive-periodic-table": ["Type a name, a symbol or a number.", "Colour the table by family, state or block.", "Tap an element to see its card."] };
const kind = (t) => (t.sub === "seo-page" ? "url" : t.cat === "seo" ? (t.sub === "seo-make" ? "write" : "words") : t.cat === "countries" ? (IDS[t.id] ? "id" : "look") : t.cat === "periodic-table" ? "table" : t.cat);
const LOCAL = { seo: ["Can it open a page behind a login?", "No. It sees what a search engine sees: public pages only."], other: ["Are my files or words sent anywhere?", "No. Everything happens in your browser."] };
function main(t) {
  const c = BY[t.id], steps = OWN[t.id] || S[kind(t)], id = IDS[t.id], d = DSA[t.id];
  if (id) return { title: `${t.name}: check a ${id.name} from ${/^(United|Netherlands|Many)/.test(id.country) && id.country !== "Many countries" ? "the " : ""}${id.country === "Many countries" ? "any country" : id.country}`, steps, faq: [[`Does a good result mean that the ${id.field} is real?`, "No. It only means that it is written correctly. Only the office that gave it can confirm it."], ["Is the number stored or sent?", "No. It is checked in your browser and nothing is kept."], ["What does it look like?", `A sample is ${id.eg}.${id.note ? ` ${id.note}` : ""}`]] };
  if (d) return { title: `${t.name}: step by step`, steps, faq: [["When is it used?", USED[t.id]], ["How fast is it?", `Time: ${d.time}. Extra memory: ${d.space}.`], ["Can I use my own values?", "Yes. Type them in the boxes and the steps are worked out again."]] };
  return { title: `${t.name}: ${c.tail}`, steps, faq: [[c.q, c.a], t.sub === "seo-page" || t.id === "social-share-preview" ? LOCAL.seo : LOCAL.other] };
}
const element = (t, i) => { const e = EL[i], f = Object.fromEntries(factsOf(e)); return { title: `${e.name} (${e.symbol}): element ${e.z}, its facts and uses`, steps: [`Read the card of ${e.name.toLowerCase()}.`, "Look at its numbers and its place in the table.", "Go on to the next element or to one of its family."], faq: [[`What is ${e.name.toLowerCase()} used for?`, e.use], [`What kind of element is ${e.name.toLowerCase()}?`, lead(e)], [`How many electrons does ${e.name.toLowerCase()} have?`, `${e.z}, in shells of ${f["Electrons by shell"]}.`], ...(e.melt !== null ? [[`When does ${e.name.toLowerCase()} melt?`, `At ${heat(e.melt)}.`]] : [])] }; };
export const LAB_SEO = { ...Object.fromEntries(LAB_MAIN.map((t) => [t.id, main(t)])), ...Object.fromEntries(ELEMENT_TOOLS.map((t, i) => [t.id, element(t, i)])) };
