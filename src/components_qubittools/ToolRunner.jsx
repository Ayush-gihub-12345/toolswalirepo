"use client";

import dynamic from "next/dynamic";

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
const pdf = () => import("./pdf_tools/pdf-tools.jsx");
const img = () => import("./image_tools/image-tools.jsx");
const txt = () => import("./text_tools/text-tools.jsx");
const utl = () => import("./utility_tools/util-tools.jsx");
const shr = () => import("./share_tools/share-tools.jsx");
const sht = () => import("./shortlink_tools/short-tools.jsx");
const net = () => import("./network_tools/net-tools.jsx");
const cod = () => import("./code_tools/code-tools.jsx");
const mdt = () => import("./markdown_tools/md-tools.jsx");
const xls = () => import("./excel_tools/excel-tools.jsx");
const wrd = () => import("./docs_tools/word-tools.jsx");
const ast = () => import("./astrology_tools/astro-tools.jsx");
const cal = () => import("./calc-tools.jsx");
const bio = () => import("./biology_tools/bio-tools.jsx");
const chm = () => import("./chemistry_tools/chem-tools.jsx");
const ipt = () => import("./network_tools/ip-tools.jsx");
const lov = () => import("./love_tools/love-tools.jsx");
const pet = () => import("./pet_tools/pet-tools.jsx");
const aut = () => import("./automation_tools/auto-tools.jsx");
const clt = () => import("./calendar_tools/calendar-tools.jsx");
const cnv = () => import("./conversion_tools/convert-tools.jsx");
const isl = () => import("./islamic_tools/islamic-tools.jsx");
const mys = () => import("./mystic_tools/mystic-tools.jsx");
const csx = () => import("./css_tools/css-tools.jsx");
const aud = () => import("./audio_tools/audio-tools.jsx");
const mus = () => import("./music_tools/music-tools.jsx");
const slp = () => import("./sleep_tools/sleep-tools.jsx");
const sta = () => import("./statistics_tools/stats-tools.jsx");
const pro = () => import("./statistics_tools/prob-tools.jsx");
const dis = () => import("./statistics_tools/dist-tools.jsx");
const csv = () => import("./csv_tools/csv-tools.jsx");
const dat = () => import("./data_tools/data-tools.jsx");
const fav = () => import("./image_tools/favicon-tools.jsx");
const col = () => import("./image_tools/collage-tools.jsx");
const vid = () => import("./video_tools/video-tools.jsx");
const vcl = () => import("./video_tools/video-collage.jsx");

const TOOLS = {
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
  "palm-reader": pick(mys, "PalmReader"),
  "palmistry-guide": pick(mys, "PalmistryGuide"),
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
const More = dynamic(() => import("./more_tools/MoreTool.jsx"), { ssr: false, loading: Loading });

// The calculators in calculators/*.calc: `file` says which part of them this one is in.
const Calc = dynamic(() => import("./calc/CalcTool.jsx"), { ssr: false, loading: Loading });

// `like` is the tool this page shares its code with, when it is a second name for one; `start` is what it opens with.
export default function ToolRunner({ id, tone, file, like, start }) {
  const code = file ? id : like || id, Tool = file ? Calc : TOOLS[code] || More;
  return (
    <div style={{ "--tool": tone }}>
      <Tool id={code} file={file} start={start} />
    </div>
  );
}
