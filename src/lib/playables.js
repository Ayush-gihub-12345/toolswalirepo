// BookQubit Playables: one list drives the /playables hub, the home row, the nav and the footer.
// English lives here; PLAYABLE_KEYS lets a language dictionary override it later (see `tx`).
export const PLAYABLES = [
  { slug: "bookdle", title: "Bookdle", desc: "Guess the five-letter book word in six tries. A new word every day.", icon: "book", from: "#2F8F5B", to: "#0AA2C0", kind: "book" },
  { slug: "emoji-plot", title: "Emoji Plot", desc: "Can you name the book from a few emojis?", icon: "sparkles", from: "#E0AE34", to: "#C9521B", kind: "book" },
  { slug: "title-scramble", title: "Title Scramble", desc: "The letters of a famous title are mixed up. Put them back in order.", icon: "refresh", from: "#8B6CFF", to: "#D9577A", kind: "book" },
  { slug: "hangman", title: "Hangman Library", desc: "Guess the classic title one letter at a time before the shelf runs out.", icon: "bookOpen", from: "#C9521B", to: "#7A2E0E", kind: "book" },
  { slug: "trivia-blitz", title: "Literary Trivia Blitz", desc: "Sixty seconds, as many book questions as you can answer.", icon: "zap", from: "#0AA2C0", to: "#3A5BD9", kind: "book" },
  { slug: "author-match", title: "Author Match", desc: "Flip cards to pair each author with their book.", icon: "users", from: "#D9577A", to: "#8B2C5A", kind: "book" },
  { slug: "2048-books", title: "2048 Books", desc: "Slide and merge book tiles all the way to the Library.", icon: "grid", from: "#E0AE34", to: "#B8741A", kind: "mind" },
  { slug: "mini-sudoku", title: "Mini Sudoku", desc: "A quick 6x6 number puzzle. Every row, column and box once.", icon: "hash", from: "#3A5BD9", to: "#6B3FD0", kind: "mind" },
  { slug: "cover-slide", title: "Cover Slide", desc: "Slide the tiles back into one cover.", icon: "layers", from: "#2F8F5B", to: "#7BB024", kind: "mind" },
  { slug: "sequence-sprint", title: "Sequence Sprint", desc: "Spot the pattern and type the next number.", icon: "target", from: "#0AA2C0", to: "#2F8F5B", kind: "mind" },
  { slug: "ludo", title: "Ludo", desc: "Roll the die, race four tokens home and send your friends back to base. Play the computer or pass and play.", icon: "dice", from: "#e0412f", to: "#3a5bd9", kind: "mind" },
  { slug: "chess", title: "Chess", desc: "Play the computer at three levels, or share the board with a friend.", icon: "trophy", from: "#3b3b46", to: "#8a8aa0", kind: "mind" },
];

// i18n keys (title, description) per slug. Missing keys fall back to the English above.
export const PLAYABLE_KEYS = Object.fromEntries(
  PLAYABLES.map((p) => [p.slug, [`play_${p.slug.replace(/-/g, "_")}_t`, `play_${p.slug.replace(/-/g, "_")}_d`]]),
);

/** `_(key)` returns the key itself when a language has no entry; use the English fallback then. */
export const tx = (_, key, fallback) => {
  const v = _(key);
  return v && v !== key ? v : fallback;
};

export const playableTitle = (_, p) => tx(_, PLAYABLE_KEYS[p.slug][0], p.title);
export const playableDesc = (_, p) => tx(_, PLAYABLE_KEYS[p.slug][1], p.desc);
