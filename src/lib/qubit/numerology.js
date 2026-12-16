// Numerology maths for QubitTools. Plain functions, no browser APIs, so they are easy to test.
// Everything here is for reflection and fun. It is not a prediction.

export const PYTHAGOREAN = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, I: 9, J: 1, K: 2, L: 3, M: 4, N: 5, O: 6, P: 7, Q: 8, R: 9, S: 1, T: 2, U: 3, V: 4, W: 5, X: 6, Y: 7, Z: 8 };
// Chaldean: 1 to 8 only. The number 9 is held sacred and is not given to any letter.
export const CHALDEAN = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 8, G: 3, H: 5, I: 1, J: 1, K: 2, L: 3, M: 4, N: 5, O: 7, P: 8, Q: 1, R: 2, S: 3, T: 4, U: 6, V: 6, W: 6, X: 5, Y: 1, Z: 7 };

const MASTER = new Set([11, 22, 33]);

export function digitSum(n) {
  let s = 0;
  for (const ch of String(Math.abs(Math.trunc(n)))) s += Number(ch);
  return s;
}

// Add the digits until one digit is left. With keepMaster, 11, 22 and 33 are kept as they are.
export function reduceNumber(n, keepMaster = true) {
  let v = Math.abs(Math.trunc(n));
  while (v > 9 && !(keepMaster && MASTER.has(v))) v = digitSum(v);
  return v;
}

// A to Z only. Accents are stripped (E with an accent becomes E); other scripts, digits and spaces are ignored.
export function cleanName(name) {
  return String(name || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z]/g, "");
}

const VOWELS = new Set(["A", "E", "I", "O", "U"]);

// which: "all" | "vowels" | "consonants". Y counts as a consonant, the simple and most common rule.
export function nameTotal(name, system = "pythagorean", which = "all") {
  const table = system === "chaldean" ? CHALDEAN : PYTHAGOREAN;
  let total = 0;
  for (const ch of cleanName(name)) {
    const vowel = VOWELS.has(ch);
    if (which === "vowels" && !vowel) continue;
    if (which === "consonants" && vowel) continue;
    total += table[ch];
  }
  return total;
}

export function letterValues(name, system = "pythagorean") {
  const table = system === "chaldean" ? CHALDEAN : PYTHAGOREAN;
  return [...cleanName(name)].map((ch) => ({ ch, value: table[ch], vowel: VOWELS.has(ch) }));
}

export function nameNumbers(name, system = "pythagorean") {
  const keep = system !== "chaldean";
  const part = (which) => { const total = nameTotal(name, system, which); return { total, number: total ? reduceNumber(total, keep) : 0 }; };
  return { expression: part("all"), soulUrge: part("vowels"), personality: part("consonants") };
}

// Month, day and year are reduced on their own first, then added and reduced again.
export function lifePath(y, m, d) {
  const sum = reduceNumber(m) + reduceNumber(d) + reduceNumber(y);
  return reduceNumber(sum);
}

export const birthdayNumber = (d) => reduceNumber(d);

// Indian method. Mulank: the day, added down to one digit. Bhagyank: every digit of the date of birth, added down to one digit.
export const mulank = (d) => reduceNumber(d, false);
export const bhagyank = (y, m, d) => reduceNumber(digitSum(y) + digitSum(m) + digitSum(d), false);

export function personalYear(m, d, year) {
  return reduceNumber(reduceNumber(m) + reduceNumber(d) + reduceNumber(year));
}

export function fullReport({ name = "", y, m, d, year }) {
  const out = { lifePath: lifePath(y, m, d), birthday: birthdayNumber(d), mulank: mulank(d), bhagyank: bhagyank(y, m, d), personalYear: year ? personalYear(m, d, year) : null };
  const n = nameNumbers(name, "pythagorean");
  if (n.expression.total) {
    out.expression = n.expression.number;
    out.soulUrge = n.soulUrge.total ? n.soulUrge.number : null;
    out.personality = n.personality.total ? n.personality.number : null;
    out.maturity = reduceNumber(out.lifePath + out.expression);
  }
  return out;
}

// Mulank and Bhagyank are tied to nine planets in Indian numerology.
export const PLANETS = {
  1: { en: "Sun", hi: "Surya" }, 2: { en: "Moon", hi: "Chandra" }, 3: { en: "Jupiter", hi: "Guru" },
  4: { en: "Rahu", hi: "Rahu" }, 5: { en: "Mercury", hi: "Budh" }, 6: { en: "Venus", hi: "Shukra" },
  7: { en: "Ketu", hi: "Ketu" }, 8: { en: "Saturn", hi: "Shani" }, 9: { en: "Mars", hi: "Mangal" },
};

export const MEANINGS = {
  1: { title: "The Leader", text: "Independent, driven and original. You like to start things and work things out your own way. The lesson is to listen as well as lead." },
  2: { title: "The Peacemaker", text: "Gentle, patient and good with people. You notice what others feel and bring them together. The lesson is to trust your own voice." },
  3: { title: "The Communicator", text: "Creative, warm and expressive. Words, humour and ideas come easily. The lesson is to stay focused and finish what you begin." },
  4: { title: "The Builder", text: "Steady, practical and reliable. You like order, effort and results you can see. The lesson is to stay open to change." },
  5: { title: "The Explorer", text: "Curious, quick and restless. You learn by trying and love variety and freedom. The lesson is to stay committed once you choose." },
  6: { title: "The Caregiver", text: "Responsible, loving and loyal. Family, home and fairness matter to you. The lesson is to care for others without losing yourself." },
  7: { title: "The Seeker", text: "Thoughtful, private and analytical. You look for the truth behind things and need quiet time to think. The lesson is to let people in." },
  8: { title: "The Achiever", text: "Ambitious, organised and strong with money and power. You aim high and work hard. The lesson is to balance success with people and values." },
  9: { title: "The Humanitarian", text: "Generous, idealistic and wise. You think big and want to help the wider world. The lesson is to let go of the past." },
  11: { title: "Master 11: The Visionary", text: "A master number. Intuitive, inspiring and sensitive, with strong ideas that can move others. It can bring nerves and self-doubt, so grounding matters. It also reads as a 2." },
  22: { title: "Master 22: The Master Builder", text: "A master number. It joins big vision with practical skill, the power to build something lasting at scale. The pressure is high, so take it one step at a time. It also reads as a 4." },
  33: { title: "Master 33: The Master Teacher", text: "A master number, and a rare one. It is about care, teaching and service given with love. Do not carry everyone's load. It also reads as a 6." },
};

export const meaning = (n) => MEANINGS[n] || null;

export const MULANK_TRAITS = {
  1: "Leadership, confidence and a strong will.",
  2: "Sensitivity, imagination and a need for peace.",
  3: "Wisdom, optimism and a love of learning and teaching.",
  4: "Unconventional thinking, hard work and a practical streak.",
  5: "Quick mind, business sense and a love of change.",
  6: "Charm, comfort, art and a loving nature.",
  7: "Depth, study and a spiritual or research bent.",
  8: "Discipline, patience and slow but steady success.",
  9: "Courage, energy and a strong drive to act.",
};
