// The working of the calculators that are not made from calculators/*.calc: finance, maths, gaming, work, website, YouTube
// and vehicle ones. One line each: address | letter Label = formula | …  Formulas use the names of the calculator's own fields and the letters
// of the steps before, and are read by calc/working.js. The step marked * is the answer; it must be among the results shown.
const TEXT = `
time-duration-calculator | s Start, in minutes after midnight = mins(start) | e End, in minutes after midnight = mins(end) | g Minutes between them = e>=s ? e-s : e+1440-s | m Minutes without the break = g-breakMin | *h Hours = m/60
final-grade-calculator | a Points already earned = current*(100-weight)/100 | n Points still needed = target-a | *s Score needed on the final = n/(weight/100)
electricity-cost-calculator | k Energy a day in kWh = watts*hours/1000 | d Cost a day = k*rate | *m Cost a month = d*30 | y Cost a year = d*365
compound-interest-calculator | n Months = years*12 | i Rate a month = rate/100/12 | p Money put in = principal+monthly*n
investment-calculator | *p Total put in = initial+monthly*years*12 | i Rate a month = rate/100/12 | n Months = years*12 | a Growth of the first amount = initial*(1+i)^n | b Growth of the monthly amounts = i===0 ? monthly*n : monthly*((1+i)^n-1)/i | f Future value = a+b
inflation-calculator | g Prices grow this many times = (1+rate/100)^years | *f Amount needed later = amount*g | w What the amount will buy = amount/g
cagr-calculator | m Growth multiple = end/start | *g Growth a year in % = (m^(1/years)-1)*100
salary-calculator | *a Pay a year = period=="Year" ? amount : period=="Month" ? amount*12 : period=="Week" ? amount*52 : amount*hours*52 | h Pay an hour = a/(52*hours)
sales-tax-calculator | p Price before tax = mode=="After tax (remove tax)" ? amount/(1+rate/100) : amount | *t Tax = p*rate/100 | f Total with tax = p+t
savings-goal-calculator | i Rate a month = rate/100/12 | n Months = years*12 | c What you have now grows to = current*(1+i)^n | g Still to save = goal-c | *m Save each month = i===0 ? g/n : g*i/((1+i)^n-1)
debt-payoff-calculator | i Rate a month = rate/100/12 | f Interest in the first month = balance*i | d Debt paid in the first month = payment-f | *n Months until it is paid = ceil(-log(1-balance*i/payment)/log(1+i))
interest-calculator | k Times a year = frequency=="Annually" ? 1 : frequency=="Quarterly" ? 4 : frequency=="Daily" ? 365 : 12 | *t Total amount = type=="Compound" ? principal*(1+rate/100/k)^(k*years) : principal*(1+rate/100*years) | e Interest earned = t-principal
payment-calculator | i Rate a month = rate/100/12 | n Payments = years*12 | *m Monthly payment = pmt(amount,i,n) | t Total paid = m*n | c Total interest = t-amount
currency-calculator | *c Converted amount = amount*rate
finance-calculator | g Growth over all periods = (1+rate/100)^periods | a First amount grows to = pv*g | b Payments grow to = rate===0 ? payment*periods : payment*(g-1)/(rate/100) | *f Future value = a+b
present-value-calculator | g Growth over all periods = (1+rate/100)^periods | *p Present value = fv/g | d Discount = fv-p
future-value-calculator | g Growth over all periods = (1+rate/100)^periods | a First amount grows to = pv*g | b Payments grow to = rate===0 ? payment*periods : payment*(g-1)/(rate/100) | *f Future value = a+b
payback-period-calculator | *y Years to pay back = investment/cashflow | m Months = y*12
irr-calculator | s Cash that comes back = sum(nums(cashflows)) | g Gain before any discount = s-investment
apr-calculator | i Rate a month = rate/100/12 | *m Monthly payment = pmt(amount,i,years*12) | r Money you really receive = amount-fees
roi-calculator | g Net gain = returned-invested | *r Return in % = g/invested*100 | a Return a year in % = ((returned/invested)^(1/years)-1)*100
margin-calculator | *g Gross profit = price-cost | m Margin in % = g/price*100 | k Markup in % = g/cost*100
commission-calculator | *t Total commission = sale*rate/100 | y Your share = t*split/100 | n Left for the seller = sale-t
vat-calculator | p Price before VAT = mode=="After VAT (remove VAT)" ? amount/(1+rate/100) : amount | *v VAT = p*rate/100 | t Total with VAT = p+v
mortgage-payoff-calculator | i Rate a month = rate/100/12 | *m Payment now = pmt(balance,i,years*12) | p Payment with the extra = m+extra | n Months until it is paid = ceil(-log(1-balance*i/p)/log(1+i)) | s Months saved = years*12-n
house-affordability-calculator | g Income a month = income/12 | *m Most you can pay a month = g*dti/100-debts | i Rate a month = rate/100/12 | l Loan that payment supports = m*(1-(1+i)^(-years*12))/i | h Home price = l+down
rent-calculator | *r Affordable rent = income*percent/100 | y Rent for a year = r*12
refinance-calculator | *a Payment now = pmt(balance,currentRate/1200,currentYears*12) | b New payment = pmt(balance,newRate/1200,newYears*12) | s Saved each month = a-b | n Months to win back the costs = ceil(costs/s)
heloc-calculator | *a Interest-only payment = draw*rate/100/12 | b Payment when you pay it back = pmt(draw,rate/1200,repayYears*12)
auto-lease-calculator | c Price after the down payment = price-down | r Value at the end = price*residual/100 | d Loss of value each month = (c-r)/term | f Finance charge each month = (c+r)*moneyFactor | *m Monthly payment = d+f
lease-calculator | i Rate a month = rate/100/12 | p Value of the buyout today = residual/(1+i)^term | *m Monthly payment = pmt(cost-p,i,term)
cash-back-or-low-interest-calculator | *a Payment with the cash back = pmt(price-cashBack,stdRate/1200,term) | b Total with the cash back = a*term | c Payment with the low rate = pmt(price,lowRate/1200,term) | d Total with the low rate = c*term
budget-calculator | *t Total spent = housing+transport+food+other | s Left to save = income-t | r Savings rate in % = s/income*100
debt-to-income-ratio-calculator | *r Debt to income in % = debt/income*100
real-estate-calculator | m Loan payment = pmt(price-down,rate/1200,years*12) | *c Cash flow a month = rent-expenses-m | p Cap rate in % = (rent-expenses)*12/price*100 | r Cash on cash in % = c*12/down*100
rental-property-calculator | *e Rent after empty weeks = rent*(1-vacancy/100) | g Management = e*mgmt/100 | k Maintenance = e*maintenance/100 | n Operating income = rent*(1-vacancy/100-mgmt/100-maintenance/100)-other | c Cash flow = n-mortgage
depreciation-calculator | b Value to spread out = cost-salvage | *d Depreciation a year = b/life
average-return-calculator | *a Average return in % = mean(nums(returns))
401k-calculator | *c Your part each month = salary*contribution/100/12 | e Employer part each month = salary*match/100/12 | n Months until you retire = (retireAge-currentAge)*12 | i Rate a month = rate/100/12 | f Balance when you retire = i===0 ? balance+(c+e)*n : balance*(1+i)^n+(c+e)*((1+i)^n-1)/i
roth-ira-calculator | n Years until you retire = retireAge-currentAge | g Growth over those years = (1+rate/100)^n | *b Balance when you retire = rate===0 ? balance+contribution*n : balance*g+contribution*(g-1)/(rate/100)
ira-calculator | n Years until you retire = retireAge-currentAge | g Growth over those years = (1+rate/100)^n | *b Balance when you retire = rate===0 ? balance+contribution*n : balance*g+contribution*(g-1)/(rate/100)
pension-calculator | s Share of salary in % = years*multiplier | *p Pension a year = salary*s/100 | m Pension a month = p/12
annuity-calculator | i Rate a month = rate/100/12 | n Months = years*12 | *f Future value = i===0 ? initial+monthly*n : initial*(1+i)^n+monthly*((1+i)^n-1)/i | c Total put in = initial+monthly*n
annuity-payout-calculator | i Rate a month = rate/100/12 | n Payments = years*12 | *m Monthly payout = pmt(principal,i,n) | t Total paid out = m*n
cd-calculator | *f Value at the end = deposit*(1+apy/100)^(months/12) | e Interest earned = f-deposit
bond-calculator | c Interest a year = face*coupon/100 | a Value today of the interest = yield===0 ? c*years : c*(1-(1+yield/100)^(-years))/(yield/100) | b Value today of the face value = face/(1+yield/100)^years | *p Bond price = a+b
mutual-fund-calculator | r Return after the fund cost in % = rate-expense | i Rate a month = r/100/12 | n Months = years*12 | *f Future value = i===0 ? initial+monthly*n : initial*(1+i)^n+monthly*((1+i)^n-1)/i
estate-tax-calculator | *t Taxable estate = max(0,estate-exemption) | d Tax = t*rate/100 | n Left for the heirs = estate-d
credit-card-calculator | i Rate a month = rate/100/12 | f Interest in the first month = balance*i | *n Months until it is paid = ceil(-log(1-balance*i/payment)/log(1+i))
debt-consolidation-calculator | *m New payment = pmt(total,newRate/1200,years*12) | c Interest on the new loan = m*years*12-total | s Saved each month = currentPayment-m
student-loan-calculator | *m Monthly payment = pmt(balance,rate/1200,years*12) | c Total interest = m*years*12-balance
college-cost-calculator | *f Cost of the first year = currentCost*(1+inflation/100)^yearsUntil
interest-rate-calculator | t Total you pay back = payment*years*12 | c Interest in that = t-amount
down-payment-calculator | *d Down payment = price*percent/100 | l Loan = price-d
canadian-mortgage-calculator | i Rate a month, worked out twice a year = (1+rate/200)^(1/6)-1 | n Payments = years*12 | *m Monthly payment = amount*i/(1-(1+i)^(-n)) | c Total interest = m*n-amount
sip-calculator | i Rate a month = rate/12/100 | n Months = years*12 | a Amount invested = monthly*n | *f Future value = i===0 ? a : monthly*((1+i)^n-1)/i*(1+i)
gst-calculator | b Amount before GST = mode=="Remove GST" ? amount/(1+rate/100) : amount | g GST = b*rate/100 | *t Amount with GST = b+g
aspect-ratio-calculator | g Largest number that divides both = gcd(w,h) | a Width part = w/g | b Height part = h/g | *n Height for the new width = nw*h/w
input-lag-budget-calculator | *f Frame time in ms = 1000/fps | p Average polling delay in ms = 1000/poll/2 | t Total in ms = f+p+display+other
mouse-dpi-converter | *e eDPI, which stays the same = dpi1*sens1 | n New sensitivity = e/dpi2
mbps-to-mbs-converter | *m Megabits a second = dir=="MB/s to Mbps" ? v*8 : v | b Megabytes a second = m/8
ping-to-frames-calculator | f One frame in ms = 1000/fps | *d Frames of delay = ping/f
server-tick-rate-calculator | *t Time between updates in ms = 1000/tick | i Interpolation delay in ms = t*interp
monitor-response-time-check | *t Time per refresh in ms = 1000/hz | b Response budget in ms = t*0.8
cloud-gaming-data-calculator | *g Data an hour in GB = mbps*3600/8/1000 | d Data a day in GB = g*hours | m Data a month in GB = d*days
controller-battery-life-calculator | *l Battery life in hours = mah*0.85/draw | d Days for each charge = l/hours
elo-rating-calculator | *e Your win chance = 1/(1+10^((b-a)/400)) | s Points scored = res=="Win" ? 1 : res=="Loss" ? 0 : 0.5 | c Rating change = k*(s-e) | n New rating = a+c
rank-up-games-calculator | *n Net points for each game = gain*wr/100-loss*(1-wr/100) | g Games needed = ceil(need/n)
item-upgrade-cost-calculator | *a Average tries for each level = 1/(p/100) | t Tries in all = a*levels | c Average cost = t*cost
dps-calculator | *d Average damage for each hit = dmg*(1+crit/100*(mult-1)) | s Damage a second = d*rate | m Damage a minute = s*60
time-to-kill-calculator | *n Shots needed = ceil(hp/dmg) | g Time between shots in ms = 60000/rpm | t Time to kill in ms = (n-1)*g
gaming-data-usage-calculator | *d Data a day in MB = mb*hours | m Data a month in GB = d*days/1000
backlog-cost-calculator | *c Money in games not played = count*price | m Months to finish = count/pace | y Years to finish = m/12
game-bundle-savings-calculator | *t Bought one by one = p1+p2+p3+p4 | s You save = t-bundle | d Discount in % = s/t*100
subscription-break-even-calculator | *s Subscription in all = monthly*months | b Buying the games = games*price | d Difference = abs(b-s)
pixel-scaling-checker | a Width fits this many times = sw/gw | b Height fits this many times = sh/gh | *s Exact scale = min(a,b) | n Largest whole scale = floor(s)
speedrun-pace-calculator | a Your time at this split in seconds = secs(now) | b Best time at this split in seconds = secs(pbsplit) | d Behind the best time in seconds = a-b
frame-advantage-calculator | *a Frame advantage = stun-(recovery+active-hit)
stacked-chance-calculator | n Chance that none happens = (1-a/100)*(1-b/100)*(1-c/100)*(1-d/100) | *r Chance that at least one happens in % = (1-n)*100
armor-effective-hp-calculator | *r Damage taken away in % = armor/(armor+k)*100 | e Effective health = hp*(1+armor/k)
cooldown-reduction-calculator | *c New cooldown in seconds = mode=="Ability haste" ? base*100/(100+v) : base*(1-v/100) | r Cut in % = (1-c/base)*100
farm-rate-calculator | *p Per minute = cs/min | t At 10 minutes = p*10 | g Gold a minute = p*gold
win-streak-probability-calculator | *c Chance of the whole streak in % = (p/100)^n*100
energy-refill-timer | e Energy missing = max-cur | m Minutes until full = e*mins | *h Energy an hour = 60/mins
event-reward-planner | *a From logging in = days*daily | b Bonuses = floor(days/every) | t Total by the end = a+b*bonus
handheld-power-bank-calculator | *e Energy in the power bank in Wh = mah*3.7/1000 | u Energy you can use in Wh = e*eff/100 | h Extra hours = u/watts
cost-per-frame-calculator | *a Card A for each frame = p1/f1 | b Card B for each frame = p2/f2
lifetime-playtime-calculator | *y Hours a year = h*365 | t Hours in all = y*years | d Full days = t/24
fps-frame-time-calculator | *f Frame time in ms = mode=="FPS to frame time (ms)" ? 1000/value : value | s Frames a second = 1000/f
screen-ppi-calculator | p Pixels from corner to corner = sqrt(w^2+h^2) | *n Pixels for each inch = p/d
game-resolution-scale-calculator | a Width drawn = w*s/100 | b Height drawn = h*s/100 | *l Work compared with full size in % = (s/100)^2*100
mouse-sensitivity-calculator | *e eDPI = dpi*sens
gaming-pc-power-calculator | *p Peak load in W = cpu+gpu+other | h With headroom in W = p*(1+margin/100)
gaming-electricity-cost-calculator | *e Energy a day in kWh = watts*hours/1000 | m Cost a month = e*30*rate | y Cost a year = e*365*rate
game-recording-size-calculator | *g File size in GB = mbps*min*60/8/1000 | h For an hour in GB = mbps*3600/8/1000 | n Hours that fit = drive/h
game-sale-savings-calculator | s You save = price*off/100 | *p Sale price = price-s | h Cost for an hour = p/hours
virtual-currency-value-calculator | *a Pack A for 100 = p1/u1*100 | b Pack B for 100 = p2/u2*100
xp-grind-time-calculator | *x XP still needed = tgt-cur | h Hours needed = x/rate | d Days at your pace = ceil(h/day)
kd-ratio-calculator | *r Kills for each death = k/d | a KDA = (k+a)/d
win-rate-calculator | *n Games played = w+l | r Win rate in % = w/n*100
drop-rate-probability-calculator | m Chance to miss every time = (1-p/100)^n | *c Chance of at least one in % = (1-m)*100 | e Average tries = 100/p
pull-cost-calculator | q Chance to miss up to the guarantee = (1-p/100)^pity | *e Average pulls = (1-q)/(p/100) | c Average cost = e*cost
gaming-budget-planner | *m Per month = subs+games*price+hw/12+iap | y Per year = m*12
game-ssd-capacity-calculator | f Space after formatting in GB = cap*1000*0.931 | u Space for games in GB = f*(1-reserve/100) | *n Games that fit = floor(u/avg)
average-calculator | s Sum = sum(nums(numbers)) | n How many = count(nums(numbers)) | *m Mean = s/n | d Median, the middle value in order = median(nums(numbers))
standard-deviation-calculator | m Mean = mean(nums(numbers)) | q Squares of the distances added up = sum(nums(numbers).map(x=>(x-m)^2)) | n How many = count(nums(numbers)) | v Sample variance = q/(n-1) | *s Sample standard deviation = sqrt(v) | p Population standard deviation = sqrt(q/n)
percentage-change-calculator | *d Change = to-from | p Change in % = d/abs(from)*100
ratio-calculator | *r First divided by second = a/b
gcf-lcm-calculator | *g Greatest common factor = gcfAll(nums(numbers)) | l Least common multiple = lcmAll(nums(numbers))
lcm-calculator | *l Least common multiple = lcmAll(nums(numbers))
gcf-calculator | *g Greatest common factor = gcfAll(nums(numbers))
quadratic-equation-solver | *D Discriminant = b^2-4*a*c | p First root = (-b+sqrt(D))/(2*a) | q Second root = (-b-sqrt(D))/(2*a)
pythagorean-calculator | *c Missing side = solveFor=="Leg (b)" ? sqrt(side2^2-side1^2) : sqrt(side1^2+side2^2)
triangle-area-calculator | s Half of the way round = method=="Base & Height" ? 0 : (v1+v2+v3)/2 | *A Area = method=="Base & Height" ? v1*v2/2 : sqrt(s*(s-v1)*(s-v2)*(s-v3))
circle-calculator | *r Radius = known=="Diameter" ? value/2 : known=="Circumference" ? value/(2*PI) : known=="Area" ? sqrt(value/PI) : value | d Diameter = 2*r | c Circumference = 2*PI*r | a Area = PI*r^2
volume-calculator | *V Volume = shape=="Cube" ? d1^3 : shape=="Box" ? d1*d2*d3 : shape=="Sphere" ? 4/3*PI*d1^3 : shape=="Cylinder" ? PI*d1^2*d2 : PI*d1^2*d2/3
surface-area-calculator | *S Surface area = shape=="Cube" ? 6*d1^2 : shape=="Box" ? 2*(d1*d2+d1*d3+d2*d3) : shape=="Sphere" ? 4*PI*d1^2 : shape=="Cylinder" ? 2*PI*d1*(d1+d2) : PI*d1*(d1+sqrt(d1^2+d2^2))
area-calculator | *A Area = shape=="Square" ? d1^2 : shape=="Rectangle" ? d1*d2 : shape=="Trapezoid" ? (d1+d2)/2*d3 : shape=="Parallelogram" ? d1*d2 : PI*d1*d2
exponent-calculator | *r Result = exponentBase^exponent
root-calculator | *r Result = value^(1/degree)
factorial-calculator | *f Result = fact(n)
slope-calculator | u Rise = y2-y1 | v Run = x2-x1 | *m Slope = u/v | b Where it meets the y-axis = y1-m*x1 | d Distance = sqrt(u^2+v^2)
number-sequence-calculator | l Last term = type=="Geometric" ? first*diff^(terms-1) : first+(terms-1)*diff | *s Sum = type=="Geometric" ? first*(diff^terms-1)/(diff-1) : terms*(first+l)/2
percent-error-calculator | *d Difference = abs(experimental-theoretical) | e Error in % = d/abs(theoretical)*100
half-life-calculator | n Half-lives that passed = elapsed/halfLife | *r What is left = initial*0.5^n
sample-size-calculator | z z-score for the confidence = confidence=="99" ? 2.576 : confidence=="95" ? 1.96 : 1.645 | a Size for a very large group = z^2*proportion/100*(1-proportion/100)/(margin/100)^2 | *n Size for your group = population>0 ? ceil(a/(1+(a-1)/population)) : ceil(a)
z-score-calculator | d Distance from the mean = value-mean | *z z-score = d/sd
distance-calculator | *d Distance = sqrt((x2-x1)^2+(y2-y1)^2+(z2-z1)^2)
right-triangle-calculator | *c Longest side = b>0 ? sqrt(a^2+b^2) : a/sind(angleA)
long-division-calculator | *q Whole times it fits = floor(dividend/divisor) | r Left over = dividend-q*divisor
p-value-calculator | t Share beyond the z-score = 1-ncdf(abs(z)) | *p p-value = testType=="One-tailed" ? t : 2*t
common-factor-calculator | *g Greatest common factor = gcd(a,b)
meeting-cost-calculator | h Hours of everyone together = people*minutes/60 | *c Cost of the meeting = h*rate | m Cost a minute = c/minutes | y Cost a year = c*perWeek*52
task-estimate-calculator | *e Expected time = (best+4*likely+worst)/6 | s Standard deviation = (worst-best)/6 | t Safe estimate = e+2*s
ice-score-calculator | *s ICE score = impact*confidence*ease
weekly-time-budget-calculator | *c Hours already used = sleep*7+work+commute+chores+other | f Free hours a week = 168-c | d Free hours a day = f/7
sprint-capacity-calculator | *p Days people are there = members*days-off | r Hours in all = p*hours | c Sprint capacity = r*focus/100
email-time-cost-calculator | *d Hours a day = emails*minutes/60 | y Hours a year = d*days
time-value-calculator | *v Value of an hour = income/(hours*weeks) | t Value of the time for the task = v*task | d Difference = abs(t-price)
focus-hours-calculator | m Meetings and admin = meetings+admin | f Focus hours a day = day-m-breaks/60 | *s Share of the day in % = f/day*100
project-progress-forecaster | *p Progress in % = done/total*100 | l Tasks left = total-done
tyre-pressure-temperature-calculator | k One unit in psi = u=="bar" ? 14.5038 : u=="kPa" ? 0.145038 : 1 | f Pressure when filled in psi = p*k | *n Pressure now in psi = (f+14.696)*(b+273.15)/(a+273.15)-14.696
ev-vs-petrol-cost-calculator | d Kilometres in a year = km*12 | *a Petrol car for each km = f/m+s/d | b Electric car for each km = r/e | y Saved each year = (a-b)*d | t Years to win back the extra price = x/y
petrol-vs-diesel-calculator | *u Petrol for each km = p/a | v Diesel for each km = d/b | y Saved each year = (u-v)*km*12 | t Years to win back the extra price = x/y
cng-vs-petrol-calculator | *u Petrol for each km = p/a | v CNG for each km = d/b | y Saved each year = (u-v)*km*12 | t Years to win back the price of the kit = x/y
time-saved-by-speeding-calculator | s Minutes at the speed allowed = km/a*60 | f Minutes at the higher speed = km/b*60 | d Minutes saved = s-f
website-revenue-calculator | n Page views = v*p | a From ads = n/1000*r | s From sales = v*c/100*o | t Income in a month = a+s | *l Left in a month = t-x
content-cost-calculator | *a Cost of one article = h*r+x | m Cost in a month = a*n | b One article brings in a month = v*y | t Months until it pays for itself = a/b
break-even-roas-calculator | m Left from an order before ads = p-c-x | *r Break-even ROAS = p/m
max-cpc-calculator | b Break-even cost per click = v*r/100 | *c Highest cost per click = b*(1-k/100)
ad-spend-pacing-calculator | a Spent for each day so far = s/d | *e Spend by the end of the month = a*n | g Left to spend = b-s | f Spend a day from now on = g/(n-d)
follower-growth-calculator | n New followers = b-a | *p Growth in % = n/a*100 | q New followers a day = n/d
cost-per-engagement-calculator | *n Engagements = l+m+s+v | a Cost of one engagement = c/n
email-campaign-calculator | n Emails that arrived = s-b | *k Click rate in % = c/n*100 | q Open rate in % = o/n*100
youtube-super-chat-calculator | t Viewers pay = a+m*c | f App store fees = t*p/100*0.3 | *y You keep in a month = (t-f)*0.7
`;
const parseLine = (line) => { const [id, ...steps] = line.split(" | "); return [id.trim(), steps.map((s) => { const m = s.match(/^(\*?)(\w+) (.+?) = (.+)$/s); if (!m) throw new Error(`Step not understood: ${s}`); return { k: m[2], l: m[3], x: m[4], main: !!m[1] }; })]; };
export const OLDER = Object.fromEntries(TEXT.trim().split("\n").map(parseLine));

