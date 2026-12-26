// Search titles and intros for the radio and sample-file categories, and the steps and questions on their pages.
import { KIT6_KINDS } from "../qubit-tools-kits-count.js";

export const KIT_CAT_META6 = `
radio | Free online radio: listen live to FM and internet stations | Free radio player with stations from 64 countries, every kind of music, and FM from India by state, language and network.
sample-files | Free sample files of every format: PDF, Word, JPG, MP3 and more | Free test files of 52 formats, built to order: choose how many pages, rows, seconds or pixels you want, then save the file or a whole pack.
`;

export const KIT_CAT_SEO6 = Object.fromEntries(KIT_CAT_META6.trim().split("\n").map((l) => {
  const [id, title, description] = l.split(" | ");
  return [id, { title: title.replace(/^Free (\w)/, (_, c) => c.toUpperCase()), intro: description.replace(/\bFree (\w)/g, (_, c) => c.toUpperCase()).replace(/,? free\b/gi, "") }];
}));

const list = [["Pick a station from the list.", "Press play, and set the volume.", "Star the ones you want to keep."], [["Where do the stations come from?", "From Radio Browser, a free community directory of station addresses. Your browser asks it directly, and the sound then plays from the station itself."], ["Why will some stations not play?", "A station may be off the air, or it may be sent without encryption, which a secure page cannot load. Stations also change their addresses without telling anyone."], ["Can I keep my stations?", "Yes. Starred stations are kept by this browser on this device; nothing is stored anywhere else."]]];
const sampleFile = [["Set the options you want.", "Press the button to build the file.", "Save it, or copy what is inside it."], [["Is the file a real one?", "Yes. Each one is written to its own format, so the program you are testing reads it as it would any other file of that kind."], ["Where does the file come from?", "It is built by this page from the options you set, every time you press the button, so two downloads of the same file match."], ["May I use these at work?", "Yes. The contents are made-up rows and filler text, free for any use, with no licence and no credit needed."]]];
const samplePack = [["Choose which formats to include.", "Press the button to build the archive.", "Save the ZIP and unpack it."], [["What is in the archive?", "One file of each format, each built on the spot, with the extension it belongs to. The whole set is zipped as you press the button."], ["How big is it?", "A few hundred kilobytes for the small formats, more if you include pictures, sound or video. The page shows the size once it is built."], ["Can I pick a few formats only?", "Yes. Untick the ones you do not want before you build it."]]];
const sampleEdge = [["Read what makes this file awkward.", "Press the button to build it.", "Feed it to the software you are testing."], [["Why would I want a broken file?", "Because software that handles tidy files often fails on these. Testing with them early is cheaper than hearing about it from a user."], ["Is the file damaged?", "Not in the sense of being corrupt. Each one is awkward on purpose but valid, except where being invalid is the point, which the page says."], ["Will my editor open it?", "Some will, some will not, and that is what you are measuring. Keep a note of which ones cope."]]];

const KINDS6 = { radioList: list, sampleFile, samplePack, sampleEdge };
/** The steps and questions for a radio or sample-file tool, or null when it belongs to another set. */
export function kitSeo6(t) {
  if (!KIT6_KINDS.includes(t.kit)) return null;
  const [steps, faq] = KINDS6[t.kit];
  return { title: t.name, steps: [`Open ${t.name}. ${steps[0]}`, steps[1], steps[2]], faq };
}
