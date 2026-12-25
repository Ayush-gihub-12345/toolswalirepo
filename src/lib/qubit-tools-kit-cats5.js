// The kinds of tools made by the fifth set of kits (lib/qubit-tools-kits5.js).
import { rows } from "./qubit-kits/make.js";

// id | label | what is in it | icon | colour
export const KIT_CATEGORIES5 = rows(`
psd-tools|Photoshop (PSD) tools|Open a PSD without Photoshop: view it, save the layers, read the text|layers|#1d4ed8
gif-tools|GIF tools|Make a GIF, take one apart, and change its speed, size and colours|play|#db2777
`).map(([id, label, about, icon, tone]) => ({ id, label, about, icon, tone }));
