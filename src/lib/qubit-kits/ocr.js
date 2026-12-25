// Reading text from pictures and PDFs: the languages Tesseract can read and how the files are named.
import { rows } from "./make.js";

// code | language | script | right to left
export const OCR_LANGS = rows(`
afr|Afrikaans|Latin|
amh|Amharic|Ethiopic|
ara|Arabic|Arabic|yes
asm|Assamese|Bengali|
aze|Azerbaijani|Latin|
bel|Belarusian|Cyrillic|
ben|Bengali|Bengali|
bod|Tibetan|Tibetan|
bos|Bosnian|Latin|
bre|Breton|Latin|
bul|Bulgarian|Cyrillic|
cat|Catalan|Latin|
ceb|Cebuano|Latin|
ces|Czech|Latin|
chi_sim|Chinese (simplified)|Han|
chi_tra|Chinese (traditional)|Han|
chr|Cherokee|Cherokee|
cos|Corsican|Latin|
cym|Welsh|Latin|
dan|Danish|Latin|
deu|German|Latin|
div|Divehi|Thaana|yes
dzo|Dzongkha|Tibetan|
ell|Greek|Greek|
eng|English|Latin|
epo|Esperanto|Latin|
est|Estonian|Latin|
eus|Basque|Latin|
fas|Persian|Arabic|yes
fin|Finnish|Latin|
fra|French|Latin|
fry|Frisian|Latin|
gla|Scottish Gaelic|Latin|
gle|Irish|Latin|
glg|Galician|Latin|
guj|Gujarati|Gujarati|
hat|Haitian Creole|Latin|
heb|Hebrew|Hebrew|yes
hin|Hindi|Devanagari|
hrv|Croatian|Latin|
hun|Hungarian|Latin|
hye|Armenian|Armenian|
iku|Inuktitut|Canadian Aboriginal|
ind|Indonesian|Latin|
isl|Icelandic|Latin|
ita|Italian|Latin|
jav|Javanese|Latin|
jpn|Japanese|Japanese|
kan|Kannada|Kannada|
kat|Georgian|Georgian|
kaz|Kazakh|Cyrillic|
khm|Khmer|Khmer|
kir|Kyrgyz|Cyrillic|
kor|Korean|Hangul|
kur|Kurdish|Arabic|yes
lao|Lao|Lao|
lat|Latin|Latin|
lav|Latvian|Latin|
lit|Lithuanian|Latin|
ltz|Luxembourgish|Latin|
mal|Malayalam|Malayalam|
mar|Marathi|Devanagari|
mkd|Macedonian|Cyrillic|
mlt|Maltese|Latin|
mon|Mongolian|Cyrillic|
mri|Maori|Latin|
msa|Malay|Latin|
mya|Burmese|Myanmar|
nep|Nepali|Devanagari|
nld|Dutch|Latin|
nor|Norwegian|Latin|
oci|Occitan|Latin|
ori|Odia|Odia|
pan|Punjabi|Gurmukhi|
pol|Polish|Latin|
por|Portuguese|Latin|
pus|Pashto|Arabic|yes
que|Quechua|Latin|
ron|Romanian|Latin|
rus|Russian|Cyrillic|
san|Sanskrit|Devanagari|
sin|Sinhala|Sinhala|
slk|Slovak|Latin|
slv|Slovenian|Latin|
snd|Sindhi|Arabic|yes
spa|Spanish|Latin|
sqi|Albanian|Latin|
srp|Serbian|Cyrillic|
sun|Sundanese|Latin|
swa|Swahili|Latin|
swe|Swedish|Latin|
syr|Syriac|Syriac|yes
tam|Tamil|Tamil|
tat|Tatar|Cyrillic|
tel|Telugu|Telugu|
tgk|Tajik|Cyrillic|
tha|Thai|Thai|
tir|Tigrinya|Ethiopic|
ton|Tongan|Latin|
tur|Turkish|Latin|
uig|Uyghur|Arabic|yes
ukr|Ukrainian|Cyrillic|
urd|Urdu|Arabic|yes
uzb|Uzbek|Latin|
vie|Vietnamese|Latin|
yid|Yiddish|Hebrew|yes
yor|Yoruba|Latin|
`).map(([code, name, script, rtl]) => ({ code, name, script, rtl: !!rtl }));

// What the text is laid out like, as Tesseract counts it.
export const LAYOUTS = rows(`
3|A page of text, found automatically|Most documents and photographs of pages
6|One block of text|A screenshot or a cropped paragraph
4|Columns of text of different sizes|Newspapers and magazines
1|A page, with the writing direction worked out|Scans that may be turned around
11|Scattered text, in no order|Signs, labels and posters
7|A single line|A caption or a field from a form
8|A single word|A word cut out of a picture
13|One line, with no page analysis|A line already cut out tightly
`).map(([psm, name, when]) => ({ psm: Number(psm), name, when }));

export const OUTPUTS = rows(`
text|Plain text|The words alone
pdf|Searchable PDF|The picture with the text behind it, so it can be searched and copied
tsv|TSV table|Every word with its position and how sure the reader is
hocr|hOCR (HTML)|The layout as HTML, for other programs to read
`).map(([id, name, about]) => ({ id, name, about }));

/** Where the library, the engine and the trained data come from. */
export const OCR_PATHS = {
  worker: "/vendor/qubit/tesseract-worker.min.js",
  core: "/vendor/qubit/tesseract-core-simd-lstm.wasm.js",
  script: "/vendor/qubit/tesseract.min.js",
  langs: "https://tessdata.projectnaptha.com/4.0.0",
};
