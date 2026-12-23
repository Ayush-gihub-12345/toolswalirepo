// Horoscope tools, the FLAMES page and the newer numerology tools. The names with a year in them are worked out when they
// are read, never when this file loads: the year moves on by itself, and a server has no clock while it starts up.
import { focusYear } from "./qubit/horoscope.js";

export const HORO_SUBS = [{ id: "horo-now", cat: "horoscopes", label: "Day, week, month and year", about: "Readings for all twelve signs, from the real sky", icon: "star" },
  { id: "horo-year", cat: "horoscopes", label: "The year ahead", about: "What the coming year brings, by Western, Vedic and Chinese sign", icon: "sparkles" }];
export const NUM_SUBS = [
  ["num-tools", "Calculators", "Your numbers from a birthday, a name, a phone or a house", "calculator"],
  ["num-path", "Life path numbers", "What each life path means, and who it goes with", "compass"],
  ["num-name", "Name numbers", "Expression, soul urge and personality numbers", "user"],
  ["num-india", "Mulank and Bhagyank", "Indian birth and destiny numbers from 1 to 9", "calendar"],
  ["num-year", "Personal years", "What each year of the nine-year cycle brings", "refresh"],
  ["num-signs", "Karmic debt and angel numbers", "Special numbers and what they are said to mean", "sparkles"],
].map(([id, label, about, icon]) => ({ id, cat: "numerology", label, about, icon }));
const T = [
  ["daily-horoscope", "horoscopes", "horo-now", "Daily horoscope", "Today, tomorrow or any day for your sign, with scores and the times that matter.", "star", "#d97706", "today horoscope rashifal aaj ka rashifal zodiac daily"],
  ["weekly-horoscope", "horoscopes", "horo-now", "Weekly horoscope", "Your week day by day, with the best days for love, money and work.", "calendar", "#0891b2", "this week horoscope saptahik rashifal"],
  ["monthly-horoscope", "horoscopes", "horo-now", "Monthly horoscope", "The month for your sign: main themes, Moon dates and every day at a glance.", "calendar", "#7c3aed", "this month horoscope masik rashifal"],
  ["yearly-horoscope", "horoscopes", "horo-now", "Yearly horoscope", "Any year for your sign, month by month, with Jupiter, Saturn and eclipses.", "trendingUp", "#b45309", "annual horoscope varshik rashifal year"],
  ["love-horoscope", "horoscopes", "horo-now", "Love horoscope", "Love and dating for your sign by day, week or month, from the Moon, Venus and Mars.", "heart", "#e11d48", "daily love horoscope romance prem rashifal"],
  ["finance-horoscope", "horoscopes", "horo-now", "Finance horoscope", "Money themes for your sign by day, week or month. For fun, not advice.", "dollar", "#15803d", "money horoscope career finance dhan rashifal"],
  ["new-year-horoscope", "horoscopes", "horo-year", (y) => `Horoscope ${y}`, (y) => `What ${y} brings for your sign, month by month, with a line for all twelve signs.`, "sparkles", "#6d28d9", "new year horoscope rashifal 2027 2028 next year prediction"],
  ["new-year-chinese-horoscope", "horoscopes", "horo-year", (y) => `Chinese horoscope ${y}`, (y) => `How your animal gets on with ${y}, month by month, and all twelve animals side by side.`, "flame", "#dc2626", "chinese new year zodiac animal forecast 2027 2028 goat"],
  ["planetary-transits-this-year", "horoscopes", "horo-year", (y) => `Planetary transits ${y}`, (y) => `Every sign change, retrograde and eclipse of ${y}, with the house for your sign.`, "refresh", "#0369a1", "gochar 2027 2028 jupiter saturn transit guru gochar shani gochar rahu ketu dates"],
  ["sun-sign-calculator", "astrology", "astro-western", "Sun sign calculator", "Your Sun sign with the exact degree, and the minute it changed if you are on a cusp.", "star", "#f59e0b", "sun sign zodiac sign cusp surya rashi star sign"],
  ["flames-calculator", "love", null, "FLAMES calculator", "The school game for two names, with the letters crossed out step by step.", "flame", "#e11d48", "flames game friends love affection marriage enemies siblings names"],
  ["new-year-numerology", "numerology", "num-tools", (y) => `Numerology ${y}`, (y) => `Your personal year and all twelve personal months for ${y}.`, "sparkles", "#6d28d9", "personal year numerology 2027 2028 new year prediction"],
  ["lo-shu-grid-calculator", "numerology", "num-tools", "Lo Shu grid calculator", "Place your birthday in the 3 by 3 grid and see full lines and missing numbers.", "grid", "#0d9488", "loshu grid missing numbers magic square kua ank"],
  ["mobile-number-numerology", "numerology", "num-tools", "Mobile number numerology", "Add up your phone number and see how it goes with your birthday.", "bell", "#2563eb", "phone number total lucky mobile number ank jyotish"],
  ["vehicle-number-numerology", "numerology", "num-tools", "Vehicle number numerology", "The number of your car or bike plate and what it is said to mean.", "compass", "#ea580c", "car bike number plate lucky gadi number"],
  ["house-number-numerology", "numerology", "num-tools", "House number numerology", "What your house or flat number adds up to and the mood it stands for.", "home", "#b45309", "flat door number home vastu lucky house"],
  ["business-name-numerology", "numerology", "num-tools", "Business name numerology", "The number of a shop or company name, with the Chaldean chart.", "briefcase", "#0369a1", "company shop brand name lucky number chaldean"],
  ["lucky-numbers-by-date-of-birth", "numerology", "num-tools", "Lucky numbers by date of birth", "Your lucky numbers and matching days from your birthday and name.", "star", "#d97706", "lucky number by date of birth shubh ank"],
  ["personal-day-calculator", "numerology", "num-tools", "Personal day number calculator", "Your number for any day and for the week ahead.", "calendar", "#7c3aed", "personal day month daily numerology today"],
  ["numerology-compatibility-calculator", "numerology", "num-tools", "Numerology compatibility calculator", "Compare two birthdays by life path and birth number.", "heart", "#e11d48", "love match date of birth couple marriage ank milan"],
];
export const HORO_TOOLS = T.map(([id, cat, sub, name, about, icon, tone, keywords]) => ({ id, cat, ...(sub ? { sub } : {}), get name() { return typeof name === "function" ? name(focusYear()) : name; }, get about() { return typeof about === "function" ? about(focusYear()) : about; }, icon, tone, keywords }));
export const HORO_PAGES = ["daily-horoscope", "weekly-horoscope", "monthly-horoscope", "yearly-horoscope", "love-horoscope", "finance-horoscope", "new-year-horoscope"];
export const YEAR_PAGES = ["new-year-chinese-horoscope", "planetary-transits-this-year", "new-year-numerology"];
export const CHECK_PAGES = ["mobile-number-numerology", "vehicle-number-numerology", "house-number-numerology", "business-name-numerology"];
