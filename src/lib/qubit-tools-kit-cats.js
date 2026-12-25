// The kinds of tools made by the kits (lib/qubit-tools-kits.js), and the groups inside them. Kept apart from the tools
// so that the main list of categories stays small.
import { rows } from "./qubit-kits/make.js";

// id | label | what is in it | icon | colour
export const KIT_CATEGORIES = rows(`
gear-drawings|Gear drawings|Spur gear drawings by module and teeth, to save as DXF or SVG|settings|#475569
sprocket-drawings|Sprocket drawings|Chain sprocket drawings for ANSI and ISO chains, in DXF and SVG|settings|#57534e
fastener-drawings|Bolt and nut drawings|Dimensioned drawings of metric bolts, screws, nuts and washers|ruler|#0f766e
part-drawings|Bearing and beam drawings|Ball bearings, parallel keys, beam sections and pipes with sizes|layers|#1d4ed8
hole-tolerances|Hole tolerances|ISO 286 limits of holes such as 25 H7, with the matching shaft|target|#b45309
shaft-tolerances|Shaft tolerances|ISO 286 limits of shafts such as 25 g6, with the matching hole|target|#a16207
electronic-parts|Electronic parts|Resistor colour codes, capacitor codes and inductor bands|zap|#ca8a04
biotech|Biotech|Restriction sites, buffers, cell culture, antibiotics, codons and sequence tools|droplet|#059669
cyber-security|Cyber security|Ports, Windows event IDs, weaknesses, web headers, subnets, passwords and checksums|shieldCheck|#be123c
paint|Paint and colour|Paint in the browser, colour pages, mandala colouring and pixel art|palette|#c026d3
printable-paper|Printable paper|Graph, dot, lined, isometric, hex and music paper to print|grid|#2563eb
worksheets|Worksheets|Maths and writing practice sheets with answers, ready to print|penSquare|#7c3aed
printable-calendars|Printable calendars|Month and year calendars to print, with your own notes|calendar|#be185d
templates|Templates|Letters, forms and checklists to fill in, copy, save and print|book|#0369a1
generators|Generators|Random picks, test data, background patterns and retail barcodes|dice|#ea580c
`).map(([id, label, about, icon, tone]) => ({ id, label, about, icon, tone }));
