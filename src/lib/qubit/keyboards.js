// Keyboards of 60 languages, and typing in Indian letters with English ones. Everything runs in the browser.
// A layout is three rows of keys as they sit on a real keyboard (Q row, A row, Z row), with the number row where a
// language changes it. "_" is a key with nothing on it. The second set is what Shift gives; without one it is the capitals.
const NUM = "` 1 2 3 4 5 6 7 8 9 0 - =", NUM_UP = "~ ! @ # $ % ^ & * ( ) _ +".replace("_", "＿");
export const CODES = [
  ["Backquote", ..."1234567890".split("").map((d) => `Digit${d}`), "Minus", "Equal"],
  [..."QWERTYUIOP".split("").map((c) => `Key${c}`), "BracketLeft", "BracketRight", "Backslash"],
  [..."ASDFGHJKL".split("").map((c) => `Key${c}`), "Semicolon", "Quote"],
  [..."ZXCVBNM".split("").map((c) => `Key${c}`), "Comma", "Period", "Slash"],
];
const QW = "q w e r t y u i o p [ ] \\|a s d f g h j k l ; '|z x c v b n m , . /".split("|"), QZ = (a, b, c) => [`q w e r t z u i o p ${a}`, `a s d f g h j k l ${b}`, `y x c v b n m ${c}`], QY = (a, b, c) => [`q w e r t y u i o p ${a}`, `a s d f g h j k l ${b}`, `z x c v b n m ${c}`];
const up = (rows, ends) => rows.map((r, i) => { const k = r.split(" "), e = ends[i].split(" "); return [...k.slice(0, k.length - e.length), ...e].join(" "); });
const RU = ["й ц у к е н г ш щ з х ъ \\", "ф ы в а п р о л д ж э", "я ч с м и т ь б ю ."], RU_UP = ["Й Ц У К Е Н Г Ш Щ З Х Ъ /", "Ф Ы В А П Р О Л Д Ж Э", "Я Ч С М И Т Ь Б Ю ,"];
// The InScript layout for Devanagari. The other Indian scripts have the same letters in the same places of Unicode.
const DEVA = { num: "ॊ १ २ ३ ४ ५ ६ ७ ८ ९ ० - ृ", low: ["ौ ै ा ी ू ब ह ग द ज ड ़ ॉ", "ो े ् ि ु प र क त च ट", "ॆ ं म न व ल स , . य"], numUp: "ऒ ऍ ॅ ्र र् ज्ञ त्र क्ष श्र ( ) ः ऋ", high: ["औ ऐ आ ई ऊ भ ङ घ ध झ ढ ञ ऑ", "ओ ए अ इ उ फ ऱ ख थ छ ठ", "ऎ ँ ण ऩ ऴ ळ श ष । य़"] };
const BASES = { bengali: 0x80, assamese: 0x80, punjabi: 0x100, gujarati: 0x180, odia: 0x200, tamil: 0x280, telugu: 0x300, kannada: 0x380, malayalam: 0x400 };
const known = /^[\p{L}\p{M}\p{N}\p{P}\p{S}]$/u;
/** A Devanagari text in another Indian script, letter by letter. Letters that script does not have are left out. */
export function toScript(text, lang) {
  const by = BASES[lang]; if (!by) return text;
  return [...text.replace(/[\u0958-\u095f]/g, (c) => c.normalize("NFD"))].map((c) => { const n = c.codePointAt(0); if (n < 0x900 || n > 0x97f || n === 0x964 || n === 0x965) return c; if (n === 0x950) return { gujarati: "ૐ", tamil: "ௐ", punjabi: "ੴ" }[lang] || toScript("ओं", lang); const d = String.fromCodePoint(n + by); return known.test(d) ? d : ""; }).join("");
}
// A key is left empty when a part of it does not exist in the script.
const whole = (k, lang) => { const t = toScript(k, lang); return [...t].length === [...k.replace(/[\u0958-\u095f]/g, (c) => c.normalize("NFD"))].length ? t : ""; };
const indic = (lang) => { const f = (rows) => rows.map((r) => r.split(" ").map((k) => (/[\u0900-\u097f]/.test(k) ? whole(k, lang) || "_" : k)).join(" ")); return [f([DEVA.num, ...DEVA.low]), f([DEVA.numUp, ...DEVA.high])]; };

