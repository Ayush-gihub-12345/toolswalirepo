// The tools suggested before anything is typed: in the search list and under the hub's search box. The admin can
// change this one, so it is the site's own list and nothing reads it per section.
export const POPULAR = ["merge-pdf", "compress-image", "word-counter", "json-formatter", "qr-code", "emi-calculator"];

// What a section leads with on its home page: the handful of its tools that someone arriving is most likely to want.
// Picked by name recognition, not by traffic, so each is a tool people come looking for rather than find by accident.
// The hub leads with the site's own list above.
const POPULAR_IN = {
  files: ["merge-pdf", "compress-image", "split-pdf", "compress-pdf", "resize-image", "word-counter"],
  calc: ["bmi-calculator", "emi-calculator", "age-calculator", "percentage-calculator", "calorie-calculator", "ceiling-paint"],
  everyday: ["date-calculator", "age-difference-calculator", "days-until-christmas-eve", "country-facts-finder", "online-ruler", "secret-santa-generator"],
  finance: ["sip-calculator", "gst-calculator", "loan-calculator", "compound-interest-calculator", "rental-yield-calculator", "california-sales-tax-calculator"],
  habits: ["habit-tracker", "pomodoro-timer", "time-tracker", "todo-list", "kanban-board", "sleep-mixer"],
  earning: ["runway-calculator", "founder-equity-split", "startup-cost-calculator", "position-size-calculator", "risk-reward-ratio", "crypto-profit-calculator"],
  skills: ["typing-lessons", "multilingual-typing-test", "cumulative-gpa-calculator", "final-grade-calculator", "big-five-personality-test", "keyboard-tester"],
  career: ["holiday-entitlement-calculator", "severance-pay-calculator", "bonus-calculator", "notice-period-calculator", "cost-of-hiring", "sick-leave-calculator"],
  science: ["unit-converter", "molar-mass-calculator", "standard-deviation-calculator", "scientific-notation-converter", "interactive-periodic-table", "ohms-law-calculator"],
  canvas: ["css-gradient", "box-shadow", "color-palette-generator", "contrast-checker", "paint-whiteboard", "paint-youtube-thumbnail"],
  creator: ["youtube-thumbnail-downloader", "mp4-to-mp3", "youtube-channel-audit", "hashtag-generator", "x-character-counter", "depth-of-field-calculator"],
  dev: ["json-formatter", "uuid-generator", "regex-tester", "hash-generator", "jwt-decoder", "qr-code"],
  eng: ["gear-drawing-maker", "spur-gear-calculator", "concrete-mix-ratio-calculator", "rebar-weight-calculator", "motor-full-load-current", "3d-printing-calculator"],
  seo: ["on-page-seo-checker", "google-snippet-preview", "schema-markup-generator", "xml-sitemap-generator", "robots-txt-tester", "broken-link-checker"],
};

/** The tool ids a section leads with, minus any the admin has switched off. */
export const popularIn = (id, off = []) => (POPULAR_IN[id] || POPULAR).filter((t) => !off.includes(t));
