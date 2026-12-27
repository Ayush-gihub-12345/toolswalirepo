// Personality tests, vehicles, keyboards and typing, and automation.
// Names only: the code is in components_qubittools/{quiz,vehicle,keyboard,automation}_tools and lib/qubit.
export const WORLD_SUBS = [
  ["personality", "ps-main", "Personality types", "The Big Five, 16 types, Enneagram and more", "user"], ["personality", "ps-people", "You and other people", "Love, talking, quarrels and closeness", "heart"], ["personality", "ps-work", "Work, study and money", "Careers, leading, deciding and spending", "briefcase"], ["personality", "ps-fun", "Habits and fun", "Sleep, discipline and quizzes to share", "sparkles"],
  ["vehicles", "vh-read", "Read and look up", "VIN, fault codes, tyres, oil, lights and signs", "search"], ["vehicles", "vh-money", "Costs and fuel choice", "Electric, petrol, diesel or CNG, and what a car really costs", "receipt"], ["vehicles", "vh-care", "Care and safety", "Service, papers, tyres, towing and distances", "shieldCheck"], ["vehicles", "car", "Car, travel and fuel calculators", "Fuel, mileage, engines, tyres and speed", "gauge"],
  ["keyboards", "kb-test", "Typing speed and practice", "Tests, lessons and a game", "gauge"], ["keyboards", "kb-tools", "Test your keyboard and mouse", "Keys, key codes, clicks and buttons", "check"], ["keyboards", "kb-write", "Write with English letters", "Type namaste and get नमस्ते", "languages"], ["keyboards", "kb-tests", "Typing tests by language", "Common words in 18 languages", "clock"], ["keyboards", "kb-boards", "Keyboards of the world", "On the screen, or with your own keys", "globe"], ["keyboards", "kb-signs", "Signs and symbols", "Emoji, maths, phonetics and Braille", "sparkles"],
  ["automation", "au-time", "Schedules and reminders", "Cron, repeat rules and reminders", "clock"], ["automation", "au-files", "Files and computer", "Rename, sort, back up and shut down", "layers"], ["automation", "au-office", "Office, mail and text", "Sheets, Excel, Gmail, WhatsApp and text", "message"], ["automation", "au-dev", "Code and servers", "GitHub Actions, Docker, Kubernetes, nginx and hooks", "code"],
].map(([cat, id, label, about, icon]) => ({ id, cat, label, about, icon }));

