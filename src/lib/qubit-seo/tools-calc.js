// Search copy for the number tools: calculators, converters, science, developer utilities, sharing and automation.
// Same shape as tools-docs.js.
export const CALC_SEO = {
  // ─── Calculators ───
  "percentage-calculator": {
    title: "Percentage calculator: percent of, percent change, add a percent",
    steps: ["Pick what you want to work out.", "Type the two numbers.", "Read the answer and the working."],
    faq: [
      ["How do I find the percentage change between two numbers?", "Subtract the old value from the new one, divide by the old value and multiply by 100. The calculator does this for you."],
      ["How do I add 18% to a price?", "Choose add a percent, enter the price and 18. You get the new total and the amount added."],
    ],
  },
  "emi-calculator": {
    title: "EMI calculator: monthly loan payment and repayment schedule",
    steps: ["Enter the loan amount.", "Enter the interest rate and the loan term.", "See the monthly EMI, total interest and the full schedule."],
    faq: [
      ["How is EMI worked out?", "EMI = P × r × (1+r)^n ÷ ((1+r)^n − 1), where P is the loan, r the monthly rate and n the number of months."],
      ["Does it work for home, car and personal loans?", "Yes. Any loan repaid in equal monthly instalments works the same way."],
    ],
  },
  "scientific-calculator": {
    title: "Scientific calculator online: trig, logs, powers and roots",
    steps: ["Type a calculation on the keypad or your keyboard.", "Switch between degrees and radians for trig.", "Press = and check your history."],
    faq: [
      ["Can I use degrees and radians?", "Yes. Switch between DEG and RAD at any time."],
      ["Does it keep my earlier answers?", "Yes. Your history and memory stay on the page while you work."],
    ],
  },
  "basic-calculator": {
    title: "Basic calculator online: add, subtract, multiply, divide",
    steps: ["Tap the numbers or type them.", "Pick +, −, × or ÷.", "Press = for the answer."],
    faq: [
      ["Can I use my keyboard?", "Yes. Number keys, the operator keys and Enter all work."],
      ["Does it follow the order of operations?", "Each step is calculated as you press =, like a desk calculator."],
    ],
  },
  "age-calculator": {
    title: "Age calculator: exact age in years, months and days",
    steps: ["Enter the date of birth.", "Change the 'age as of' date if you need another day.", "Read the exact age, totals and the next birthday."],
    faq: [
      ["How old am I in days?", "Enter your birth date and the calculator shows your age in total days, weeks and months too."],
      ["Can I work out age on a past or future date?", "Yes. Change the 'age as of' date to any day."],
    ],
  },
  "bmi-calculator": {
    title: "BMI calculator: body mass index and healthy weight range",
    steps: ["Enter your height.", "Enter your weight.", "See your BMI, its category and a healthy weight range."],
    faq: [
      ["What is a healthy BMI?", "For most adults a BMI from 18.5 to 24.9 is counted as a healthy weight."],
      ["Is BMI accurate for everyone?", "It's a quick guide. It doesn't tell muscle from fat, so athletes and older people may read differently."],
    ],
  },
  "discount-calculator": {
    title: "Discount calculator: sale price and money saved",
    steps: ["Enter the original price.", "Enter the percent off, and a second discount if there is one.", "See the final price and how much you save."],
    faq: [
      ["Is 20% plus 10% off the same as 30% off?", "No. The second discount comes off the already reduced price, so the total is 28% off."],
      ["How do I work out the sale price?", "Multiply the price by (100 − discount) ÷ 100. The calculator shows it straight away."],
    ],
  },
  "tip-calculator": {
    title: "Tip calculator: tip amount and split the bill",
    steps: ["Enter the bill.", "Pick the tip percent.", "Split it between people if you're sharing."],
    faq: [
      ["How much should I tip?", "It depends on the country. In the US 15–20% is usual at restaurants, and in many places a service charge is already included."],
      ["Can I split the bill evenly?", "Yes. Enter the number of people to see what each one pays, tip included."],
    ],
  },
  "simple-interest": {
    title: "Simple interest calculator: interest and total amount",
    steps: ["Enter the principal.", "Enter the rate and the time.", "Read the interest and the total."],
    faq: [
      ["What is the simple interest formula?", "Interest = principal × rate × time ÷ 100."],
      ["How is simple interest different from compound interest?", "Simple interest is only charged on the original amount, never on interest already added."],
    ],
  },
  // ─── Conversion ───
  "unit-converter": {
    title: "Unit converter: length, weight, temperature, volume and more",
    steps: ["Pick a kind of unit, such as length or weight.", "Choose the from and to units.", "Type a value to see it converted."],
    faq: [
      ["Which units can it convert?", "Length, weight, temperature, area, volume, speed, time and data sizes."],
      ["How many centimetres are in an inch?", "One inch is exactly 2.54 centimetres."],
    ],
  },
  "number-base-converter": {
    title: "Number base converter: binary, octal, decimal and hex",
    steps: ["Type a number.", "Say which base it's in.", "Read it in binary, octal, decimal, hex or any base up to 36."],
    faq: [
      ["How do I convert binary to decimal?", "Type the binary number, set the base to 2 and read the decimal result."],
      ["Can it handle very large numbers?", "Yes. Numbers of any length convert exactly, without rounding."],
    ],
  },
  "roman-numerals": {
    title: "Roman numeral converter: numbers to Roman numerals and back",
    steps: ["Type a number or a Roman numeral.", "See it converted straight away.", "Copy the result."],
    faq: [
      ["What is 2026 in Roman numerals?", "MMXXVI."],
      ["What is the largest number it converts?", "Standard Roman numerals go from 1 to 3999 (MMMCMXCIX)."],
    ],
  },
  "number-to-words": {
    title: "Number to words converter: lakh, crore, million and cheque format",
    steps: ["Type the number or amount.", "Choose Indian (lakh, crore) or international (million, billion) style.", "Copy the words, or the cheque-style amount."],
    faq: [
      ["How do I write an amount in words on a cheque?", "Choose the rupee cheque style. You get the amount in words ending with 'only', ready to copy."],
      ["What is 1,00,000 in words?", "One lakh, which is one hundred thousand in the international system."],
    ],
  },
  "color-converter": {
    title: "Colour converter: HEX, RGB, HSL and CMYK with contrast check",
    steps: ["Enter a colour in any format, or pick one.", "Read it in HEX, RGB, HSL and CMYK.", "Check how readable text is on it."],
    faq: [
      ["How do I convert HEX to RGB?", "Paste the HEX code, such as #4f1dff, and read the RGB values below."],
      ["What does the contrast check show?", "Whether black or white text on the colour meets the WCAG contrast levels."],
    ],
  },
  "fuel-economy-converter": {
    title: "Fuel economy converter: km/l, L/100 km and mpg",
    steps: ["Enter a fuel economy figure.", "Pick its unit.", "Read it in km/l, L/100 km and US and UK mpg."],
    faq: [
      ["Why are US and UK mpg different?", "A UK gallon is about 20% larger than a US gallon, so the same car shows a higher UK mpg."],
      ["How do I convert km/l to L/100 km?", "Divide 100 by the km/l figure. The converter does it for you."],
    ],
  },
  "cooking-converter": {
    title: "Cooking converter: cups to grams, spoons and oven temperatures",
    steps: ["Pick the ingredient.", "Enter the amount and its unit.", "Read it in cups, spoons, millilitres or grams."],
    faq: [
      ["Why does the ingredient matter?", "A cup of flour weighs much less than a cup of sugar, so grams depend on what you measure."],
      ["Can I convert oven temperatures?", "Yes. Switch between °C, °F and gas marks."],
    ],
  },
  "time-zone-converter": {
    title: "Time zone converter: IST, UTC, EST, PST and world cities",
    steps: ["Pick the date and time.", "Pick the place it's in.", "See the same moment in other cities."],
    faq: [
      ["Does it allow for daylight saving time?", "Yes. Clock changes are applied for the date you pick."],
      ["How do I plan a meeting across time zones?", "Add each person's city and read everyone's local time side by side."],
    ],
  },
  // ─── Biology and chemistry ───
  "dna-sequence-tool": {
    title: "DNA sequence tool: reverse complement, GC content and translation",
    steps: ["Paste a DNA or RNA sequence.", "Pick what you need: complement, GC content, mRNA or protein.", "Copy the result."],
    faq: [
      ["What is the reverse complement?", "The opposite strand read 5′ to 3′: each base is swapped (A↔T, C↔G) and the order reversed."],
      ["How is GC content worked out?", "The number of G and C bases divided by the total length, as a percentage."],
    ],
  },
  "punnett-square": {
    title: "Punnett square calculator: genotype and phenotype ratios",
    steps: ["Enter the genotype of each parent, such as Aa × Aa.", "See the square fill in.", "Read the genotype and phenotype ratios."],
    faq: [
      ["What does an Aa × Aa cross give?", "A 1:2:1 genotype ratio (AA, Aa, aa) and a 3:1 phenotype ratio when A is dominant."],
      ["Can it do dihybrid crosses?", "Yes. Two-gene crosses such as AaBb × AaBb give the classic 9:3:3:1 ratio."],
    ],
  },
  "molar-mass-calculator": {
    title: "Molar mass calculator: molecular weight from any formula",
    steps: ["Type a chemical formula, such as H2SO4.", "Read the molar mass and the mass percent of each element.", "Convert between grams and moles."],
    faq: [
      ["What is the molar mass of water?", "About 18.015 g/mol (two hydrogens and one oxygen)."],
      ["Does it understand brackets and hydrates?", "Yes. Formulas like Ca(OH)2 and CuSO4·5H2O work."],
    ],
  },
  "ph-calculator": {
    title: "pH calculator: pH, pOH, [H+] and [OH−]",
    steps: ["Enter any one value: pH, pOH, [H+] or [OH−].", "The other three are worked out.", "Read whether it's acidic, neutral or basic."],
    faq: [
      ["How do I work out pH from [H+]?", "pH = −log10[H+]. An [H+] of 0.001 mol/L gives a pH of 3."],
      ["How are pH and pOH related?", "At 25 °C, pH + pOH = 14."],
    ],
  },
  "equation-balancer": {
    title: "Chemical equation balancer with whole-number coefficients",
    steps: ["Type the unbalanced equation, such as H2 + O2 = H2O.", "Balance it.", "Read the equation with its coefficients."],
    faq: [
      ["How do I balance H2 + O2 = H2O?", "It balances as 2H2 + O2 = 2H2O."],
      ["What if an equation can't be balanced?", "You'll see a message saying so, usually because a formula is mistyped."],
    ],
  },
  // ─── Utilities ───
  "json-formatter": {
    title: "JSON formatter and validator: beautify or minify JSON",
    steps: ["Paste your JSON.", "Format it, minify it or check it for errors.", "Copy the result."],
    faq: [
      ["How do I find the error in my JSON?", "Validate it. The message points to the line and position where the JSON breaks."],
      ["What is the difference between beautify and minify?", "Beautify adds indents and line breaks so people can read it. Minify removes them to make the file smaller."],
    ],
  },
  base64: {
    title: "Base64 encoder and decoder, plus URL encoding",
    steps: ["Paste the text.", "Choose Base64 or URL, then encode or decode.", "Copy the result."],
    faq: [
      ["What is Base64 used for?", "Carrying binary data as plain text, such as in emails, data URLs and some API tokens."],
      ["Is Base64 encryption?", "No. Anyone can decode it, so it doesn't keep anything secret."],
    ],
  },
  "qr-code": {
    title: "QR code generator for links and text",
    steps: ["Paste a link or type some text.", "See the QR code update.", "Download it as a PNG or SVG."],
    faq: [
      ["Do the QR codes expire?", "No. The link or text is stored inside the code itself, so it keeps working."],
      ["Can I print it?", "Yes. Download the image and print it at any size that scans well."],
    ],
  },
  "password-generator": {
    title: "Password generator: strong random passwords",
    steps: ["Choose the length.", "Pick letters, numbers and symbols.", "Copy the password into your password manager."],
    faq: [
      ["Should I use one password everywhere?", "No. Use a new one for each account, so one leak does not open the others."],
      ["How long should a password be?", "At least 16 characters for important accounts. Longer is stronger."],
    ],
  },
  // ─── Share ───
  "send-files": {
    title: "Send files between devices with a 6-digit code",
    steps: ["Pick the files on the sending device to get a 6-digit code.", "On the other device, open this page, choose Receive files and type the code.", "The files go straight across."],
    faq: [
      ["Do both devices need an account?", "No. Open this page on both devices and use the code."],
      ["Are my files stored on a server?", "No. They go device to device and aren't kept anywhere."],
    ],
  },
  "url-shortener": {
    title: "URL shortener: short links without an account",
    steps: ["Paste the long link.", "Make the short link.", "Copy it, or share its QR code."],
    faq: [
      ["What is the portable link?", "A longer link that holds the whole address inside it, so it opens on any device."],
      ["Will the link work on other devices?", "Make a portable link: the address travels inside the link, so it opens on any device. Whoever opens it sees where it goes before continuing."],
    ],
  },
  // ─── Automation ───
  "cron-builder": {
    title: "Cron expression builder: explain cron and see next run times",
    steps: ["Type a cron expression, or start from a preset.", "Read it in plain English.", "Check the next run times."],
    faq: [
      ["What does */15 * * * * mean?", "Every 15 minutes, every hour of every day."],
      ["What are the five cron fields?", "Minute, hour, day of month, month and day of week."],
    ],
  },
  "mail-merge": {
    title: "Mail merge online: fill a template from a table",
    steps: ["Write a template with placeholders such as {{name}}.", "Paste a table from a spreadsheet.", "Get one filled message per row."],
    faq: [
      ["Can I paste rows from Excel or Google Sheets?", "Yes. The first row gives the placeholder names, and each row below fills one message."],
      ["Does it send the messages?", "No. It makes the text for you to copy and send yourself."],
    ],
  },
};
