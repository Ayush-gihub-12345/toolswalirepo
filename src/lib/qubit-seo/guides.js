// Longer text for the tools most people look for: a quick answer, then short sections, some with a table.
//   tool id            on a line of its own
//   = the quick answer
//   # a heading
//   text               one paragraph a line
//   | a | b            rows of a table, the first one is its heading
//   @name              a table worked out in code, from TABLE below
const num = (x, d = 0) => x.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const inr = (x) => Math.round(x).toLocaleString("en-IN");
/** What is paid each month on a loan. */
export const monthly = (sum, yearly, months) => { const r = yearly / 1200; return r ? (sum * r) / (1 - (1 + r) ** -months) : sum / months; };
const feet = (inches) => `${Math.floor(inches / 12)} ft ${inches % 12} in`;

const TABLE = {
  percent: () => [["Percent", "of 50", "of 100", "of 250", "of 500", "of 1,000"], ...[1, 5, 10, 12, 15, 18, 20, 25, 30, 40, 50, 75].map((p) => [`${p}%`, ...[50, 100, 250, 500, 1000].map((n) => String(+((p * n) / 100).toFixed(2)))])],
  fractions: () => [["Fraction", "Decimal", "Percent"], ...[[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [1, 6], [1, 8], [3, 8], [1, 10], [1, 16]].map(([a, b]) => [`${a}/${b}`, String(+(a / b).toFixed(4)), `${+((a / b) * 100).toFixed(2)}%`])],
  bmi: () => [["Height", "BMI 18.5", "BMI 25", "BMI 30"], ...[58, 60, 62, 64, 66, 68, 70, 72, 74, 76].map((h) => { const m = h * 0.0254; return [`${feet(h)} (${Math.round(m * 100)} cm)`, ...[18.5, 25, 30].map((b) => `${num(b * m * m, 1)} kg (${num((b * m * m) / 0.45359237)} lb)`)]; })],
  mortgage: () => [["Loan of 100,000 at", "15 years", "20 years", "30 years"], ...[4, 5, 5.5, 6, 6.5, 7, 7.5, 8].map((r) => [`${r}%`, ...[180, 240, 360].map((n) => num(monthly(100000, r, n), 2))])],
  car: () => [["Loan of 10,000 at", "36 months", "48 months", "60 months", "72 months"], ...[3, 5, 7, 9, 12, 15].map((r) => [`${r}%`, ...[36, 48, 60, 72].map((n) => num(monthly(10000, r, n), 2))])],
  loan: () => [["10,000 at", "1 year", "3 years", "5 years", "Interest over 5 years"], ...[5, 8, 10, 12, 15, 20].map((r) => [`${r}%`, ...[12, 36, 60].map((n) => num(monthly(10000, r, n), 2)), num(monthly(10000, r, 60) * 60 - 10000, 2)])],
  emi: () => [["₹1,00,000 at", "1 year", "3 years", "5 years", "10 years", "20 years"], ...[8, 8.5, 9, 10, 11, 12, 14].map((r) => [`${r}%`, ...[12, 36, 60, 120, 240].map((n) => `₹${inr(monthly(100000, r, n))}`)])],
  compound: () => [["1,000 left for", "at 4%", "at 6%", "at 8%", "at 10%"], ...[1, 5, 10, 15, 20, 30].map((y) => [`${y} ${y === 1 ? "year" : "years"}`, ...[4, 6, 8, 10].map((r) => num(1000 * (1 + r / 100) ** y, 2))])],
  sip: () => [["₹1,000 a month for", "Paid in", "at 8%", "at 10%", "at 12%"], ...[5, 10, 15, 20, 25, 30].map((y) => [`${y} years`, `₹${inr(12000 * y)}`, ...[8, 10, 12].map((r) => { const i = r / 1200, n = y * 12; return `₹${inr(1000 * (((1 + i) ** n - 1) / i) * (1 + i))}`; })])],
  gst: () => [["Price before GST", "5%", "18%", "40%"], ...[100, 500, 1000, 2500, 5000, 10000].map((p) => [`₹${inr(p)}`, ...[5, 18, 40].map((g) => `₹${inr(p * (1 + g / 100))}`)])],
  salary: () => [["An hour", "A week (40 h)", "A month", "A year"], ...[10, 15, 20, 25, 30, 40, 50, 75].map((h) => [num(h, 2), num(h * 40), num((h * 2080) / 12, 2), num(h * 2080)])],
  tip: () => [["Bill", "10%", "15%", "18%", "20%", "25%"], ...[20, 35, 50, 75, 100, 150].map((b) => [num(b, 2), ...[10, 15, 18, 20, 25].map((p) => num((b * p) / 100, 2))])],
  discount: () => [["Price", "10% off", "20% off", "25% off", "30% off", "50% off"], ...[20, 50, 80, 100, 250, 500].map((b) => [num(b), ...[10, 20, 25, 30, 50].map((p) => num(b * (1 - p / 100), 2))])],
  margin: () => [["Markup on cost", "Margin on price"], ...[10, 20, 25, 33.33, 50, 75, 100, 150, 200].map((m) => [`${m}%`, `${num((m / (100 + m)) * 100, 1)}%`])],
  bmr: () => [["Weight", "Man, 30, 175 cm", "Woman, 30, 163 cm"], ...[50, 60, 70, 80, 90, 100].map((w) => [`${w} kg (${num(w / 0.45359237)} lb)`, `${num(10 * w + 6.25 * 175 - 150 + 5)} kcal`, `${num(10 * w + 6.25 * 163 - 150 - 161)} kcal`])],
  pace: () => [["Pace for 1 km", "Pace for 1 mile", "5 km", "10 km", "Half marathon", "Marathon"], ...[240, 270, 300, 330, 360, 390, 420].map((s) => { const t = (x) => { x = Math.round(x); const h = Math.floor(x / 3600), m = Math.floor((x % 3600) / 60), c = String(x % 60).padStart(2, "0"); return h ? `${h}:${String(m).padStart(2, "0")}:${c}` : `${m}:${c}`; }; return [s, s * 1.609344, s * 5, s * 10, s * 21.0975, s * 42.195].map(t); })],
  length: () => [["Unit", "Metres", "Inches", "Feet"], ...[["1 millimetre", 0.001], ["1 centimetre", 0.01], ["1 metre", 1], ["1 kilometre", 1000], ["1 inch", 0.0254], ["1 foot", 0.3048], ["1 yard", 0.9144], ["1 mile", 1609.344]].map(([n, m]) => [n, String(+m.toPrecision(7)), String(+(m / 0.0254).toPrecision(6)), String(+(m / 0.3048).toPrecision(6))])],
  weight: () => [["Unit", "Kilograms", "Pounds", "Ounces"], ...[["1 gram", 0.001], ["1 kilogram", 1], ["1 tonne", 1000], ["1 ounce", 0.028349523125], ["1 pound", 0.45359237], ["1 stone", 6.35029318]].map(([n, k]) => [n, String(+k.toPrecision(6)), String(+(k / 0.45359237).toPrecision(6)), String(+(k / 0.028349523125).toPrecision(6))])],
  temp: () => [["Celsius", "Fahrenheit", "Kelvin", "What it is like"], ...[[-40, "The same on both scales"], [0, "Water freezes"], [10, "A cool day"], [20, "A comfortable room"], [30, "A hot day"], [37, "Body temperature"], [100, "Water boils"], [180, "A moderate oven"], [200, "A hot oven"]].map(([c, w]) => [`${c} °C`, `${+(c * 1.8 + 32).toFixed(1)} °F`, `${+(c + 273.15).toFixed(2)} K`, w])],
  concrete: () => [["Slab", "4 in (10 cm) thick", "6 in (15 cm) thick"], ...[[4, 4], [8, 8], [10, 10], [12, 12], [20, 20]].map(([a, b]) => [`${a} × ${b} ft`, ...[4, 6].map((t) => { const y = (a * b * t) / 12 / 27; return `${num(y, 2)} yd³ (${num(y * 0.764554858, 2)} m³)`; })])],
  passwords: () => [["Length", "Small letters only", "Letters and digits", "Letters, digits and signs"], ...[8, 10, 12, 16, 20].map((n) => [`${n} characters`, ...[26, 62, 94].map((k) => `${Math.floor(n * Math.log2(k))} bits`)])],
  paper: () => [["Print size", "Pixels at 300 dpi", "Pixels at 150 dpi"], ...[["4 × 6 in", 4, 6], ["5 × 7 in", 5, 7], ["8 × 10 in", 8, 10], ["A5", 5.827, 8.268], ["A4", 8.268, 11.693], ["A3", 11.693, 16.535]].map(([n, a, b]) => [n, ...[300, 150].map((d) => `${num(a * d)} × ${num(b * d)}`)])],
  words: () => [["Words", "Pages, single spaced", "Pages, double spaced", "Time to read", "Time to speak"], ...[250, 500, 1000, 1500, 2000, 5000].map((w) => [num(w), String(w / 500), String(w / 250), `${num(w / 238, 1)} min`, `${num(w / 140, 1)} min`])],
};

const TEXT = `
percentage-calculator
= To find a percentage of a number, multiply the two and divide by 100: 15% of 200 is 15 × 200 ÷ 100 = 30. To find what percent one number is of another, divide the first by the second and multiply by 100: 30 ÷ 200 × 100 = 15%.
# Percentage chart
@percent
# The three percentage formulas
A part of a whole: part = percent × whole ÷ 100. For example, 20% of 80 is 16.
What percent it is: percent = part ÷ whole × 100. For example, 45 out of 60 marks is 75%.
The whole from a part: whole = part × 100 ÷ percent. If 12 is 30% of a number, the number is 40.
# Percentage increase and decrease
Change in percent = (new − old) ÷ old × 100. A price that goes from 80 to 100 rises by 25%. Going back from 100 to 80 is a fall of 20%, not 25%, because the starting number is different.
To add a percent, multiply by 1 plus the percent as a decimal: 500 plus 18% is 500 × 1.18 = 590. To take a percent off, multiply by 1 minus it: 500 less 20% is 500 × 0.8 = 400.
# Percent or percentage points?
When a rate goes from 10% to 12%, it rises by 2 percentage points, but by 20 percent. News reports often mix the two up.
# Fractions as percentages
@fractions

bmi-calculator
= BMI is your weight in kilograms divided by your height in metres, squared. At 70 kg and 1.75 m that is 70 ÷ (1.75 × 1.75) = 22.9. For adults, 18.5 to 24.9 counts as a healthy weight.
# BMI categories for adults
| BMI | Category
| Under 18.5 | Underweight
| 18.5 to 24.9 | Healthy weight
| 25 to 29.9 | Overweight
| 30 to 34.9 | Obesity, class 1
| 35 to 39.9 | Obesity, class 2
| 40 and over | Obesity, class 3
These are the limits of the World Health Organization. For people with an Asian background, health risks start at a lower weight, and many doctors use 23 and 27.5 in place of 25 and 30.
# Weight at each BMI by height
@bmi
# The BMI formula
Metric: BMI = kg ÷ m². In pounds and inches: BMI = 703 × lb ÷ in². A person of 160 lb and 5 ft 8 in (68 in) has 703 × 160 ÷ 4,624 = 24.3.
# Where BMI falls short
BMI does not know muscle from fat, so a trained athlete can land in the overweight group. It also says nothing about where fat sits. A waist that measures more than half your height is a useful second sign. Children and teenagers need charts for their age and sex.

age-calculator
= Your age is the number of full years since your birth date, plus the months and days since your last birthday. Someone born on 15 March 2000 is 25 years, 2 months and 5 days old on 20 May 2025.
# How age is counted
Count the full years first, then the full months, then the days that are left. If the day of the month has not come yet, borrow the days of the month before. That is why the days can differ by one between two methods.
# Born on 29 February?
In years without a 29 February, some countries count your birthday on 28 February and others on 1 March. In the UK it is 1 March, in New Zealand it is 28 February.
# Age in other units
| Age | Months | About how many days | About how many weeks
| 1 year | 12 | 365 | 52
| 5 years | 60 | 1,826 | 261
| 10 years | 120 | 3,652 | 522
| 18 years | 216 | 6,574 | 939
| 25 years | 300 | 9,131 | 1,304
| 50 years | 600 | 18,262 | 2,609

calorie-calculator
= Most women keep their weight on about 1,600 to 2,400 kcal a day and most men on 2,000 to 3,000. Your own number depends on age, height, weight and how much you move. Eating about 500 kcal less than that a day usually takes off around half a kilo (1 lb) a week at first.
# How the number is worked out
First comes your resting use, from the Mifflin-St Jeor formula: 10 × weight in kg + 6.25 × height in cm − 5 × age, plus 5 for men or minus 161 for women. Then it is multiplied by how active you are.
| How active you are | Multiply by
| Little or no exercise | 1.2
| Light exercise 1 to 3 days a week | 1.375
| Moderate exercise 3 to 5 days a week | 1.55
| Hard exercise 6 to 7 days a week | 1.725
| Very hard training or a physical job | 1.9
# Resting use by weight
@bmr
# Calories in food
| Part of the food | Calories in 1 gram
| Fat | 9
| Alcohol | 7
| Protein | 4
| Carbohydrate | 4
| Fibre | About 2
# How low is too low?
Women should not go under about 1,200 kcal a day and men not under 1,500 without help from a doctor or dietitian. Do not count calories to lose weight while pregnant.

mortgage-calculator
= On a 30-year loan of 100,000 at 6.5%, you pay 632.07 a month for the loan and its interest. For 300,000 it is three times as much: 1,896.20. Property tax, home insurance and any mortgage insurance come on top.
# Monthly payment for each 100,000 borrowed
@mortgage
To use the table, divide your loan by 100,000 and multiply. A loan of 250,000 over 30 years at 7% is 2.5 times the figure in the table.
# The mortgage formula
Payment = L × r ÷ (1 − (1 + r)^−n). L is the loan, r is the yearly rate divided by 12, and n is the number of months.
# What is in a monthly payment?
Loan: the part that pays back what you borrowed. It starts small and grows each month.
Interest: the price of the loan. In the first years it is most of the payment.
Property tax and home insurance: often collected with the payment and passed on by the lender.
Mortgage insurance: usual in the US when you pay less than 20% of the price yourself.
# How to pay less
Pay more at the start, compare several lenders, and pay a little extra each month. On 300,000 at 6.5% over 30 years, an extra 200 a month ends the loan about 7 years sooner.
# How much house can I afford?
Many lenders use the 28/36 rule: no more than 28% of your income before tax for housing, and no more than 36% for all debts together.

auto-loan-calculator
= A car loan of 10,000 over 60 months at 7% costs 198.01 a month. For 25,000 that is 495.03. A longer loan lowers the monthly payment but raises the interest you pay in total.
# Monthly payment for each 10,000 borrowed
@car
# What changes the amount you borrow
Take off your down payment and the value of the car you trade in. Add sales tax, title and registration fees if you do not pay them yourself. In most US states tax is charged on the price after the trade-in.
# Rebate or low interest?
Dealers often let you choose. Work out both: the lower price at a normal rate, and the full price at the low rate. The smaller total wins, and on a short loan that is often the rebate.
# How long should a car loan be?
Try to stay at 60 months or less. Cars lose value fast, and on a long loan you can owe more than the car is worth for years.

loan-calculator
= A loan of 10,000 over 5 years at 10% costs 212.47 a month, and 2,748.23 of interest in total. The payment depends on three things: how much you borrow, the yearly rate and how long you take.
# Monthly payment for 10,000
@loan
# The loan formula
Payment = L × r ÷ (1 − (1 + r)^−n), where L is the loan, r the yearly rate divided by 12, and n the number of months.
# Interest rate and APR
The interest rate is the price of the money alone. The APR also counts most fees, so it is the better number to compare two offers with.
# Secured and unsecured loans
A secured loan has something behind it, such as a house or a car, that the lender can take if you stop paying. It is cheaper for that reason. Personal loans and credit cards usually have nothing behind them and cost more.

emi-calculator
= EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1). P is the loan, r is the monthly rate (yearly rate ÷ 12 ÷ 100) and n is the number of months. For ₹1,00,000 at 10% over 5 years the EMI is ₹2,125.
# EMI for each ₹1 lakh
@emi
For ₹25 lakh, multiply by 25. A home loan of ₹25 lakh at 8.5% over 20 years has an EMI of about ₹21,696.
# What makes the EMI go up or down
A bigger loan or a higher rate raises it. A longer time lowers it, but you pay more interest in total. ₹10 lakh at 9% costs about ₹11.6 lakh in interest over 20 years, and about ₹5.2 lakh over 10 years.
# Does paying early help?
Yes, most of all in the first years, when most of each EMI is interest. Ask the bank to keep the EMI and shorten the time: that saves more than a lower EMI. In India banks may not charge a fee for paying early on home loans with a floating rate to individuals.
# Flat rate and reducing rate
With a flat rate, interest is charged on the full loan until the end. With a reducing rate, only on what you still owe. A flat rate of 10% over 3 years costs about as much as a reducing rate of 18%, so always ask which one is meant.

compound-interest-calculator
= Compound interest is interest on your money and on the interest it has earned before. 1,000 at 8% a year grows to 2,158.92 in 10 years. With simple interest it would be 1,800.
# How 1,000 grows
@compound
# The compound interest formula
A = P × (1 + r ÷ n)^(n × t). P is the starting amount, r the yearly rate as a decimal, n how often a year interest is added, and t the years.
# The rule of 72
Divide 72 by the rate to see about how many years it takes to double your money. At 6% that is 12 years, and at 9% it is 8 years.
# Does it matter how often interest is added?
A little. At 6% for 10 years, 1,000 becomes 1,790.85 with yearly interest, 1,819.40 with monthly interest and 1,822.03 with daily interest. The rate and the time matter far more.

sip-calculator
= A SIP puts the same amount into a mutual fund every month. ₹1,000 a month for 20 years at 12% a year grows to about ₹10 lakh, of which you paid in ₹2.4 lakh. Real returns go up and down and are never promised.
# What ₹1,000 a month can become
@sip
For ₹5,000 a month, multiply by 5.
# The SIP formula
Value = P × (((1 + i)^n − 1) ÷ i) × (1 + i). P is the monthly amount, i the yearly return divided by 12 and by 100, and n the number of months.
# SIP or a single sum?
A SIP spreads your buying over good and bad months, and fits a monthly salary. A single sum has more time to grow when markets rise, but the day you buy matters much more.

gst-calculator
= To add GST, multiply the price by the rate and divide by 100: ₹1,000 with 18% GST is ₹1,180. To take GST out of a price, divide by 1 plus the rate: ₹1,180 ÷ 1.18 = ₹1,000.
# Price with GST
@gst
# GST rates in India
Since 22 September 2025 most goods and services are taxed at 5% or 18%. Luxury and harmful goods, such as big cars and fizzy drinks, are at 40%. Many basic foods are at 0%, and gold is at 3%.
# CGST, SGST and IGST
When you sell inside your own state, half of the tax is CGST and half is SGST. When you sell to another state, all of it is IGST. The total is the same.

salary-calculator
= To turn an hourly wage into a yearly salary, multiply it by 2,080, the hours in 52 weeks of 40 hours. 25 an hour is 52,000 a year, or 4,333.33 a month before tax.
# Hourly, weekly, monthly and yearly pay
@salary
# Paid every two weeks or twice a month?
Every two weeks gives 26 pay days a year, so two months have three of them. Twice a month gives 24, each a little bigger. The yearly total is the same.
# Gross and net pay
Gross pay is what you earn. Net pay, or take-home pay, is what is left after tax, social security and other deductions.

tip-calculator
= For a 20% tip, take 10% of the bill by moving the decimal point one place left, then double it: on 45.00 that is 4.50 × 2 = 9.00.
# Tip chart
@tip
# How much to tip
| Country | Usual in a restaurant
| United States and Canada | 15% to 20%
| United Kingdom | 10% to 12.5%, if it is not on the bill already
| India | 5% to 10%, if there is no service charge
| Germany | 5% to 10%, or round up
| France and Italy | Service is included, small change is welcome
| Japan | No tip
# Before or after tax?
Most people tip on the total. Tipping on the price before tax is fine too, and a little cheaper.

discount-calculator
= Sale price = price × (1 − discount ÷ 100). 25% off 80 is 80 × 0.75 = 60, so you save 20.
# Sale prices at a glance
@discount
# Two discounts in a row
20% off and then another 10% off is not 30% off. The second discount is taken from the lower price: 100 becomes 80, then 72. That is 28% off in total.
# Finding the price before the sale
Divide the sale price by 1 minus the discount. If something costs 60 after 25% off, it was 60 ÷ 0.75 = 80.

margin-calculator
= Margin = (price − cost) ÷ price × 100. If you buy for 60 and sell for 100, the margin is 40%. The markup on the same sale is 66.7%, because markup is measured against the cost.
# Markup and margin side by side
@margin
# Setting a price from a margin
Price = cost ÷ (1 − margin ÷ 100). To make 30% on something that costs 70, charge 70 ÷ 0.7 = 100. Adding 30% to 70 gives only 91, a margin of 23%.
# Gross and net margin
Gross margin counts only what the goods cost you. Net margin also takes off rent, wages, tax and everything else, so it is always lower.

bmr-calculator
= BMR is what your body burns in a day at complete rest. For most women it is 1,200 to 1,500 kcal and for most men 1,500 to 1,900. To find what you use in a normal day, multiply it by 1.2 to 1.9 depending on how active you are.
# BMR by weight
@bmr
# The formula
Mifflin-St Jeor: 10 × kg + 6.25 × cm − 5 × age, then + 5 for men or − 161 for women. For most adults it comes within about 10% of a lab test.
# What changes your BMR
More muscle raises it. Age lowers it slowly, mostly because muscle is lost. Very strict dieting lowers it too, which is one reason weight loss slows down.

body-fat-calculator
= The tape method of the US Navy works out body fat from your height, neck and waist, plus the hips for women. A usual healthy range is about 14% to 24% for men and 21% to 31% for women.
# Body fat ranges
| Group | Men | Women
| Essential fat | 2% to 5% | 10% to 13%
| Athletes | 6% to 13% | 14% to 20%
| Fit | 14% to 17% | 21% to 24%
| Average | 18% to 24% | 25% to 31%
| Obesity | 25% and over | 32% and over
These are the groups of the American Council on Exercise.
# How to measure
Use a soft tape and stand relaxed. Measure the neck just under the Adam's apple. Men measure the waist at the navel, women at its narrowest point. Women also measure the hips at the widest point. Take each one twice and use the average.
# How exact is it?
The tape method is usually within 3 to 4 percentage points. It is best for following changes: measure the same way, at the same time of day, every few weeks.

pregnancy-due-date-calculator
= A pregnancy lasts about 280 days, or 40 weeks, from the first day of the last period. To work out the date, add one year, take off three months and add seven days: a period that began on 10 June gives 17 March.
# Other ways to find the date
| You know | Add
| First day of the last period | 280 days
| Day of conception | 266 days
| IVF with a day 5 embryo | 261 days from the transfer
| IVF with a day 3 embryo | 263 days from the transfer
# How exact is a due date?
Only about 1 baby in 20 arrives on the day itself. Most come between 38 and 42 weeks. An early scan, before 14 weeks, gives the most reliable date, and your midwife or doctor may change the date after it.
# If your cycle is not 28 days
Ovulation comes about 14 days before the next period. With a 32-day cycle, the baby is due about 4 days later than the 28-day rule says.

ovulation-calculator
= Ovulation usually comes about 14 days before your next period. With a 28-day cycle that is around day 14, and with a 32-day cycle around day 18. The fertile days are the five days before it and the day itself.
# Ovulation day by cycle length
| Cycle length | Ovulation around | Fertile days
| 24 days | Day 10 | Day 5 to 10
| 26 days | Day 12 | Day 7 to 12
| 28 days | Day 14 | Day 9 to 14
| 30 days | Day 16 | Day 11 to 16
| 32 days | Day 18 | Day 13 to 18
| 35 days | Day 21 | Day 16 to 21
# Signs that you are ovulating
The discharge becomes clear and stretchy, like egg white. Body temperature rises by about 0.3 °C the day after. Home tests find the hormone that rises a day or so before.
# Can I use this to avoid pregnancy?
No. Cycles shift with stress, illness and travel, so dates alone are not reliable for that.

pace-calculator
= Pace is time divided by distance. 10 km in 50 minutes is 5:00 per kilometre, or 8:03 per mile.
# Pace chart
@pace
# How to use it for a race
Start at your planned pace or a few seconds slower. Most runners who start too fast lose more time in the second half than they won in the first.
# From a short race to a long one
A common rule is: new time = old time × (new distance ÷ old distance)^1.06. A 5 km in 25:00 points to about 52:07 for 10 km.

fraction-calculator
= To add fractions, give them the same number below the line: 1/2 + 1/3 = 3/6 + 2/6 = 5/6. To multiply, multiply top by top and bottom by bottom. To divide, turn the second fraction upside down and multiply.
# The four rules
| To do | Rule | Example
| Add | a/b + c/d = (ad + bc)/bd | 1/4 + 2/3 = 11/12
| Subtract | a/b − c/d = (ad − bc)/bd | 3/4 − 1/6 = 7/12
| Multiply | a/b × c/d = ac/bd | 2/3 × 3/5 = 2/5
| Divide | a/b ÷ c/d = ad/bc | 1/2 ÷ 3/4 = 2/3
# Fractions, decimals and percent
@fractions
# Mixed numbers
Turn a mixed number into a plain fraction first: 2 1/3 is (2 × 3 + 1)/3 = 7/3. Turn the answer back at the end.
# Making a fraction simpler
Divide top and bottom by the largest number that goes into both. For 18/24 that is 6, so it becomes 3/4.

average-calculator
= The average is the sum of the numbers divided by how many there are: for 4, 8 and 9 it is 21 ÷ 3 = 7.
# Mean, median and mode
| Name | What it is | For 2, 3, 3, 5, 12
| Mean | The sum divided by the count | 5
| Median | The middle number in order | 3
| Mode | The most common number | 3
| Range | Largest minus smallest | 10
# Which one to use
One very large or small number pulls the mean towards it. For incomes and house prices the median tells you more. The mode is the one that works for things you cannot add up, such as shoe sizes sold.
# Weighted average
Multiply each number by its weight, add them up, and divide by the sum of the weights. A test of 80 that counts twice and one of 65 that counts once give (160 + 65) ÷ 3 = 75.

standard-deviation-calculator
= Standard deviation tells how far numbers usually lie from their average. For 2, 4, 4, 4, 5, 5, 7, 9 the average is 5 and the standard deviation is 2 when these are all the numbers there are.
# Step by step
1. Find the average. 2. Take it away from each number and square the result. 3. Add the squares. 4. Divide by the count, or by the count minus one for a sample. 5. Take the square root.
# Sample or population?
Use the population when you have every value, such as the marks of the whole class. Use the sample when your numbers stand for a larger group. The sample version divides by n − 1 and comes out a little bigger.
# The 68, 95, 99.7 rule
When numbers follow a bell curve, about 68% lie within one standard deviation of the average, 95% within two and 99.7% within three.

random-number-generator
= Type the lowest and the highest number and press the button. Every whole number between them has the same chance, so a number from 1 to 10 comes up about once in ten tries.
# Common ranges
| Use | From | To
| Flip a coin | 1 | 2
| Roll one die | 1 | 6
| Yes, no or maybe | 1 | 3
| Pick a day of the month | 1 | 31
| Pick a percent | 1 | 100
| Four-digit code | 1000 | 9999
# Why the same number can come twice
Each draw knows nothing about the one before. In a class of 23 people, the chance that two share a birthday is just over 50%, for the same reason. For a raffle, skip a number that has already won.

unit-converter
= Choose what you measure, then the unit you have and the unit you want. For example, 1 inch is exactly 2.54 cm, 1 pound is 0.45359237 kg and 1 mile is 1.609344 km.
# Length
@length
# Weight
@weight
# Temperature
@temp

length-converter
= 1 inch is exactly 2.54 cm, 1 foot is 30.48 cm, 1 yard is 0.9144 m and 1 mile is 1.609344 km. To go from centimetres to inches, divide by 2.54.
# Length units side by side
@length
# Quick sums in your head
Kilometres to miles: multiply by 0.6, so 50 km is about 30 miles. Metres to feet: multiply by 3 and add a tenth, so 10 m is about 33 ft.

weight-converter
= 1 kilogram is 2.20462 pounds and 1 pound is 0.45359237 kilograms. To go from kilos to pounds in your head, double it and add a tenth: 70 kg is about 154 lb.
# Weight units side by side
@weight
# Which ton is it?
A metric tonne is 1,000 kg. A US ton is 2,000 lb, or 907 kg. A UK ton is 2,240 lb, or 1,016 kg.

temperature-converter
= °F = °C × 1.8 + 32, and °C = (°F − 32) ÷ 1.8. So 20 °C is 68 °F, and 100 °F is 37.8 °C.
# Temperatures to remember
@temp
# A quick sum in your head
Celsius to Fahrenheit: double it and add 30. For 20 °C that gives 70 °F, close to the exact 68 °F.

concrete-calculator
= Multiply length by width by thickness. A slab of 10 × 10 ft that is 4 inches thick needs 1.23 cubic yards. Order about 10% more for spills and uneven ground.
# Concrete for common slabs
@concrete
# How many bags?
| Bag | Makes | Bags for 1 cubic yard
| 40 lb | 0.30 ft³ | 90
| 60 lb | 0.45 ft³ | 60
| 80 lb | 0.60 ft³ | 45
For more than about 1 cubic yard, ready-mixed concrete from a truck is usually less work.
# How thick should it be?
A path or patio is usually 4 inches (10 cm). A driveway for cars is 4 to 6 inches, and more for heavy trucks. Local building rules come first.

date-calculator
= To count the days between two dates, take the earlier one from the later one. From 1 January to 1 March is 59 days, or 60 in a leap year. Count one more if both days belong to it, as with a hotel booking that includes the day you leave.
# Days in each month
| Month | Days | Day of the year on the 1st
| January | 31 | 1
| February | 28 or 29 | 32
| March | 31 | 60
| April | 30 | 91
| May | 31 | 121
| June | 30 | 152
| July | 31 | 182
| August | 31 | 213
| September | 30 | 244
| October | 31 | 274
| November | 30 | 305
| December | 31 | 335
In a leap year add 1 to the last column from March on.
# Which years are leap years?
Years that divide by 4, except full hundreds, which must divide by 400. 2024 and 2000 were leap years, 1900 was not.

password-generator
= A good password is long and random: 16 characters or more, different for every site. Length helps more than odd signs. Each extra character makes it many times harder to guess.
# How strong is a random password?
@passwords
Each extra bit doubles the number of guesses. 80 bits or more is out of reach for guessing today. These figures hold only for random passwords, not for names, dates or patterns.
# Easy to remember and still strong
Take five or six random words, such as names of things picked with dice. Six words from a list of 7,776 give about 77 bits, and are easy to type on a phone.
# Three habits that matter more
Use a password manager. Turn on two-step sign-in for your e-mail and bank. Never use the same password twice, because one leak then opens every door.

word-counter
= Paste your text to see its words, characters, sentences and paragraphs. As a rule, 500 words fill one single-spaced page and take about two minutes to read.
# Words, pages and minutes
@words
Pages are for 12-point type with normal margins. Reading is counted at 238 words a minute and speaking at 140.
# Limits worth knowing
| Where | Limit
| Post on X | 280 characters
| SMS | 160 characters
| Title in Google | About 60 characters
| Description in Google | About 155 characters
| Instagram caption | 2,200 characters
| YouTube title | 100 characters
| LinkedIn post | 3,000 characters

json-formatter
= Paste JSON to give it clean lines and indents, or to squeeze it into one line. If something is wrong, you see what and where, so you can fix it.
# The mistakes that break JSON
| Wrong | Right | Why
| {'a': 1} | {"a": 1} | Only double quotes count
| {"a": 1,} | {"a": 1} | No comma after the last item
| {a: 1} | {"a": 1} | Names need quotes
| {"a": 01} | {"a": 1} | No zeros in front
| {"a": undefined} | {"a": null} | Only null means nothing
| {"a": 1} // note | {"a": 1} | No comments
# What can stand in JSON
Text, numbers, true, false, null, lists in [ ] and objects in { }. Dates are written as text, usually like 2025-06-30T12:00:00Z.
# Spaces or one line?
Use two spaces when people read the file. Use one line when a program sends it: large files get about 20% to 40% smaller.

case-converter
= Paste your text and choose capitals, small letters, sentence case, title case or a style for code. Nothing has to be typed again.
# Which case is which?
| Name | Example | Used for
| UPPER CASE | HELLO WORLD | Short warnings
| lower case | hello world | Tags and addresses
| Sentence case | Hello world | Normal text
| Title Case | Hello World | Titles and headings
| camelCase | helloWorld | Names in JavaScript
| PascalCase | HelloWorld | Names of classes
| snake_case | hello_world | Names in Python and databases
| kebab-case | hello-world | Web addresses and CSS
# Small words in a title
Most style guides keep a, an, the, and, but, or, and short words such as of, in and to in small letters, unless they are the first or last word.

merge-pdf
= Add your PDF files, put them in order and press Merge. All pages end up in one PDF, with the same quality, page sizes and text you can select as before.
# When one file is better than ten
Job applications, invoices for a month, scanned contracts and school work are easier to send, print and keep as a single file. Many upload forms take only one.
# Tips for a tidy result
Name the files 01, 02, 03 before you add them, so they start in the right order. Rotate pages that lie on their side first. If the result is too big to e-mail, compress it afterwards.
# What stays and what may change
| Part | After merging
| Text and pictures | The same, nothing is compressed
| Page size and direction | Each page keeps its own
| Form fields | May stop working when two files use the same field names
| Password | Remove it before you merge
| Digital signature | No longer valid, because the file has changed
# Mac and Windows without a website
On a Mac, open a PDF in Preview, show the thumbnails and drag the second file in. Windows has no built-in way to join PDFs.

split-pdf
= Add a PDF and choose which pages you want: one file for each page, or ranges such as 1-3, 4-10. The pages keep their full quality.
# Ways to split
| You want | Do this
| One chapter | Type its pages, such as 12-27
| Every page as its own file | Choose one file for each page
| A few single pages | Type them with commas, such as 1, 4, 9
| To drop pages | Use Remove pages instead
# Why is a small part still a big file?
Shared fonts and pictures travel with each part. If one page is still large, it probably holds a big scan: compress it afterwards.

compress-pdf
= Most of the size of a PDF is in its pictures. Lowering their sharpness to 150 dpi often makes a scanned file 60% to 90% smaller and still easy to read. A PDF with only text is small already and gains little.
# Which sharpness to choose
| Use | Sharpness
| Reading on a phone | 96 dpi
| E-mail and web | 150 dpi
| Printing at home | 200 dpi
| Print shop | 300 dpi
# Size limits you may meet
| Where | Largest file
| Gmail | 25 MB
| Outlook.com | 20 MB
| WhatsApp document | 2 GB
| Many job and government forms | 1 to 5 MB
# Still too big?
Remove pages you do not need, turn colour scans to grey, or split the file in two. Scanning again at 200 dpi in black and white helps the most.

jpg-to-pdf
= Add your pictures, put them in order, choose the page size and press the button. Each picture becomes one page of a single PDF.
# Page size and margins
Choose A4 in most of the world and Letter in the US and Canada when the PDF will be printed. Choose the size of the picture when it is only for the screen, so there is no white edge.
# Photos of papers
Lay the paper flat in daylight and hold the phone straight above it. Fill the frame and crop the table away. That does more for the result than any setting.
# How sharp should the pictures be?
@paper

pdf-to-jpg
= Add a PDF and every page becomes a JPG picture. For a screen, 150 dpi is enough. Choose 300 dpi for print.
# JPG or PNG?
JPG makes smaller files and suits scans and photos. PNG keeps the edges of letters and drawings perfectly sharp, but the files are larger.
# Pixels for an A4 page
| Sharpness | Pixels | Good for
| 72 dpi | 595 × 842 | A small preview
| 150 dpi | 1,240 × 1,754 | Slides and web pages
| 300 dpi | 2,480 × 3,508 | Print
# Only one picture inside the PDF?
Turning the page into a picture also takes the white space around it. Crop it afterwards.

word-to-pdf
= Add a .docx file and you get a PDF that looks the same on every phone and computer and is hard to change by accident.
# Why send a PDF and not a Word file?
Fonts, page breaks and tables stay where you put them. The reader does not need Word. That is why most employers and offices ask for a PDF.
# Before you convert
Accept or reject tracked changes and delete comments. Check the page breaks. If a special font matters a lot, export from Word itself with Save as, PDF, because only your computer has that font.

remove-pages
= Add a PDF, mark the pages you want to drop, and save. The other pages keep their text, links and quality.
# Pages people often remove
Blank pages from a scanner, cover sheets, adverts in e-tickets, and pages with details that the reader does not need.
# Removing is not hiding
A removed page is not in the new file any more. To hide only a line or a number on a page, use Redact PDF, which takes out the text below the black bar too.

compress-image
= A photo from a phone is often 3 to 8 MB. Saved at 80% quality and 1,920 pixels wide, it is usually under 500 KB, and most people see no difference.
# What to choose
| Use | Width | Quality
| Website banner | 1,920 px | 75% to 80%
| Blog picture | 1,200 px | 75% to 80%
| Online shop | 1,600 px | 80% to 85%
| E-mail | 1,024 px | 70% to 75%
| Print | Do not make it smaller | 90% and over
# JPG, PNG or WebP?
Use JPG for photos. Use PNG for logos, screenshots and see-through pictures. WebP does both and is about 25% to 35% smaller than JPG, and every current browser opens it.
# Do it once
JPG loses a little each time it is saved. Keep the original and always start from it.

resize-image
= Type the new width or height and keep the shape locked, so the picture is not stretched. Making a picture smaller keeps it sharp. Making it much bigger makes it soft, because the missing detail is not there.
# Sizes for social media
| Where | Pixels
| Instagram post | 1,080 × 1,350
| Instagram story or reel | 1,080 × 1,920
| YouTube thumbnail | 1,280 × 720
| Facebook cover | 851 × 315
| LinkedIn banner | 1,584 × 396
| Link preview | 1,200 × 630
# Pixels for printing
@paper

jpg-to-png
= PNG saves every pixel exactly, so the picture does not get worse each time you save it. It will not look better than the JPG it came from, and the file is usually several times larger.
# When it makes sense
You want to edit a picture several times, add see-through parts, or a form accepts only PNG. For photos on a website, JPG or WebP is the better choice.
# JPG and PNG compared
| | JPG | PNG
| Best for | Photos | Logos, text, screenshots
| See-through parts | No | Yes
| Loses quality when saved | A little | No
| Size of a photo | Small | Large

png-to-jpg
= Turning a PNG photo into a JPG often makes the file 5 to 10 times smaller. See-through parts become a solid colour, usually white, because JPG cannot be see-through.
# When not to do it
Logos, icons, drawings and screenshots with small text get fuzzy edges as JPG. Keep those as PNG, or use WebP.
# Which quality?
90% looks the same as the original for most photos. 80% is smaller and fine for the web. Under 60% you start to see blocks in the sky and around letters.

speed-test
= The test measures three things: download, upload and ping. For one person, 25 Mbit/s down is enough for 4K video. A home with several people is comfortable with 100 Mbit/s or more.
# What speed do you need?
| Use | Download | Ping
| Web and e-mail | 5 Mbit/s | Not important
| HD video | 5 to 8 Mbit/s | Not important
| 4K video | 25 Mbit/s | Not important
| Video calls | 3 to 4 Mbit/s, also for upload | Under 150 ms
| Online games | 5 to 10 Mbit/s | Under 50 ms
# Why is it slower than what I pay for?
Wi-Fi is the usual reason. Stand next to the router or use a cable and test again. Stop other downloads, restart the router and try at another time of day.
# Mbit or MB?
Speeds are sold in megabits, files are shown in megabytes. 8 megabits are 1 megabyte, so 100 Mbit/s loads at most 12.5 MB a second.
website-rank-comparison
= To compare website rankings, type up to six addresses, one on each line, and press Compare. You see the world rank of each site, its best place in the last 30 days and the places it gained or lost. A smaller number means a busier site.
# Ranks of 20 well known websites
World ranks in the Tranco list of 29 December 2026.
| Website | World rank
| google.com | 1
| facebook.com | 6
| youtube.com | 9
| instagram.com | 13
| linkedin.com | 17
| amazon.com | 30
| github.com | 31
| wikipedia.org | 34
| netflix.com | 35
| x.com | 44
| bing.com | 49
| pinterest.com | 54
| whatsapp.com | 62
| zoom.us | 64
| yahoo.com | 71
| spotify.com | 78
| chatgpt.com | 102
| reddit.com | 117
| ebay.com | 209
| flipkart.com | 886
# How to read a comparison
Rank 100 against rank 200 is a big gap. Rank 500,000 against rank 500,100 is almost none, because sites that far down differ by very little.
Look at the places gained as well. A small site that climbs for a month can matter more than a big one that stands still.
# World rank and Google position are two things
A world rank says how much a whole website is used. A Google position belongs to one page and one search, so a small site can be first for its own subject.

website-popularity-checker
= To check how popular a website is, type its address. You see its place among the million busiest websites in the world, its best and lowest place, and how far it moved in the last month. Rank 1 is the busiest site of all.
# What a rank tells you
| World rank | What it usually means
| 1 to 1,000 | Known around the world
| 1,000 to 10,000 | A leader in its country or subject
| 10,000 to 100,000 | A well established site
| 100,000 to 1,000,000 | A smaller site with steady use
| Not in the list | Most websites, which says nothing bad about them
# Where some well known sites stand
World ranks in the Tranco list of 29 December 2026.
| Website | World rank
| google.com | 1
| youtube.com | 9
| amazon.com | 30
| wikipedia.org | 34
| reddit.com | 117
| flipkart.com | 886

google-snippet-preview
= This Google snippet tool shows how a page would look in the search results before you publish it. Type a title, a description and an address, and see where the text is cut off on a computer and on a phone.
# How long each part can be
| Part | What fits
| Title | About 580 pixels, near 55 to 60 letters
| Description | About 150 to 160 letters on a computer, fewer on a phone
# Why Google shows another title
Google makes its own title when the one on the page is very long, nearly empty, out of date or the same on many pages. It then often uses the main heading of the page.
A title that names the page first, says one true thing about it and matches the heading is the most likely to stay.
# Write a line people want to open
Say what the page gives, add a number or an example, and leave out words that would fit any page. Google may still show another part of the page when that answers the search better.

malnutrition-check-must
= The MUST score adds up points for BMI, for weight lost in the last 3 to 6 months, and for being very ill without food. A score of 0 is low risk, 1 is medium risk, and 2 or more is high risk of malnutrition.
# How the points are given
| What is checked | 0 points | 1 point | 2 points
| BMI | Over 20 | 18.5 to 20 | Under 18.5
| Weight lost in 3 to 6 months | Under 5% | 5 to 10% | Over 10%
| Very ill, and no food for 5 days | No | - | Yes
# What the score means
| Score | Risk | What usually follows
| 0 | Low | Weigh again later
| 1 | Medium | Write down food for 3 days, then check again
| 2 or more | High | Ask a dietitian
MUST stands for Malnutrition Universal Screening Tool. It was made for adults in hospitals, care homes and at home. It points to people who need a closer look, and a health worker decides what to do.

powerpoint-viewer
= To view a PowerPoint file without PowerPoint, open the .pptx here. You see the words, the pictures and the speaker notes of every slide, on a computer or a phone.
# Which files can be opened
| File | Can it be opened here?
| .pptx | Yes
| .ppt | Not directly. Save it as .pptx first
# What you see
The viewer shows what each slide says and the pictures on it. It does not draw the design, the colours or the animations of the slide.

bleep-censor
= To bleep a word, open the sound file and type the time range where the word is said, such as 0:01 - 0:01.6. Pick a beep or silence, listen to the result, and save it as WAV.
# Beep or silence?
| Cover with | Good for
| A beep | Making it clear that a word was cut, as on television
| Silence | A quieter cut that listeners may hardly notice
# Finding the right times
Play the sound and note when the word begins and ends. Tenths of a second work, such as 0:04.5 - 0:05.2. Start a little early, because the first letter alone can give a word away.
`;

const GUIDES = {};
let now = null, part = null;
for (const l of TEXT.trim().split("\n")) {
  if (!l) continue;
  if (/^[a-z0-9-]+$/.test(l)) { now = GUIDES[l] = { answer: "", parts: [] }; part = null; }
  else if (l.startsWith("= ")) now.answer = l.slice(2);
  else if (l.startsWith("# ")) { part = { title: l.slice(2), body: [] }; now.parts.push(part); }
  else if (l.startsWith("@")) part.body.push({ rows: l.slice(1) });
  else if (l.startsWith("|")) { const row = l.slice(1).split(" | ").map((x) => x.trim()), last = part.body.at(-1); if (Array.isArray(last?.rows)) last.rows.push(row); else part.body.push({ rows: [row] }); }
  else part.body.push(l);
}
export const GUIDE_IDS = Object.keys(GUIDES);
/** { answer, parts: [{ title, body: [text or { rows }] }] } for a tool, or null. */
export function guideOf(id) {
  const g = GUIDES[id];
  return g ? { answer: g.answer, parts: g.parts.map((p) => ({ title: p.title, body: p.body.map((b) => (typeof b.rows === "string" ? { rows: TABLE[b.rows]() } : b)) })) } : null;
}
