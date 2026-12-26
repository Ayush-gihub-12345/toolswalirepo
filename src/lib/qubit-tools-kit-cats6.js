// The kinds of tools made by the sixth set of kits (lib/qubit-tools-kits6.js): internet radio and sample files.
import { rows } from "./qubit-kits/make.js";

// id | label | what is in it | icon | colour
export const KIT_CATEGORIES6 = rows(`
radio|Radio|Live radio: the player, country by country, by kind, and FM from India|headphones|#0369a1
sample-files|Sample files|Test files of any format, size or length, each one built in your browser|download|#4338ca
`).map(([id, label, about, icon, tone]) => ({ id, label, about, icon, tone }));
