// Search titles and intros for the second set of kit categories, and the steps and questions on their pages.
import { KIT2_KINDS } from "../qubit-tools-kits-count.js";

export const KIT_CAT_META2 = `
jewellery | Free jewellery calculators: gold purity, weight and value | Work out gold purity, metal weight, making charges and chain weight. Free calculators for the counter and the bench, with no sign-up.
ring-sizes | Free ring size converter: US, UK, EU, India and Japan | Free ring size charts between every country, Indian bangle sizes, and ways to measure your finger at home with a strip of paper.
gemstones | Free gemstone tools: weight from measurements and care | Free carat weight from the size of a cut stone, with hardness, density and cleaning advice for more than a hundred gems.
gem-astrology | Free navratna gemstone guide: planet, finger and weight | Free guides to the nine planetary stones: who wears which, in what metal, on which finger, and how many ratti.
diamond-sizes | Free diamond size chart: carat to millimetres by cut | Free millimetre sizes for every carat weight and cut, with the colour and clarity grades explained in plain words.
dxf-tools | Free DXF viewer and converter: SVG, PNG, PDF and G-code | Free DXF tools to view, measure and convert drawings, list layers, pull out text, and read which release wrote a DWG.
audio-convert | Free audio converter: WAV to MP3, M4A to MP3 and more | Free audio converters that run in your browser: any sound file to MP3 or WAV, at the bitrate and sample rate you choose.
ocr | Free OCR: picture and PDF to text in 100+ languages | Free OCR that reads text out of photographs and scanned PDFs in more than a hundred languages, in your own browser.
esign | Free PDF signing, signature maker and form photo resizer | Free tools to sign a PDF, make a see-through signature, and size a photograph or signature for any exam or form.
gis | Free GIS tools: coordinate and map file converters | Free tools to convert coordinates and map files, measure distance and area, and plan a drone survey.
map-grids | Free UTM zone and EPSG code reference | Free pages for all 60 UTM zones and the EPSG codes used in mapping, with central meridians and proj strings.
hair-colour | Free hair colour guide: shade numbers and developer | Free guides to hair colour levels, shade numbers, developer volumes and mixing, with grey coverage and toning.
skincare | Free skincare guide: active ingredients and routines | Free guides to skincare actives, what to use together, routine order, sun care and shelf life, in plain words.
beauty | Free beauty tools: nails, perfume, saree pleats and brows | Free beauty and dressing tools, from press-on nail sizes and perfume strength to saree pleats and bridal timelines.
shoe-sizes | Free shoe size converter: UK, US, EU, Japan and India | Free shoe size charts between every country, for men, women and children, with the foot length each size fits.
size-charts | Free clothing size charts: dress, shirt and children's | Free clothing size charts between countries, with the bust, waist and chest each size is cut for and how to measure.
bra-sizes | Free bra size calculator and converter: UK, US, EU, AU | Free band and cup sizing, sister sizes, and the same bra in UK, US, European, French and Australian sizing.
tailoring | Free tailoring guide: measurements and cloth needed | Free lists of the measurements each garment needs and how much cloth to buy, for Indian and western clothes.
`;

export const KIT_CAT_SEO2 = Object.fromEntries(KIT_CAT_META2.trim().split("\n").map((l) => {
  const [id, title, description] = l.split(" | ");
  return [id, { title: title.replace(/^Free (\w)/, (_, c) => c.toUpperCase()), intro: description.replace(/\bFree (\w)/g, (_, c) => c.toUpperCase()).replace(/,? free\b/gi, "") }];
}));

