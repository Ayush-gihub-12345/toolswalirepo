// Search copy for the horoscope tools, FLAMES and the newer numerology tools. {y} is the year in focus and is filled in
// when the text is read. id | title | a question | its answer | a second question | its answer
import { focusYear } from "../qubit/horoscope.js";

const COPY = `
daily-horoscope | Daily horoscope: today and tomorrow for every sign | Where does the text come from? | From where the Moon and planets really are on that date, counted in houses from your sign. The same day always gives the same text. | Should I use my Sun sign or Moon sign? | Western columns use the Sun sign. Indian rashifal uses the Moon sign, so pick Vedic for that.
weekly-horoscope | Weekly horoscope: your best days for love, money and work | When does the week start? | On Monday. Pick any date and you get the week it falls in. | How are the best days chosen? | By our own score from the Moon and planets for each day of the week.
monthly-horoscope | Monthly horoscope: themes, Moon dates and every day | What do the New Moon and Full Moon lines mean? | The New Moon shows where to begin something, and the Full Moon where something comes to a head. | Can I look at another month? | Yes, any month from 1900 to 2150.
yearly-horoscope | Yearly horoscope: any year, month by month | Which planets matter most for a year? | Jupiter and Saturn, because they stay in one sign for a year or more. | Can I check a past year? | Yes. It is a good way to see how well the reading fits.
love-horoscope | Love horoscope: day, week or month for your sign | Which planets are read for love? | The Moon for feelings, Venus for affection and Mars for desire. | Can it tell me who I will marry? | No. It offers a mood for the day and not a forecast about a person.
finance-horoscope | Finance horoscope: money themes for your sign | Is this financial advice? | No. It is for fun. Use a budget and a qualified adviser for real decisions. | Which planets are read for money? | Mercury for deals, Jupiter for growth and Saturn for care.
new-year-horoscope | Horoscope {y}: every sign, month by month | Does the year change by itself? | Yes. The page moves on to the next year every December, and you can type any other year. | What are the big dates of {y}? | The reading lists the sign changes of Jupiter and Saturn, the eclipses and the retrogrades, with their dates.
new-year-chinese-horoscope | Chinese horoscope {y}: all twelve animals | Which animal am I? | It depends on the year of your birth, counted from Chinese New Year. Enter your birthday and the tool finds it. | What is Ben Ming Nian? | The year of your own animal, which returns every twelve years. Tradition calls for extra care in it.
planetary-transits-this-year | Planetary transits {y}: dates for every planet | What is a transit? | A planet moving through a sign. Its house is counted from your own sign. | Why do Vedic and Western dates differ? | The two zodiacs are about 24 degrees apart, so a planet enters the same sign on another date.
sun-sign-calculator | Sun sign calculator: exact degree and cusp dates | What if I was born on the cusp? | The Sun is always in one sign. Enter your birth time and place and the tool shows which. | Why do some lists show other dates? | The Sun changes sign at a slightly different time each year, so fixed lists can be a day off.
flames-calculator | FLAMES calculator: play the name game step by step | What does FLAMES stand for? | Friends, Love, Affection, Marriage, Enemies and Siblings. | How is it played? | Cross out the letters both names share, count what is left and use that number to count round the word.
new-year-numerology | Numerology {y}: your personal year and months | How do I find my personal year? | Add your birth month, your birth day and the digits of the year, down to one digit. | When does a personal year start? | Most readers start it on 1 January. Some start it on your birthday.
lo-shu-grid-calculator | Lo Shu grid calculator: full lines and missing numbers | What is the Lo Shu grid? | A 3 by 3 magic square from China in which every line adds up to 15. | Are missing numbers bad? | No. Everyone has some. They are read as skills to practise.
mobile-number-numerology | Mobile number numerology: add up your phone number | Do I count the country code? | Most readers use only the number itself. Try both if you like. | Which total is best for a phone? | 5 is the classic pick for quick communication, though none is bad.
vehicle-number-numerology | Vehicle number numerology: your number plate | Do the letters count? | Yes. Letters are turned into numbers with the Chaldean chart. | Does the number make a car safer? | No. Good tyres, brakes and careful driving do.
house-number-numerology | House number numerology: what your door number says | What about a flat number like B-402? | Use the whole of your own door number, with its letters. | My number is not a good fit. Should I move? | No. It is a bit of fun and says nothing about a home's quality.
business-name-numerology | Business name numerology: the number of a brand | Why use the Chaldean chart? | It is the one most used for names of firms in India. | Does a number make a business succeed? | No. A clear name that customers remember does more.
lucky-numbers-by-date-of-birth | Lucky numbers by date of birth and name | How is a lucky number found? | From the birth day and the full date of birth, each added down to one digit. | Can I use it for the lottery? | It does not change the odds, because every draw is random.
personal-day-calculator | Personal day number: today and the week ahead | How is it worked out? | Personal year plus the month gives the personal month. Add the day for the personal day. | What is a 1 day good for? | Starting something, such as a call or an application.
numerology-compatibility-calculator | Numerology compatibility: compare two birthdays | Which numbers are compared? | The life path numbers and the birth numbers of both people. | Is a low score bad? | No. It points to different habits, and many happy couples have one.
`;
const STEPS = {
  h: ["Pick your sign, or enter your birthday to find it.", "Choose the date you want.", "Read the themes, the scores and the times."],
  "sun-sign-calculator": ["Enter your date of birth.", "Add the time and place if you were born near a sign change.", "See your sign and the Sun's degree."],
  "flames-calculator": ["Type two names.", "Press the button to play it step by step.", "See which letter is left."],
  "new-year-chinese-horoscope": ["Pick your animal, or use your birthday.", "Check the year.", "Read the year and its twelve months."],
  "planetary-transits-this-year": ["Pick the year, the zodiac and your sign.", "Read when each planet moves.", "Download the dates as a CSV file."],
  "business-name-numerology": ["Type the business name.", "Add your birthday if you want to compare.", "Read the number and what it stands for."],
  n: ["Type your number.", "Add your birthday if you want to compare.", "Read the number and what it stands for."],
  d: ["Enter your date of birth.", "Read your numbers.", "Try another date to compare."],
};
const step = (id) => STEPS[id] || (/horoscope/.test(id) ? STEPS.h : /^(mobile|vehicle|house)-/.test(id) ? STEPS.n : STEPS.d);
const fill = (s) => s.replaceAll("{y}", focusYear());
export const HORO_SEO = Object.fromEntries(COPY.trim().split("\n").map((l) => { const [id, title, q1, a1, q2, a2] = l.split(" | "); return [id, { get title() { return fill(title); }, steps: step(id), get faq() { return [[q1, a1], [q2, a2], ["Is my birthday sent anywhere?", "No. Everything is worked out in your browser."]].map((p) => p.map(fill)); } }]; }));