// > category | heading | colour starts a group; then id | name | about | icon | keywords
const LIST = `
> personality | ps-main | #7c3aed
big-five-personality-test | Big Five personality test | Five scores from 20 statements, by the model that psychologists use. | user | ocean personality test five factor traits ipip vyaktitva
16-personality-types-test | 16 personality types test | Find your four letters, such as INFP or ESTJ, and what they mean. | grid | mbti test 16 personalities myers briggs jung type infj intj
enneagram-test | Enneagram test | Which of the nine types drives you? | star | enneagram type 9 personality wings
disc-personality-test | DISC personality test | How you act at work: dominant, influencing, steady or careful. | target | disc assessment behaviour work style
four-temperaments-test | Four temperaments test | Sanguine, choleric, melancholic or phlegmatic. | droplet | temperament quiz sanguine choleric melancholic phlegmatic
introvert-extrovert-test | Introvert or extrovert test | Where you stand between quiet and lively, ambiverts included. | users | ambivert test introversion extroversion quiz
16-types-compatibility | 16 types compatibility | Lay two types side by side and see what they share. | heart | mbti compatibility infp entj match relationship
> personality | ps-people | #db2777
emotional-intelligence-test | Emotional intelligence test | See how you handle feelings, yours and other people's. | heart | eq test emotional quotient empathy
attachment-style-test | Attachment style test | Secure, anxious, avoidant or fearful in love. | heart | attachment theory relationship quiz anxious avoidant
how-you-show-love-test | How you show love test | Words, time, help, gifts or closeness. | gift | love language quiz couples
conflict-style-test | Conflict style test | What you do first when there is a quarrel. | zap | conflict management style argument quiz
communication-style-test | Communication style test | Assertive, passive, aggressive or indirect. | message | assertiveness test how do i communicate
> personality | ps-work | #2563eb
career-interest-test | Career interest test | Your three-letter Holland code and jobs that fit it. | briefcase | riasec holland code career aptitude test which job suits me
leadership-style-test | Leadership style test | Which of five ways of leading comes first for you. | flag | leader type quiz management style
learning-preference-test | Learning preference test | Seeing, hearing, reading or doing: what you like best. | graduation | vark learning style quiz visual auditory kinesthetic
decision-making-style-test | Decision-making style test | By the head, by the gut, or with advice. | scale | decision style quiz rational intuitive
money-personality-test | Money personality test | Saver, spender, avoider, giver or investor. | dollar | money type quiz spending habits
risk-taking-test | Risk-taking test | How much risk you like in money, sport, work and company. | trendingUp | risk tolerance quiz risk appetite
> personality | ps-fun | #0d9488
procrastination-test | Procrastination test | How much you put off, and one way out of it. | clock | procrastinator quiz delay lazy
self-discipline-test | Self-discipline test | How well you keep promises to yourself. | shieldCheck | willpower self control quiz
perseverance-test | Perseverance test | Do you stay with a goal when it gets dull? | flame | grit test passion persistence
growth-mindset-test | Growth mindset test | Do you believe that ability can grow? | trendingUp | fixed vs growth mindset quiz dweck
optimism-test | Optimism test | Is your glass half full? | sparkles | optimist pessimist quiz realist
chronotype-test | Early bird or night owl test | Find out when your day really begins. | moon | chronotype quiz morning person lark owl
left-brain-right-brain-test | Left brain or right brain test | Logic or pictures first? A bit of fun with the facts. | lightbulb | brain dominance test creative logical
spirit-animal-quiz | Spirit animal quiz | Wolf, owl, dolphin, lion, tortoise or fox. | flame | what animal am i quiz fun
> vehicles | vh-read | #b91c1c
vin-decoder | VIN decoder | Read the maker, country and year in a chassis number and check it. | search | vin check chassis number decoder vehicle identification
obd2-code-lookup | OBD2 fault code lookup | What a code such as P0420 means and how urgent it is. | alertTriangle | check engine code reader dtc p0300 p0171 car scanner
dashboard-warning-lights | Dashboard warning lights | What the lights in your car mean and what to do. | bell | car warning symbols check engine light abs oil light meaning
road-sign-meanings | Road signs and meanings | 38 signs, drawn and explained. | flag | traffic signs symbols rto india learner licence
road-sign-quiz | Road sign quiz | See a sign and pick its meaning. | award | traffic sign test learning licence practice
road-rules-quiz | Road rules quiz | 30 questions on driving safely. | check | driving theory test learner licence mock test rto exam
tyre-size-decoder | Tyre size decoder | Read 205/55 R16 91V and compare two sizes. | target | tire size calculator load index speed rating meaning
tyre-age-checker | Tyre age checker | Find out how old a tyre is from its DOT code. | calendar | dot code tire date manufacture
engine-oil-grade-guide | Engine oil grade guide | What 5W-30 or 10W-40 means for your climate. | droplet | oil viscosity 5w30 vs 10w40 which engine oil
> vehicles | vh-money | #15803d
ev-vs-petrol-cost-calculator | Electric or petrol cost calculator | When an electric car has paid back its higher price. | zap | ev vs petrol break even running cost india
petrol-vs-diesel-calculator | Petrol or diesel calculator | How many kilometres make diesel worth it. | scale | petrol vs diesel car which is better break even
cng-vs-petrol-calculator | CNG or petrol calculator | How fast a CNG kit pays for itself. | flame | cng kit savings cng vs petrol
ev-charging-time-calculator | EV charging time and cost calculator | How long a charge takes on any plug, and what it costs. | zap | electric car charging time kwh cost charger
car-ownership-cost-calculator | Car ownership cost calculator | What a car really costs each month and each kilometre. | receipt | total cost of ownership car monthly expenses taxi
trip-cost-splitter | Trip cost splitter | Share fuel and tolls between friends fairly. | users | fuel split carpool cost sharing calculator
fuel-log | Fuel log and mileage tracker | Note each fill-up and watch your real mileage. | barChart | fuel tracker mileage log average petrol diary
> vehicles | vh-care | #0369a1
car-service-schedule | Car service schedule | What your car needs next, by kilometres and by date. | settings | car maintenance schedule planner oil change reminder
vehicle-document-reminder | Vehicle document reminder | Insurance, pollution and licence dates, with calendar reminders. | bellRing | puc insurance rc expiry reminder vehicle papers
tyre-pressure-temperature-calculator | Tyre pressure and temperature calculator | How heat and cold change your tyre pressure. | gauge | tire pressure psi bar kpa hot cold
safe-following-distance-calculator | Safe following distance calculator | How far to stay behind on dry, wet or icy roads. | arrowRight | two second rule braking distance gap
time-saved-by-speeding-calculator | Time saved by speeding calculator | How little time speeding wins, and what it costs. | clock | speeding calculator travel time difference
towing-capacity-calculator | Towing capacity calculator | The heaviest trailer your car may pull. | scale | trailer weight gvwr gcwr tongue weight caravan
car-battery-drain-calculator | Car battery drain calculator | How long until a light left on stops the car from starting. | zap | dead battery lights left on ah
> keyboards | kb-test | #4f46e5
multilingual-typing-test | Multilingual typing test | Test your speed in 18 languages. | languages | wpm test languages typing speed
typing-test-for-exams | Typing test for exams | Ten-minute tests in English and Hindi, marked with full and half mistakes. | graduation | ssc typing test chsl cgl dest 35 wpm hindi typing exam practice kdph
typing-lessons | Typing lessons | Learn touch typing key by key, with finger hints. | book | learn typing touch typing practice home row
typing-game | Typing game | Type the falling words before they land. | gamepad | typing games falling words fun
code-typing-test | Code typing test | Type real JavaScript, Python, SQL and shell lines. | code | programmer typing speed coding wpm
numeric-keypad-typing-test | Number pad typing test | Speed on numbers, amounts and sums. | hash | 10 key test data entry numpad kph
> keyboards | kb-tools | #0f766e
keyboard-tester | Keyboard tester | Press each key and see if it works. | check | keyboard test online key checker ghosting n key rollover
key-code-finder | Key code finder | See event.key, event.code and keyCode of any key. | key | javascript keycode event key ascii
mouse-tester | Mouse tester | Test buttons, wheel and unwanted double clicks. | target | mouse test double click test scroll
click-speed-test | Click speed test | How many clicks a second can you do? | zap | cps test clicks per second kohi
spacebar-counter | Spacebar counter | Count how often you hit the space bar in 10 seconds. | activity | spacebar clicker test speed
> keyboards | kb-write | #c2410c
@PHONETIC
hindi-to-hinglish-converter | Hindi to Hinglish converter | Turn Devanagari into English letters, as in messages. | switch | hindi to english letters transliteration roman
> keyboards | kb-tests | #0891b2
@TESTS
> keyboards | kb-boards | #4f46e5
@BOARDS
> keyboards | kb-signs | #be185d
emoji-keyboard | Emoji keyboard | Pick emojis and copy them. | sparkles | emoji copy and paste smiley hearts
math-symbols-keyboard | Math symbols keyboard | Powers, roots, fractions, sets and Greek letters. | calculator | maths symbols copy paste square root sign infinity
ipa-keyboard | IPA phonetic keyboard | Write how words sound. | headphones | international phonetic alphabet symbols type
special-characters-keyboard | Special characters keyboard | Accents, quotes, arrows, stars and box lines. | star | special symbols copy paste accents arrows
currency-symbols-keyboard | Currency symbols keyboard | ₹, €, £ and 30 more to copy. | dollar | rupee symbol euro sign copy
braille-keyboard | Braille keyboard | Write with all 64 Braille patterns. | grid | braille alphabet type unicode
> automation | au-time | #0891b2
cron-expression-converter | Cron expression converter | One schedule for Linux, GitHub, AWS, Quartz and systemd. | switch | cron to quartz aws eventbridge spring systemd timer
repeat-rule-generator | Repeat rule generator | Every second Tuesday, as an RRULE and a calendar file. | refresh | rrule generator ical recurring event ics
reminder-schedule-generator | Reminder schedule generator | Follow-up dates from a start day, for your calendar. | bellRing | follow up schedule reminder dates ics invoice
automation-time-saved-calculator | Is it worth automating? | When the time you put in comes back. | scale | automation roi calculator time saved is it worth the time
> automation | au-files | #15803d
bulk-rename-script-generator | Bulk rename script generator | See the new names, then get a script for Windows, Mac or Linux. | penSquare | batch rename files powershell bash
folder-organizer-script-generator | Folder organizer script generator | Sort a messy folder by kind, ending or month. | layers | organize downloads folder script python powershell
backup-script-generator | Backup script generator | Zip or mirror a folder and keep the newest copies. | shieldCheck | robocopy rsync backup script
windows-task-scheduler-command-generator | Windows Task Scheduler command generator | Run a program daily or weekly with one line. | clock | schtasks create command generator
shutdown-timer-command-generator | Shutdown timer command generator | Switch off, restart or lock after some minutes. | logout | shutdown timer windows command auto shutdown mac linux
python-automation-script-generator | Python automation script generator | Join CSVs and PDFs, shrink photos, find doubles. | code | python script merge csv pdf resize images
> automation | au-office | #7c3aed
text-workflow-builder | Text workflow builder | Chain steps such as trim, sort and replace, and run them on any text. | layers | text automation pipeline batch text processing clean list
google-apps-script-generator | Google Apps Script generator | Emails from a sheet, reminders, PDFs and time stamps. | penSquare | google sheets script send email automation
excel-vba-macro-generator | Excel VBA macro generator | Join or split sheets, save PDFs, mark doubles. | grid | excel macro code merge sheets split
gmail-filter-generator | Gmail filter generator | Many filters at once in a file that Gmail can import. | message | gmail filters bulk import xml labels
bulk-whatsapp-link-generator | Bulk WhatsApp link generator | A ready message for each person on your list. | message | whatsapp bulk message wa.me link personalised
autohotkey-script-generator | AutoHotkey script generator | Short forms and shortcuts for Windows. | key | ahk v2 text expander hotstrings hotkeys
bookmarklet-maker | Bookmarklet maker | Turn JavaScript into a button for any page. | bookmark | bookmarklet generator javascript bookmark
> automation | au-dev | #111827
github-actions-workflow-generator | GitHub Actions workflow generator | Test, build and publish on every push. | refresh | github actions yaml generator ci cd node python docker
dockerfile-generator | Dockerfile generator | Small, safe images for Node, Next.js, Python, Go and Java. | layers | dockerfile multi stage example
docker-compose-generator | Docker Compose generator | An app with database, Redis and HTTPS. | layers | docker compose yaml postgres redis
kubernetes-yaml-generator | Kubernetes YAML generator | Deployment, Service, Ingress and scaling in one file. | grid | k8s manifest generator deployment service hpa
nginx-config-generator | Nginx config generator | Proxy, static site or redirect, with HTTPS. | settings | nginx reverse proxy config ssl
systemd-service-generator | systemd service generator | Keep a program running, or run it on a timer. | settings | systemd unit file timer linux service
git-hook-generator | Git hook generator | Lint, test and stop secrets before they are committed. | shieldCheck | pre commit hook commit msg conventional commits
webhook-signature-generator | Webhook signature generator | Make and check HMAC signatures for GitHub, Stripe and others. | shield | hmac sha256 generator webhook verify
`;
const B = "hindi:Hindi,marathi:Marathi,nepali:Nepali,sanskrit:Sanskrit,bengali:Bengali,assamese:Assamese,punjabi:Punjabi,gujarati:Gujarati,odia:Odia,tamil:Tamil,telugu:Telugu,kannada:Kannada,malayalam:Malayalam,sinhala:Sinhala,urdu:Urdu,arabic:Arabic,persian:Persian,pashto:Pashto,kurdish:Kurdish,hebrew:Hebrew,russian:Russian,ukrainian:Ukrainian,belarusian:Belarusian,bulgarian:Bulgarian,serbian:Serbian,macedonian:Macedonian,kazakh:Kazakh,mongolian:Mongolian,greek:Greek,armenian:Armenian,georgian:Georgian,thai:Thai,lao:Lao,khmer:Khmer,burmese:Burmese,korean:Korean,japanese:Japanese,french:French,german:German,spanish:Spanish,portuguese:Portuguese,italian:Italian,turkish:Turkish,azerbaijani:Azerbaijani,polish:Polish,czech:Czech,slovak:Slovak,hungarian:Hungarian,romanian:Romanian,swedish:Swedish,finnish:Finnish,norwegian:Norwegian,danish:Danish,icelandic:Icelandic,estonian:Estonian,latvian:Latvian,lithuanian:Lithuanian,croatian:Croatian,albanian:Albanian,vietnamese:Vietnamese,yoruba:Yoruba,esperanto:Esperanto".split(",").map((x) => x.split(":"));
const P = "hindi marathi nepali sanskrit bengali assamese gujarati punjabi odia tamil telugu kannada malayalam japanese vietnamese".split(" "), T = "hindi marathi bengali gujarati punjabi tamil telugu kannada urdu arabic spanish french german portuguese russian italian turkish indonesian".split(" "), nameOf = (id) => B.find((b) => b[0] === id)?.[1] || id[0].toUpperCase() + id.slice(1);
const MORE = {
  "@PHONETIC": P.map((id) => [`english-to-${id}-typing`, `English to ${nameOf(id)} typing`, `Type with English letters and get ${nameOf(id)} script.`, "languages", `${id} typing online transliteration phonetic google input ${id} write`]),
  "@TESTS": T.map((id) => [`${id}-typing-test`, `${nameOf(id)} typing test`, `Your speed in ${nameOf(id)}, with common words.`, "clock", `${id} typing speed wpm test`]),
  "@BOARDS": B.map(([id, n]) => [`${id}-keyboard`, `${n} keyboard`, `Type ${n} on screen or with your own keys.`, "languages", `${id} keyboard online virtual type ${id} letters layout`]),
};
const all = []; let at = null;
for (const l of LIST.trim().split("\n")) { const p = l.split(" | "); if (l[0] === ">") { at = [p[0].slice(2), p[1], p[2]]; continue; } for (const [id, name, about, icon, keywords] of MORE[l] || [p]) all.push({ id, cat: at[0], ...(at[1] === "-" ? {} : { sub: at[1] }), name, about, icon, tone: at[2], keywords }); }
export const WORLD_TOOLS = all;
export const worldIds = (sub) => all.filter((t) => t.sub === sub || t.cat === sub).map((t) => t.id);
export const BOARD_IDS = B.map((b) => b[0]), PHONETIC_IDS = P, TEST_IDS = T;
