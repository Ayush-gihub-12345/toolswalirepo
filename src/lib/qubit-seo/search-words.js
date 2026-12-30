// Pages whose search result is written for what people really typed, taken from the Search Console export
// (npm run search:report shows which pages need it). tool id: the searches, a title up to 60 letters, a line up to 158.
export const SEARCH_WORDS = {
  "website-rank-comparison": {
    asked: ["compare website rankings"],
    title: "Compare website rankings free: up to 6 sites side by side",
    description: "Type up to six websites and see which one is visited most. World rank for each, from the Tranco list of the top million sites. Free, no sign-up.",
  },
  "website-popularity-checker": {
    asked: ["popularity of a website", "web popularity check"],
    title: "Website popularity check: any site's world rank, free",
    description: "How popular is a site on the web? Type its address to see its world rank in the top million and how it moved in a month. Free, no sign-up.",
  },
  "google-snippet-preview": {
    asked: ["google snippet tool"],
    title: "Free Google snippet tool: preview your title and description",
    description: "See your page as a Google result before you publish. Measures the title and description in pixels and shows where Google cuts them off. Free.",
  },
  "curp-validator": {
    asked: ["curp"],
    title: "CURP validator free: check the 18 characters of a CURP",
    description: "Check that a Mexican CURP is written correctly and read the birth date, sex and state in it. It does not issue or look up a CURP. Free, no sign-up.",
  },
};