// id: [English name, own name, right to left?, number row, number row with Shift, three rows, three rows with Shift, extra letters]
const N = null, L = {
  hindi: ["Hindi", "हिन्दी", 0, "ind", "ॐ ऽ ₹ ॥ क़ ख़ ग़ ज़ ड़ ढ़ फ़"], marathi: ["Marathi", "मराठी", 0, "ind", "ॐ ऽ ₹ ॥ ऱ्य ऱ्ह"], nepali: ["Nepali", "नेपाली", 0, "ind", "ॐ ऽ ॥ रू"], sanskrit: ["Sanskrit", "संस्कृतम्", 0, "ind", "ॐ ऽ ॥ ॠ ऌ ॄ ॢ ॑ ॒"],
  bengali: ["Bengali", "বাংলা", 0, "ind", "ৎ ড় ঢ় য় ং ঃ ঁ ৳"], assamese: ["Assamese", "অসমীয়া", 0, "ind", "ৰ ৱ ৎ ড় ঢ় য় ক্ষ"], punjabi: ["Punjabi", "ਪੰਜਾਬੀ", 0, "ind", "ੴ ੰ ੱ ਲ਼ ਸ਼ ਖ਼ ਗ਼ ਜ਼ ਫ਼ ੜ"], gujarati: ["Gujarati", "ગુજરાતી", 0, "ind", "ૐ ઽ ₹"], odia: ["Odia", "ଓଡ଼ିଆ", 0, "ind", "ଡ଼ ଢ଼ ୟ ୱ"],
  tamil: ["Tamil", "தமிழ்", 0, "ind", "ஃ ஸ்ரீ க்ஷ ஜ ஷ ஸ ஹ"], telugu: ["Telugu", "తెలుగు", 0, "ind", "ఽ ౘ ౙ"], kannada: ["Kannada", "ಕನ್ನಡ", 0, "ind", "ಽ ೞ"], malayalam: ["Malayalam", "മലയാളം", 0, "ind", "ൻ ർ ൽ ൾ ൺ ഽ"],
  sinhala: ["Sinhala", "සිංහල", 0, N, N, ["ු අ ැ ර එ හ ම ස ද ච ඤ ; \\", "් ි ා ෙ ට ය ව න ක ත .", "' ං ජ ඩ ඉ බ ප ල ග ,"], ["ූ උ ෑ ඍ ඔ ශ ඹ ෂ ධ ඡ ඥ : |", "ෟ ී ෘ ෆ ඨ ඳ ළු ණ ඛ ථ ?", "\" ඃ ඣ ඪ ඊ භ ඵ ළ ඝ /"], "ආ ඒ ඕ ඓ ඖ ඈ ේ ො ෝ ෞ ෛ ඟ"],
  urdu: ["Urdu", "اردو", 1, "` ۱ ۲ ۳ ۴ ۵ ۶ ۷ ۸ ۹ ۰ - =", N, ["ق و ع ر ت ے ء ی ہ پ [ ] \\", "ا س د ف گ ھ ج ک ل ؛ '", "ز ش چ ط ب ن م ، ۔ /"], ["ْ ّ ٰ ڑ ٹ َ ئ ِ ۃ ُ { } |", "آ ص ڈ ً غ ح ض خ ٖ : \"", "ذ ژ ث ظ ؤ ں ـ ٍ . ؟"]],
  arabic: ["Arabic", "العربية", 1, "ذ 1 2 3 4 5 6 7 8 9 0 - =", "ّ ! @ # $ % ^ & * ) ( ＿ +", ["ض ص ث ق ف غ ع ه خ ح ج د \\", "ش س ي ب ل ا ت ن م ك ط", "ئ ء ؤ ر لا ى ة و ز ظ"], ["َ ً ُ ٌ لإ إ ‘ ÷ × ؛ < > |", "ِ ٍ ] [ لأ أ ـ ، / : \"", "~ ْ } { لآ آ ’ , . ؟"], "٠ ١ ٢ ٣ ٤ ٥ ٦ ٧ ٨ ٩"],
  persian: ["Persian", "فارسی", 1, "` ۱ ۲ ۳ ۴ ۵ ۶ ۷ ۸ ۹ ۰ - =", N, ["ض ص ث ق ف غ ع ه خ ح ج چ \\", "ش س ی ب ل ا ت ن م ک گ", "ظ ط ز ر ذ د پ و . /"], ["ْ ٌ ٍ ً ُ ِ َ ّ ] [ } { |", "ؤ ئ ي إ أ آ ة » « : ؛", "ك ٓ ژ ٰ \u200c ٔ ء < > ؟"]],
  pashto: ["Pashto", "پښتو", 1, "` ۱ ۲ ۳ ۴ ۵ ۶ ۷ ۸ ۹ ۰ - =", N, ["ض ص ث ق ف غ ع ه خ ح ج چ \\", "ش س ی ب ل ا ت ن م ک ګ", "ۍ ې ز ر ذ د ړ و ږ /"], ["ْ ٌ ٍ ً ُ ِ َ ّ څ ځ } { |", "ښ ئ ي پ أ آ ټ ڼ ة : ؛", "ظ ط ژ ء \u200c ډ ؤ ، . ؟"]],
  kurdish: ["Kurdish (Sorani)", "کوردی", 1, N, N, ["ق و ە ر ت ی ئ ح ۆ پ [ ] \\", "ا س د ف گ ه ژ ک ل ؛ '", "ز خ ج ڤ ب ن م ، . /"], ["_ وو ێ ڕ ط _ ء ع ؤ ث { } |", "آ ش ذ إ غ ھ أ ك ڵ : \"", "ض ص چ ظ ى ة ـ < > ؟"]],
  hebrew: ["Hebrew", "עברית", 1, "; 1 2 3 4 5 6 7 8 9 0 - =", "~ ! @ # $ % ^ & * ) ( ＿ +", ["/ ' ק ר א ט ו ן ם פ ] [ \\", "ש ד ג כ ע י ח ל ך ף ,", "ז ס ב ה נ מ צ ת ץ ."], ["/ ' ק ר א ט ו ן ם פ } { |", "ש ד ג כ ₪ י ח ל ך : \"", "ז ס ב ה נ מ צ > < ?"], "ְ ִ ֵ ֶ ַ ָ ֹ ֻ ּ ׁ ׂ ־ ״ ׳"],
  russian: ["Russian", "Русский", 0, "ё 1 2 3 4 5 6 7 8 9 0 - =", "Ё ! \" № ; % : ? * ( ) ＿ +", RU, RU_UP],
  ukrainian: ["Ukrainian", "Українська", 0, "' 1 2 3 4 5 6 7 8 9 0 - =", "₴ ! \" № ; % : ? * ( ) ＿ +", ["й ц у к е н г ш щ з х ї ґ", "ф і в а п р о л д ж є", "я ч с м и т ь б ю ."], ["Й Ц У К Е Н Г Ш Щ З Х Ї Ґ", "Ф І В А П Р О Л Д Ж Є", "Я Ч С М И Т Ь Б Ю ,"]],
  belarusian: ["Belarusian", "Беларуская", 0, "ё 1 2 3 4 5 6 7 8 9 0 - =", "Ё ! \" № ; % : ? * ( ) ＿ +", ["й ц у к е н г ш ў з х ' \\", "ф ы в а п р о л д ж э", "я ч с м і т ь б ю ."], ["Й Ц У К Е Н Г Ш Ў З Х ' /", "Ф Ы В А П Р О Л Д Ж Э", "Я Ч С М І Т Ь Б Ю ,"]],
  bulgarian: ["Bulgarian", "Български", 0, "( 1 2 3 4 5 6 7 8 9 0 - .", ") ! ? + \" % = : / – № $ €", [", у е и ш щ к с д з ц ; „", "ь я а о ж г т н в м ч", "ю й ъ э ф х п р л б"], ["ы У Е И Ш Щ К С Д З Ц § “", "ѝ Я А О Ж Г Т Н В М Ч", "Ю Й Ъ Э Ф Х П Р Л Б"]],
  serbian: ["Serbian", "Српски", 0, "` 1 2 3 4 5 6 7 8 9 0 ' +", "~ ! \" # $ % & / ( ) = ? *", ["љ њ е р т з у и о п ш ђ ж", "а с д ф г х ј к л ч ћ", "ѕ џ ц в б н м , . -"], ["Љ Њ Е Р Т З У И О П Ш Ђ Ж", "А С Д Ф Г Х Ј К Л Ч Ћ", "Ѕ Џ Ц В Б Н М ; : ＿"]],
  macedonian: ["Macedonian", "Македонски", 0, N, N, ["љ њ е р т ѕ у и о п ш ѓ ж", "а с д ф г х ј к л ч ќ", "з џ ц в б н м , . -"], ["Љ Њ Е Р Т Ѕ У И О П Ш Ѓ Ж", "А С Д Ф Г Х Ј К Л Ч Ќ", "З Џ Ц В Б Н М ; : ＿"], "ѐ ѝ"],
  kazakh: ["Kazakh", "Қазақша", 0, "( \" ә і ң ғ , . ү ұ қ ө һ", ") ! Ә І Ң Ғ ; : Ү Ұ Қ Ө Һ", RU, RU_UP, "ё 1 2 3 4 5 6 7 8 9 0"],
  mongolian: ["Mongolian", "Монгол", 0, "= № - \" ₮ : . ＿ , % ? е щ", "+ 1 2 3 4 5 6 7 8 9 0 Е Щ", ["ф ц у ж э н г ш ү з к ъ \\", "й ы б ө а х р о л д п", "я ч ё с м и т ь в ю"], ["Ф Ц У Ж Э Н Г Ш Ү З К Ъ |", "Й Ы Б Ө А Х Р О Л Д П", "Я Ч Ё С М И Т Ь В Ю"]],
  greek: ["Greek", "Ελληνικά", 0, N, N, ["; ς ε ρ τ υ θ ι ο π [ ] \\", "α σ δ φ γ η ξ κ λ ΄ '", "ζ χ ψ ω β ν μ , . /"], [": ΅ Ε Ρ Τ Υ Θ Ι Ο Π { } |", "Α Σ Δ Φ Γ Η Ξ Κ Λ ¨ \"", "Ζ Χ Ψ Ω Β Ν Μ < > ?"], "ά έ ή ί ό ύ ώ ϊ ϋ ΐ ΰ · «  »".replace("  ", " ")],
  armenian: ["Armenian", "Հայերեն", 0, "՝ է թ փ ձ ջ ր չ ճ ժ - , =", "՜ Է Թ Փ Ձ Ջ Ր Չ Ճ Ժ ＿ « »", ["ք ո ե ռ տ ը ւ ի օ պ խ ծ շ", "ա ս դ ֆ գ հ յ կ լ ; ՛", "զ ղ ց վ բ ն մ , ․ /"], ["Ք Ո Ե Ռ Տ Ը Ւ Ի Օ Պ Խ Ծ Շ", "Ա Ս Դ Ֆ Գ Հ Յ Կ Լ ։ \"", "Զ Ղ Ց Վ Բ Ն Մ < > ՞"], "և ։ 1 2 3 4 5 6 7 8 9 0"],
  georgian: ["Georgian", "ქართული", 0, "„ 1 2 3 4 5 6 7 8 9 0 - =", "“ ! @ # $ % ^ & * ( ) ＿ +", ["ქ წ ე რ ტ ყ უ ი ო პ [ ] \\", "ა ს დ ფ გ ჰ ჯ კ ლ ; '", "ზ ხ ც ვ ბ ნ მ , . /"], ["ქ ჭ ე ღ თ ყ უ ი ო პ { } |", "ა შ დ ფ გ ჰ ჟ კ ₾ : \"", "ძ ხ ჩ ვ ბ ნ მ < > ?"]],
  thai: ["Thai", "ไทย", 0, "_ ๅ / - ภ ถ ุ ึ ค ต จ ข ช".replace("_", "＿"), "% + ๑ ๒ ๓ ๔ ู ฿ ๕ ๖ ๗ ๘ ๙", ["ๆ ไ ำ พ ะ ั ี ร น ย บ ล ฃ", "ฟ ห ก ด เ ้ ่ า ส ว ง", "ผ ป แ อ ิ ื ท ม ใ ฝ"], ["๐ \" ฎ ฑ ธ ํ ๊ ณ ฯ ญ ฐ , ฅ", "ฤ ฆ ฏ โ ฌ ็ ๋ ษ ศ ซ .", "( ) ฉ ฮ ฺ ์ ? ฒ ฬ ฦ"]],
  lao: ["Lao", "ລາວ", 0, "* ຢ ຟ ໂ ຖ ຸ ູ ຄ ຕ ຈ ຂ ຊ ໍ", "/ ໑ ໒ ໓ ໔ ໌ ຼ ໕ ໖ ໗ ໘ ໙ ໍ່", ["ົ ໄ ຳ ພ ະ ິ ີ ຮ ນ ຍ ບ ລ “", "ັ ຫ ກ ດ ເ ້ ່ າ ສ ວ ງ", "ຜ ປ ແ ອ ຶ ື ທ ມ ໃ ຝ"], ["ົ້ ໐ ຳ້ ＿ + ິ້ ີ້ ຣ ໜ ຽ - ຫຼ ”", "ັ້ ; . , : ໊ ໋ ! ? % =", "₭ ( ຯ x ຶ້ ື້ ໆ ໝ $ )"]],
  khmer: ["Khmer", "ខ្មែរ", 0, "« ១ ២ ៣ ៤ ៥ ៦ ៧ ៨ ៩ ០ ឥ ឲ", "» ! ៗ \" ៛ % ៍ ័ ៏ ( ) ៌ =", ["ឆ ឹ េ រ ត យ ុ ិ ោ ផ ៀ ឪ ឮ", "ា ស ដ ថ ង ហ ្ ក ល ើ ់", "ឋ ខ ច វ ប ន ម ុំ ។ ៊"], ["ឈ ឺ ែ ឬ ទ ួ ូ ី ៅ ភ ឿ ឧ ឭ", "ាំ ៃ ឌ ធ អ ះ ញ គ ឡ ោះ ៉", "ឍ ឃ ជ េះ ព ណ ំ ុះ ៕ ?"]],
  burmese: ["Burmese", "မြန်မာ", 0, "ၐ ၁ ၂ ၃ ၄ ၅ ၆ ၇ ၈ ၉ ၀ - =", "ဎ ဍ ၒ ဋ ၓ ၔ ၕ ရ * ( ) ＿ +", ["ဆ တ န မ အ ပ က င သ စ ဟ ဩ ၏", "ေ ျ ိ ် ါ ့ ြ ု ူ း '", "ဖ ထ ခ လ ဘ ည ာ , . /"], ["ဈ ဝ ဣ ၎ ဤ ၌ ဥ ၍ ဿ ဏ ဧ ဪ ၑ", "ဗ ှ ီ ္ ွ ံ ဲ ဒ ဓ ဂ \"", "ဇ ဌ ဃ ဠ ယ ဉ ဦ ၊ ။ ?"]],
  korean: ["Korean", "한국어", 0, "₩ 1 2 3 4 5 6 7 8 9 0 - =", N, ["ㅂ ㅈ ㄷ ㄱ ㅅ ㅛ ㅕ ㅑ ㅐ ㅔ [ ] \\", "ㅁ ㄴ ㅇ ㄹ ㅎ ㅗ ㅓ ㅏ ㅣ ; '", "ㅋ ㅌ ㅊ ㅍ ㅠ ㅜ ㅡ , . /"], ["ㅃ ㅉ ㄸ ㄲ ㅆ ㅛ ㅕ ㅑ ㅒ ㅖ { } |", "ㅁ ㄴ ㅇ ㄹ ㅎ ㅗ ㅓ ㅏ ㅣ : \"", "ㅋ ㅌ ㅊ ㅍ ㅠ ㅜ ㅡ < > ?"]],
  japanese: ["Japanese", "日本語", 0, "ろ ぬ ふ あ う え お や ゆ よ わ ほ へ", "ー ぬ ふ ぁ ぅ ぇ ぉ ゃ ゅ ょ を ほ へ", ["た て い す か ん な に ら せ ゛ ゜ む", "ち と し は き く ま の り れ け", "つ さ そ ひ こ み も ね る め"], ["た て ぃ す か ん な に ら せ 「 」 む", "ち と し は き く ま の り れ け", "っ さ そ ひ こ み も 、 。 ・"], "ー ！ ？ 1 2 3 4 5 6 7 8 9 0"],
  french: ["French", "Français", 0, "² & é \" ' ( - è ＿ ç à ) =", "³ 1 2 3 4 5 6 7 8 9 0 ° +", ["a z e r t y u i o p ^ $ *", "q s d f g h j k l m ù", "w x c v b n , ; : !"], ["A Z E R T Y U I O P ¨ £ µ", "Q S D F G H J K L M %", "W X C V B N ? . / §"], "œ æ â ê î ô û ë ï ü ÿ É È À Ç « » €"],
  german: ["German", "Deutsch", 0, "^ 1 2 3 4 5 6 7 8 9 0 ß ´", "° ! \" § $ % & / ( ) = ? `", QZ("ü + #", "ö ä", ", . -"), ["Ü * '", "Ö Ä", "; : ＿"], "ẞ € „ “"],
  spanish: ["Spanish", "Español", 0, "º 1 2 3 4 5 6 7 8 9 0 ' ¡", "ª ! \" · $ % & / ( ) = ? ¿", QY("` + ç", "ñ ´", ", . -"), ["^ * Ç", "Ñ ¨", "; : ＿"], "á é í ó ú ü ¿ ¡ €"],
  portuguese: ["Portuguese", "Português", 0, "' 1 2 3 4 5 6 7 8 9 0 - =", "\" ! @ # $ % ¨ & * ( ) ＿ +", QY("´ [ ]", "ç ~", ", . ;"), ["` { }", "Ç ^", "< > :"], "ã õ á é í ó ú â ê ô à"],
  italian: ["Italian", "Italiano", 0, "\\ 1 2 3 4 5 6 7 8 9 0 ' ì", "| ! \" £ $ % & / ( ) = ? ^", QY("è + ù", "ò à", ", . -"), ["é * §", "ç °", "; : ＿"], "È É À Ì Ò Ù €"],
  turkish: ["Turkish", "Türkçe", 0, "\" 1 2 3 4 5 6 7 8 9 0 * -", "é ! ' ^ + % & / ( ) = ? ＿", ["q w e r t y u ı o p ğ ü ,", "a s d f g h j k l ş i", "z x c v b n m ö ç ."], ["Q W E R T Y U I O P Ğ Ü ;", "A S D F G H J K L Ş İ", "Z X C V B N M Ö Ç :"], "â î û ₺ @"],
  azerbaijani: ["Azerbaijani", "Azərbaycanca", 0, N, N, ["q ü e r t y u i o p ö ğ \\", "a s d f g h j k l ı ə", "z x c v b n m ç ş ."], ["Q Ü E R T Y U İ O P Ö Ğ /", "A S D F G H J K L I Ə", "Z X C V B N M Ç Ş ,"]],
  polish: ["Polish", "Polski", 0, N, N, QW, N, "ą ć ę ł ń ó ś ź ż Ą Ć Ę Ł Ń Ó Ś Ź Ż"],
  czech: ["Czech", "Čeština", 0, "; + ě š č ř ž ý á í é = ´", "° 1 2 3 4 5 6 7 8 9 0 % ˇ", QZ("ú ) ¨", "ů §", ", . -"), ["/ ( '", "\" !", "? : ＿"], "ď ť ň ó Ě Š Č Ř Ž Ý Á Í É"],
  slovak: ["Slovak", "Slovenčina", 0, "; + ľ š č ť ž ý á í é = ´", "° 1 2 3 4 5 6 7 8 9 0 % ˇ", QZ("ú ä ň", "ô §", ", . -"), ["/ ( )", "\" !", "? : ＿"], "ď ó ĺ ŕ Ľ Š Č Ť Ž"],
  hungarian: ["Hungarian", "Magyar", 0, "0 1 2 3 4 5 6 7 8 9 ö ü ó", "§ ' \" + ! % / = ( ) Ö Ü Ó", QZ("ő ú ű", "é á", ", . -"), ["Ő Ú Ű", "É Á", "? : ＿"], "í Í €"],
  romanian: ["Romanian", "Română", 0, "„ 1 2 3 4 5 6 7 8 9 0 - =", "” ! @ # $ % ^ & * ( ) ＿ +", QY("ă î â", "ș ț", ", . /"), ["Ă Î Â", "Ș Ț", "; : ?"]],
  swedish: ["Swedish", "Svenska", 0, "§ 1 2 3 4 5 6 7 8 9 0 + ´", "½ ! \" # ¤ % & / ( ) = ? `", QY("å ¨ '", "ö ä", ", . -"), ["Å ^ *", "Ö Ä", "; : ＿"], "é @ €"],
  finnish: ["Finnish", "Suomi", 0, "§ 1 2 3 4 5 6 7 8 9 0 + ´", "½ ! \" # ¤ % & / ( ) = ? `", QY("å ¨ '", "ö ä", ", . -"), ["Å ^ *", "Ö Ä", "; : ＿"], "š ž @ €"],
  norwegian: ["Norwegian", "Norsk", 0, "| 1 2 3 4 5 6 7 8 9 0 + \\", "§ ! \" # ¤ % & / ( ) = ? `", QY("å ¨ '", "ø æ", ", . -"), ["Å ^ *", "Ø Æ", "; : ＿"], "é ò ô @ €"],
  danish: ["Danish", "Dansk", 0, "½ 1 2 3 4 5 6 7 8 9 0 + ´", "§ ! \" # ¤ % & / ( ) = ? `", QY("å ¨ '", "æ ø", ", . -"), ["Å ^ *", "Æ Ø", "; : ＿"], "é @ €"],
  icelandic: ["Icelandic", "Íslenska", 0, "° 1 2 3 4 5 6 7 8 9 0 ö -", "¨ ! \" # $ % & / ( ) = Ö ＿", QY("ð ' +", "æ ´", ", . þ"), ["Ð ? *", "Æ ´", "; : Þ"], "á é í ó ú ý Á É Í Ó Ú Ý"],
  estonian: ["Estonian", "Eesti", 0, "ˇ 1 2 3 4 5 6 7 8 9 0 + ´", "~ ! \" # ¤ % & / ( ) = ? `", QY("ü õ '", "ö ä", ", . -"), ["Ü Õ *", "Ö Ä", "; : ＿"], "š ž Š Ž €"],
  latvian: ["Latvian", "Latviešu", 0, N, N, QW, N, "ā č ē ģ ī ķ ļ ņ š ū ž Ā Č Ē Ģ Ī Ķ Ļ Ņ Š Ū Ž"],
  lithuanian: ["Lithuanian", "Lietuvių", 0, "` ą č ę ė į š ų ū 9 0 - ž", "~ Ą Č Ę Ė Į Š Ų Ū ( ) ＿ Ž", QW, N, "1 2 3 4 5 6 7 8 „ “ €"],
  croatian: ["Croatian and Slovenian", "Hrvatski", 0, "¸ 1 2 3 4 5 6 7 8 9 0 ' +", "¨ ! \" # $ % & / ( ) = ? *", QZ("š đ ž", "č ć", ", . -"), ["Š Đ Ž", "Č Ć", "; : ＿"], "@ €"],
  albanian: ["Albanian", "Shqip", 0, "\\ 1 2 3 4 5 6 7 8 9 0 - =", "| ! \" # $ % ^ & * ( ) ＿ +", QZ("ç @ ]", "ë [", ", . /"), ["Ç ' }", "Ë {", "; : ?"]],
  vietnamese: ["Vietnamese", "Tiếng Việt", 0, N, N, QW, N, "ă â đ ê ô ơ ư Ă Â Đ Ê Ô Ơ Ư ́ ̀ ̉ ̃ ̣ ₫"],
  yoruba: ["Yoruba, Igbo and Hausa", "Yorùbá", 0, N, N, QW, N, "ẹ ọ ṣ á à é è í ì ó ò ú ù ị ụ ṅ ɓ ɗ ƙ ƴ ₦"],
  esperanto: ["Esperanto", "Esperanto", 0, N, N, QW, N, "ĉ ĝ ĥ ĵ ŝ ŭ Ĉ Ĝ Ĥ Ĵ Ŝ Ŭ"],
};
const cut = (r) => r.split(" ").map((k) => (k === "_" ? "" : k === "＿" ? "_" : k));
const QW_UP = ["Q W E R T Y U I O P { } |", "A S D F G H J K L : \"", "Z X C V B N M < > ?"];
export const LANGS = Object.entries(L).map(([id, [name, own, rtl]]) => ({ id, name, own, rtl: !!rtl }));
/** The four rows of a language, plain and with Shift, and its extra letters. */
export function layout(id) {
  const [name, own, rtl, num, ...rest] = L[id];
  if (num === "ind") {
    const [a, b] = indic(id), [low, high] = [a, b].map((x) => x.map(cut));
    if (id === "assamese") { low[2][6] = "ৰ"; low[3][4] = "ৱ"; }
    if (id === "bengali" || id === "assamese") { low[3][9] = "য"; if (id === "bengali") low[3][4] = "ব"; }
    return { id, name, own, rtl: false, low, high, extra: rest[0].split(" ") };
  }
  const [numUp, low, high, extra] = rest, cap = (k) => (k.length === 1 ? k.toLocaleUpperCase(id === "turkish" ? "tr" : "en") : k);
  const lows = [num || NUM, ...low].map(cut);
  const highs = [numUp || NUM_UP, ...(!high ? QW_UP : high[0].split(" ").length > 5 ? high : up(low.map((r) => r.split(" ").map(cap).join(" ")), high))].map(cut);
  return { id, name, own, rtl: !!rtl, low: lows, high: highs, extra: extra ? extra.split(" ") : [] };
}

