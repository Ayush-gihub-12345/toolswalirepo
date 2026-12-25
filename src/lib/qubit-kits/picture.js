// Layered pictures and animations: what the PSD and GIF tools are built from.
import { rows } from "./make.js";

// The PSD tools. id | name | what it does
export const PSD_TOOLS = rows(`
psd-viewer|PSD viewer|Open a Photoshop file and look through its layers without Photoshop.
psd-to-png|PSD to PNG converter|Flatten a Photoshop file to a PNG, keeping see-through parts.
psd-to-jpg|PSD to JPG converter|Flatten a Photoshop file to a JPG at the quality you choose.
psd-to-webp|PSD to WebP converter|Flatten a Photoshop file to a WebP, which is smaller than PNG or JPG.
psd-to-pdf|PSD to PDF converter|Put a Photoshop file on a PDF page at its own size.
psd-layers|PSD layer extractor|Save every layer of a Photoshop file as its own PNG, in a ZIP.
psd-layer-list|PSD layer list|List every layer and group, with its size, position and opacity.
psd-info|PSD file information|Size, colour mode, bit depth, layer count and what made the file.
psd-text|PSD text extractor|Pull the words out of every text layer in a Photoshop file.
psd-resize|PSD resize and export|Flatten a Photoshop file and save it at a new size.
psd-colours|PSD colour palette|The colours a Photoshop file actually uses, with their codes.
psd-thumbnail|PSD thumbnail maker|Make a small preview of a Photoshop file for a listing or a gallery.
`).map(([id, name, about]) => ({ id, name, about }));

// The GIF tools. id | name | what it does | does it need to read an existing GIF?
export const GIF_TOOLS = rows(`
gif-maker|GIF maker from pictures|Turn a set of pictures into an animated GIF, at the speed you choose.|no
gif-splitter|GIF frame splitter|Pull every frame out of a GIF and save them as PNGs in a ZIP.|yes
gif-reverse|GIF reverser|Play a GIF backwards, or forwards then backwards.|yes
gif-speed|GIF speed changer|Make a GIF faster or slower without losing frames.|yes
gif-resize|GIF resizer|Make a GIF smaller or larger, keeping the animation.|yes
gif-crop|GIF cropper|Cut a GIF down to the part you want to keep.|yes
gif-optimise|GIF optimiser|Make a GIF smaller with fewer colours and fewer frames.|yes
gif-to-png|GIF to PNG converter|Save the first frame, or every frame, of a GIF as a PNG.|yes
gif-to-jpg|GIF to JPG converter|Save a frame of a GIF as a JPG on a background colour you pick.|yes
gif-to-webp|GIF to WebP converter|Save a frame of a GIF as a WebP.|yes
gif-info|GIF information|Size, frame count, speed, colours and loop setting of a GIF.|yes
gif-loop|GIF loop changer|Set a GIF to loop forever, once, or a set number of times.|yes
gif-text|Text GIF maker|Make an animated GIF from words, in your own colours.|no
gif-from-images-slideshow|GIF slideshow maker|Turn photographs into a slideshow GIF with a pause on each.|no
`).map(([id, name, about, reads]) => ({ id, name, about, reads: reads === "yes" }));

// Picture formats a browser can turn into one another on its own.
export const CANVAS_FORMATS = rows(`
png|PNG|image/png|Keeps see-through parts, loses nothing
jpg|JPG|image/jpeg|Small photographs, no see-through parts
webp|WebP|image/webp|Smaller than both, with see-through parts
`).map(([id, name, mime, note]) => ({ id, name, mime, note }));