const jewel = [["Enter the weight and today's rate.", "Change the making charges and tax to match your bill.", "Read the value, line by line."], [["Where do I get today's rate?", "From your jeweller, a bullion exchange or a news site. Rates are quoted for pure metal, and the page allows for purity."], ["Does this include making charges?", "Yes, as a share of the metal value or as an amount for each gram, whichever your shop uses."]]];
const bench = [["Enter the sizes of the piece.", "Pick your metal.", "Read the weight and the metal to buy."], [["Is the weight exact?", "It is worked out from the size and the density of the metal. Allow about a tenth more for finishing and loss."], ["Which density is used?", "The standard density of the metal or karat chosen, which is shown with the answer."]]];
const sizes = [["Find your size on the scale you know.", "Read it off in every other country.", "Measure yourself if you are between sizes."], [["Why do brands differ?", "Clothing and shoe sizes are not standardised, so a size in one shop can be a size out in another. Go by the measurements."], ["How should I measure?", "The page says what to measure and where; do it over close-fitting clothes with the tape level."]]];
const gems = [["Measure the stone, or pick what you want to know.", "Read the answer.", "Check it against a certificate where the price depends on it."], [["Is a measurement enough to value a stone?", "No. Weight, colour, clarity, cut and treatment all matter, and only a laboratory can settle the last of those."], ["What is a ratti?", "An Indian weight for gemstones: 0.18125 grams, or about 0.906 of a carat."]]];
const astro = [["Read who the stone is for and how it is worn.", "Work out the weight for your own body weight.", "Buy only with a laboratory report."], [["Does a gemstone really work?", "That is a matter of belief and tradition, not of science. Nothing here is medical, legal or financial advice."], ["Which finger and metal?", "Each planet has its own, and the page states them along with the day and the mantra."]]];
const files = [["Drop your file in: it is read in your browser.", "Check what was found in it.", "Download the converted file."], [["Is my file uploaded?", "No. It is read and converted on your own computer, and never sent anywhere."], ["What is lost in the conversion?", "Anything the new format cannot hold, such as styling or timestamps. The page says what it keeps."]]];
const sound = [["Drop in the sound file.", "Choose the quality or sample rate.", "Convert it and save the new file."], [["Which formats can it read?", "Whatever your browser can decode, which includes MP3, WAV, M4A, AAC, OGG, FLAC and the sound inside most videos."], ["Is anything uploaded?", "No. The file is decoded and re-encoded in your browser, with the LAME encoder for MP3."]]];
const read = [["Drop in the picture or the scanned PDF.", "Pick how the text is laid out.", "Read, correct and copy the text, or save it."], [["Is my document uploaded?", "No. It is read in your browser. Only the trained data for the language is fetched, once, from the Tesseract project."], ["Why is some text wrong?", "OCR reads shapes, so a blurred, skewed or low-resolution scan reads badly. A straight scan of 300 dpi or more is far better than a photograph."]]];
const sign = [["Drop in the PDF, or draw your signature.", "Place it where it belongs.", "Save the signed file."], [["Is this a legally binding signature?", "It draws your signature onto the page. It is not a cryptographic digital signature, so where a qualified electronic signature is required, use a certified provider."], ["Is the file uploaded?", "No. The PDF is changed in your browser and saved on your own computer."]]];
const forms = [["Drop in your photograph or signature.", "Set the pixels and the largest file size the form allows.", "Download the file and upload it to the portal."], [["Are these the official sizes?", "They are the sizes usually asked for. Notices change, so always check the current one before you upload."], ["Why is my file still too large?", "A detailed background needs more data. Fewer pixels, or a plainer background, brings the size down."]]];
const maps = [["Enter the position, or drop in the file.", "Read it in the other system.", "Copy or download the result."], [["Which datum is used?", "WGS 84, the one GPS uses. Mixing datums is the usual reason a point lands in the wrong place."], ["How accurate is the conversion?", "UTM and MGRS are worked out to a few millimetres by the Krüger series."]]];
const guide = [["Find your level, shade or ingredient.", "Read what it does and what to pair it with.", "Work out the amounts you need."], [["Is this professional advice?", "No, it is a plain guide. A colourist or dermatologist can see your own hair and skin, which a web page cannot."], ["Do brands number things the same way?", "Not exactly. The level before the dot is reliable; the tones after it vary a little between makers."]]];
const print = [["Choose your options.", "Check the preview.", "Print it, or save it as a PDF."], [["How do I get a PDF?", "In the print window choose Save as PDF as the printer."], ["Can I print as many as I like?", "Yes, for home, class or office use."]]];

