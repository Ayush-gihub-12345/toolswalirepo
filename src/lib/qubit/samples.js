// Which files belong to which sample page, with a few words about each.
import { MADE } from "./samples-made.js";

const NOTES = [
  [/^sample-(\d+)x(\d+)\./, (m) => `${m[1]} by ${m[2]} pixels`], [/transparent/, () => "see-through background, 512 by 512 pixels"], [/^sample-animated-480x270/, () => "moving, 480 by 270 pixels"],
  [/^sample-animated\.svg/, () => "moving"], [/^sample-icon/, () => "a line icon"], [/3-pages\.tiff/, () => "three pictures in one file"], [/^sample\.ico/, () => "16, 32, 48 and 256 pixels"],
  [/^sample-(\d+)-pages?\.pdf/, (m) => `${m[1]} ${m[1] === "1" ? "page" : "pages"} with headings and a picture`], [/text-only/, () => "two pages, no pictures"],
  [/with-table/, () => "headings, a table and a picture"], [/^sample-long/, () => "a long document with headings"], [/^sample\.docx/, () => "headings and text"], [/^sample\.pptx/, () => "seven slides"],
  [/^sample-(\d+)-rows/, (m) => `${Number(m[1]).toLocaleString("en-US")} rows, 7 columns`], [/^sample-(\d+)-(objects|records|lines)/, (m) => `${Number(m[1]).toLocaleString("en-US")} ${m[2]}`], [/nested/, () => "objects inside objects"],
  [/^sample-1mb/, () => "640 by 360, 10 seconds"], [/^sample-5mb/, () => "1280 by 720, 15 seconds"], [/^sample-10mb/, () => "1920 by 1080, 20 seconds"],
  [/silent/, () => "no sound track, 5 seconds"], [/vertical/, () => "upright for phones, 720 by 1280, 8 seconds"],
  [/^sample-(\d+)s-(\d+)kbps/, (m) => `${m[1]} seconds at ${m[2]} kbps`], [/^sample-3min/, () => "3 minutes at 192 kbps"], [/5s-mono/, () => "5 seconds, one channel, 16 kHz, good for speech tools"], [/^sample-(\d+)s\./, (m) => `${m[1]} seconds, stereo`],
  [/^sample\.sqlite/, () => "one table with 1,000 rows"], [/^sample\.sql/, () => "a table with 100 rows"], [/^sample\.(zip|7z|tar)$|^sample\.tar\./, () => "three files in folders"], [/^sample\.txt\.gz/, () => "one text file"],
];
const VIDEO = /\.(webm|mov|m4v|mkv|avi|flv|wmv|mpg|ts|3gp|ogv)$/;
export function samplesOf(ext) {
  return MADE.filter(([n]) => n.endsWith(`.${ext}`)).sort((a, b) => a[1] - b[1]).map(([name, size]) => {
    const hit = NOTES.find(([re]) => re.test(name));
    return { name, size, note: (hit ? hit[1](hit[0].exec(name)) : "") + (VIDEO.test(name) ? ", 8 seconds" : "") };
  });
}
/** The small real file that a bigger one of that format is built from. */
export const BASES = { pdf: "sample-1-page.pdf", jpg: "sample-640x360.jpg", jpeg: "sample-640x360.jpeg", png: "sample-transparent-512x512.png", mp4: "sample-silent-640x360.mp4", mp3: "sample-10s-128kbps.mp3" };
