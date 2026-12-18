"use client";

// This used to open a first visit to a home page in the reader's browser language. It switched people to a language
// they never chose (a phone with Chinese in its language list landed on the Chinese page from a Google result), so
// the site now always opens in the language of the address (English at the root), and the language changes only when
// the reader picks one in "Language and theme". The component stays mounted so nothing else has to change.
export default function AutoLanguage() {
  return null;
}