const KINDS2 = {
  jewelWeight: [["Type the amount in either box.", "Read the other straight away.", "Use the table for the amounts you need often."], [["Why does a tola differ by country?", "The tola is 11.6638 g in India and Pakistan; Bangladesh calls the same weight a bhori. Thailand's baht and the Gulf dirham are different weights again."], ["Is a carat the same as a karat?", "No. A carat is a weight for gemstones, 0.2 g. A karat is the purity of gold, out of 24."]]],
  karat: [["Read what the karat means.", "See its hallmark number and how much is pure gold.", "Compare it with the other karats."], [["What does 916 mean?", "916 parts gold in 1,000, which is 22 karat."], ["Which karat should I buy?", "22K for gold you intend to keep, 18K or 14K for rings and set pieces that must stand up to daily wear."]]],
  karatCompare: [["Read the two side by side.", "Look at purity, hardness and colour.", "Pick the one that suits the piece."], [["Is a higher karat better?", "It is purer and worth more by weight, but softer. For a ring worn every day, a lower karat lasts better."], ["Do both count as real gold?", "Yes. The difference is how much of the alloy is gold."]]],
  metalValue: jewel, jewelCalc: jewel, chain: bench, chainLength: sizes, metalWeight: bench, casting: bench, alloy: bench, plating: bench, setting: bench, gauge: bench,
  hallmark: [["Read what is stamped in that country.", "Check your own piece against it.", "Have an unmarked piece tested before paying gold prices."], [["Is a hallmark a promise of quality?", "It states the metal and its purity, nothing about the workmanship."], ["What if there is no mark at all?", "Ask the shop to test it in front of you. Many countries require a mark by law."]]],
  ringConvert: sizes, ringSize: sizes, ringMm: sizes, bangle: sizes, ringTool: sizes,
  gem: gems, gemWeight: gems, gemCare: [["Check whether the stone can go in an ultrasonic.", "Follow the cleaning method for it.", "Have the setting checked once a year."], [["Why is an ultrasonic risky?", "It shakes the stone thousands of times a second, which opens any crack already in it."], ["Can I use toothpaste?", "No. It is abrasive and dulls both the stone and the metal."]]],
  diamondSize: [["Read the millimetre size for that weight and cut.", "Compare it with the scale drawing.", "Check the measurements on the certificate."], [["Do two stones of the same carat look the same size?", "Not always. Cut depth changes how big a stone looks face up, sometimes by half a millimetre."], ["Which cut looks largest?", "For the same weight, oval, marquise and pear usually look larger than a round."]]],
  diamondGrade: [["Read what the grade means.", "See whether it shows to the naked eye.", "Compare it with the grades either side."], [["Which clarity is worth buying?", "A stone that is clean to the eye, often VS2 or SI1, looks the same as a flawless one in a ring and costs far less."], ["Who sets these grades?", "Gemmological laboratories, under ten times magnification and in controlled light."]]],
  navratna: astro, gemRatti: astro, signGem: astro, monthGem: astro, nakGem: astro, gemGuide: astro,
  dxf: files, geoFile: files, coord: maps, tileLevel: maps, mapScale: maps, utmZone: maps, epsgCode: maps, geoTool: maps,
  audio: sound, audioBitrate: sound, audioRate: sound, audioTool: sound,
  ocr: read, sign, formPhoto: forms, photoSize: forms,
  hairLevel: guide, hairShade: guide, developer: guide, hairTool: guide, active: guide, skinTool: guide, nail: guide, beautyTool: guide,
  shoeConvert: sizes, shoeSize: sizes, shoeWidth: sizes, dressSize: sizes, shirtSize: sizes, kidSize: sizes, sizeChart: sizes, braSize: sizes, braTool: sizes, tailorGuide: sizes, cloth: print,
};

/** The steps and questions for a tool of the second set, or null when it belongs to the first. */
export function kitSeo2(t) {
  if (!KIT2_KINDS.includes(t.kit)) return null;
  const [steps, faq] = KINDS2[t.kit];
  return { title: t.name, steps: [`Open ${t.name}. ${steps[0]}`, steps[1], steps[2]], faq };
}
