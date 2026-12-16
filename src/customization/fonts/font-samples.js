// One short sentence per site language, shown as the live sample in Preferences > General, so the chosen font is
// previewed in the script it is meant for ("Every tool you need, right in your browser.").
export const FONT_SAMPLES = {
  en: "Every tool you need, right in your browser.",
  hi: "आपके काम का हर टूल, सीधे आपके ब्राउज़र में।",
  ur: "آپ کے کام کا ہر ٹول، سیدھا آپ کے براؤزر میں۔",
  ar: "كل أداة تحتاجها، مباشرة في متصفحك.",
  es: "Todas las herramientas que necesitas, directamente en tu navegador.",
  fr: "Tous les outils dont vous avez besoin, directement dans votre navigateur.",
  zh: "你需要的每一个工具，都在你的浏览器里。",
  ja: "必要なツールが、すべてブラウザの中に。",
  de: "Jedes Werkzeug, das du brauchst, direkt in deinem Browser.",
  ru: "Все нужные инструменты — прямо в вашем браузере.",
  bn: "আপনার দরকারি প্রতিটি টুল, সরাসরি আপনার ব্রাউজারে।",
  ta: "உங்களுக்குத் தேவையான ஒவ்வொரு கருவியும், நேரடியாக உங்கள் உலாவியில்.",
  te: "మీకు కావలసిన ప్రతి సాధనం, నేరుగా మీ బ్రౌజర్‌లోనే.",
  mr: "तुम्हाला हवे असलेले प्रत्येक साधन, थेट तुमच्या ब्राउझरमध्ये.",
  gu: "તમને જોઈતું દરેક સાધન, સીધું તમારા બ્રાઉઝરમાં.",
  kn: "ನಿಮಗೆ ಬೇಕಾದ ಪ್ರತಿಯೊಂದು ಉಪಕರಣ, ನೇರವಾಗಿ ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲೇ.",
  ml: "നിങ്ങൾക്ക് ആവശ്യമുള്ള ഓരോ ടൂളും, നേരിട്ട് നിങ്ങളുടെ ബ്രൗസറിൽ.",
  pa: "ਤੁਹਾਨੂੰ ਲੋੜੀਂਦਾ ਹਰ ਟੂਲ, ਸਿੱਧਾ ਤੁਹਾਡੇ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ।",
  pt: "Todas as ferramentas de que precisa, diretamente no seu navegador.",
  it: "Tutti gli strumenti che ti servono, direttamente nel tuo browser.",
  ko: "필요한 모든 도구를 브라우저에서 바로.",
  tr: "İhtiyacın olan her araç, doğrudan tarayıcında.",
  fa: "هر ابزاری که لازم دارید، مستقیم در مرورگر شما.",
};
export const fontSample = (lang) => FONT_SAMPLES[lang] || FONT_SAMPLES.en;
