// Page text of the sample file pages.
import { FORMATS, SIZED } from "@/lib/qubit-tools-samples";

const MIME = { pdf: "application/pdf", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation", odt: "application/vnd.oasis.opendocument.text", ods: "application/vnd.oasis.opendocument.spreadsheet", rtf: "application/rtf", txt: "text/plain", md: "text/markdown", html: "text/html", epub: "application/epub+zip", csv: "text/csv", tsv: "text/tab-separated-values", json: "application/json", ndjson: "application/x-ndjson", xml: "application/xml", sqlite: "application/vnd.sqlite3", geojson: "application/geo+json", kml: "application/vnd.google-earth.kml+xml", gpx: "application/gpx+xml", ics: "text/calendar", vcf: "text/vcard", eml: "message/rfc822", jpg: "image/jpeg", jpeg: "image/jpeg", jfif: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", svg: "image/svg+xml", bmp: "image/bmp", tiff: "image/tiff", heic: "image/heic", avif: "image/avif", ico: "image/x-icon", jp2: "image/jp2", eps: "application/postscript", mp4: "video/mp4", webm: "video/webm", mov: "video/quicktime", avi: "video/x-msvideo", mkv: "video/x-matroska", m4v: "video/x-m4v", wmv: "video/x-ms-wmv", flv: "video/x-flv", mpg: "video/mpeg", ts: "video/mp2t", "3gp": "video/3gpp", ogv: "video/ogg", mp3: "audio/mpeg", wav: "audio/wav", ogg: "audio/ogg", flac: "audio/flac", m4a: "audio/mp4", aac: "audio/aac", opus: "audio/ogg", wma: "audio/x-ms-wma", aiff: "audio/aiff", ac3: "audio/ac3", mid: "audio/midi", srt: "application/x-subrip", vtt: "text/vtt", js: "text/javascript", css: "text/css", sql: "application/sql", yaml: "application/yaml", toml: "application/toml", zip: "application/zip", "7z": "application/x-7z-compressed", tar: "application/x-tar", gz: "application/gzip", bz2: "application/x-bzip2", xz: "application/x-xz" };
export const mimeOf = (ext) => MIME[ext] || "";

const SIZE_FAQ = ["How do I get a file of exactly 1 MB, 5 MB or 10 MB?", "Type the size under \"Make your own size\" and press the button. Text files get more rows. Pictures, PDFs and videos get filler at the end that programs skip, so they still open."];
export const SAMPLE_SEO = Object.fromEntries([
  ...FORMATS.map((f) => {
    const sized = SIZED.includes(f.ext), mime = mimeOf(f.ext);
    return [f.id, {
      title: `Sample ${f.label} files to download`,
      steps: ["Choose a file in the list by its size and content.", "Press Download, or copy the link to use it in your code.", sized ? "Need another size? Type it under \"Make your own size\"." : "Open it in your app, tool or website and see how it copes."],
      answer: `${/^[AEFHILMNORSX8]/.test(f.label) && /^[A-Z0-9]+$/.test(f.label) || /^(?:[AEIO])/.test(f.label) ? "An" : "A"} ${f.label} file is ${f.what}. The samples here are handy for testing ${f.use}. Each has a fixed link that you can use in code.${mime ? ` The media type is ${mime}.` : ""}`,
      faq: [
        [`What is ${/^[AEFHILMNORSX8]/.test(f.label) && /^[A-Z0-9]+$/.test(f.label) || /^(?:[AEIO])/.test(f.label) ? "an" : "a"} ${f.label} file?`, `It is ${f.what}. The ending is .${f.ext}${mime ? ` and the media type is ${mime}` : ""}.`],
        ["May I use these files in my own project?", "Yes. We made every file ourselves. Use them in tests, demos, lessons and paid work, with no credit needed."],
        ["Can I link to a file from my code?", "Yes. The links stay the same and other websites may load them, so they work in automatic tests too."],
        ...(sized ? [SIZE_FAQ] : []),
      ],
    }];
  }),
  ["dummy-file-generator", {
    title: "Dummy file generator: any size, any format",
    steps: ["Choose a format.", "Type the size in KB or MB.", "Press Make file and save it."],
    answer: "This makes a test file of exactly the size you type, down to the byte. Use it to check upload limits, progress bars and storage rules.",
    faq: [["Do the files open?", "Yes. Text files hold real rows. A picture, PDF, video or MP3 is a real one with filler at the end that programs skip."], ["What is the largest size?", "200 MB. A phone with little memory may manage less."], ["Is 1 MB 1,000 or 1,024 KB?", "Here 1 MB is 1,024 KB, or 1,048,576 bytes, as Windows and most upload limits count it."]],
  }],
]);

