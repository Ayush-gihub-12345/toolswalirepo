// `swatch` is the single source of truth for each theme's preview color in
// the Navbar picker — previously duplicated as a second hardcoded lookup
// object inside Navbar.jsx itself, which meant adding a theme meant
// remembering to update two places (plus the actual CSS in globals.css).
export const THEMES = [
  // "system" follows the device: the server renders light, a tiny inline script in <head> (see layout.jsx)
  // switches to dark before first paint when the OS prefers dark, and keeps following it.
  { id: "system", name: "Match device", icon: "💻", swatch: "linear-gradient(135deg,#f7f3ea 50%,#121110 50%)", bg: "#f7f3ea", surface: "#fffdf8", brand: "#e0ae34", dark: false },
  // The default: the BookQubit identity (indigo, as in the logo), on a cool white page.
  { id: "bq", name: "BQ Originals", icon: "🔷", swatch: "linear-gradient(135deg,#f6f7fb 50%,#5b4bdb 50%)", bg: "#f6f7fb", surface: "#ffffff", brand: "#5b4bdb", dark: false },
  { id: "light", name: "Paper", icon: "☀️", swatch: "#f7f3ea", bg: "#f7f3ea", surface: "#fffdf8", brand: "#c9951c", dark: false },
  { id: "dark", name: "Night", icon: "🌙", swatch: "#121110", bg: "#121110", surface: "#1a1816", brand: "#d9a935", dark: true },
  { id: "sepia", name: "Sepia", icon: "📜", swatch: "#f3e9d7", bg: "#f3e9d7", surface: "#fbf4e6", brand: "#b8823a", dark: false },
  { id: "midnight", name: "Ink", icon: "🖋️", swatch: "#0e1420", bg: "#0e1420", surface: "#151c2a", brand: "#7ea6d9", dark: true },
  { id: "ocean", name: "Sea", icon: "🌊", swatch: "#eff5f5", bg: "#eff5f5", surface: "#fdfefe", brand: "#2a8a96", dark: false },
  { id: "forest", name: "Moss", icon: "🌿", swatch: "#f1f4ee", bg: "#f1f4ee", surface: "#fdfefb", brand: "#4a7c4e", dark: false },
  { id: "rose", name: "Pink", icon: "🌸", swatch: "#f9f1ef", bg: "#f9f1ef", surface: "#fffdfc", brand: "#b8566b", dark: false },
  { id: "imperial", name: "Leather", icon: "📕", swatch: "#17110d", bg: "#17110d", surface: "#1f1812", brand: "#c9a066", dark: true },
  { id: "lavender", name: "Lavender", icon: "💜", swatch: "#f5f2fb", bg: "#f5f2fb", surface: "#fdfcff", brand: "#7c5cc4", dark: false },
  { id: "peach", name: "Peach", icon: "🍑", swatch: "#fbf3ee", bg: "#fbf3ee", surface: "#fffcfa", brand: "#d0643a", dark: false },
  { id: "frost", name: "Frost", icon: "❄️", swatch: "#f2f5f8", bg: "#f2f5f8", surface: "#ffffff", brand: "#3f6fb5", dark: false },
  { id: "mocha", name: "Mocha", icon: "☕", swatch: "#1b1512", bg: "#1b1512", surface: "#241c18", brand: "#d08c5c", dark: true },
  { id: "aurora", name: "Aurora", icon: "🌌", swatch: "#0c1418", bg: "#0c1418", surface: "#121c21", brand: "#3fc1aa", dark: true },
  { id: "noir", name: "Noir", icon: "🖤", swatch: "#000000", bg: "#000000", surface: "#0b0b0b", brand: "#f0c24b", dark: true },
];
