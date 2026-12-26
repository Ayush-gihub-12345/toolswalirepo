"use client";

import dynamic from "next/dynamic";
import { ASTRO_PAGES } from "@/lib/qubit/astro-index.js";
import { CHART_IDS } from "@/lib/qubit-tools-charts.js";
import { TAROT_READINGS } from "@/lib/qubit-tools-tarot.js";
import { PALM_LINE_IDS } from "@/lib/qubit-tools-palm.js";
import { CHECK_PAGES, HORO_PAGES, YEAR_PAGES } from "@/lib/qubit-tools-horoscope.js";
import { PANCHANG_PAGES } from "@/lib/qubit-tools-faith.js";
import { ELEMENT_TOOLS, idsOf } from "@/lib/qubit-tools-lab.js";
import { worldIds } from "@/lib/qubit-tools-world.js";
import { LAND_TOOLS } from "@/lib/qubit-tools-land.js";
import { NICHE_TOOLS } from "@/lib/qubit-tools-niche.js";
import { MOON_TOOLS } from "@/lib/qubit-tools-moon.js";
import { BENCH_TOOLS, VLAB_TOOLS } from "@/lib/qubit-tools-vlab.js";
import { KIT2_KINDS, KIT3_KINDS, KIT4_KINDS, KIT5_KINDS, KIT6_KINDS } from "@/lib/qubit-tools-kits-count.js";

// While a tool's code loads: the rough shape of a tool (a work area and a button) instead of a line of text.
const Loading = () => (
  <div role="status" className="grid gap-3" aria-live="polite">
    <span className="sr-only">Loading the tool...</span>
    <div className="skeleton h-44 rounded-2xl" />
    <div className="skeleton h-11 w-40 rounded-full" />
  </div>
);
const pick = (loader, name) =>
  dynamic(() => loader().then((m) => m[name]), {
    ssr: false,
    loading: Loading,
  });
const pdf = () => import("./tools/pdf_tools/pdf-tools.jsx");
const img = () => import("./tools/image_tools/image-tools.jsx");
const txt = () => import("./tools/text_tools/text-tools.jsx");
const utl = () => import("./tools/utility_tools/util-tools.jsx");
const shr = () => import("./tools/share_tools/share-tools.jsx");
const sht = () => import("./tools/shortlink_tools/short-tools.jsx");
const net = () => import("./tools/network_tools/net-tools.jsx");
const cod = () => import("./tools/code_tools/code-tools.jsx");
const mdt = () => import("./tools/markdown_tools/md-tools.jsx");
const xls = () => import("./tools/excel_tools/excel-tools.jsx");
const wrd = () => import("./tools/docs_tools/word-tools.jsx");
const wrm = () => import("./tools/word_tools/word-more.jsx");
const arc = () => import("./tools/files_tools/archive-tools.jsx");
const lnk = () => import("./tools/share_tools/link-tools.jsx");
const fil = () => import("./tools/files_tools/file-tools.jsx");
const ppt = () => import("./tools/ppt_tools/ppt-tools.jsx");
const prs = () => import("./tools/ppt_tools/presenter.jsx");
const ast = () => import("./astro/astrology_tools/astro-tools.jsx");
const cal = () => import("./calc-tools.jsx");
const bio = () => import("./tools/biology_tools/bio-tools.jsx");
const chm = () => import("./tools/chemistry_tools/chem-tools.jsx");
const ipt = () => import("./tools/network_tools/ip-tools.jsx");
const lov = () => import("./tools/love_tools/love-tools.jsx");
const pet = () => import("./tools/pet_tools/pet-tools.jsx");
const aut = () => import("./tools/automation_tools/auto-tools.jsx");
const clt = () => import("./astro/calendar_tools/calendar-tools.jsx");
const cnv = () => import("./tools/conversion_tools/convert-tools.jsx");
const isl = () => import("./astro/islamic_tools/islamic-tools.jsx");
const mys = () => import("./astro/mystic_tools/mystic-tools.jsx");
const csx = () => import("./canvas/css_tools/css-tools.jsx");
const aud = () => import("./tools/audio_tools/audio-tools.jsx");
const mus = () => import("./tools/music_tools/music-tools.jsx");
const slp = () => import("./tools/sleep_tools/sleep-tools.jsx");
const sta = () => import("./tools/statistics_tools/stats-tools.jsx");
const pro = () => import("./tools/statistics_tools/prob-tools.jsx");
const dis = () => import("./tools/statistics_tools/dist-tools.jsx");
const sim = () => import("./tools/simulator_tools/sim-tools.jsx");
const astro = () => import("./astro/astrology_tools/astro-pages.jsx");
const csv = () => import("./tools/csv_tools/csv-tools.jsx");
const cln = () => import("./tools/csv_tools/table-cleaner.jsx");
const xlc = () => import("./tools/excel_tools/excel-converters.jsx");
const xlp = () => import("./tools/excel_tools/excel-power.jsx");
const xlt = () => import("./tools/excel_tools/excel-templates.jsx");
const ped = () => import("./tools/editor_tools/pdf-editor.jsx");
const ied = () => import("./tools/editor_tools/image-editor.jsx");
const dat = () => import("./tools/data_tools/data-tools.jsx");
const fav = () => import("./tools/image_tools/favicon-tools.jsx");
const col = () => import("./tools/image_tools/collage-tools.jsx");
const vid = () => import("./tools/video_tools/video-tools.jsx");
const vcl = () => import("./tools/video_tools/video-collage.jsx");

