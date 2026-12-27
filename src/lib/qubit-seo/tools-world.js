// Search copy for the personality tests, vehicle, keyboard and automation tools.
import { BOARD_IDS, PHONETIC_IDS, TEST_IDS, WORLD_TOOLS } from "../qubit-tools-world.js";
import { PERSONALITY } from "../qubit/personality.js";
import { TYPING_LANGS } from "../qubit/typing.js";
import { LANGS, writeText } from "../qubit/keyboards.js";

// id | end of the title | question | answer
const COPY = `
16-types-compatibility | what two types share | Which types fit best? | Studies found no pair of types that is happier than the rest. The page shows where you are alike and what to talk about.
vin-decoder | read a chassis number | Where do I find the VIN? | On the registration papers, on the door frame of the driver, and often under the windscreen or stamped into the frame.
obd2-code-lookup | what P0420 and others mean | Can I drive with the engine light on? | If it is steady and the car runs well, drive gently to a workshop. If it flashes, slow down and stop, because misfires damage the catalytic converter.
dashboard-warning-lights | what they mean and what to do | Which lights mean stop at once? | Red ones: oil pressure, engine temperature and brakes above all.
road-sign-meanings | 38 signs explained | What does a red triangle mean? | It warns of something ahead. A red ring forbids, a blue disc orders and a blue square informs.
road-sign-quiz | what does this sign mean? | Is it like the learner's test? | The signs are the same family as in India, Britain and Europe. The number of questions differs by country.
road-rules-quiz | 30 questions on safe driving | Does it cover my country's rules? | It asks about rules and habits that hold nearly everywhere. Read your own country's handbook for limits and fines.
tyre-size-decoder | what 205/55 R16 91V says | Can I fit a different size? | Only one that your handbook or an approval allows. Keep the outside size within 3% and never go below the load index.
tyre-age-checker | read the DOT code | How old may a tyre be? | Have it checked each year from the fifth year on, and replace it after ten years at the latest.
engine-oil-grade-guide | 5W-30, 10W-40 and the rest | May I mix two grades? | In an emergency yes, if both meet the approval in your handbook. Change the oil soon after.
ev-vs-petrol-cost-calculator | when it pays back | What is not counted? | Resale value, insurance and tax breaks, because they differ from place to place.
petrol-vs-diesel-calculator | from how many km it pays | When does diesel make sense? | When you drive a lot on open roads. For short town trips the soot filter clogs and petrol or CNG is the better choice.
cng-vs-petrol-calculator | how fast a kit pays back | Does CNG give the same power? | A little less, and the cylinder takes up boot space.
ev-charging-time-calculator | hours and cost on any plug | Why does it slow down after 80%? | The battery takes less power when it is nearly full, to protect the cells.
car-ownership-cost-calculator | the true cost each month | What is the biggest cost? | For most new cars it is the loss of value, and not the fuel.
trip-cost-splitter | who pays what | How are part trips shared? | Write a percentage after the name, and that person pays for that share of the way.
fuel-log | your real mileage | Why must the tank be full? | Only between two full tanks is it certain how much fuel the way took. Part fills are added up until the next full one.
car-service-schedule | what comes next and when | Are these the right intervals for my car? | They are common ones. The handbook has the exact figures for your engine.
vehicle-document-reminder | insurance, PUC and licence dates | How do I get a reminder? | Save the calendar file and open it on your phone or in Google Calendar.
tyre-pressure-temperature-calculator | psi, bar and kPa in heat and cold | Should I let air out of hot tyres? | No. The pressure rises as they warm up. Set it when they are cold.
safe-following-distance-calculator | how many metres to leave | What is the two-second rule? | When the car ahead passes a post, you should need at least two seconds to reach it. Use four in the rain.
time-saved-by-speeding-calculator | minutes won, metres lost | Is it worth it? | On 30 km, going 100 in place of 80 saves four and a half minutes at best.
towing-capacity-calculator | how heavy may the trailer be? | Which limit counts? | The lowest one: the car, the tow bar, the tyres and your licence each have their own.
car-battery-drain-calculator | will it start tomorrow? | How long does a parked car last? | A healthy battery lasts some weeks with only the alarm on, and less in the cold.
multilingual-typing-test | words per minute in 18 languages | How is speed counted? | Five letters count as one word, and only words typed right are counted.
typing-test-for-exams | 35 wpm English, 30 wpm Hindi | How are mistakes marked? | A wrong, missing or added word is a full mistake. A wrong capital or sign is half a mistake. Check your own notice for the share it allows.
typing-lessons | touch typing from the home row | How long does it take to learn? | Fifteen minutes a day for a few weeks is enough for most people to stop looking at the keys.
typing-game | catch the falling words | Does it help? | Yes, for speed on short words. For accuracy the lessons are better.
code-typing-test | brackets, quotes and all | Why is code slower to type? | It is full of signs that need Shift and the little fingers.
numeric-keypad-typing-test | data entry speed | What is a good speed? | About 8,000 to 10,000 keys an hour is common for data entry jobs.
keyboard-tester | does each key work? | Why does a key not light up? | The key may be broken, or the system keeps it for itself, such as Fn and volume keys.
key-code-finder | event.key, code and keyCode | Which value should I use? | Use event.key for what is typed and event.code for the place on the keyboard. keyCode is old.
mouse-tester | buttons, wheel and double clicks | What is a bouncing button? | One press is counted twice, a few milliseconds apart. It comes with wear.
click-speed-test | clicks per second | What is a normal result? | Around 6 clicks a second. Above 10 is very fast.
spacebar-counter | presses in 10 seconds | Do held keys count? | No. Only real presses are counted.
hindi-to-hinglish-converter | Devanagari in English letters | Which spelling does it use? | The one people use in messages, such as main, nahi and kya, and not a scholarly one.
emoji-keyboard | pick and copy | Why does an emoji look different on another phone? | Each system draws its own pictures for the same code.
math-symbols-keyboard | roots, powers and Greek letters | Do they work in Word? | Yes. They are ordinary Unicode characters, so you can paste them anywhere.
ipa-keyboard | all sounds of the alphabet | What is the IPA? | An alphabet in which each sound has one sign, used in dictionaries.
special-characters-keyboard | accents, arrows and stars | Can I use them in a name or a bio? | Mostly yes. Some sites allow only plain letters in user names.
currency-symbols-keyboard | rupee, euro, pound and more | How do I type the rupee sign? | On Indian keyboards with AltGr and 4. Otherwise copy it here.
braille-keyboard | all 64 patterns | Can a blind reader read this? | A screen reader or a Braille display can. Print for the fingers needs raised dots.
cron-expression-converter | GitHub, AWS, Quartz, systemd | Why does AWS need a question mark? | It wants one of the two day fields left open, and marks that with a question mark.
repeat-rule-generator | RRULE and .ics file | Which calendars read it? | Google Calendar, Outlook, Apple Calendar and most others.
reminder-schedule-generator | follow-ups on the right day | Does it send messages? | No. It gives you the dates and a calendar file that reminds you.
automation-time-saved-calculator | hours in, hours back | What should I count? | The time to build it and the time to look after it each year.
bulk-rename-script-generator | PowerShell and bash | Can it go wrong? | The script first only shows the new names. Try it on a copy.
folder-organizer-script-generator | by kind, ending or month | Does it delete anything? | No. It only moves files, and first only shows what it would do.
backup-script-generator | robocopy, rsync, zip or tar | How often should I back up? | As often as you could bear to lose the work: for most people each day.
windows-task-scheduler-command-generator | schtasks in one line | Where do I paste it? | Into Command Prompt. PowerShell treats the quotes differently.
shutdown-timer-command-generator | Windows, Mac and Linux | How do I stop it? | On Windows with shutdown /a. The page shows the way for each system.
python-automation-script-generator | CSV, PDF, photos and Excel | Do I need to know Python? | Only how to start a script. The page shows the two lines.
text-workflow-builder | steps that you can reuse | Are my steps kept? | Yes, in this browser. The text is not.
google-apps-script-generator | send mail from a sheet | How many emails can I send? | About 100 a day with a personal account, and more with a paid one.
excel-vba-macro-generator | join, split and save as PDF | Can I undo a macro? | No. Save a copy of the workbook first.
gmail-filter-generator | import many at once | Will it touch old mail? | Only if you tick that box when you import.
bulk-whatsapp-link-generator | a chat link for each person | Does it send by itself? | No. Each link opens a chat with the text, and you press send.
autohotkey-script-generator | text expander for Windows | Which version is it for? | AutoHotkey 2. Older scripts look different.
bookmarklet-maker | a button for any page | Why does it not work on some sites? | Some sites block scripts that do not come from themselves.
github-actions-workflow-generator | CI for Node, Python, Go, Docker | Does it cost anything? | Public repositories run without charge. Private ones have a monthly number of minutes.
dockerfile-generator | small and safe images | Why two stages? | The tools for building stay behind, so the image is smaller and has less to attack.
docker-compose-generator | app, database and HTTPS | Where do passwords go? | Into a .env file that stays out of Git.
kubernetes-yaml-generator | Deployment to Ingress | Why is there no CPU limit? | A request is set. A hard limit slows an app down even when the node is idle.
nginx-config-generator | proxy, static site and SSL | How do I test it? | With nginx -t, before you reload.
systemd-service-generator | service and timer files | What if the program crashes? | It is started again after five seconds.
git-hook-generator | lint, test and stop secrets | Can someone skip a hook? | Yes, with --no-verify. So run the same checks on your build server.
webhook-signature-generator | HMAC for GitHub and Stripe | Is it safe to paste my secret? | Use a test secret. A live secret belongs only on your server.
`;
const BY = Object.fromEntries(COPY.trim().split("\n").map((l) => { const [id, tail, q, a] = l.split(" | "); return [id, { tail, q, a }]; }));
const HERE = ["Do I need to install anything?", "No. It runs right here on the page."];
const STEPS = {
  personality: ["Read a statement.", "Say how much you agree.", "See your result and copy it."], quiz: ["Choose 10 questions or all of them.", "Pick an answer and read why.", "See your score and go over the mistakes."], vehicles: ["Fill in the boxes. An example is there already.", "Read the answer, which changes as you type.", "Copy it, or save the table."],
  "kb-test": ["Pick a time or a lesson.", "Type what you see. The clock starts with your first key.", "Read your speed and try again."], "kb-tools": ["Click into the page.", "Press the keys or buttons you want to test.", "Read the numbers, and start again if you like."], "kb-signs": ["Choose a group of signs.", "Press the ones you want.", "Copy the text."],
  spec: ["Pick a date, a year or a place.", "Read the answer and the table.", "Save the table, or add the days to your calendar."], automation: ["Fill in the boxes for your own case.", "Read what the page wrote for you.", "Copy or save it, and try it on a copy first."],
};
const OWN = {
  "16-types-compatibility": ["Pick your type.", "Pick the other person's type.", "Read what you share and where you differ."], "dashboard-warning-lights": ["Find the light by colour or by name.", "Press it.", "Read what it means and what to do."], "road-sign-meanings": ["Choose a kind of sign.", "Read what it asks of you.", "Test yourself with the quiz."], "fuel-log": ["Add each fill-up with the kilometres on the clock.", "Tick the box when the tank is full.", "Watch your mileage and save the log."],
  "hindi-to-hinglish-converter": ["Paste your Hindi text.", "Read it in English letters.", "Copy it."],
  "text-workflow-builder": ["Paste your text.", "Add steps and put them in order.", "Copy the result. The steps stay for next time."],
};
const kind = (t) => (/-quiz$/.test(t.id) && t.id !== "spirit-animal-quiz" ? "quiz" : STEPS[t.sub] ? t.sub : STEPS[t.cat] ? t.cat : "spec");
const TAIL = { "big-five-personality-test": "five scores in three minutes", "16-personality-types-test": "find your four letters", "enneagram-test": "which of the nine are you?", "disc-personality-test": "D, I, S or C?", "four-temperaments-test": "an old idea, a quick look", "introvert-extrovert-test": "or are you in between?" };
function copy(t) {
  const c = BY[t.id], p = PERSONALITY[t.id], steps = OWN[t.id] || STEPS[kind(t)];
  if (p) return { title: `${t.name}: ${TAIL[t.id] || `${p.items.length} quick statements`}`, steps, faq: [["How long does it take?", `About ${Math.max(1, Math.round(p.items.length / 8))} ${p.items.length < 12 ? "minute" : "minutes"}: ${p.items.length} statements.`], ["How far can I trust it?", p.note]] };
  const [, board] = /^(.*)-keyboard$/.exec(t.id) || []; if (BOARD_IDS.includes(board)) { const l = LANGS.find((x) => x.id === board); return { title: `${t.name} online: type ${l.own}`, steps: ["Click the keys, or type with your own keyboard.", "Press Shift for the second set of letters.", "Copy your text or save it."], faq: [[`Do I need to install anything to type ${l.name}?`, "No. The page turns your keys into the letters of the language."], ["Which layout is it?", `The usual one of ${l.name} computer keyboards, with extra letters in a row below.`], HERE] }; }
  const [, ph] = /^english-to-(.*)-typing$/.exec(t.id) || []; if (PHONETIC_IDS.includes(ph)) { const eg = { japanese: "sushi", vietnamese: "Vieejt" }[ph] || "namaste", n = LANGS.find((x) => x.id === ph).name; return { title: `${t.name}: write ${eg}, get ${writeText(eg, ph)}`, steps: ["Type a word with English letters.", "Press space, and it changes.", "Pick another spelling if you meant a different word."], faq: [["What if a word comes out wrong?", "Look at the suggestions under the box while you type, and press the right one."], ["Does it work on a phone?", `Yes, with the normal English keyboard. You need no ${n} keys.`], HERE] }; }
  const [, ty] = /^(.*)-typing-test$/.exec(t.id) || []; if (TEST_IDS.includes(ty)) { const l = TYPING_LANGS[ty]; return { title: `${t.name}: words per minute, live`, steps: ["Pick how long the test runs.", "Type the marked word and press space.", "Read your speed and the words to practise."], faq: [["Which words are used?", `${l.words.length} common ones, such as ${l.words.slice(0, 3).join(", ")}, in a new order each time.`], ["How is the speed counted?", "Five letters make one word, and only words typed right count."], HERE] }; }
  return { title: `${t.name}: ${c.tail}`, steps, faq: [[c.q, c.a], HERE] };
}
export const WORLD_SEO = Object.fromEntries(WORLD_TOOLS.map((t) => [t.id, copy(t)]));
