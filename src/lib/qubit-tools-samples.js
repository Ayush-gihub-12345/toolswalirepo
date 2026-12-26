// The sample file pages: one page per file format, with files to download and, where it makes sense, any size you like.
// The files are made by scripts/make-samples.py and live in public/samples. One line per format:
//   ending(s) | what it is called | group | what it is | what the samples are good for
export const SAMPLE_CATEGORIES = [
  { id: "sample-files", label: "Sample files", about: "Test files of every kind to download: PDF, Word, Excel, pictures, video, sound and data", icon: "download", tone: "#0369a1" },
];
export const SAMPLE_SUBS = [
  ["sample-doc", "Documents", "PDF, Word, PowerPoint, text and e-books", "book"],
  ["sample-table", "Tables and data", "Excel, CSV, JSON, XML and more", "grid"],
  ["sample-image", "Pictures", "JPG, PNG, WebP, HEIC and more", "image"],
  ["sample-video", "Video", "MP4, WebM, MOV and more", "play"],
  ["sample-audio", "Sound", "MP3, WAV, FLAC and more", "headphones"],
  ["sample-code", "Code and settings", "JavaScript, Python, SQL, YAML and more", "code"],
  ["sample-pack", "Archives", "ZIP, 7z, TAR and GZIP", "layers"],
].map(([id, label, about, icon]) => ({ id, cat: "sample-files", label, about, icon }));

const LINES = `
pdf | PDF | doc | a page layout that looks the same on every device | upload forms, viewers and PDF tools
docx | DOCX | doc | the file of Microsoft Word since 2007 | document imports, converters and previews
pptx | PPTX | doc | the file of Microsoft PowerPoint since 2007 | slide viewers and converters
odt | ODT | doc | the text file of LibreOffice and OpenOffice | open document readers
rtf | RTF | doc | formatted text that nearly every word processor opens | old and simple editors
txt | TXT | doc | plain text with no formatting | upload limits, readers and text tools
md | Markdown | doc | plain text with simple marks for headings and lists | renderers and note apps
html | HTML | doc | the language of web pages | browsers, parsers and converters
epub | EPUB | doc | an e-book that flows to fit the screen | reading apps
tex | LaTeX | doc | the source of a typeset paper | editors and compilers
xlsx | XLSX | table | the workbook of Microsoft Excel since 2007 | spreadsheet imports and reports
ods | ODS | table | the spreadsheet of LibreOffice | open spreadsheet readers
csv | CSV | table | a table as plain text, with commas between the cells | imports, databases and charts
tsv | TSV | table | a table as plain text, with tabs between the cells | imports and copy-paste from sheets
json | JSON | table | data as text, the way most web services send it | APIs, parsers and mock data
ndjson | NDJSON | table | one JSON object on each line | logs and streaming imports
xml | XML | table | data as text inside named tags | feeds, parsers and older systems
sqlite | SQLite | table | a whole database in one file | database apps
geojson | GeoJSON | table | places and shapes as JSON | maps
kml | KML | table | places for Google Earth and Maps | map imports
gpx | GPX | table | a walked or driven track | sports watches and route planners
ics | ICS | table | a calendar event | calendar imports
vcf | VCF | table | a contact card | address book imports
eml | EML | table | one saved e-mail | mail programs
jpg | JPG | image | a photo with strong compression | photo uploads, resizing and compression
jpeg | JPEG | image | the same format as JPG, with the longer ending | forms that check the ending
jfif | JFIF | image | a JPEG picture under another ending, as Windows sometimes saves it | uploads that refuse unknown endings
png | PNG | image | a picture without loss that can be see-through | logos, screenshots and transparency
webp | WebP | image | a smaller picture format for web pages | browsers and image pipelines
gif | GIF | image | a picture of up to 256 colours that can move | animations
svg | SVG | image | a drawing made of shapes, sharp at any size | icons and logos
bmp | BMP | image | a picture without compression | old programs and converters
tiff | TIFF | image | a picture for print and scans, with several pages if needed | scanners and print
heic | HEIC | image | the photo format of iPhones | uploads from phones
avif | AVIF | image | a new and very small picture format | modern browsers
ico | ICO | image | an icon with several sizes inside | favicons and Windows
jp2 | JPEG 2000 | image | a picture format used in archives and medicine | special viewers
eps | EPS | image | a drawing for print | print programs
tga | TGA | image | a simple picture used in games | game engines
ppm | PPM | image | a very simple picture used in teaching | image code
mp4 | MP4 | video | the video format that plays nearly everywhere | players, uploads and streaming
webm | WebM | video | an open video format for web pages | browsers
mov | MOV | video | the video format of Apple QuickTime | uploads from iPhones and Macs
avi | AVI | video | an older video format from Windows | converters and old players
mkv | MKV | video | a container that holds several tracks | media players
m4v | M4V | video | MP4 under the ending Apple uses | Apple players
wmv | WMV | video | Windows Media Video | older Windows programs
flv | FLV | video | the video format of the Flash years | converters
mpg | MPG | video | the MPEG-1 format of the Video CD | old players
ts | TS video | video | video cut for broadcast and streaming | streaming tools
3gp | 3GP | video | small video from early mobile phones | old phones
ogv | OGV | video | an open video format before WebM | browsers and converters
mp3 | MP3 | audio | sound with strong compression that plays everywhere | players, uploads and podcasts
wav | WAV | audio | sound without compression | editors and speech tools
ogg | OGG | audio | open compressed sound | games and browsers
flac | FLAC | audio | compressed sound that loses nothing | music players
m4a | M4A | audio | AAC sound in the wrapper Apple uses | iPhones and iTunes
aac | AAC | audio | sound that beats MP3 at the same size | streaming
opus | Opus | audio | sound for calls and streaming | voice apps
wma | WMA | audio | Windows Media Audio | older Windows programs
aiff | AIFF | audio | uncompressed sound from Apple | music programs
ac3 | AC3 | audio | the Dolby Digital sound of DVDs | home cinema
mid | MIDI | audio | notes, not sound: an instrument plays them | music programs
srt | SRT | video | subtitles as numbered lines | video players
vtt | VTT | video | subtitles for web players | HTML video
js | JavaScript | code | code that runs in browsers and Node.js | editors and highlighters
css | CSS | code | the styles of a web page | editors and minifiers
py | Python | code | a small Python script | editors and runners
java | Java | code | a small Java class | compilers
c | C | code | a small C program | compilers
php | PHP | code | a small PHP script | servers
sql | SQL | code | a table and its rows as commands | database imports
yaml | YAML | code | settings with indents instead of brackets | configuration tools
toml | TOML | code | settings in named sections | configuration tools
ini | INI | code | simple settings with names and values | configuration tools
env | ENV | code | settings for an app, one a line | deployment tools
log | LOG | code | what a server did, line by line | log viewers
zip | ZIP | pack | several files packed into one | unpacking and uploads
7z | 7z | pack | packed files, often smaller than a ZIP | unpacking
tar | TAR | pack | files put together without compression | Linux tools
gz | GZIP | pack | one file, or a TAR, made smaller | servers and Linux tools
bz2 | BZIP2 | pack | a TAR made smaller than GZIP can | Linux tools
xz | XZ | pack | a TAR squeezed very small | Linux tools
`;
const TONE = "#0369a1";
/** Formats whose page also makes a file of any size: text that repeats, or a file with skipped filler (see qubit/sample-size.js). */
export const SIZED = ["txt", "csv", "tsv", "json", "ndjson", "xml", "html", "md", "sql", "log", "pdf", "jpg", "jpeg", "png", "mp4", "mp3", "zip"];
export const FORMATS = LINES.trim().split("\n").map((l) => {
  const [ext, label, group, what, use] = l.split(" | ").map((x) => x.trim());
  return { ext, id: `sample-${ext === "ts" ? "ts-video" : ext === "mid" ? "midi" : ext}`, label, sub: `sample-${group}`, what, use };
});
export const formatOf = (id) => FORMATS.find((f) => f.id === id) || null;
const plain = (f) => `Sample ${f.label} files`;
export const SAMPLE_TOOLS = [
  ...FORMATS.map((f) => ({
    id: f.id, cat: "sample-files", sub: f.sub, name: plain(f), icon: SAMPLE_SUBS.find((s) => s.id === f.sub).icon, tone: TONE,
    about: SIZED.includes(f.ext) ? `Download ${f.label} test files, or make one of any size.` : `Download ${f.label} test files to try your app or tool with.`,
    keywords: `${f.ext} example test dummy demo file download ${f.label}`,
  })),
  { id: "dummy-file-generator", cat: "sample-files", sub: "sample-pack", name: "Dummy file generator", icon: "download", tone: TONE, about: "Make a test file of an exact size, from 1 KB to 200 MB, in the format you choose.", keywords: "random file any size test upload limit 1mb 5mb 10mb 100mb blank" },
];