// ── Joining keys ────────────────────────────────────────────────────────────────────────────────────────────────────
const DEAD = { "´": "\u0301", "`": "\u0300", "^": "\u0302", "¨": "\u0308", "~": "\u0303", "ˇ": "\u030c", "΄": "\u0301", "΅": "\u0308\u0301", "゛": "\u3099", "゜": "\u309a" };
const CHO = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"], JUNG = [..."ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"], JONG = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];
const PAIR = { ㅗㅏ: "ㅘ", ㅗㅐ: "ㅙ", ㅗㅣ: "ㅚ", ㅜㅓ: "ㅝ", ㅜㅔ: "ㅞ", ㅜㅣ: "ㅟ", ㅡㅣ: "ㅢ", ㄱㅅ: "ㄳ", ㄴㅈ: "ㄵ", ㄴㅎ: "ㄶ", ㄹㄱ: "ㄺ", ㄹㅁ: "ㄻ", ㄹㅂ: "ㄼ", ㄹㅅ: "ㄽ", ㄹㅌ: "ㄾ", ㄹㅍ: "ㄿ", ㄹㅎ: "ㅀ", ㅂㅅ: "ㅄ" };
const SPLIT = Object.fromEntries(Object.entries(PAIR).map(([k, v]) => [v, k]));
const syl = (c, v, t = "") => String.fromCharCode(0xac00 + (CHO.indexOf(c) * 21 + JUNG.indexOf(v)) * 28 + JONG.indexOf(t));
const parts = (ch) => { if (!ch) return null; const n = ch.charCodeAt(0) - 0xac00; return n < 0 || n > 11171 ? null : [CHO[Math.floor(n / 588)], JUNG[Math.floor((n % 588) / 28)], JONG[n % 28]]; };
function hangul(before, k) {
  const last = before.at(-1) || "", head = before.slice(0, -1), p = parts(last), vowel = JUNG.includes(k);
  if (p) {
    const [c, v, t] = p;
    if (vowel && t) { const two = SPLIT[t]; return head + (two ? syl(c, v, two[0]) + syl(two[1], k) : syl(c, v) + syl(t, k)); }
    if (vowel) return PAIR[v + k] ? head + syl(c, PAIR[v + k]) : before + k;
    if (!t) return JONG.includes(k) ? head + syl(c, v, k) : before + k;
    return PAIR[t + k] ? head + syl(c, v, PAIR[t + k]) : before + k;
  }
  if (vowel && CHO.includes(last)) return head + syl(last, k);
  return before + k;
}
/** The text before the cursor after pressing a key: accents, Korean blocks and Japanese marks join with what is there. */
export function press(before, key) {
  if (/^[ㄱ-ㅣ]$/.test(key)) return hangul(before, key);
  const last = [...before].at(-1) || "";
  if (key === "゛" || key === "゜") { const j = (last + DEAD[key]).normalize("NFC"); return last && j.length === 1 ? before.slice(0, -last.length) + j : before + key; }
  if (DEAD[last] && /^\p{L}$/u.test(key)) { const j = (key + DEAD[last]).normalize("NFC"); if (j.length === 1) return before.slice(0, -last.length) + j; }
  return /^[\u0300-\u036f]$/.test(key) ? (before + key).normalize("NFC") : before + key;
}
/** Takes one step back: a Korean block loses its last letter, everything else its last character. */
export function back(before) {
  const last = [...before].at(-1) || "", p = parts(last), head = before.slice(0, before.length - last.length);
  if (!p) return head;
  const [c, v, t] = p; return head + (t ? syl(c, v, SPLIT[t] ? SPLIT[t][0] : "") : SPLIT[v] ? syl(c, SPLIT[v][0]) : c);
}

