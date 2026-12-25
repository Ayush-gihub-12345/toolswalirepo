// Search titles and intros for the Photoshop and GIF categories, and the steps and questions on their pages.
import { KIT5_KINDS } from "../qubit-tools-kits-count.js";

export const KIT_CAT_META5 = `
psd-tools | Free PSD viewer and converter: open a PSD without Photoshop | Free Photoshop tools that need no Photoshop: view a PSD, save it as PNG, JPG or PDF, pull out the layers and read the text.
gif-tools | Free GIF maker, splitter, resizer and optimiser | Free GIF tools: make one from pictures, split it into frames, reverse it, change its speed and size, and cut down its colours.
`;

export const KIT_CAT_SEO5 = Object.fromEntries(KIT_CAT_META5.trim().split("\n").map((l) => {
  const [id, title, description] = l.split(" | ");
  return [id, { title: title.replace(/^Free (\w)/, (_, c) => c.toUpperCase()), intro: description.replace(/\bFree (\w)/g, (_, c) => c.toUpperCase()).replace(/,? free\b/gi, "") }];
}));

const psd = [["Drop in the PSD or PSB file.", "Check the layers and settings.", "Save what you need."], [["Do I need Photoshop?", "No. The file is read by ag-psd, which runs as part of the page."], ["Why does it look different from Photoshop?", "Layer effects, smart objects, masks and adjustment layers are not re-drawn here. Where the file holds a saved flattened copy, that is what you see."], ["Can it open PSB files?", "Yes, the large-document format is read the same way."]]];
const gif = [["Drop in your pictures, or a GIF.", "Set the speed, size and colours.", "Save the result."], [["How many pictures can I use?", "As many as your computer can hold at once. Large pictures use far more memory than small ones, so resize first if it struggles."], ["Why does my photograph look banded?", "A GIF holds at most 256 colours. Fewer colours make a smaller file but show more banding; for photographs, WebP or MP4 is a better fit."], ["Why can I not split a GIF in Firefox?", "Taking a GIF apart uses the browser's own image decoder, which Chrome, Edge and Safari have and Firefox does not yet."]]];

const KINDS5 = { psd, gif };
/** The steps and questions for a Photoshop or GIF tool, or null when it belongs to another set. */
export function kitSeo5(t) {
  if (!KIT5_KINDS.includes(t.kit)) return null;
  const [steps, faq] = KINDS5[t.kit];
  return { title: t.name, steps: [`Open ${t.name}. ${steps[0]}`, steps[1], steps[2]], faq };
}