export const SAMPLE_ALIASES = Object.fromEntries([
  ...FORMATS.flatMap((f) => { const x = f.id.slice(7); return [[`${f.id}-file`, f.id], [`${f.id}-files`, f.id], [`${f.id}-download`, f.id], [`${x}-sample`, f.id], [`${x}-sample-file`, f.id], [`${x}-sample-files`, f.id], [`${x}-test-file`, f.id], [`dummy-${x}`, f.id], [`dummy-${x}-file`, f.id]]; }),
  ["sample-word", "sample-docx"], ["sample-word-file", "sample-docx"], ["sample-word-document", "sample-docx"], ["sample-excel", "sample-xlsx"], ["sample-excel-file", "sample-xlsx"], ["sample-excel-data", "sample-xlsx"], ["sample-powerpoint", "sample-pptx"], ["sample-ppt", "sample-pptx"], ["sample-video", "sample-mp4"], ["sample-video-file", "sample-mp4"], ["sample-audio", "sample-mp3"], ["sample-audio-file", "sample-mp3"], ["sample-image", "sample-jpg"], ["sample-text-file", "sample-txt"], ["sample-markdown", "sample-md"], ["sample-javascript", "sample-js"], ["sample-python", "sample-py"], ["sample-gzip", "sample-gz"], ["sample-tif", "sample-tiff"],
  ["samples", "sample-files"], ["sample-file", "sample-files"], ["test-files", "sample-files"], ["file-samples", "sample-files"], ["dummy-file", "dummy-file-generator"], ["test-file-generator", "dummy-file-generator"],
]);