// Calculators with a screen of their own. Their fields are read from the page in the order they stand: address | letter Name;
// letter Name; … | steps. "-" skips a field, and `on` holds the words of the buttons that are pressed.
const SCREENS = `
percentage-calculator | a First number; b Second number | *r Answer = on=="X% of Y" ? a/100*b : on=="X is what % of Y" ? a/b*100 : on=="Change from X to Y" ? (b-a)/abs(a)*100 : on=="Y plus X%" ? b*(1+a/100) : b*(1-a/100)
emi-calculator | P Loan amount; r Interest rate a year (%); t Loan term | n Months = on=="Years" ? t*12 : t | i Rate a month = r/12/100 | *m Monthly EMI = pmt(P,i,n) | a Total payment = m*n | c Total interest = a-P
bmi-calculator | w Weight (kg); h Height (cm) | m Height in metres = h/100 | *b BMI = w/m^2
discount-calculator | p Price; d Discount (%); x Extra discount (%) | a Price after the discount = p*(1-d/100) | *f You pay = a*(1-x/100) | s You save = p-f
tip-calculator | b Bill; t Tip (%); n People | *a Tip = b*t/100 | f Total = b+a | e Each person pays = f/n
simple-interest | P Principal; r Rate a year (%); t Time; u Unit | y Time in years = u=="Months" ? t/12 : u=="Days" ? t/365 : t | *i Interest = P*r*y/100 | f Total = P+i
unit-price-calculator | p Price of A; q Amount in A; r Price of B; v Amount in B | *a Item A for each unit = p/q | b Item B for each unit = r/v
heat-index-calculator | T Air temperature (°F); R Humidity (%) | *H Feels like in °F = -42.379+2.04901523*T+10.14333127*R-0.22475541*T*R-0.00683783*T^2-0.05481717*R^2+0.00122874*T^2*R+0.00085282*T*R^2-0.00000199*T^2*R^2 | c In °C = (H-32)*5/9
wind-chill-calculator | T Air temperature (°F); v Wind (mph) | p Wind raised to 0.16 = v^0.16 | *w Feels like in °F = 35.74+0.6215*T-35.75*p+0.4275*T*p | c In °C = (w-32)*5/9
commute-cost-calculator | m Distance both ways or one way; c Cost for each unit; d Days a week | *a Cost a day = 2*m*c | w Cost a week = a*d | y Cost a year = w*52
binge-watch-time-calculator | n Episodes; m Minutes for each; d Hours or episodes a day | *h Hours in all = n*m/60 | q Days to finish = h/d
screen-time-calculator | h Hours a day; m And minutes | d Hours a day in all = h+m/60 | *w Hours a week = d*7 | y Hours a year = d*365
concrete-calculator | l Length (m); w Width (m); d Thickness (cm) | *v Volume in m³ = l*w*d/100 | y Cubic yards = v*1.30795
mulch-calculator | a Area (sq ft); d Depth (inches) | f Cubic feet = a*d/12 | *y Cubic yards = f/27 | b Bags of 2 cubic feet = ceil(f/2)
candle-burn-time-calculator | h Candle height (inches); r Burned in an hour (inches) | *t Hours in all = h/r | d Days at 2 hours a day = t/2
firewood-calculator | h Hours a day; d Days a week; w Weeks | *t Hours in all = h*d*w
loan-calculator | P Loan amount; y Years; m More months; r Interest rate a year (%) | n Payments = y*12+m | i Rate a month = r/12/100 | *p Monthly payment = pmt(P,i,n) | t Total of all payments = p*n | c Total interest = t-P
personal-loan-calculator | P Loan amount; y Years; m More months; r Interest rate a year (%) | n Payments = y*12+m | i Rate a month = r/12/100 | *p Monthly payment = pmt(P,i,n) | t Total of all payments = p*n | c Total interest = t-P
business-loan-calculator | P Loan amount; y Years; m More months; r Interest rate a year (%) | n Payments = y*12+m | i Rate a month = r/12/100 | *p Monthly payment = pmt(P,i,n) | t Total of all payments = p*n | c Total interest = t-P
boat-loan-calculator | P Loan amount; y Years; m More months; r Interest rate a year (%) | n Payments = y*12+m | i Rate a month = r/12/100 | *p Monthly payment = pmt(P,i,n) | t Total of all payments = p*n | c Total interest = t-P
home-equity-loan-calculator | P Loan amount; y Years; m More months; r Interest rate a year (%) | n Payments = y*12+m | i Rate a month = r/12/100 | *p Monthly payment = pmt(P,i,n) | t Total of all payments = p*n | c Total interest = t-P
auto-loan-calculator | v Vehicle price; d Down payment; t Trade-in value; s Sales tax (%); f Fees; r Interest rate a year (%); n Months | x Sales tax = (v-d)*s/100 | a Amount financed = v-d-t+f+x | *m Monthly payment = pmt(a,r/1200,n) | c Total interest = m*n-a
mortgage-calculator | h Home price; d Down payment (%); y Years; r Interest rate a year (%) | a Loan = h*(1-d/100) | n Payments = y*12 | i Rate a month = r/12/100 | *m Monthly payment = pmt(a,i,n)
bmr-calculator | s Sex; a Age; w Weight (kg); h Height (cm) | b Weight, height and age together = 10*w+6.25*h-5*a | *m Calories a day at rest = s=="Male" ? b+5 : b-161
ideal-weight-calculator | s Sex; h Height (cm) | i Inches over 5 feet = h/2.54-60 | *w Ideal weight in kg = s=="Male" ? 50+2.3*i : 45.5+2.3*i
water-intake-calculator | w Weight (kg); m Minutes of exercise | *l Litres a day = w*0.033+m/30*0.35
macro-calculator | c Calories a day; - | *f Fat in grams, at 9 calories each = c*0.3/9
pace-calculator | d Distance (km); h Hours; m Minutes; s Seconds | t Time in minutes = h*60+m+s/60 | p Minutes for each km = t/d | *v Speed in km/h = d/(t/60)
one-rep-max-calculator | w Weight lifted (kg); r Times lifted | *m One-rep max in kg = w*(1+r/30)
fat-intake-calculator | c Calories a day; p From fat (%) | k Calories from fat = c*p/100 | *g Grams of fat = k/9
target-heart-rate-calculator | a Age | *m Highest heart rate = 220-a | l Moderate, from = m*0.5 | u Moderate, to = m*0.7 | v Vigorous, to = m*0.85
lean-body-mass-calculator | s Sex; w Weight (kg); h Height (cm) | *l Lean mass in kg = s=="Male" ? 0.407*w+0.267*h-19.2 : 0.252*w+0.473*h-48.3 | f Fat mass in kg = w-l
body-surface-area-calculator | w Weight (kg); h Height (cm) | *a Area in m² = sqrt(w*h/3600)
overweight-calculator | w Weight (kg); h Height (cm) | *b BMI = w/(h/100)^2 | t Highest healthy weight in kg = 24.9*(h/100)^2
vo2-max-calculator | - ; a Age; r Resting heart rate | m Highest heart rate = 220-a | *v VO₂ max = 15.3*m/r
bmi-prime-calculator | w Weight (kg); h Height (cm) | b BMI = w/(h/100)^2 | *p BMI prime = b/25
waist-to-hip-ratio-calculator | -; w Waist (cm); h Hips (cm) | *r Waist to hip = w/h
waist-to-height-ratio-calculator | w Waist (cm); h Height (cm) | *r Waist to height = w/h
ponderal-index-calculator | w Weight (kg); h Height (cm) | *p Ponderal index = w/(h/100)^3
calorie-deficit-calculator | m Calories to stay the same; l Loss each week (kg) | d Calories less each day = l*7700/7 | *t Calories a day = m-d
smoking-pack-years-calculator | c Cigarettes a day; y Years | *p Pack-years = c/20*y
alcohol-units-calculator | v Drink (ml); a Strength (% ABV); n Drinks | *u Units = v*a/1000*n
protein-per-meal-calculator | p Protein a day (g); n Meals | *m Protein in each meal in g = p/n
caffeine-intake-calculator | c Caffeine in one drink (mg); n Drinks | *t Caffeine in all in mg = c*n
class-attendance-calculator | t Classes held; a Classes attended; g Goal (%) | *p Attendance in % = a/t*100 | n Classes to attend in a row = p>=g ? 0 : ceil((g/100*t-a)/(1-g/100))
class-rank-percentile-calculator | r Your rank; n Students | b Students below you or level = n-r+1 | *p Percentile = b/n*100
test-score-percentage-calculator | c Correct answers; n Questions | *p Score in % = c/n*100
exam-time-per-question-calculator | t Minutes; n Questions; r Kept for checking | u Minutes for the questions = t-r | *q Minutes for each = u/n
lecture-note-taking-speed-calculator | s Words a minute spoken; w Words a minute you write | *p Written down in % = w/s*100 | m Words missed a minute = s-w
exam-difficulty-index-calculator | c Students who were right; n Students | *p Difficulty index = c/n
homework-time-estimator | n Assignments; m Minutes for each; d Days | t Minutes in all = n*m | *p Minutes a day = t/d
essay-typing-time-estimator | w Words; s Words a minute | *m Minutes = w/s
flashcard-daily-goal-calculator | n Cards; d Days left; r Days kept for review | t Days for new cards = d-r | *c Cards a day = ceil(n/t)
credit-hour-study-time-calculator | c Credit hours; h Study hours for each | *s Study hours a week = c*h | t With class time = s+c
combination-calculator | n Items to choose from; r Items chosen | o Orders of the chosen items = fact(r) | a Ways when order matters = perm(n,r) | *c Ways to choose = a/o
permutation-calculator | n Items to choose from; r Items chosen | a All orders of every item = fact(n) | b Orders of the items left out = fact(n-r) | *p Ways to arrange = a/b
coin-flip-probability-calculator | n Flips; h Heads; p Chance of heads | w Ways to get those heads = comb(n,h) | *c Chance in % = w*p^h*(1-p)^(n-h)*100
relative-risk-calculator | a Exposed, with the outcome; b Exposed, in all; c Not exposed, with the outcome; d Not exposed, in all | p Risk when exposed = a/b | q Risk when not exposed = c/d | *r Relative risk = p/q
p-hat-calculator | x Successes; n Sample size | *p Sample proportion = x/n | q The rest = 1-p | s Standard error = sqrt(p*q/n)
bayes-theorem-calculator | a How common A is (%); b Found when A is true (%); c Found when A is false (%) | t Found and true = a/100*b/100 | f Found but false = (1-a/100)*c/100 | *p Chance that A is true in % = t/(t+f)*100
chebyshev-theorem-calculator | m Mean; s Standard deviation; -; l Lower end; u Upper end | *k Standard deviations from the mean = min(m-l,u-m)/s | p At least this share in % = (1-1/k^2)*100
probability-calculator | a Chance of A; b Chance of B | c Both = a*b | *e A or B in % = (a+b-c)*100
ev-charging-time-calculator | c Battery (kWh); a Charge now (%); b Charge to (%) | *e Energy to add in kWh = c*(b-a)/100
travel-time-calculator | d Distance; -; s Speed | *h Hours = d/s
`;
export const SCREEN = Object.fromEntries(SCREENS.trim().split("\n").map((line) => {
  const [id, fields, ...steps] = line.split(" | ");
  return [id, { fields: fields.split(";").map((f) => { const m = f.trim().match(/^(\w+) (.+)$/); return m ? { k: m[1], l: m[2] } : null; }), steps: parseLine([id, ...steps].join(" | "))[1] }];
}));
