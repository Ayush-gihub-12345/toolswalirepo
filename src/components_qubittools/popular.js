// The tools suggested before anything is typed: in the search list and under the hub's search box. The admin can
// change this one, so it is the site's own list and nothing reads it per section.
export const POPULAR = ["merge-pdf", "compress-image", "word-counter", "json-formatter", "qr-code", "emi-calculator"];

// What a section leads with on its home page: the handful of its tools that someone arriving is most likely to want.
// Picked by name recognition, not by traffic, so each is a tool people come looking for rather than find by accident.
// The hub leads with the site's own list above.
const POPULAR_IN = {
  files: ["merge-pdf", "compress-image", "split-pdf", "compress-pdf", "resize-image", "word-counter"],
  calc: ["emi-calculator", "bmi-calculator", "age-calculator", "percentage-calculator", "unit-converter", "sip-calculator"],
  canvas: ["css-gradient", "box-shadow", "color-palette-generator", "contrast-checker", "paint-whiteboard", "paint-youtube-thumbnail"],
  forge: ["json-formatter", "uuid-generator", "regex-tester", "hash-generator", "jwt-decoder", "qr-code"],
  seo: ["on-page-seo-checker", "google-snippet-preview", "schema-markup-generator", "xml-sitemap-generator", "robots-txt-tester", "broken-link-checker"],
};

/** The tool ids a section leads with, minus any the admin has switched off. */
export const popularIn = (id, off = []) => (POPULAR_IN[id] || POPULAR).filter((t) => !off.includes(t));