// ── Indian letters from English ones ────────────────────────────────────────────────────────────────────────────────
const CONS = Object.entries({ J: "ञ", ksh: "क्ष", kSh: "क्ष", gny: "ज्ञ", jny: "ज्ञ", gy: "ज्ञ", chh: "छ", Ch: "छ", kh: "ख", gh: "घ", ch: "च", jh: "झ", Th: "ठ", Dh: "ढ", th: "थ", dh: "ध", ph: "फ", bh: "भ", sh: "श", Sh: "ष", zh: "ऴ", Rh: "ढ़", ng: "ङ", x: "क्ष", k: "क", c: "क", q: "क", g: "ग", j: "ज", z: "ज़", T: "ट", D: "ड", N: "ण", t: "त", d: "द", n: "न", p: "प", f: "फ", b: "ब", m: "म", y: "य", r: "र", R: "ड़", l: "ल", L: "ळ", v: "व", w: "व", s: "स", S: "श", h: "ह" }).sort((a, b) => b[0].length - a[0].length);
const VOW = { aa: ["आ", "ा"], A: ["आ", "ा"], ai: ["ऐ", "ै"], au: ["औ", "ौ"], ou: ["औ", "ौ"], ee: ["ई", "ी"], ii: ["ई", "ी"], I: ["ई", "ी"], oo: ["ऊ", "ू"], uu: ["ऊ", "ू"], U: ["ऊ", "ू"], E: ["ए", "े"], O: ["ओ", "ो"], a: ["अ", ""], i: ["इ", "ि"], u: ["उ", "ु"], e: ["ए", "े"], o: ["ओ", "ो"] };
const SOUTH = ["tamil", "telugu", "kannada", "malayalam"], EAST = ["bengali", "assamese"];
const WORDS = {
  hindi: "main मैं mein में me में hai है hain हैं hoon हूँ hu हूँ hun हूँ ho हो tha था thi थी the थे ka का ki की ke के ko को se से ne ने par पर pe पे aur और ya या nahi नहीं nahin नहीं na न haan हाँ han हाँ ji जी kya क्या kyon क्यों kyu क्यों kyun क्यों kaise कैसे kaisa कैसा kaisi कैसी kahan कहाँ kahaan कहाँ kab कब kaun कौन kitna कितना kitne कितने kitni कितनी mera मेरा meri मेरी mere मेरे tera तेरा teri तेरी tere तेरे hum हम ham हम tum तुम tu तू aap आप ap आप aapka आपका aapki आपकी aapke आपके apna अपना apni अपनी apne अपने hamara हमारा hamari हमारी tumhara तुम्हारा tumhari तुम्हारी uska उसका uski उसकी iska इसका iski इसकी unka उनका unki उनकी yeh यह ye ये woh वह wo वो vah वह yah यह yahan यहाँ yahaan यहाँ wahan वहाँ vahan वहाँ ab अब abhi अभी aaj आज aj आज kal कल parso परसों subah सुबह shaam शाम sham शाम raat रात rat रात din दिन mahina महीना saal साल sal साल samay समय time टाइम ghar घर kaam काम kam काम naam नाम nam नाम pani पानी paani पानी khana खाना chai चाय doodh दूध dudh दूध roti रोटी paisa पैसा paise पैसे rupaye रुपये bhai भाई behen बहन bahan बहन maa माँ ma माँ papa पापा pita पिता mata माता beta बेटा beti बेटी dost दोस्त dosto दोस्तों log लोग logon लोगों ladka लड़का ladki लड़की bachcha बच्चा bachche बच्चे guru गुरु shri श्री sri श्री ram राम krishna कृष्ण shiv शिव hanuman हनुमान ganesh गणेश durga दुर्गा bharat भारत hindi हिन्दी hindustan हिन्दुस्तान india इंडिया dilli दिल्ली delhi दिल्ली mumbai मुंबई namaste नमस्ते namaskar नमस्कार dhanyavaad धन्यवाद dhanyavad धन्यवाद dhanyawad धन्यवाद shukriya शुक्रिया accha अच्छा acha अच्छा achha अच्छा achchha अच्छा achhe अच्छे acche अच्छे bahut बहुत bohot बहुत bahot बहुत thoda थोड़ा thodi थोड़ी sab सब kuch कुछ kuchh कुछ koi कोई bada बड़ा badi बड़ी bade बड़े chota छोटा chhota छोटा choti छोटी chhoti छोटी naya नया nayi नई purana पुराना sahi सही galat ग़लत theek ठीक thik ठीक thik-thak ठीक-ठाक karna करना karta करता karti करती karte करते karo करो karein करें kiya किया kiye किये karunga करूँगा karenge करेंगे kar कर raha रहा rahi रही rahe रहे gaya गया gayi गई gaye गए jana जाना jaana जाना jata जाता jati जाती jate जाते aana आना aaya आया aayi आई aao आओ jao जाओ dekho देखो dekhna देखना suno सुनो sunna सुनना bolna बोलना bolo बोलो batao बताओ batana बताना likhna लिखना likho लिखो padhna पढ़ना padhai पढ़ाई chahiye चाहिए chahie चाहिए sakta सकता sakti सकती sakte सकते hota होता hoti होती hote होते hua हुआ hui हुई hue हुए hoga होगा hogi होगी honge होंगे lekin लेकिन magar मगर agar अगर toh तो to तो bhi भी hi ही sirf सिर्फ़ saath साथ sath साथ liye लिए baad बाद pehle पहले pahle पहले phir फिर fir फिर jab जब tab तब jaise जैसे waise वैसे aise ऐसे isliye इसलिए kyonki क्योंकि kyunki क्योंकि pyar प्यार pyaar प्यार zindagi ज़िंदगी jindagi ज़िंदगी duniya दुनिया khushi ख़ुशी dil दिल man मन aankh आँख hath हाथ haath हाथ sarkar सरकार desh देश school स्कूल office ऑफ़िस phone फ़ोन mobile मोबाइल computer कंप्यूटर number नंबर doctor डॉक्टर ek एक do दो teen तीन char चार chaar चार paanch पाँच panch पाँच chhah छह saat सात aath आठ nau नौ das दस sau सौ hazaar हज़ार hajar हज़ार lakh लाख crore करोड़ shubh शुभ janamdin जन्मदिन diwali दिवाली holi होली kripya कृपया krupya कृपया maaf माफ़ madad मदद swagat स्वागत om ॐ jai जय jay जय hind हिंद usne उसने isne इसने unhone उन्होंने inhone इन्होंने usko उसको isko इसको usse उससे isse इससे mujhe मुझे mujhse मुझसे tumse तुमसे hamein हमें humein हमें unhein उन्हें inhein इन्हें sabse सबसे kisi किसी kaisa कैसा rehta रहता rehti रहती rehte रहते rehna रहना rahna रहना kehna कहना kehta कहता kaha कहा kitab किताब kitaab किताब sundar सुंदर zindabad ज़िंदाबाद gaon गाँव gaanv गाँव shehar शहर sadak सड़क gaadi गाड़ी gadi गाड़ी train ट्रेन bus बस rahul राहुल ayush आयुष raj राज amit अमित priya प्रिया pooja पूजा puja पूजा neha नेहा kumar कुमार singh सिंह sharma शर्मा verma वर्मा gupta गुप्ता jabalpur जबलपुर bhopal भोपाल madhya मध्य pradesh प्रदेश uttar उत्तर bihar बिहार rajasthan राजस्थान",
  marathi: "mi मी aahe आहे ahe आहे aahet आहेत nahi नाही ani आणि aani आणि kasa कसा kashi कशी kase कसे kay काय kaay काय kuthe कुठे kadhi केव्हा maza माझा majha माझा mazi माझी majhi माझी maze माझे majhe माझे tumhi तुम्ही amhi आम्ही aamhi आम्ही to तो ti ती te ते he हे ha हा hi ही namaskar नमस्कार dhanyavad धन्यवाद marathi मराठी maharashtra महाराष्ट्र pune पुणे mumbai मुंबई aai आई baba बाबा pani पाणी paani पाणी ghar घर naav नाव nav नाव aaj आज udya उद्या kal काल mala मला tula तुला hota होता hoti होती hote होते chhan छान khup खूप mhanun म्हणून mhanje म्हणजे zala झाला jhala झाला kara करा bagha बघा sanga सांगा yeto येतो jato जातो",
  bengali: "ami আমি tumi তুমি apni আপনি amar আমার tomar তোমার apnar আপনার tomake তোমাকে amake আমাকে bhalo ভালো valo ভালো bhalobashi ভালোবাসি valobashi ভালোবাসি kemon কেমন acho আছো achen আছেন ache আছে achi আছি na না ki কি keno কেন kothay কোথায় kobe কবে ke কে ebong এবং ar আর naam নাম nam নাম bangla বাংলা bangladesh বাংলাদেশ kolkata কলকাতা dhaka ঢাকা dhonnobad ধন্যবাদ nomoshkar নমস্কার nomoskar নমস্কার shubho শুভ jonmodin জন্মদিন aaj আজ aj আজ kal কাল din দিন raat রাত rat রাত bhai ভাই bon বোন maa মা ma মা baba বাবা bondhu বন্ধু bari বাড়ি jol জল pani পানি khabar খাবার kotha কথা kaj কাজ shob সব ekta একটা khub খুব hobe হবে hoy হয় kore করে korbo করব jabo যাব",
  punjabi: "tuhada ਤੁਹਾਡਾ tuhanu ਤੁਹਾਨੂੰ punjab ਪੰਜਾਬ punjabi ਪੰਜਾਬੀ mera ਮੇਰਾ meri ਮੇਰੀ tera ਤੇਰਾ main ਮੈਂ mai ਮੈਂ tusi ਤੁਸੀਂ tussi ਤੁਸੀਂ assi ਅਸੀਂ asi ਅਸੀਂ hai ਹੈ han ਹਨ haan ਹਾਂ nahi ਨਹੀਂ nahin ਨਹੀਂ ki ਕੀ kiven ਕਿਵੇਂ kithe ਕਿੱਥੇ da ਦਾ di ਦੀ de ਦੇ nu ਨੂੰ te ਤੇ vich ਵਿੱਚ wich ਵਿੱਚ akal ਅਕਾਲ akaal ਅਕਾਲ sat ਸਤ sri ਸ੍ਰੀ shri ਸ਼੍ਰੀ guru ਗੁਰੂ waheguru ਵਾਹਿਗੁਰੂ khalsa ਖ਼ਾਲਸਾ ji ਜੀ veer ਵੀਰ yaar ਯਾਰ ghar ਘਰ pind ਪਿੰਡ pani ਪਾਣੀ paani ਪਾਣੀ roti ਰੋਟੀ changa ਚੰਗਾ dhanvaad ਧੰਨਵਾਦ dhanvad ਧੰਨਵਾਦ naam ਨਾਮ kamm ਕੰਮ aaj ਅੱਜ ajj ਅੱਜ kal ਕੱਲ੍ਹ",
  gujarati: "kem કેમ cho છો chho છો che છે chhe છે chu છું chhu છું hu હું hun હું maru મારું mari મારી maro મારો tamaru તમારું tame તમે ame અમે nathi નથી ane અને shu શું su શું kya ક્યાં kyare ક્યારે majama મજામાં saru સારું saras સરસ aabhar આભાર abhar આભાર gujarat ગુજરાત gujarati ગુજરાતી ghar ઘર pani પાણી paani પાણી aaje આજે aje આજે kale કાલે bhai ભાઈ ben બેન naam નામ jai જય shri શ્રી krishna કૃષ્ણ",
  nepali: "ma म timi तिमी tapai तपाईं tapaai तपाईं cha छ chha छ chan छन् chhan छन् ho हो haina होइन hoina होइन mero मेरो timro तिम्रो hamro हाम्रो nepal नेपाल nepali नेपाली namaste नमस्ते namaskar नमस्कार dhanyabad धन्यवाद kasto कस्तो kahile कहिले kaha कहाँ ke के ko को ra र pani पनि ani अनि ghar घर naam नाम nam नाम aaja आज aja आज bholi भोलि hijo हिजो ramro राम्रो dherai धेरै sanchai सन्चै garnu गर्नु garchu गर्छु garne गर्ने",
};
const DICT = Object.fromEntries(Object.entries(WORDS).map(([k, s]) => { const w = s.split(" "), m = new Map(); for (let i = 0; i < w.length; i += 2) m.set(w[i], w[i + 1]); return [k, m]; }));
const EAST_VOW = { ...VOW, a: ["आ", "ा"], o: ["अ", ""], O: ["ओ", "ो"], oi: ["ऐ", "ै"] }, SOUTH_VOW = { ...VOW, e: ["ऎ", "ॆ"], o: ["ऒ", "ॊ"], ae: ["ए", "े"], oa: ["ओ", "ो"] };
/** One word in English letters as a list of pieces: consonants, vowels and marks. */
function pieces(word, V) {
  const keys = Object.keys(V).sort((a, b) => b.length - a.length), out = []; let i = 0;
  while (i < word.length) {
    const rest = word.slice(i), v = keys.find((k) => rest.startsWith(k)), c = CONS.find(([k]) => rest.startsWith(k));
    if (rest[0] === "M") { out.push({ mark: "ं", k: "M" }); i++; } else if (rest[0] === "H") { out.push({ mark: "ः", k: "H" }); i++; } else if (rest[0] === "~") { out.push({ mark: "ँ", k: "~" }); i++; }
    else if (/^R(i|u)(?![a-z])/.test(rest)) { out.push({ v: ["ऋ", "ृ"], k: rest.slice(0, 2) }); i += 2; }
    else if (v) { out.push({ v: V[v], k: v }); i += v.length; } else if (c) { out.push({ c: c[1], k: c[0] }); i += c[0].length; } else { out.push({ other: rest[0], k: rest[0] }); i++; }
  }
  return out;
}
const TAMIL = { ख: "க", घ: "க", ग: "க", क: "க", छ: "ச", च: "ச", झ: "ஜ", ट: "ட", ठ: "ட", ड: "ட", ढ: "ட", थ: "த", द: "த", ध: "த", त: "த", फ: "ப", ब: "ப", भ: "ப", प: "ப", ऴ: "ழ", "ड़": "ற", "ढ़": "ட", "ज़": "ஜ" };
const CHILLU = { न: "ൻ", र: "ർ", ल: "ൽ", ळ: "ൾ", ण: "ൺ" };
// Which letters are written joined when no vowel stands between them: क्या and रस्ता, but करना and कमरा.
const joined = (a, b, first, last) => first || last || a === b || (a === "ch" || a === "c") && /^chh?$/.test(b) || b === "y" || b === "r" && /^(k|kh|g|gh|t|th|d|dh|T|D|p|b|bh|s|sh|v)$/.test(a) || /^[vw]$/.test(b) && /^(s|sh|t|d|dh|k)$/.test(a) || /^(s|sh|Sh)$/.test(a) && /^(t|th|T|Th|k|kh|p|ph)$/.test(b);
/** Writes one word. `join`: "smart" joins letters the way Hindi usually does, true joins all of them (क्या), false none (करना). */
export function writeWord(word, lang, join = "smart") {
  const south = SOUTH.includes(lang), east = EAST.includes(lang), V = east ? EAST_VOW : south ? SOUTH_VOW : VOW, north = !south && !east && !["sanskrit", "odia"].includes(lang);
  const p = pieces(lang === "malayalam" ? word.replace(/nj/g, "J") : word, V), S = (x) => toScript(x, lang); let out = "";
  p.forEach((x, i) => {
    const prev = p[i - 1], next = p[i + 1], end = i === p.length - 1;
    if (x.other) out += x.other; else if (x.mark) out += lang === "punjabi" && x.mark === "ं" && (!prev?.v || ["", "ि", "ु"].includes(prev.v[1])) ? "ੰ" : lang === "tamil" && x.mark === "ं" ? "ம்" : S(x.mark);
    else if (x.v) { let v = x.v; if (north && end && prev?.c && i > 1) v = x.k === "a" ? VOW.aa : x.k === "i" ? VOW.ii : v; else if (north && end && prev?.c && x.k === "i") v = VOW.ii; else if (north && end && prev?.c && x.k === "a") v = VOW.a; out += S(prev?.c ? v[1] : v[0]); }
    else {
      const c = x.c, loose = !next || next.c, glue = next?.c && (join === "smart" && north && lang !== "punjabi" ? joined(x.k, next.k, !prev || !p.slice(0, i).some((q) => q.v), !p.slice(i + 1).some((q) => q.v)) : join);
      if ((x.k === "n" || x.k === "m" && /^[pb]/.test(next?.k || "")) && next?.c && prev && !["n", "m", "y", "r", "h", "v", "w", "l", "s"].includes(next.k) && lang !== "tamil" && lang !== "malayalam") { out += lang === "punjabi" ? (["", "ि", "ु"].includes(prev.v?.[1]) ? "ੰ" : "ਂ") : S("ं"); return; }
      if (x.k === "ng" && (!next || next.c)) { out += lang === "tamil" ? "ங்" : lang === "punjabi" ? "ੰਗ" : S("ं") + (lang === "bengali" || lang === "assamese" ? "" : S("ग") + (glue ? S("्") : "")); return; }
      if (x.k === "ng") { out += lang === "tamil" ? "ங்க" : S("ंग"); return; }
      if (lang === "tamil") out += x.k === "n" ? (!prev || /^(t|d|th|dh)$/.test(next?.k || "") ? "ந" : "ன") : c.length > 1 && c.includes("्") ? S(c) : TAMIL[c] || S(c);
      else if (lang === "malayalam" && end && CHILLU[c]) { out += CHILLU[c]; return; } else if (lang === "malayalam" && end && c === "म") { out += "ം"; return; }
      else if (["telugu", "kannada"].includes(lang) && end && c === "म") { out += S("ं"); return; }
      else if (lang === "malayalam" && x.k === "t" && prev?.k === "n") out += "റ"; else if (lang === "malayalam" && x.k === "R") out += "റ"; else if (south && x.k === "R") out += S("ऱ");
      else if (lang === "assamese" && c === "र") out += "ৰ"; else if (lang === "assamese" && c === "व") out += "ৱ"; else if (lang === "bengali" && c === "व") out += "ব"; else if (east && c === "य" && prev?.v) out += "য়";
      else if (lang === "punjabi" && c === "ड़") out += "ੜ"; else out += S(x.k === "f" && ["hindi", "punjabi"].includes(lang) ? "फ़" : c) || c;
      if (!loose) return;
      if (next?.c) { if (lang === "punjabi" ? /^(r|h|v|w)$/.test(next.k) && glue : glue) out += S("्"); } else if (!next && (south || lang === "sanskrit")) out += S("्");
    }
  });
  return out.normalize("NFC");
}
/** The likely ways to write a word, best first. */
export function guesses(word, lang) {
  if (lang === "japanese") return [kana(word), kana(word, true)]; if (lang === "vietnamese") return [telex(word)];
  const said = DICT[lang]?.get(word.toLowerCase()), low = word[0] + word.slice(1), list = [said, writeWord(low, lang), writeWord(low, lang, false), writeWord(low, lang, true)];
  if (EAST.includes(lang)) list.push(writeWord(low.replaceAll("o", "O"), lang));
  if (!EAST.includes(lang)) { const long = low.replace(/^([^aeiou]*)a(?![aiu])/i, "$1aa"); if (long !== low) list.push(writeWord(long, lang), writeWord(long, lang, false)); }
  for (const [a, b] of [["t", "T"], ["d", "D"], ["n", "N"]]) if (low.includes(a)) list.push(writeWord(low.replaceAll(a, b), lang, false));
  return [...new Set(list.filter(Boolean))].slice(0, 6);
}
export const writeText = (text, lang) => text.replace(/[A-Za-z~]+/g, (w) => guesses(w, lang)[0]);
export const PHONETIC = ["hindi", "marathi", "nepali", "sanskrit", "bengali", "assamese", "gujarati", "punjabi", "odia", "tamil", "telugu", "kannada", "malayalam", "japanese", "vietnamese"];

