// The kinds of tools made by the second set of kits (lib/qubit-tools-kits2.js).
import { rows } from "./qubit-kits/make.js";

// id | label | what is in it | icon | colour
export const KIT_CATEGORIES2 = rows(`
jewellery|Jewellery|Gold purity, jewellers' weights, metal weight, alloys, chains and plating|award|#b45309
ring-sizes|Ring and bangle sizes|Ring sizes from country to country, and Indian bangle sizes|target|#be185d
gemstones|Gemstones|What each stone is, and what a cut stone of any size weighs|sparkles|#7c3aed
gem-astrology|Gemstone astrology|Navratna stones by planet, sign, nakshatra and birth month|star|#c2410c
diamond-sizes|Diamond sizes|Carat to millimetres for every cut, with the grades explained|sparkles|#0891b2
dxf-tools|DXF and DWG tools|Open, view, measure and convert DXF drawings, and read a DWG's version|ruler|#1d4ed8
audio-convert|Audio converters|Turn any sound file into MP3 or WAV, and change bitrate and sample rate|headphones|#16a34a
ocr|OCR: picture to text|Read text out of pictures and PDFs in more than a hundred languages|eye|#4f46e5
esign|Sign and stamp|Sign a PDF, make a signature, and size a photo for any form|penSquare|#0f766e
gis|Maps and coordinates|Convert coordinates, measure on the map, and change between map file formats|globe|#15803d
map-grids|Map grids and EPSG codes|UTM zones, EPSG codes and what each projection is for|compass|#0369a1
hair-colour|Hair colour|Shade numbers, developer volumes, mixing and grey coverage|palette|#9333ea
skincare|Skincare|Active ingredients, what to mix, routine order and sun care|droplet|#db2777
beauty|Beauty and dressing|Nails, perfume, brows, saree draping and bridal planning|heart|#e11d48
shoe-sizes|Shoe sizes|Shoe sizes between the UK, US, Europe, Japan and India|switch|#0d9488
size-charts|Clothing size charts|Dress, shirt and children's sizes from country to country|user|#2563eb
bra-sizes|Bra sizes|Band and cup sizes, sister sizes, and the UK, US, EU and AU scales|user|#be123c
tailoring|Tailoring|Measurements and cloth for Indian and western garments|crop|#a16207
`).map(([id, label, about, icon, tone]) => ({ id, label, about, icon, tone }));
