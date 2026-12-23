// Search copy for the astrology pages, made from each page's own content so no two pages share a title or answers.
import { ASTRO_PAGES, buildPage } from "../qubit/astro-build.js";

const TAIL = {
  "w-sign": "traits, strengths and weak spots", "w-love": "how they love and who suits them", "w-career": "jobs and work style", "w-pair": "love match score",
  "v-rashi": "Moon sign meaning", "v-marriage": "love and marriage", "v-nak": "deity, ruler and meaning", "v-names": "name letters by pada", "v-graha": "day, gem and themes", "v-dasha": "length and what it brings", "v-vara": "planet and best use",
  "c-animal": "years, traits and lucky numbers", "c-love": "best and worst matches", "c-career": "jobs that suit", "c-combo": "years and traits", "c-element": "season, colour and cycles",
  "m-day": "meaning and gifts", "m-love": "love and bonds", "m-work": "work that suits", "m-tone": "meaning and how it is written", "m-month": "dates in any year", "m-dir": "colour and meaning",
  "m-tzolkin": "find your day sign", "m-haab": "find the Haab' date", "m-long": "date to Long Count", "m-num": "numbers in dots and bars",
  "n-life": "traits and lessons", "n-expr": "your talents", "n-soul": "what you want most", "n-pers": "how others see you", "n-year": "what the year brings", "n-mulank": "planet, day and colour", "n-bhagya": "your path", "n-compat": "best and hardest matches",
  "n-karmic": "meaning and lesson", "n-angel": "what it means", "n-pinnacle": "four pinnacles and challenges by age", "n-maturity": "your later-life number",
  "t-card": "suit, number and keywords", "t-rank": "meaning in every suit", "t-suit": "element, themes and cards", "t-spread": "positions and a draw",
};
const STEPS = {
  w: ["Pick a sign with the selector.", "Read the traits, strengths, weak spots and best matches.", "Switch to another sign to compare."],
  v: ["Pick one with the selector.", "Read the facts and the traditional meaning.", "Check the sidereal and dasha notes for the full picture."],
  c: ["Pick an animal or element with the selector.", "Read the traits, years and lucky signs.", "Switch to another to compare matches."],
  m: ["Pick one with the selector.", "Read its meaning, nature and gifts.", "Use the calculators to find your own day sign."],
  n: ["Pick a number with the selector.", "Read what it says and how it is worked out.", "Try the same on your own date or name."],
  t: ["Pick a card, suit or spread with the selector.", "Read the upright and reversed meanings.", "Use the draw to pull cards for a question."],
};
const CALC = {
  "m-tzolkin": ["Enter a date.", "Read the day number, day sign and its meaning.", "Open the day sign page for love and work."],
  "m-haab": ["Enter a date.", "Read the Haab' month and day.", "Open the month page for its dates in any year."],
  "m-long": ["Enter a date.", "Read the five-part Long Count and the day name.", "Try 21 December 2012 to see 13.0.0.0.0."],
  "m-num": ["Type a number from 0 to 999,999.", "Read the dots, bars and shells for each place.", "Copy the written form."],
  "n-pinnacle": ["Enter a birth date.", "Read the four pinnacles and four challenges.", "Check the ages each one covers."],
  "n-maturity": ["Enter a birth date and your full name.", "Read your life path, expression and maturity numbers.", "Open the number's page to read what it says."],
};
// The question each kind answers with one of its own facts: [question, fact label].
const ASK = {
  "w-sign": ["Which signs suit {n} best?", "Strengths"], "w-love": ["Which signs suit {s} in love?", "Best matches"], "w-career": ["What jobs suit {s}?", "Jobs that often suit"], "w-pair": ["How good is the match?", "Match"],
  "v-rashi": ["Which planet rules {n}?", "Ruling planet"], "v-marriage": ["Which planet shapes {n} in marriage?", "Ruling planet"], "v-nak": ["Who rules {n}?", "Ruling planet"], "v-names": ["Which sounds fit {n}?", "Pada 1"], "v-graha": ["Which day and gem go with {n}?", "Day"], "v-dasha": ["How long does {n} last?", "Length"], "v-vara": ["Which planet rules {n}?", "Ruling planet"],
  "c-animal": ["Which years are {n}?", "Recent years"], "c-love": ["Who is the best match?", "Best matches"], "c-career": ["Which jobs suit {n}?", "Jobs that often suit"], "c-combo": ["Which years are {n}?", "Years"], "c-element": ["Which years belong to {n}?", "Years ending in"],
  "m-day": ["What does {n} mean?", "Meaning"], "m-love": ["What does {n} mean?", "Meaning"], "m-work": ["What does {n} mean?", "Meaning"], "m-tone": ["How is {n} written in Mayan numerals?", "Written as"], "m-month": ["How long is {n}?", "Days"], "m-dir": ["What colour goes with {n}?", "Colour"],
  "n-life": ["Is {n} a master number?", "Master number"], "n-expr": ["What is another name for {n}?", "Also called"], "n-soul": ["What is another name for {n}?", "Also called"], "n-pers": ["What is {n} a number of?", "Title"], "n-year": ["Which year comes next?", "Comes before"], "n-mulank": ["Which planet rules {n}?", "Ruling planet"], "n-bhagya": ["Which planet rules {n}?", "Ruling planet"], "n-compat": ["Which numbers suit it best?", "Usually a good match"], "n-karmic": ["What does {n} reduce to?", "Reduces to"], "n-angel": ["What digit is {n} made of?", "Digit"],
  "t-card": ["Is {n} a major or minor card?", "Arcana"], "t-rank": ["Which four cards share it?", "The four cards"], "t-suit": ["Which element is it?", "Element"], "t-spread": ["How many cards does it use?", "Cards"],
};
// The search copy never says "free": it is said once in every title and line, not in the steps and answers.
const plain = (s) => String(s).replace(/free-spirited/gi, "adventurous").replace(/\bfree\b/gi, (m) => (m[0] === "F" ? "Independent" : "independent"));
const lead = (s) => plain(s).slice(0, 320);

function make(spec) {
  const page = buildPage(spec);
  const calc = CALC[spec.kind];
  const title = `${spec.name}: ${TAIL[spec.kind]}`;
  if (calc) {
    return { title, steps: calc, faq: [[`What does ${spec.name} do?`, spec.about], ["Is it exact?", spec.kind.startsWith("m-") ? "The sums use the standard GMT correlation of 584,283. Other correlations shift the dates, and the meanings of the day signs vary between traditions." : "The sums are the standard ones. Different schools of numerology treat master numbers and names in slightly different ways."]] };
  }
  const fam = spec.kind[0];
  const [q, label] = ASK[spec.kind] || ["What does it say?", ""];
  const fact = page.facts.find((f) => f[0] === label);
  const short = spec.name.replace(/ (tarot card meaning|personality traits|meaning|Mayan day sign.*|nakshatra.*|rashi.*)$/i, "");
  const faq = [[spec.kind === "w-pair" ? `Are ${short.replace(" compatibility", "")} a good match?` : `What is ${short}?`, lead(page.lead) || spec.about]];
  if (fact) faq.push([q.replace("{n}", short).replace("{s}", short), plain(`${fact[0]}: ${fact[1]}.`.replace(/\.\.$/, "."))]);
  faq.push(["Is it scientific?", plain(page.note)]);
  return { title, steps: spec.kind === "w-pair" ? ["Pick the two signs with the selectors.", "Read the score, the match and how the elements mix.", "Swap one sign to compare."] : STEPS[fam], faq };
}

export const ASTRO_SEO = Object.fromEntries(ASTRO_PAGES.map((p) => [p.id, make(p)]));