// Hindi in English letters, the way people write it in messages.
const RC = Object.fromEntries("क k ख kh ग g घ gh ङ n च ch छ chh ज j झ jh ञ n ट t ठ th ड d ढ dh ण n त t थ th द d ध dh न n प p फ ph ब b भ bh म m य y र r ल l ळ l व v श sh ष sh स s ह h".split(" ").reduce((o, x, i, a) => (i % 2 ? [...o, [a[i - 1], x]] : o), []));
const RV = { अ: "a", आ: "aa", इ: "i", ई: "ee", उ: "u", ऊ: "oo", ऋ: "ri", ए: "e", ऐ: "ai", ओ: "o", औ: "au", ऑ: "o", ऍ: "e" }, RM = { "ा": "aa", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "ृ": "ri", "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ॉ": "o", "ॅ": "e" }, NUKTA = { क: "q", ख: "kh", ग: "g", ज: "z", ड: "d", ढ: "dh", फ: "f" };
export function hinglish(text) {
  const REV = new Map([...DICT.hindi].map(([k, v]) => [v.normalize("NFC"), k]).reverse());
  return text.normalize("NFC").replace(/[\u0900-\u0963\u0966-\u097f]+/g, (word) => {
    if (/^[०-९]+$/.test(word)) return [...word].map((c) => c.charCodeAt(0) - 0x966).join(""); if (REV.has(word)) return REV.get(word);
    const ch = [...word.normalize("NFD")], syls = [];
    for (let i = 0; i < ch.length; i++) { const c = ch[i]; if (RV[c]) syls.push({ c: "", v: RV[c] }); else if (RC[c]) { let s = RC[c]; if (ch[i + 1] === "़") { s = NUKTA[c] || s; i++; } if (c === "ज" && ch[i + 1] === "्" && ch[i + 2] === "ञ") { s = "gy"; i += 2; } let v = "a", own = true; if (ch[i + 1] === "्") { v = ""; own = false; i++; } else if (RM[ch[i + 1]]) { v = RM[ch[i + 1]]; own = false; i++; } syls.push({ c: s, v, own }); } else if (c === "ं" || c === "ँ") { if (syls.length) { syls.at(-1).n = "n"; syls.at(-1).own = false; } } else if (c === "ः") syls.push({ c: "h", v: "" }); else if (c === "ॐ") syls.push({ c: "om", v: "" }); else if (/[०-९]/.test(c)) syls.push({ c: String(c.charCodeAt(0) - 0x966), v: "" }); }
    // The short a is not said at the end of a word, nor between two syllables that both have a vowel (करना: kar-na).
    const last = syls.length - 1; if (last > 0 && syls[last].own && syls[last - 1].v) syls[last].v = "";
    for (let i = last - 1; i > 0; i--) if (syls[i].own && syls[i].v === "a" && syls[i - 1].v && syls[i + 1].v && syls[i + 1].c) { syls[i].v = ""; }
    if (last > 0 && syls[last].v === "aa") syls[last].v = "a"; if (syls[last]?.v === "ee") syls[last].v = "i";
    return syls.map((s) => s.c + s.v + (s.n || "")).join("");
  }).replaceAll("।", ".");
}

