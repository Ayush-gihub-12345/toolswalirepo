// Other addresses for tools that people know under another name. The calculators' other names are in qubit-tools-alias.js,
// which is made by scripts/build-calculators.mjs; the ones here are kept by hand.
import { ALIASES as CALC_ALIASES } from "./qubit-tools-alias.js";
import { RADIO_ALIASES } from "./qubit-tools-radio.js";
import { SAMPLE_ALIASES } from "./qubit-tools-samples.js";

const NAMES = `
percentage-calculator: percent-calculator percentage percent
pregnancy-due-date-calculator: due-date-calculator due-date
triangle-solver: triangle-calculator
roman-numerals: roman-numeral-converter roman-numerals-converter
random-number-generator: random-number
jpg-to-pdf: image-to-pdf images-to-pdf png-to-pdf photo-to-pdf jpeg-to-pdf
pdf-to-jpg: pdf-to-image pdf-to-jpeg pdf-to-images
merge-pdf: pdf-merge pdf-merger combine-pdf join-pdf merge-pdf-files
split-pdf: pdf-split pdf-splitter extract-pdf-pages extract-pages separate-pdf
compress-pdf: pdf-compressor reduce-pdf-size shrink-pdf pdf-compress
remove-pages: remove-pdf-pages delete-pdf-pages remove-pages-from-pdf
number-pages: add-page-numbers add-page-numbers-to-pdf pdf-page-numbers page-numbers
reorder-pdf-pages: organize-pdf organise-pdf rearrange-pdf
pdf-editor: edit-pdf edit-pdf-online
watermark-pdf: pdf-watermark add-watermark add-watermark-to-pdf
rotate-pdf: pdf-rotate
crop-pdf: pdf-crop
pdf-to-word: pdf-to-docx pdf-to-doc convert-pdf-to-word
pdf-to-excel: pdf-to-xlsx pdf-to-csv convert-pdf-to-excel
pdf-to-powerpoint: pdf-to-pptx pdf-to-ppt
word-to-pdf: docx-to-pdf doc-to-pdf convert-word-to-pdf
excel-to-pdf: xlsx-to-pdf
powerpoint-to-pdf: pptx-to-pdf ppt-to-pdf
protect-pdf: lock-pdf password-protect-pdf encrypt-pdf pdf-password
unlock-pdf: pdf-unlock remove-pdf-password
sign-pdf: pdf-sign esign-pdf pdf-signature
repair-pdf: fix-pdf pdf-repair
image-cropper: crop-image crop-photo
image-editor: photo-editor edit-image
convert-image: convert-to-jpg image-converter
compress-image: image-compressor compress-jpg compress-jpeg compress-png reduce-image-size
resize-image: image-resizer photo-resizer
remove-image-background-color: remove-background
meme-maker: meme-generator
auto-loan-calculator: car-loan-calculator car-payment-calculator auto-loan
simple-interest: simple-interest-calculator
fixed-deposit-calculator: fd-calculator fd-interest-calculator
take-home-paycheck-calculator: take-home-pay-calculator paycheck-calculator
hra-exemption-calculator: hra-calculator
pregnancy-conception-calculator: conception-calculator
log-calculator: logarithm-calculator
gcf-calculator: hcf-calculator
cumulative-gpa-calculator: cgpa-calculator
cm-to-in-converter: cm-to-inches centimeters-to-inches cm-to-inch cm-to-inches-converter
cm-to-ft-in-converter: cm-to-feet cm-to-feet-converter
foot-to-centimeter-converter: feet-to-cm ft-to-cm
ft-to-m-converter: feet-to-meters ft-to-meters feet-to-metres
g-to-oz-converter: grams-to-ounces g-to-oz grams-to-oz
l-to-gal-converter: liters-to-gallons litres-to-gallons l-to-gal
square-meters-to-square-feet-converter: sq-m-to-sq-ft sqm-to-sqft
acres-to-square-feet-converter: acre-to-square-feet acre-to-sq-ft
qr-code: qr-code-generator qr-generator qr-code-maker qr
base64: base64-encode base64-decode base64-encoder base64-decoder base64-converter
url-encoder: url-decoder url-encode url-decode
text-diff: diff-checker text-compare compare-text diff
color-picker-from-image: color-picker colour-picker
typing-speed-test: typing-test wpm-test
speed-test: internet-speed-test wifi-speed-test
my-ip: what-is-my-ip what-is-my-ip-address ip-address
countdown-timer: timer online-timer
notepad: online-notepad
audio-trimmer: audio-cutter mp3-cutter mp3-trimmer
image-convert-hub: webp-to-jpg heic-to-jpg svg-to-png
word-counter: letter-counter
`;
const own = Object.fromEntries(NAMES.trim().split("\n").flatMap((l) => { const [to, names] = l.split(": "); return names.split(" ").map((n) => [n, to]); }));
export const ALIASES = { ...CALC_ALIASES, ...RADIO_ALIASES, ...SAMPLE_ALIASES, ...own };