// Every astrology page is the same screen; the id picks the page.
const AstroScreen = pick(astro, "AstroPage");
const trt = () => import("./astro/tarot_tools/tarot-tools.jsx");
const TarotScreen = pick(trt, "TarotPage"), TarotReadingScreen = pick(trt, "SubjectReading");
const ASTRO_RUNNERS = Object.fromEntries(ASTRO_PAGES.map((p) => [p.id, p.kind.startsWith("t-") ? TarotScreen : AstroScreen]));
// Every chart calculator is one screen too.
const ChartScreen = pick(() => import("./astro/astrology_tools/chart-tools.jsx"), "ChartScreen");
const CHART_RUNNERS = Object.fromEntries(CHART_IDS.map((id) => [id, ChartScreen]));
const plm = () => import("./astro/palm_tools/palm-tools.jsx");
const PalmLine = pick(plm, "LineReading");
const hor = () => import("./astro/horoscope_tools/horoscope-tools.jsx"), num = () => import("./astro/numerology_tools/num-tools.jsx");
const HoroscopeScreen = pick(hor, "Horoscope"), CheckScreen = pick(num, "NumberCheck");
const PanchangScreen = pick(() => import("./astro/panchang_tools/panchang-tools.jsx"), "PanchangToday");
const vas = () => import("./astro/vastu_tools/vastu-tools.jsx"), NamePair = pick(() => import("./tools/love_tools/name-match.jsx"), "NamePair");
const same = (ids, Tool) => Object.fromEntries(ids.map((id) => [id, Tool]));
const elm = () => import("./tools/element_tools/element-tools.jsx"), dsa = () => import("./tools/dsa_tools/dsa-tools.jsx"), sfx = () => import("./tools/sfx_tools/sfx-tools.jsx"), aum = () => import("./tools/audio_tools/audio-more.jsx"), vmo = () => import("./tools/video_tools/video-more.jsx");
// First the screen that most tools of a kind share, then the ones with a screen of their own.
const LAB = {
  ...same(idsOf("seo"), dynamic(() => import("./tools/seo_tools/SeoTool.jsx"), { ssr: false, loading: Loading })),
  ...same(idsOf("countries"), dynamic(() => import("./tools/country_tools/CountryTool.jsx"), { ssr: false, loading: Loading })),
  ...same(ELEMENT_TOOLS.map((t) => t.id), pick(elm, "ElementPage")), ...same(idsOf("dsa"), pick(dsa, "DsaScreen")), ...same(idsOf("sfx"), pick(sfx, "MakerScreen")), ...same(idsOf("audio"), pick(aum, "AudioEffect")), ...same(idsOf("video"), pick(vmo, "VideoEdit")),
  "interactive-periodic-table": pick(elm, "PeriodicTable"), "periodic-table-trends": pick(elm, "Trends"), "compare-elements": pick(elm, "CompareElements"), "electron-shell-calculator": pick(elm, "ElectronConfig"), "periodic-table-quiz": pick(elm, "TableQuiz"), "spell-with-elements": pick(elm, "SpellWithElements"), "printable-periodic-table": pick(elm, "PrintTable"),
  "pathfinding-visualizer": pick(dsa, "GridTool"), "maze-generator-visualizer": pick(dsa, "GridTool"), "big-o-complexity-chart": pick(dsa, "BigOChart"),
  "sound-effect-generator": pick(sfx, "EffectMaker"), soundboard: pick(sfx, "Soundboard"), "game-sound-pack-generator": pick(sfx, "SoundPack"), "sound-logo-maker": pick(sfx, "SoundLogo"),
  "voice-recorder": pick(aum, "VoiceRecorder"), "audio-visualizer": pick(aum, "AudioVisualizer"),
  "video-merger": pick(vmo, "VideoMerger"), "photo-slideshow-maker": pick(vmo, "VideoMerger"), "screen-recorder": pick(vmo, "Recorder"), "webcam-recorder": pick(vmo, "Recorder"), "audio-visualizer-video-maker": pick(vmo, "SoundVideo"), "subtitle-converter": pick(vmo, "SubtitleTool"),
};
// Personality tests, vehicles, keyboards, religions and automation.
const qzt = () => import("./shared/quiz_tools/quiz-tools.jsx"), veh = () => import("./tools/vehicle_tools/vehicle-tools.jsx"), kbd = () => import("./tools/keyboard_tools/keyboard-tools.jsx"), typ = () => import("./tools/keyboard_tools/typing-tools.jsx"), fth = () => import("./astro/faith_tools/faith-tools.jsx"), atl = () => import("./tools/automation_tools/AutomationTool.jsx");
const Lines = pick(typ, "LanguageTyping"), Beads = pick(fth, "BeadCounter"), Verse = pick(fth, "VerseOfDay"), Bell = pick(fth, "BellTimer"), Clicks = pick(typ, "ClickTester");
const WORLD = {
  ...same(worldIds("personality"), pick(qzt, "PersonalityTest")), "16-types-compatibility": pick(qzt, "TypeCompare"),
  ...same(worldIds("vehicles"), pick(veh, "default")), "dashboard-warning-lights": pick(veh, "DashboardLights"), "road-sign-meanings": pick(veh, "RoadSigns"), "fuel-log": pick(veh, "FuelLog"),
  ...same(worldIds("kb-boards"), pick(kbd, "LanguageKeyboard")), ...same(worldIds("kb-write"), pick(kbd, "PhoneticTyping")), "hindi-to-hinglish-converter": pick(kbd, "HindiToHinglish"), ...same(worldIds("kb-signs"), pick(kbd, "SymbolBoard")),
  ...same(worldIds("kb-tests"), Lines), "multilingual-typing-test": Lines, "typing-test-for-exams": pick(typ, "ExamTyping"), "typing-lessons": pick(typ, "TypingLessons"), "typing-game": pick(typ, "TypingGame"), "code-typing-test": pick(typ, "CodeTyping"), "numeric-keypad-typing-test": pick(typ, "NumpadTyping"),
  "keyboard-tester": pick(typ, "KeyTester"), "key-code-finder": pick(typ, "KeyCodes"), "mouse-tester": pick(typ, "MouseTester"), "click-speed-test": Clicks, "spacebar-counter": Clicks,
  ...same([...worldIds("hindu"), ...worldIds("religions"), "islamic-holidays-calendar"], pick(fth, "default")),
  ...same("hindu-mantras-with-meaning hindu-gods-guide bhagavad-gita-chapters-summary solah-sanskar-list hindu-pilgrimage-guide 99-names-of-allah daily-duas salah-rakat-guide sikh-gurus-guide mool-mantar-meaning eightfold-path-guide 24-tirthankaras-list religious-greetings-guide place-of-worship-etiquette".split(" "), pick(fth, "Browse")),
  ...same(["mantra-jaap-counter", "navkar-mantra-counter", "waheguru-simran-counter", "buddhist-mala-counter"], Beads), "bhagavad-gita-verse-of-the-day": Verse, "bible-verse-of-the-day": Verse, "om-chanting-timer": Bell, "meditation-bell-timer": Bell,
  "hanuman-chalisa": pick(fth, "ChalisaReader"), "rosary-guide": pick(fth, "RosaryGuide"), "puja-samagri-list": pick(fth, "PujaList"), "prayer-journal": pick(fth, "PrayerJournal"),
  ...same(worldIds("automation"), pick(atl, "default")), "text-workflow-builder": pick(atl, "TextWorkflow"),
  ...same(["road-sign-quiz", "road-rules-quiz", "ramayana-quiz", "mahabharata-quiz", "bible-quiz", "world-religions-quiz"], pick(qzt, "KnowledgeQuiz")),
};
const TOOLS = {
  ...same(VLAB_TOOLS.map((t) => t.id), dynamic(() => import("./tools/vlab_tools/vlab-tools.jsx"), { ssr: false, loading: Loading })),
  ...same(BENCH_TOOLS.map((t) => t.id), dynamic(() => import("./tools/simulator_tools/bench-sim.jsx"), { ssr: false, loading: Loading })),
  ...same(LAND_TOOLS.map((t) => t.id), dynamic(() => import("./tools/land_tools/land-tools.jsx"), { ssr: false, loading: Loading })),
  ...same(NICHE_TOOLS.map((t) => t.id), dynamic(() => import("./tools/niche_tools/niche-tools.jsx"), { ssr: false, loading: Loading })),
  ...same(MOON_TOOLS.map((t) => t.id), dynamic(() => import("./tools/moon_tools/moon-tools.jsx"), { ssr: false, loading: Loading })),
  ...LAB,
  ...WORLD,
  ...Object.fromEntries(PANCHANG_PAGES.map((id) => [id, PanchangScreen])),
  "vastu-room-direction-checker": pick(vas, "RoomChecker"),
  "vastu-score-calculator": pick(vas, "HomeScore"),
  "vastu-sleeping-direction": pick(vas, "SleepDirection"),
  "feng-shui-bagua-map": pick(vas, "BaguaMap"),
  "friendship-calculator": NamePair,
  "name-compatibility-calculator": NamePair,
  "lucky-name-numerology-calculator": pick(num, "LuckyName"),
  "number-base-converter": pick(cnv, "NumberBase"),
  "roman-numerals": pick(cnv, "RomanNumerals"),
  "number-to-words": pick(cnv, "NumberToWords"),
  "color-converter": pick(cnv, "ColorConverter"),
  "fuel-economy-converter": pick(cnv, "FuelEconomy"),
  "cooking-converter": pick(cnv, "CookingConverter"),
  "time-zone-converter": pick(cnv, "TimeZoneConverter"),
  "prayer-times": pick(isl, "PrayerTimes"),
  "ramadan-timetable": pick(isl, "RamadanTimetable"),
  "qibla-direction": pick(isl, "QiblaDirection"),
  "zakat-calculator": pick(isl, "ZakatCalculator"),
  "tasbih-counter": pick(isl, "TasbihCounter"),
  "tarot-reading": pick(mys, "TarotReading"),
  "daily-tarot": pick(mys, "DailyTarot"),
  "tarot-card-meanings": pick(mys, "TarotMeanings"),
  "palm-reader": pick(plm, "PalmReader"),
  "palmistry-guide": pick(plm, "PalmistryGuide"),
  "css-gradient": pick(csx, "GradientGenerator"),
  "box-shadow": pick(csx, "BoxShadowGenerator"),
  "border-radius": pick(csx, "BorderRadiusGenerator"),
  "css-clamp": pick(csx, "ClampGenerator"),
  "css-units": pick(csx, "CssUnitConverter"),
  "css-minifier": pick(csx, "CssMinifier"),
  "flexbox-playground": pick(csx, "FlexboxPlayground"),
  "audio-trimmer": pick(aud, "AudioTrimmer"),
  "audio-joiner": pick(aud, "AudioJoiner"),
  "tone-generator": pick(aud, "ToneGenerator"),
  "metronome": pick(aud, "Metronome"),
  "tap-tempo": pick(aud, "TapTempo"),
  "instrument-tuner": pick(aud, "InstrumentTuner"),
  "note-frequency": pick(aud, "NoteFrequency"),
  "virtual-piano": pick(mus, "VirtualPiano"),
  "synthesizer": pick(mus, "Synthesizer"),
  "drum-machine": pick(mus, "DrumMachine"),
  "virtual-guitar": pick(mus, "VirtualGuitar"),
  "chord-player": pick(mus, "ChordPlayer"),
  "scale-finder": pick(mus, "ScaleFinder"),
  "theremin": pick(mus, "Theremin"),
  "sleep-mixer": pick(slp, "SleepMixer"),
  "noise-generator": pick(slp, "NoiseGenerator"),
  "rain-sounds": pick(slp, "RainSounds"),
  "ocean-waves": pick(slp, "OceanWaves"),
  "binaural-beats": pick(slp, "BinauralBeats"),
  "lullaby-music-box": pick(slp, "LullabyMusicBox"),
  "breathing-478": pick(slp, "BreathingGuide"),
  "hijri-calendar": pick(clt, "HijriCalendar"),
  "vedic-panchang": pick(clt, "VedicPanchang"),
  "hindu-calendar": pick(clt, "HinduCalendar"),
  "calendar-converter": pick(clt, "CalendarConverter"),
  "date-calculator": pick(clt, "DateCalculator"),
  "merge-pdf": pick(pdf, "MergePdf"),
  "split-pdf": pick(pdf, "SplitPdf"),
  "compress-pdf": pick(pdf, "CompressPdf"),
  "rotate-pdf": pick(pdf, "RotatePdf"),
  "remove-pages": pick(pdf, "RemovePages"),
  "number-pages": pick(pdf, "NumberPages"),
  "watermark-pdf": pick(pdf, "WatermarkPdf"),
  "jpg-to-pdf": pick(pdf, "ImagesToPdf"),
  "pdf-to-jpg": pick(pdf, "PdfToJpg"),
  "compress-image": pick(img, "CompressImage"),
  "resize-image": pick(img, "ResizeImage"),
  "convert-image": pick(img, "ConvertImage"),
  "rotate-image": pick(img, "RotateImage"),
  "word-counter": pick(txt, "WordCounter"),
  "case-converter": pick(txt, "CaseConverter"),
  "line-tools": pick(txt, "LineTools"),
  "json-formatter": pick(utl, "JsonFormatter"),
  base64: pick(utl, "Base64Tool"),
  "qr-code": pick(utl, "QrCode"),
  "password-generator": pick(utl, "PasswordGenerator"),
  "send-files": pick(shr, "SendFiles"),
  "url-shortener": pick(sht, "UrlShortener"),
  "speed-test": pick(net, "SpeedTest"),
  "my-ip": pick(net, "MyIp"),
  "ping-test": pick(net, "PingTest"),
  "network-info": pick(net, "NetworkInfo"),
  "subnet-calculator": pick(net, "SubnetCalculator"),
  "ip-converter": pick(net, "IpConverter"),
  "mac-address": pick(net, "MacTool"),
  "dns-lookup": pick(net, "DnsLookup"),
  "port-lookup": pick(net, "PortLookup"),
  "http-status": pick(net, "HttpStatus"),
  "url-parser": pick(net, "UrlParser"),
  "transfer-time": pick(net, "TransferTime"),
  "connection-test": pick(net, "ConnectionTest"),
  "user-agent": pick(net, "UserAgent"),
  "ip-range-cidr": pick(net, "IpRangeCidr"),
  "code-runner": pick(cod, "CodeRunner"),
  "accuracy-calculator": pick(sta, "AccuracyCalculator"),
  "anova-calculator": pick(sta, "AnovaCalculator"),
  "bayes-theorem-calculator": pick(sta, "BayesTheoremCalculator"),
  "bertrand-box-paradox": pick(sta, "BertrandBoxParadox"),
  "bertrand-paradox": pick(sta, "BertrandParadox"),
  "birthday-paradox-calculator": pick(pro, "BirthdayParadox"),
  "boy-or-girl-paradox": pick(pro, "BoyOrGirlParadox"),
  "chebyshev-theorem-calculator": pick(pro, "ChebyshevCalculator"),
  "coin-flipper": pick(pro, "CoinFlipper"),
  "coin-flip-probability-calculator": pick(pro, "CoinFlipProbability"),
  "coin-toss-streak-calculator": pick(pro, "CoinTossStreak"),
  "combination-calculator": pick(pro, "CombinationCalculator"),
  "conditional-probability-calculator": pick(pro, "ConditionalProbability"),
  "confusion-matrix-calculator": pick(pro, "ConfusionMatrixCalculator"),
  "dice-average-calculator": pick(pro, "DiceAverageCalculator"),
  "dice-probability-calculator": pick(pro, "DiceProbabilityCalculator"),
  "dice-roller": pick(pro, "DiceRoller"),
  "expected-value-calculator": pick(pro, "ExpectedValueCalculator"),
  "false-positive-paradox-calculator": pick(pro, "FalsePositiveParadox"),
  "implied-probability-calculator": pick(pro, "ImpliedProbabilityCalculator"),
  "joint-probability-calculator": pick(pro, "JointProbability"),
  "lottery-calculator": pick(pro, "LotteryCalculator"),
  "monty-hall-problem-calculator": pick(pro, "MontyHallProblem"),
  "odds-calculator": pick(pro, "OddsCalculator"),
  "parrondo-paradox-calculator": pick(pro, "ParrondoParadox"),
  "password-combination-calculator": pick(pro, "PasswordCombinationCalculator"),
  "permutation-calculator": pick(pro, "PermutationCalculator"),
  "p-hat-calculator": pick(pro, "PHatCalculator"),
  "post-test-probability-calculator": pick(pro, "PostTestProbability"),
  "probability-calculator": pick(pro, "ProbabilityCalculator"),
  "probability-of-3-events-calculator": pick(pro, "ProbabilityOfThreeEvents"),
  "quiz-dice-average-calculator": pick(pro, "QuizDiceAverage"),
  "quiz-lottery-calculator": pick(pro, "QuizLottery"),
  "random-number-generator": pick(pro, "RandomNumberGenerator"),
  "relative-risk-calculator": pick(pro, "RelativeRiskCalculator"),
  "risk-calculator": pick(pro, "RiskCalculator"),
  "roulette-payout-calculator": pick(pro, "RoulettePayoutCalculator"),
  "sensitivity-and-specificity-calculator": pick(pro, "SensitivitySpecificity"),
  "two-envelopes-paradox-calculator": pick(pro, "TwoEnvelopesParadox"),
  "random-walk-simulator": pick(sim, "RandomWalkSimulator"),
  "game-of-life-simulator": pick(sim, "GameOfLife"),
  "pi-monte-carlo-simulator": pick(sim, "PiSimulator"),
  "queue-simulator": pick(sim, "QueueSimulator"),
  "projectile-motion-simulator": pick(sim, "ProjectileSimulator"),
  "pendulum-simulator": pick(sim, "PendulumSimulator"),
  "orbit-simulator": pick(sim, "OrbitSimulator"),
  "collision-simulator": pick(sim, "CollisionSimulator"),
  "sip-monte-carlo-simulator": pick(sim, "SipSimulator"),
  "debt-snowball-vs-avalanche-simulator": pick(sim, "DebtSimulator"),
  "stock-price-path-simulator": pick(sim, "PricePathSimulator"),
  "cpu-scheduling-simulator": pick(sim, "CpuSchedulingSimulator"),
  "page-replacement-simulator": pick(sim, "PageReplacementSimulator"),
  "disk-scheduling-simulator": pick(sim, "DiskSchedulingSimulator"),
  "sorting-algorithm-visualizer": pick(sim, "SortingVisualizer"),
  ...ASTRO_RUNNERS,
  ...CHART_RUNNERS,
  ...Object.fromEntries(TAROT_READINGS.map((id) => [id, TarotReadingScreen])),
  "pick-a-card-tarot": pick(trt, "PickACard"),
  "tarot-card-combinations": pick(trt, "Combinations"),
  "zodiac-tarot-cards": pick(trt, "ZodiacCards"),
  "tarot-quiz": pick(trt, "TarotQuiz"),
  "tarot-memory-game": pick(trt, "MemoryGame"),
  ...Object.fromEntries([...HORO_PAGES.map((id) => [id, HoroscopeScreen]), ...YEAR_PAGES.map((id) => [id, ChartScreen]), ...CHECK_PAGES.map((id) => [id, CheckScreen])]),
  "sun-sign-calculator": pick(hor, "SunSign"),
  "flames-calculator": pick(hor, "FlamesGame"),
  "lo-shu-grid-calculator": pick(num, "LoShuGrid"),
  "lucky-numbers-by-date-of-birth": pick(num, "LuckyNumbers"),
  "personal-day-calculator": pick(num, "PersonalDay"),
  "numerology-compatibility-calculator": pick(num, "NumberMatch"),
  ...Object.fromEntries(PALM_LINE_IDS.map((id) => [id, PalmLine])),
  "left-and-right-hand-reading": pick(plm, "TwoHands"),
  "palmistry-compatibility": pick(plm, "HandMatch"),
  "palm-line-tracer": pick(plm, "PalmTracer"),
  "rare-palm-lines": pick(plm, "RareLines"),
  "hand-shape-calculator": pick(plm, "HandShape"),
  "finger-length-palmistry": pick(plm, "FingerReading"),
  "thumb-reading": pick(plm, "ThumbReading"),
  "palm-mounts-reading": pick(plm, "MountReading"),
  "palm-markings-meaning": pick(plm, "PalmMarks"),
  "fingerprint-palmistry": pick(plm, "Fingerprints"),
  "palmistry-quiz": pick(plm, "PalmQuiz"),
  "benfords-law-calculator": pick(dis, "BenfordsLaw"),
  "beta-distribution-calculator": pick(dis, "BetaDistribution"),
  "binomial-distribution-calculator": pick(dis, "BinomialDistribution"),
  "box-plot-calculator": pick(dis, "BoxPlotCalculator"),
  "central-limit-theorem-calculator": pick(dis, "CentralLimitTheorem"),
  "chi-square-calculator": pick(dis, "ChiSquareCalculator"),
  "class-width-calculator": pick(dis, "ClassWidthCalculator"),
  "confidence-interval-calculator": pick(dis, "ConfidenceIntervalCalculator"),
  "continuity-correction-calculator": pick(dis, "ContinuityCorrectionCalculator"),
  "dot-plot-calculator": pick(dis, "DotPlotCalculator"),
  "effect-size-calculator": pick(dis, "EffectSizeCalculator"),
  "empirical-rule-calculator": pick(dis, "EmpiricalRuleCalculator"),
  "exponential-distribution-calculator": pick(dis, "ExponentialDistribution"),
  "exponential-growth-prediction-calculator": pick(dis, "ExponentialGrowthPrediction"),
  "frequency-distribution-calculator": pick(dis, "FrequencyDistributionCalculator"),
  "frequency-polygon-calculator": pick(dis, "FrequencyPolygonCalculator"),
  "geometric-distribution-calculator": pick(dis, "GeometricDistribution"),
  "histogram-calculator": pick(dis, "HistogramCalculator"),
  "hypergeometric-distribution-calculator": pick(dis, "HypergeometricDistribution"),
  "inverse-normal-distribution-calculator": pick(dis, "InverseNormalDistribution"),
  "lognormal-distribution-calculator": pick(dis, "LognormalDistribution"),
  "negative-binomial-distribution-calculator": pick(dis, "NegativeBinomialDistribution"),
  "normal-distribution-calculator": pick(dis, "NormalDistribution"),
  "normal-probability-sampling-distributions-calculator": pick(dis, "NormalProbabilitySampling"),
  "pie-chart-calculator": pick(dis, "PieChartCalculator"),
  "poisson-distribution-calculator": pick(dis, "PoissonDistribution"),
  "rayleigh-distribution-calculator": pick(dis, "RayleighDistribution"),
  "relative-frequency-calculator": pick(dis, "RelativeFrequencyCalculator"),
  "sampling-distribution-sample-proportion-calculator": pick(dis, "SamplingProportionCalculator"),
  "smpx-distribution-calculator": pick(dis, "SmpxDistribution"),
  "stem-and-leaf-plot-calculator": pick(dis, "StemAndLeafPlot"),
  "uniform-distribution-calculator": pick(dis, "UniformDistribution"),
  "upper-control-limit-calculator": pick(dis, "UpperControlLimitCalculator"),
  "weibull-distribution-calculator": pick(dis, "WeibullDistribution"),
  "json-xml": pick(dat, "JsonXml"),
  "json-yaml": pick(dat, "JsonYaml"),
  "json-toml": pick(dat, "JsonToml"),
  "csv-viewer": pick(csv, "CsvViewer"),
  "csv-formatter": pick(csv, "CsvFormatter"),
  "csv-validator": pick(csv, "CsvValidator"),
  "csv-editor": pick(csv, "CsvEditor"),
  "csv-excel-cleaner": pick(cln, "TableCleaner"),
  "pdf-editor": pick(ped, "PdfEditor"),
  "image-editor": pick(ied, "ImageEditor"),
  "csv-to-json": pick(csv, "CsvToJson"),
  "json-to-csv": pick(csv, "JsonToCsv"),
  "csv-to-xml": pick(csv, "CsvToXml"),
  "xml-to-csv": pick(csv, "XmlToCsv"),
  "csv-to-yaml": pick(csv, "CsvToYaml"),
  "yaml-to-csv": pick(csv, "YamlToCsv"),
  "csv-to-sql": pick(csv, "CsvToSql"),
  "sql-to-csv": pick(csv, "SqlToCsv"),
  "csv-duplicate-remover": pick(csv, "CsvDuplicates"),
  "csv-empty-row-remover": pick(csv, "CsvEmptyRows"),
  "csv-filter": pick(csv, "CsvFilter"),
  "json-csv": pick(dat, "JsonCsv"),
  "json-query": pick(dat, "JsonQuery"),
  "url-encoder": pick(dat, "UrlCoder"),
  "jwt-decoder": pick(dat, "JwtDecoder"),
  "hash-generator": pick(dat, "HashGenerator"),
  "regex-tester": pick(dat, "RegexTester"),
  "text-diff": pick(dat, "TextDiff"),
  "favicon-generator": pick(fav, "FaviconGenerator"),
  "collage-maker": pick(col, "CollageMaker"),
  "video-to-screenshot": pick(vid, "VideoScreenshot"),
  "video-crop-resize": pick(vid, "VideoCrop"),
  "video-collage-maker": pick(vcl, "VideoCollage"),
  "markdown-editor": pick(mdt, "MarkdownEditor"),
  "markdown-to-html": pick(mdt, "MarkdownToHtml"),
  "html-to-markdown": pick(mdt, "HtmlToMarkdown"),
  "markdown-to-pdf": pick(mdt, "MarkdownToPdf"),
  "excel-viewer": pick(xls, "ExcelViewer"),
  "excel-to-csv": pick(xls, "ExcelToCsv"),
  "csv-to-excel": pick(xls, "CsvToExcel"),
  "excel-to-json": pick(xls, "ExcelToJson"),
  "json-to-excel": pick(xls, "JsonToExcel"),
  "merge-excel": pick(xls, "MergeExcel"),
  "split-excel": pick(xls, "SplitExcel"),
  "excel-to-markdown": pick(xlc, "ExcelToMarkdown"),
  "excel-pivot-table": pick(xlp, "ExcelPivot"),
  "excel-append": pick(xlp, "ExcelAppend"),
  "excel-merge-tables": pick(xlp, "ExcelMergeTables"),
  "excel-unpivot": pick(xlp, "ExcelUnpivot"),
  "excel-group-by": pick(xlp, "ExcelGroupBy"),
  "excel-filter-clean": pick(xlp, "ExcelFilterClean"),
  "excel-template-invoice": pick(xlt, "ExcelTemplate"),
  "excel-template-budget": pick(xlt, "ExcelTemplate"),
  "excel-template-attendance": pick(xlt, "ExcelTemplate"),
  "excel-template-salary-slip": pick(xlt, "ExcelTemplate"),
  "excel-template-stock-list": pick(xlt, "ExcelTemplate"),
  "excel-template-sales-report": pick(xlt, "ExcelTemplate"),
  "excel-template-todo-list": pick(xlt, "ExcelTemplate"),
  "excel-fit-to-a4": pick(() => import("./tools/excel_tools/excel-fit-a4.jsx"), "ExcelFitA4"),
  "excel-editor": pick(() => import("./tools/excel_tools/excel-editor.jsx"), "ExcelEditor"),
  "excel-data-cleaner": pick(cln, "TableCleaner"),
  "excel-to-pdf": pick(xlc, "ExcelToPdf"),
  "excel-to-html": pick(xlc, "ExcelToHtml"),
  "excel-to-xml": pick(xlc, "ExcelToXml"),
  "excel-to-sql": pick(xlc, "ExcelToSql"),
  "xls-to-xlsx": pick(xlc, "XlsToXlsx"),
  "excel-case-changer": pick(() => import("./tools/excel_tools/case-changer.jsx"), "CaseChanger"),
  "word-find-replace": pick(wrm, "WordFindReplace"),
  "word-compare": pick(wrm, "WordCompare"),
  "word-remove-pages": pick(wrm, "WordRemovePages"),
  "word-to-pdf": pick(wrm, "WordToPdf"),
  "markdown-to-word": pick(wrm, "MarkdownToWord"),
  "html-to-word": pick(wrm, "HtmlToWord"),
  "word-merge": pick(wrm, "WordMerge"),
  "word-case-changer": pick(wrm, "WordCaseChanger"),
  "word-extract-images": pick(wrm, "WordExtractImages"),
  "word-template-resume": pick(wrm, "WordTemplate"),
  "word-template-cover-letter": pick(wrm, "WordTemplate"),
  "word-template-letter": pick(wrm, "WordTemplate"),
  "word-template-invoice": pick(wrm, "WordTemplate"),
  "word-template-meeting-minutes": pick(wrm, "WordTemplate"),
  "word-template-report": pick(wrm, "WordTemplate"),
  "powerpoint-presenter": pick(prs, "PptPresenter"),
  "powerpoint-viewer": pick(ppt, "PptViewer"),
  "powerpoint-stats": pick(ppt, "PptStats"),
  "powerpoint-find-replace": pick(ppt, "PptFindReplace"),
  "powerpoint-to-text": pick(ppt, "PptToText"),
  "powerpoint-to-markdown": pick(ppt, "PptToMarkdown"),
  "powerpoint-to-pdf": pick(ppt, "PptToPdf"),
  "text-to-powerpoint": pick(ppt, "TextToPpt"),
  "images-to-powerpoint": pick(ppt, "ImagesToPpt"),
  "powerpoint-merge": pick(ppt, "PptMerge"),
  "powerpoint-split": pick(ppt, "PptSplit"),
  "powerpoint-slide-organiser": pick(ppt, "PptOrganiser"),
  "powerpoint-extract-images": pick(ppt, "PptExtractImages"),
  "powerpoint-case-changer": pick(ppt, "PptCaseChanger"),
  "powerpoint-template-business-pitch": pick(ppt, "PptTemplate"),
  "powerpoint-template-project-report": pick(ppt, "PptTemplate"),
  "powerpoint-template-lesson-plan": pick(ppt, "PptTemplate"),
  "powerpoint-template-portfolio": pick(ppt, "PptTemplate"),
  "powerpoint-template-meeting-agenda": pick(ppt, "PptTemplate"),
  "zip-creator": pick(fil, "ZipCreator"),
  "zip-extractor": pick(fil, "ZipExtractor"),
  "zip-viewer": pick(fil, "ZipViewer"),
  "zip-editor": pick(fil, "ZipEditor"),
  "zip-merge": pick(fil, "ZipMerge"),
  "zip-splitter": pick(fil, "ZipSplitter"),
  "gzip-compress": pick(fil, "GzipCompress"),
  "gzip-decompress": pick(fil, "GzipDecompress"),
  "tar-extractor": pick(fil, "TarExtractor"),
  "file-encryptor": pick(fil, "FileEncryptor"),
  "file-decryptor": pick(fil, "FileDecryptor"),
  "file-checksum": pick(fil, "FileChecksum"),
  "file-splitter": pick(fil, "FileSplitter"),
  "file-joiner": pick(fil, "FileJoiner"),
  "duplicate-file-finder": pick(fil, "DuplicateFinder"),
  "bulk-file-rename": pick(fil, "BulkRename"),
  "file-type-checker": pick(fil, "FileTypeChecker"),
  "file-to-base64": pick(fil, "FileBase64"),
  "7z-creator": pick(arc, "SevenZipCreator"),
  "7z-extractor": pick(arc, "SevenZipExtractor"),
  "rar-extractor": pick(arc, "RarExtractor"),
  "archive-extractor": pick(arc, "ArchiveExtractor"),
  "archive-converter": pick(arc, "ArchiveConverter"),
  "text-share": pick(lnk, "TextShare"),
  "local-chat": pick(lnk, "LocalChat"),
  "video-call": pick(lnk, "VideoCall"),
  "screen-share": pick(lnk, "ScreenShare"),
  "word-viewer": pick(wrd, "WordViewer"),
  "word-to-text": pick(wrd, "WordToText"),
  "word-to-html": pick(wrd, "WordToHtml"),
  "word-to-markdown": pick(wrd, "WordToMarkdown"),
  "text-to-word": pick(wrd, "TextToWord"),
  "word-stats": pick(wrd, "WordStats"),
  "numerology-calculator": pick(ast, "NumerologyCalculator"),
  "name-number": pick(ast, "NameNumber"),
  "mulank-bhagyank": pick(ast, "MulankBhagyank"),
  "zodiac-sign": pick(ast, "ZodiacSign"),
  "moon-sign": pick(ast, "MoonSign"),
  "moon-phase": pick(ast, "MoonPhase"),
  "zodiac-compatibility": pick(ast, "ZodiacCompatibility"),
  "percentage-calculator": pick(cal, "PercentageCalculator"),
  "emi-calculator": pick(cal, "EmiCalculator"),
  "scientific-calculator": pick(cal, "ScientificCalculator"),
  "dna-sequence-tool": pick(bio, "DnaTool"),
  "punnett-square": pick(bio, "PunnettSquare"),
  "molar-mass-calculator": pick(chm, "MolarMassCalculator"),
  "ph-calculator": pick(chm, "PhCalculator"),
  "equation-balancer": pick(chm, "EquationBalancer"),
  "ip-in-cidr": pick(ipt, "IpInCidr"),
  "cidr-merge": pick(ipt, "CidrMerge"),
  "love-calculator": pick(lov, "LoveCalculator"),
  "days-together": pick(lov, "DaysTogether"),
  "pet-age-calculator": pick(pet, "PetAge"),
  "pet-feeding-calculator": pick(pet, "PetFeeding"),
  "cron-builder": pick(aut, "CronBuilder"),
  "mail-merge": pick(aut, "TemplateFiller"),
  "basic-calculator": pick(cal, "BasicCalculator"),
  "age-calculator": pick(cal, "AgeCalculator"),
  "unit-converter": pick(cal, "UnitConverter"),
  "bmi-calculator": pick(cal, "BmiCalculator"),
  "discount-calculator": pick(cal, "DiscountCalculator"),
  "tip-calculator": pick(cal, "TipCalculator"),
  "simple-interest": pick(cal, "SimpleInterest"),
};