// ── Japanese from English letters, and Vietnamese Telex ─────────────────────────────────────────────────────────────
const KANA = (() => {
  const m = {}, rows = { "": "あいうえお", k: "かきくけこ", s: "さしすせそ", t: "たちつてと", n: "なにぬねの", h: "はひふへほ", m: "まみむめも", r: "らりるれろ", g: "がぎぐげご", z: "ざじずぜぞ", d: "だぢづでど", b: "ばびぶべぼ", p: "ぱぴぷぺぽ" };
  for (const [c, s] of Object.entries(rows)) { [...s].forEach((k, i) => { m[c + "aiueo"[i]] = k; }); if (c) ["ゃa", "ゅu", "ょo"].forEach((y) => { m[`${c}y${y[1]}`] = s[1] + y[0]; }); }
  Object.assign(m, { ya: "や", yu: "ゆ", yo: "よ", wa: "わ", wo: "を", shi: "し", chi: "ち", tsu: "つ", fu: "ふ", ji: "じ", sha: "しゃ", shu: "しゅ", sho: "しょ", cha: "ちゃ", chu: "ちゅ", cho: "ちょ", ja: "じゃ", ju: "じゅ", jo: "じょ", fa: "ふぁ", fi: "ふぃ", fe: "ふぇ", fo: "ふぉ", "-": "ー", nn: "ん", she: "しぇ", che: "ちぇ", je: "じぇ", ti: "てぃ", di: "でぃ", vu: "ゔ" }); m.ti = "ち";
  return m;
})();
export function kana(word, katakana = false) {
  const w = word.toLowerCase(); let out = "", i = 0;
  while (i < w.length) {
    if (w[i] === w[i + 1] && /[bcdfghjklmpqrstvwxyz]/.test(w[i])) { out += "っ"; i++; continue; }
    const hit = [3, 2, 1].map((n) => w.slice(i, i + n)).find((k) => KANA[k] && !(k === "nn"));
    if (hit) { out += KANA[hit]; i += hit.length; } else if (w[i] === "n") { out += "ん"; i += w[i + 1] === "'" ? 2 : 1; } else { out += w[i]; i++; }
  }
  return katakana ? out.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 96)) : out;
}
const TONE = { s: "\u0301", f: "\u0300", r: "\u0309", x: "\u0303", j: "\u0323" };
export function telex(word) {
  let w = word, tone = ""; const m = /^(.*?[aeiouyăâêôơư]+[^sfrxj]*)([sfrxj])(.*)$/i.exec(w); if (m) { w = m[1] + m[3]; tone = TONE[m[2].toLowerCase()]; }
  const swap = (re, to) => { w = w.replace(re, (x) => (x[0] === x[0].toUpperCase() ? to.toUpperCase() : to)); };
  swap(/dd/gi, "đ"); w = w.replace(/uow/i, (x) => (x[0] === "U" ? "Ươ" : "ươ")); swap(/aa/gi, "â"); swap(/aw/gi, "ă"); swap(/ee/gi, "ê"); swap(/oo/gi, "ô"); swap(/ow/gi, "ơ"); swap(/uw/gi, "ư"); w = w.replace(/^đ(.*)$/i, "$&");
  if (!tone) return w;
  // The mark goes on ê, ơ, â… when there is one, otherwise on the last vowel before a consonant or the second to last vowel.
  const v = [...w].map((c, i) => [c, i]).filter(([c, i]) => /[aeiouyăâêôơư]/i.test(c) && !(i === 1 && /^(qu|gi)/i.test(w) && /^..[aeiouyăâêôơư]/i.test(w))), own = v.filter(([c]) => /[ăâêôơư]/i.test(c)).at(-1), closed = v.length && v.at(-1)[1] < w.length - 1;
  const at = own ? own[1] : v.length > 1 && !closed ? v.at(-2)[1] : v.at(-1)?.[1]; if (at == null) return word;
  return (w.slice(0, at + 1) + tone + w.slice(at + 1)).normalize("NFC");
}