export const TOOL_IDS = Object.keys(TOOLS);

// The tools in lib/qubit-tools-more.js share one loader, which picks the right code by id.
const More = dynamic(() => import("./shared/more_tools/MoreTool.jsx"), { ssr: false, loading: Loading });

// The calculators in calculators/*.calc: `file` says which part of them this one is in.
const Calc = dynamic(() => import("./shared/calc/CalcTool.jsx"), { ssr: false, loading: Loading });

// Tools made by the kits in lib/qubit-tools-kits.js: `kit` picks the screen and `p` says what it works on.
const Kit = dynamic(() => import("./shared/kit_tools/KitScreen.jsx"), { ssr: false, loading: Loading });
const Kit2 = dynamic(() => import("./shared/kit_tools/Kit2Screen.jsx"), { ssr: false, loading: Loading });
const Kit3 = dynamic(() => import("./shared/kit_tools/Kit3Screen.jsx"), { ssr: false, loading: Loading });
const Kit4 = dynamic(() => import("./shared/kit_tools/Kit4Screen.jsx"), { ssr: false, loading: Loading });
const Kit5 = dynamic(() => import("./shared/kit_tools/Kit5Screen.jsx"), { ssr: false, loading: Loading });
const Kit6 = dynamic(() => import("./shared/kit_tools/Kit6Screen.jsx"), { ssr: false, loading: Loading });

// `like` is the tool this page shares its code with, when it is a second name for one; `start` is what it opens with.
export default function ToolRunner({ id, tone, file, like, start, kit, p }) {
  const code = file ? id : like || id, Tool = file ? Calc : TOOLS[code] || More;
  return (
    <div style={{ "--tool": tone }}>
      {kit ? (KIT6_KINDS.includes(kit) ? <Kit6 id={id} kit={kit} p={p} /> : KIT5_KINDS.includes(kit) ? <Kit5 id={id} kit={kit} p={p} /> : KIT4_KINDS.includes(kit) ? <Kit4 id={id} kit={kit} p={p} /> : KIT3_KINDS.includes(kit) ? <Kit3 id={id} kit={kit} p={p} /> : KIT2_KINDS.includes(kit) ? <Kit2 id={id} kit={kit} p={p} /> : <Kit id={id} kit={kit} p={p} />) : <Tool id={code} file={file} start={start} />}
    </div>
  );
}
