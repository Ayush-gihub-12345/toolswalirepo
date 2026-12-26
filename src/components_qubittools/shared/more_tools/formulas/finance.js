// The finance calculators: their fields and how each answer is worked out. FormulaTool.jsx draws the form and the result.
export default {
  "compound-interest-calculator": {
    ...{"name":"Compound interest calculator","inputs":[{"id":"principal","label":"Initial amount","type":"number","placeholder":"10000","required":true,"suffix":"$"},{"id":"monthly","label":"Monthly contribution","type":"number","placeholder":"200","required":false,"suffix":"$"},{"id":"rate","label":"Annual interest rate (%)","type":"number","placeholder":"7","required":true,"suffix":"%"},{"id":"years","label":"Years","type":"number","placeholder":"10","required":true,"suffix":"yr"},{"id":"frequency","label":"Compounding","type":"select","required":true,"options":["Annually","Quarterly","Monthly","Daily"]}],"output":{"type":"line-chart","chartSeries":[{"key":"Balance","label":"Balance"}],"summary":"After the period your balance grows to **{FutureValue}** — you invested **{TotalInvested}** and earned **{InterestEarned}** in compound interest."},"stacked":true},
    calc(inputs) {
      const P = Number(inputs.principal)||0; const pmt = Number(inputs.monthly)||0; const rate = (Number(inputs.rate)||0)/100; const years = Number(inputs.years)||0; const freqMap = { 'Annually':1, 'Quarterly':4, 'Monthly':12, 'Daily':365 }; const f = freqMap[inputs.frequency] || 12; if (years<=0) return { 'Error': 'Enter a number of years.' }; const monthlyRate = Math.pow(1+rate/f, f/12)-1; const months = years*12; const series = []; let bal = P; for (let m=0;m<=months;m++){ if (m>0) bal = bal*(1+monthlyRate)+pmt; if (m%12===0 || m===months) series.push({ x: 'Yr '+(m/12), Balance: Math.round(bal) }); } const total = series[series.length-1].Balance; const invested = P+pmt*months; return { 'Future Value': '$'+total.toFixed(2), 'Total Invested': '$'+invested.toFixed(2), 'Interest Earned': '$'+(total-invested).toFixed(2), series };
    },
  },
  "investment-calculator": {
    ...{"name":"Investment calculator","inputs":[{"id":"initial","label":"Starting amount","type":"number","placeholder":"5000","required":true,"suffix":"$"},{"id":"monthly","label":"Monthly contribution","type":"number","placeholder":"500","required":false,"suffix":"$"},{"id":"rate","label":"Expected annual return (%)","type":"number","placeholder":"8","required":true,"suffix":"%"},{"id":"years","label":"Years invested","type":"number","placeholder":"20","required":true,"suffix":"yr"}],"output":{"type":"pie-chart","summary":"Your investment could grow to **{FutureValue}** — **{GrowthMultiple}** your total contributions of **{TotalContributed}**."}},
    calc(inputs) {
      const P = Number(inputs.initial)||0; const pmt = Number(inputs.monthly)||0; const r = (Number(inputs.rate)||0)/100/12; const n = (Number(inputs.years)||0)*12; if (n<=0) return { 'Error': 'Enter the number of years.' }; const fvP = P*Math.pow(1+r, n); const fvC = r===0 ? pmt*n : pmt*((Math.pow(1+r, n)-1)/r); const total = fvP+fvC; const invested = P+pmt*n; const growth = total-invested; return { 'Future Value': '$'+total.toFixed(2), 'Total Contributed': '$'+invested.toFixed(2), 'Total Growth': '$'+growth.toFixed(2), 'Growth Multiple': (invested>0 ? (total/invested).toFixed(2) : '0') + 'x', breakdown: [{ name: 'Contributions', value: invested }, { name: 'Growth', value: Math.max(growth, 0) }] };
    },
  },
  "inflation-calculator": {
    ...{"name":"Inflation calculator","inputs":[{"id":"amount","label":"Amount","type":"number","placeholder":"10000","required":true,"suffix":"$"},{"id":"rate","label":"Annual inflation rate (%)","type":"number","placeholder":"3","required":true,"suffix":"%"},{"id":"years","label":"Years","type":"number","placeholder":"10","required":true,"suffix":"yr"}],"output":{"type":"line-chart","chartSeries":[{"key":"Purchasing Power","label":"Purchasing Power"}],"summary":"At that inflation rate, prices rise **{TotalPriceIncrease}** over the period — you would need **{EquivalentAmountNeededinFuture}** to buy what the amount buys today."}},
    calc(inputs) {
      const amt = Number(inputs.amount)||0; const r = (Number(inputs.rate)||0)/100; const t = Number(inputs.years)||0; if (t<=0) return { 'Error': 'Enter a number of years.' }; const series = []; for (let y=0;y<=t;y++){ series.push({ x: 'Yr '+y, 'Purchasing Power': Math.round(amt/Math.pow(1+r,y)) }); } const factor = Math.pow(1+r, t); return { 'Equivalent Amount Needed in Future': '$'+(amt*factor).toFixed(2), 'Future Purchasing Power of Amount': '$'+(amt/factor).toFixed(2), 'Total Price Increase': ((factor-1)*100).toFixed(1)+'%', series };
    },
  },
  "cagr-calculator": {
    ...{"name":"CAGR calculator","inputs":[{"id":"start","label":"Beginning value","type":"number","placeholder":"10000","required":true,"suffix":"$"},{"id":"end","label":"Ending value","type":"number","placeholder":"25000","required":true,"suffix":"$"},{"id":"years","label":"Years","type":"number","placeholder":"5","required":true,"suffix":"yr"}],"output":{"type":"key-value","summary":"The value grew at a compound annual growth rate of **{CAGR}** — **{TotalGrowth}** total over the period."}},
    calc(inputs) {
      const s = Number(inputs.start)||0; const e = Number(inputs.end)||0; const t = Number(inputs.years)||0; if (s<=0||e<=0||t<=0) return { 'Error': 'All values must be positive.' }; const cagr = (Math.pow(e/s, 1/t)-1)*100; return { 'CAGR': cagr.toFixed(2)+'%', 'Total Growth': ((e/s-1)*100).toFixed(2)+'%', 'Growth Multiple': (e/s).toFixed(2)+'x' };
    },
  },
  "salary-calculator": {
    ...{"name":"Salary calculator","inputs":[{"id":"amount","label":"Pay amount","type":"number","placeholder":"75000","required":true,"suffix":"$"},{"id":"period","label":"Amount is per","type":"select","required":true,"options":["Year","Month","Week","Hour"]},{"id":"hours","label":"Hours per week","type":"number","placeholder":"40","required":true,"suffix":"h"}],"output":{"type":"table","summary":"That pay equals **{Annual}** per year, or **{Hourly}** per hour."}},
    calc(inputs) {
      const amt = Number(inputs.amount)||0; const hours = Number(inputs.hours)||40; if (amt<=0||hours<=0) return { 'Error': 'Enter a pay amount and weekly hours.' }; const weeksPerYear = 52; let annual = 0; if (inputs.period==='Year') annual = amt; else if (inputs.period==='Month') annual = amt*12; else if (inputs.period==='Week') annual = amt*weeksPerYear; else annual = amt*hours*weeksPerYear; const monthly = annual/12; const weekly = annual/weeksPerYear; const hourly = annual/(hours*weeksPerYear); return { 'Annual': '$'+annual.toFixed(2), 'Hourly': '$'+hourly.toFixed(2), table: { columns: [{ key: 'period', label: 'Period' }, { key: 'amount', label: 'Amount' }], rows: [ { period: 'Annual', amount: '$'+annual.toFixed(2) }, { period: 'Monthly', amount: '$'+monthly.toFixed(2) }, { period: 'Weekly', amount: '$'+weekly.toFixed(2) }, { period: 'Daily (5-day week)', amount: '$'+(weekly/5).toFixed(2) }, { period: 'Hourly', amount: '$'+hourly.toFixed(2) } ] } };
    },
  },
  "sales-tax-calculator": {
    ...{"name":"Sales tax calculator","inputs":[{"id":"amount","label":"Amount","type":"number","placeholder":"100","required":true,"suffix":"$"},{"id":"rate","label":"Tax rate (%)","type":"number","placeholder":"8.25","required":true,"suffix":"%"},{"id":"mode","label":"Amount is","type":"select","required":true,"options":["Before tax (add tax)","After tax (remove tax)"]}],"output":{"type":"key-value","summary":"With tax the total is **{TotalWithTax}** (tax portion **{Tax}**)."}},
    calc(inputs) {
      const amt = Number(inputs.amount)||0; const r = (Number(inputs.rate)||0)/100; if (amt<=0) return { 'Error': 'Enter an amount.' }; if (inputs.mode==='After tax (remove tax)') { const net = amt/(1+r); return { 'Price Before Tax': '$'+net.toFixed(2), 'Tax Portion': '$'+(amt-net).toFixed(2), 'Total (given)': '$'+amt.toFixed(2) }; } const tax = amt*r; return { 'Tax': '$'+tax.toFixed(2), 'Total With Tax': '$'+(amt+tax).toFixed(2), 'Price Before Tax': '$'+amt.toFixed(2) };
    },
  },
  "income-tax-calculator": {
    ...{"name":"Income tax calculator","inputs":[{"id":"income","label":"Annual taxable income","type":"number","placeholder":"75000","required":true,"suffix":"$"},{"id":"status","label":"Filing status","type":"select","required":true,"options":["Single","Married Filing Jointly"]}],"output":{"type":"table","summary":"Estimated federal tax is **{TotalTax}** — an effective rate of **{EffectiveTaxRate}** and a marginal rate of **{MarginalTaxRate}**, leaving **{After-TaxIncome}** after tax."}},
    calc(inputs) {
      const BRACKETS = { 'Single': [[0,0.10],[12400,0.12],[50400,0.22],[105700,0.24],[201775,0.32],[256225,0.35],[640600,0.37]], 'Married Filing Jointly': [[0,0.10],[24800,0.12],[100800,0.22],[211400,0.24],[403550,0.32],[512450,0.35],[768700,0.37]] }; const income = Number(inputs.income)||0; const brackets = BRACKETS[inputs.status] || BRACKETS['Single']; if (income<=0) return { 'Error': 'Enter your annual taxable income.' }; let tax = 0; let marginalRate = brackets[0][1]; const rows = []; for (let i=0;i<brackets.length;i++){ const [threshold, rate] = brackets[i]; const next = i+1<brackets.length ? brackets[i+1][0] : Infinity; if (income>threshold){ const taxedAmount = Math.min(income, next) - threshold; const taxForBracket = taxedAmount*rate; tax += taxForBracket; marginalRate = rate; rows.push({ bracket: (rate*100).toFixed(0)+'%', range: threshold.toLocaleString()+' - '+(next===Infinity?'+':next.toLocaleString()), taxed: '$'+taxedAmount.toFixed(2), tax: '$'+taxForBracket.toFixed(2) }); } } const afterTax = income-tax; return { 'Total Tax': '$'+tax.toFixed(2), 'Effective Tax Rate': (tax/income*100).toFixed(2)+'%', 'Marginal Tax Rate': (marginalRate*100).toFixed(0)+'%', 'After-Tax Income': '$'+afterTax.toFixed(2), table: { columns: [{ key: 'bracket', label: 'Rate' }, { key: 'range', label: 'Income Range' }, { key: 'taxed', label: 'Taxed at This Rate' }, { key: 'tax', label: 'Tax Owed' }], rows } };
    },
  },
  "savings-goal-calculator": {
    ...{"name":"Savings goal calculator","inputs":[{"id":"goal","label":"Savings goal","type":"number","placeholder":"30000","required":true,"suffix":"$"},{"id":"current","label":"Current savings","type":"number","placeholder":"5000","required":false,"suffix":"$"},{"id":"years","label":"Time to goal (years)","type":"number","placeholder":"3","required":true,"suffix":"yr"},{"id":"rate","label":"Interest rate (% per year)","type":"number","placeholder":"4","required":false,"suffix":"%"}],"output":{"type":"key-value","summary":"Save **{MonthlySavingsNeeded}** per month to reach **{Goal}** in {Months} months."}},
    calc(inputs) {
      const goal = Number(inputs.goal)||0; const cur = Number(inputs.current)||0; const n = (Number(inputs.years)||0)*12; const r = (Number(inputs.rate)||0)/100/12; if (goal<=0||n<=0) return { 'Error': 'Enter a goal and timeline.' }; const futureCurrent = cur*Math.pow(1+r,n); const remaining = Math.max(goal-futureCurrent, 0); const pmt = remaining===0 ? 0 : (r===0 ? remaining/n : remaining*r/(Math.pow(1+r,n)-1)); return { 'Monthly Savings Needed': '$'+pmt.toFixed(2), 'Goal': '$'+goal.toFixed(2), 'Growth of Current Savings': '$'+futureCurrent.toFixed(2), 'Months': String(n) };
    },
  },
  "debt-payoff-calculator": {
    ...{"name":"Debt payoff calculator","inputs":[{"id":"balance","label":"Current balance","type":"number","placeholder":"8000","required":true,"suffix":"$"},{"id":"rate","label":"Interest rate (APR %)","type":"number","placeholder":"22","required":true,"suffix":"%"},{"id":"payment","label":"Monthly payment","type":"number","placeholder":"300","required":true,"suffix":"$"}],"output":{"type":"table","summary":"At that payment you will be debt-free in **{MonthstoDebtFree}**, paying roughly **{TotalInterest}** in interest."}},
    calc(inputs) {
      const B = Number(inputs.balance)||0; const r = (Number(inputs.rate)||0)/1200; const pmt = Number(inputs.payment)||0; if (B<=0||pmt<=0) return { 'Error': 'Enter a balance and monthly payment.' }; if (pmt <= B*r) return { 'Error': 'Payment is too small — it does not even cover monthly interest of $'+(B*r).toFixed(2)+'.' }; const n = r===0 ? Math.ceil(B/pmt) : Math.ceil(-Math.log(1-B*r/pmt)/Math.log(1+r)); const rows = []; let balance = B; let month = 0; let yearInterest = 0; let yearPrincipal = 0; while (balance>0.01 && month<n){ month++; const interest = balance*r; let principal = pmt-interest; if (principal>balance) principal=balance; balance = Math.max(balance-principal,0); yearInterest += interest; yearPrincipal += principal; if (month%12===0 || balance<=0.01){ rows.push({ year: 'Year '+Math.ceil(month/12), interest: '$'+yearInterest.toFixed(2), principal: '$'+yearPrincipal.toFixed(2), balance: '$'+balance.toFixed(2) }); yearInterest=0; yearPrincipal=0; } } const totalInterest = Math.max(pmt*n-B,0); const yearsPart = Math.floor(n/12); return { 'Months to Debt Free': String(n) + (yearsPart>0 ? ' (~'+yearsPart+' yr '+(n%12)+' mo)' : ''), 'Total Interest': '$'+totalInterest.toFixed(2), 'Total Paid': '$'+(pmt*n).toFixed(2), table: { columns: [{ key: 'year', label: 'Year' }, { key: 'interest', label: 'Interest Paid' }, { key: 'principal', label: 'Principal Paid' }, { key: 'balance', label: 'Remaining Balance' }], rows } };
    },
  },
  "interest-calculator": {
    ...{"name":"Interest calculator","inputs":[{"id":"principal","label":"Principal","type":"number","placeholder":"5000","required":true,"suffix":"$"},{"id":"rate","label":"Annual rate (%)","type":"number","placeholder":"6","required":true,"suffix":"%"},{"id":"years","label":"Time (years)","type":"number","placeholder":"5","required":true,"suffix":"yr"},{"id":"type","label":"Interest type","type":"select","required":true,"options":["Simple","Compound"]},{"id":"frequency","label":"Compounding (if compound)","type":"select","options":["Annually","Quarterly","Monthly","Daily"]}],"output":{"type":"key-value","summary":"Total amount after the period is **{TotalAmount}**, with **{InterestEarned}** in interest."}},
    calc(inputs) {
      const P = Number(inputs.principal)||0; const r = (Number(inputs.rate)||0)/100; const t = Number(inputs.years)||0; if (P<=0||t<=0) return { 'Error': 'Enter principal and time.' }; if (inputs.type==='Compound') { const freqMap = {'Annually':1,'Quarterly':4,'Monthly':12,'Daily':365}; const f = freqMap[inputs.frequency]||12; const total = P*Math.pow(1+r/f, f*t); return { 'Total Amount': '$'+total.toFixed(2), 'Interest Earned': '$'+(total-P).toFixed(2), 'Type': 'Compound ('+(inputs.frequency||'Monthly')+')' }; } const interest = P*r*t; return { 'Total Amount': '$'+(P+interest).toFixed(2), 'Interest Earned': '$'+interest.toFixed(2), 'Type': 'Simple' };
    },
  },
  "payment-calculator": {
    ...{"name":"Payment calculator","inputs":[{"id":"amount","label":"Loan amount","type":"number","placeholder":"25000","required":true,"suffix":"$"},{"id":"rate","label":"Interest rate (% per year)","type":"number","placeholder":"7","required":true,"suffix":"%"},{"id":"years","label":"Term (years)","type":"number","placeholder":"5","required":true,"suffix":"yr"}],"output":{"type":"key-value","summary":"The fixed monthly payment is **{MonthlyPayment}**, totaling **{TotalPaid}** over the term."}},
    calc(inputs) {
      const P = Number(inputs.amount)||0; const r = (Number(inputs.rate)||0)/1200; const n = (Number(inputs.years)||0)*12; if (P<=0||n<=0) return { 'Error': 'Enter a loan amount and term.' }; const m = r===0 ? P/n : P*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1); return { 'Monthly Payment': '$'+m.toFixed(2), 'Total Paid': '$'+(m*n).toFixed(2), 'Total Interest': '$'+(m*n-P).toFixed(2) };
    },
  },
  "currency-calculator": {
    ...{"name":"Currency calculator","inputs":[{"id":"amount","label":"Amount","type":"number","placeholder":"100","required":true,"suffix":"$"},{"id":"rate","label":"Exchange rate (target per 1 source)","type":"number","placeholder":"0.92","required":true}],"output":{"type":"key-value","summary":"That converts to **{ConvertedAmount}** at the given rate."}},
    calc(inputs) {
      const amt = Number(inputs.amount)||0; const rate = Number(inputs.rate)||0; if (amt<=0||rate<=0) return { 'Error': 'Enter an amount and exchange rate.' }; return { 'Converted Amount': (amt*rate).toFixed(2), 'Rate Used': rate.toFixed(4) };
    },
  },
  "finance-calculator": {
    ...{"name":"Finance calculator","inputs":[{"id":"pv","label":"Present value","type":"number","placeholder":"10000","required":true,"suffix":"$"},{"id":"rate","label":"Rate per period (%)","type":"number","placeholder":"6","required":true,"suffix":"%"},{"id":"periods","label":"Number of periods","type":"number","placeholder":"10","required":true},{"id":"payment","label":"Recurring payment (optional)","type":"number","placeholder":"0","suffix":"$"}],"output":{"type":"key-value","summary":"The future value is **{FutureValue}**."}},
    calc(inputs) {
      const PV = Number(inputs.pv)||0; const r = (Number(inputs.rate)||0)/100; const n = Number(inputs.periods)||0; const pmt = Number(inputs.payment)||0; if (n<=0) return { 'Error': 'Enter the number of periods.' }; const fv = PV*Math.pow(1+r,n) + (r===0 ? pmt*n : pmt*((Math.pow(1+r,n)-1)/r)); return { 'Future Value': '$'+fv.toFixed(2) };
    },
  },
  "present-value-calculator": {
    ...{"name":"Present value calculator","inputs":[{"id":"fv","label":"Future value","type":"number","placeholder":"20000","required":true,"suffix":"$"},{"id":"rate","label":"Discount rate (%)","type":"number","placeholder":"6","required":true,"suffix":"%"},{"id":"periods","label":"Number of periods","type":"number","placeholder":"10","required":true}],"output":{"type":"key-value","summary":"The present value of that future amount is **{PresentValue}**."}},
    calc(inputs) {
      const FV = Number(inputs.fv)||0; const r = (Number(inputs.rate)||0)/100; const n = Number(inputs.periods)||0; if (n<=0) return { 'Error': 'Enter the number of periods.' }; const pv = FV/Math.pow(1+r,n); return { 'Present Value': '$'+pv.toFixed(2), 'Discount Applied': '$'+(FV-pv).toFixed(2) };
    },
  },
  "future-value-calculator": {
    ...{"name":"Future value calculator","inputs":[{"id":"pv","label":"Present value","type":"number","placeholder":"10000","required":true,"suffix":"$"},{"id":"payment","label":"Recurring payment (optional)","type":"number","placeholder":"0","suffix":"$"},{"id":"rate","label":"Rate per period (%)","type":"number","placeholder":"6","required":true,"suffix":"%"},{"id":"periods","label":"Number of periods","type":"number","placeholder":"10","required":true}],"output":{"type":"key-value","summary":"The future value is **{FutureValue}**."}},
    calc(inputs) {
      const PV = Number(inputs.pv)||0; const pmt = Number(inputs.payment)||0; const r = (Number(inputs.rate)||0)/100; const n = Number(inputs.periods)||0; if (n<=0) return { 'Error': 'Enter the number of periods.' }; const fv = PV*Math.pow(1+r,n) + (r===0 ? pmt*n : pmt*((Math.pow(1+r,n)-1)/r)); return { 'Future Value': '$'+fv.toFixed(2), 'Total Contributed': '$'+(PV+pmt*n).toFixed(2) };
    },
  },
  "payback-period-calculator": {
    ...{"name":"Payback period calculator","inputs":[{"id":"investment","label":"Initial investment","type":"number","placeholder":"50000","required":true,"suffix":"$"},{"id":"cashflow","label":"Annual cash flow","type":"number","placeholder":"12500","required":true,"suffix":"$"}],"output":{"type":"key-value","summary":"This investment pays for itself in **{PaybackPeriod}**."}},
    calc(inputs) {
      const inv = Number(inputs.investment)||0; const cf = Number(inputs.cashflow)||0; if (inv<=0||cf<=0) return { 'Error': 'Enter the investment and annual cash flow.' }; const years = inv/cf; return { 'Payback Period': years.toFixed(2)+' years', 'Payback in Months': (years*12).toFixed(1)+' months' };
    },
  },
  "irr-calculator": {
    ...{"name":"IRR calculator","inputs":[{"id":"investment","label":"Initial investment","type":"number","placeholder":"10000","required":true,"suffix":"$"},{"id":"cashflows","label":"Yearly cash flows (comma separated)","type":"text","placeholder":"3000, 3500, 4000, 4500","required":true}],"output":{"type":"key-value","summary":"The internal rate of return is **{IRR}**."}},
    calc(inputs) {
      const invest = Number(inputs.investment)||0; const flows = String(inputs.cashflows||'').split(',').map(s=>parseFloat(s.trim())).filter(v=>!isNaN(v)); if (invest<=0||flows.length===0) return { 'Error': 'Enter an investment amount and at least one cash flow.' }; function npv(rate){ let total=-invest; flows.forEach((cf,i)=>{ total += cf/Math.pow(1+rate, i+1); }); return total; } let low=-0.99, high=10, mid=0; for (let i=0;i<100;i++){ mid=(low+high)/2; const val=npv(mid); if (Math.abs(val)<0.5) break; if (val>0) low=mid; else high=mid; } return { 'IRR': (mid*100).toFixed(2)+'%', 'Number of Cash Flows': String(flows.length) };
    },
  },
  "apr-calculator": {
    ...{"name":"APR calculator","inputs":[{"id":"amount","label":"Loan amount","type":"number","placeholder":"20000","required":true,"suffix":"$"},{"id":"rate","label":"Nominal interest rate (%)","type":"number","placeholder":"7","required":true,"suffix":"%"},{"id":"fees","label":"Upfront fees","type":"number","placeholder":"500","suffix":"$"},{"id":"years","label":"Term (years)","type":"number","placeholder":"5","required":true,"suffix":"yr"}],"output":{"type":"key-value","summary":"While the nominal rate is **{NominalRate}**, the true APR after fees is **{EffectiveAPR}**."}},
    calc(inputs) {
      const P = Number(inputs.amount)||0; const nominal = (Number(inputs.rate)||0)/100; const fees = Number(inputs.fees)||0; const years = Number(inputs.years)||0; const n = years*12; if (P<=0||n<=0) return { 'Error': 'Enter loan amount and term.' }; const rMonthly = nominal/12; const payment = rMonthly===0 ? P/n : P*rMonthly*Math.pow(1+rMonthly,n)/(Math.pow(1+rMonthly,n)-1); const netProceeds = P-fees; function pvAt(rate){ if (rate===0) return payment*n; return payment*(1-Math.pow(1+rate,-n))/rate; } let low=0, high=1, mid=0; for (let i=0;i<100;i++){ mid=(low+high)/2; const val=pvAt(mid); if (Math.abs(val-netProceeds)<0.1) break; if (val>netProceeds) low=mid; else high=mid; } const apr = mid*12*100; return { 'Monthly Payment': '$'+payment.toFixed(2), 'Nominal Rate': (nominal*100).toFixed(2)+'%', 'Effective APR': apr.toFixed(2)+'%' };
    },
  },
  "roi-calculator": {
    ...{"name":"ROI calculator","inputs":[{"id":"invested","label":"Amount invested","type":"number","placeholder":"10000","required":true,"suffix":"$"},{"id":"returned","label":"Final value","type":"number","placeholder":"14500","required":true,"suffix":"$"},{"id":"years","label":"Holding period (years)","type":"number","placeholder":"3","suffix":"yr"}],"output":{"type":"key-value","summary":"Your return on investment is **{ROI}** — a net gain of **{NetGain}**."}},
    calc(inputs) {
      const inv = Number(inputs.invested)||0; const ret = Number(inputs.returned)||0; const yrs = Number(inputs.years)||0; if (inv<=0) return { 'Error': 'Enter the amount invested.' }; const gain = ret-inv; const roi = gain/inv*100; const out = { 'ROI': roi.toFixed(2)+'%', 'Net Gain': '$'+gain.toFixed(2) }; if (yrs>0) out['Annualized ROI'] = ((Math.pow(ret/inv, 1/yrs)-1)*100).toFixed(2)+'%'; return out;
    },
  },
  "margin-calculator": {
    ...{"name":"Margin calculator","inputs":[{"id":"cost","label":"Cost","type":"number","placeholder":"40","required":true,"suffix":"$"},{"id":"price","label":"Selling price","type":"number","placeholder":"100","required":true,"suffix":"$"}],"output":{"type":"key-value","summary":"Selling at that price yields **{GrossProfit}** profit — a margin of **{ProfitMargin}** (markup **{Markup}**)."}},
    calc(inputs) {
      const c = Number(inputs.cost)||0; const p = Number(inputs.price)||0; if (c<=0||p<=0) return { 'Error': 'Enter cost and selling price.' }; const profit = p-c; return { 'Gross Profit': '$'+profit.toFixed(2), 'Profit Margin': (profit/p*100).toFixed(2)+'%', 'Markup': (profit/c*100).toFixed(2)+'%' };
    },
  },
  "commission-calculator": {
    ...{"name":"Commission calculator","inputs":[{"id":"sale","label":"Sale amount","type":"number","placeholder":"300000","required":true,"suffix":"$"},{"id":"rate","label":"Commission rate (%)","type":"number","placeholder":"6","required":true,"suffix":"%"},{"id":"split","label":"Your share of commission (%)","type":"number","placeholder":"50","suffix":"%"}],"output":{"type":"key-value","summary":"Total commission is **{TotalCommission}**, of which your share is **{YourShare}**."}},
    calc(inputs) {
      const sale = Number(inputs.sale)||0; const rate = (Number(inputs.rate)||0)/100; const split = (Number(inputs.split)||100)/100; if (sale<=0) return { 'Error': 'Enter the sale amount.' }; const commission = sale*rate; const yourShare = commission*split; return { 'Total Commission': '$'+commission.toFixed(2), 'Your Share': '$'+yourShare.toFixed(2), 'Net to Seller': '$'+(sale-commission).toFixed(2) };
    },
  },
  "vat-calculator": {
    ...{"name":"VAT calculator","inputs":[{"id":"amount","label":"Amount","type":"number","placeholder":"100","required":true,"suffix":"$"},{"id":"rate","label":"VAT rate (%)","type":"number","placeholder":"20","required":true,"suffix":"%"},{"id":"mode","label":"Amount is","type":"select","required":true,"options":["Before VAT (add VAT)","After VAT (remove VAT)"]}],"output":{"type":"key-value","summary":"With VAT the total is **{TotalWithVAT}** (VAT portion **{VAT}**)."}},
    calc(inputs) {
      const amt = Number(inputs.amount)||0; const r = (Number(inputs.rate)||0)/100; if (amt<=0) return { 'Error': 'Enter an amount.' }; if (inputs.mode==='After VAT (remove VAT)') { const net = amt/(1+r); return { 'Price Before VAT': '$'+net.toFixed(2), 'VAT Portion': '$'+(amt-net).toFixed(2), 'Total (given)': '$'+amt.toFixed(2) }; } const vat = amt*r; return { 'VAT': '$'+vat.toFixed(2), 'Total With VAT': '$'+(amt+vat).toFixed(2), 'Price Before VAT': '$'+amt.toFixed(2) };
    },
  },
  "mortgage-payoff-calculator": {
    ...{"name":"Mortgage payoff calculator","inputs":[{"id":"balance","label":"Remaining balance","type":"number","placeholder":"250000","required":true,"suffix":"$"},{"id":"rate","label":"Interest rate (%)","type":"number","placeholder":"6.5","required":true,"suffix":"%"},{"id":"years","label":"Remaining term (years)","type":"number","placeholder":"25","required":true,"suffix":"yr"},{"id":"extra","label":"Extra monthly payment","type":"number","placeholder":"200","suffix":"$"}],"output":{"type":"key-value","summary":"With that extra payment you pay off **{MonthsSaved}** months sooner and save **{InterestSaved}** in interest."}},
    calc(inputs) {
      const B = Number(inputs.balance)||0; const r = (Number(inputs.rate)||0)/1200; const n = (Number(inputs.years)||0)*12; const extra = Number(inputs.extra)||0; if (B<=0||n<=0) return { 'Error': 'Enter balance and remaining term.' }; const payment = r===0 ? B/n : B*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1); const baseInterest = payment*n-B; let bal=B; let newMonths=0; let newInterest=0; while (bal>0.01 && newMonths<n){ newMonths++; const i=bal*r; let princ=payment-i+extra; if (princ>bal) princ=bal; bal-=princ; newInterest+=i; } return { 'Current Monthly Payment': '$'+payment.toFixed(2), 'New Payoff Time': newMonths+' months (vs '+n+')', 'Interest Saved': '$'+Math.max(baseInterest-newInterest,0).toFixed(2), 'Months Saved': String(n-newMonths) };
    },
  },
  "house-affordability-calculator": {
    ...{"name":"House affordability calculator","inputs":[{"id":"income","label":"Annual gross income","type":"number","placeholder":"90000","required":true,"suffix":"$"},{"id":"debts","label":"Other monthly debt payments","type":"number","placeholder":"400","suffix":"$"},{"id":"down","label":"Down payment","type":"number","placeholder":"40000","suffix":"$"},{"id":"rate","label":"Interest rate (%)","type":"number","placeholder":"6.5","required":true,"suffix":"%"},{"id":"years","label":"Loan term (years)","type":"number","placeholder":"30","suffix":"yr"},{"id":"dti","label":"Target debt-to-income (%)","type":"number","placeholder":"36","suffix":"%"}],"output":{"type":"key-value","summary":"Based on your finances, you can likely afford a home up to **{MaxHomePrice}**."}},
    calc(inputs) {
      const income = Number(inputs.income)||0; const debts = Number(inputs.debts)||0; const down = Number(inputs.down)||0; const rate = (Number(inputs.rate)||0)/1200; const years = Number(inputs.years)||30; const dti = (Number(inputs.dti)||36)/100; if (income<=0) return { 'Error': 'Enter your annual income.' }; const maxTotalMonthly = income/12*dti; const maxPI = Math.max(maxTotalMonthly-debts, 0); const n = years*12; const maxLoan = rate===0 ? maxPI*n : maxPI*(1-Math.pow(1+rate,-n))/rate; const maxPrice = maxLoan+down; return { 'Max Monthly Payment (P&I)': '$'+maxPI.toFixed(2), 'Max Loan Amount': '$'+maxLoan.toFixed(2), 'Max Home Price': '$'+maxPrice.toFixed(2) };
    },
  },
  "rent-calculator": {
    ...{"name":"Rent calculator","inputs":[{"id":"income","label":"Gross monthly income","type":"number","placeholder":"5000","required":true,"suffix":"$"},{"id":"percent","label":"Rent-to-income target (%)","type":"number","placeholder":"30","suffix":"%"}],"output":{"type":"key-value","summary":"A comfortable rent budget is around **{AffordableRent}** per month."}},
    calc(inputs) {
      const income = Number(inputs.income)||0; const pct = (Number(inputs.percent)||30)/100; if (income<=0) return { 'Error': 'Enter your monthly income.' }; const rent = income*pct; return { 'Affordable Rent': '$'+rent.toFixed(2), 'Annual Rent Budget': '$'+(rent*12).toFixed(2) };
    },
  },
  "refinance-calculator": {
    ...{"name":"Refinance calculator","inputs":[{"id":"balance","label":"Current loan balance","type":"number","placeholder":"280000","required":true,"suffix":"$"},{"id":"currentRate","label":"Current rate (%)","type":"number","placeholder":"7","required":true,"suffix":"%"},{"id":"currentYears","label":"Current remaining term (years)","type":"number","placeholder":"28","required":true,"suffix":"yr"},{"id":"newRate","label":"New rate (%)","type":"number","placeholder":"6","required":true,"suffix":"%"},{"id":"newYears","label":"New term (years)","type":"number","placeholder":"30","required":true,"suffix":"yr"},{"id":"costs","label":"Closing costs","type":"number","placeholder":"4000","suffix":"$"}],"output":{"type":"key-value","summary":"Refinancing saves **{MonthlySavings}** per month, breaking even on closing costs in **{BreakevenonClosingCosts}**."}},
    calc(inputs) {
      const B = Number(inputs.balance)||0; const curRate = (Number(inputs.currentRate)||0)/1200; const curYears = Number(inputs.currentYears)||0; const newRate = (Number(inputs.newRate)||0)/1200; const newYears = Number(inputs.newYears)||0; const costs = Number(inputs.costs)||0; if (B<=0||curYears<=0||newYears<=0) return { 'Error': 'Enter balance and both terms.' }; const curN = curYears*12; const newN = newYears*12; const curPayment = curRate===0 ? B/curN : B*curRate*Math.pow(1+curRate,curN)/(Math.pow(1+curRate,curN)-1); const newPayment = newRate===0 ? B/newN : B*newRate*Math.pow(1+newRate,newN)/(Math.pow(1+newRate,newN)-1); const monthlySavings = curPayment-newPayment; const breakeven = monthlySavings>0 ? Math.ceil(costs/monthlySavings) : null; return { 'Current Payment': '$'+curPayment.toFixed(2), 'New Payment': '$'+newPayment.toFixed(2), 'Monthly Savings': '$'+monthlySavings.toFixed(2), 'Breakeven on Closing Costs': breakeven ? breakeven+' months' : 'No savings at this rate/term' };
    },
  },
  "rent-vs-buy-calculator": {
    ...{"name":"Rent vs. buy calculator","inputs":[{"id":"price","label":"Home price","type":"number","placeholder":"400000","required":true,"suffix":"$"},{"id":"down","label":"Down payment","type":"number","placeholder":"80000","required":true,"suffix":"$"},{"id":"rate","label":"Mortgage rate (%)","type":"number","placeholder":"6.5","required":true,"suffix":"%"},{"id":"years","label":"Loan term (years)","type":"number","placeholder":"30","suffix":"yr"},{"id":"rent","label":"Comparable monthly rent","type":"number","placeholder":"2200","required":true,"suffix":"$"},{"id":"rentGrowth","label":"Annual rent growth (%)","type":"number","placeholder":"3","suffix":"%"},{"id":"appreciation","label":"Annual home appreciation (%)","type":"number","placeholder":"3","suffix":"%"},{"id":"compareYears","label":"Years to compare","type":"number","placeholder":"10","required":true,"suffix":"yr"}],"output":{"type":"key-value","summary":"Over that period, **{BetterOption}** works out cheaper — buying nets **{NetCostofBuying}** vs. **{TotalCostofRenting}** in total rent."}},
    calc(inputs) {
      const price = Number(inputs.price)||0; const down = Number(inputs.down)||0; const rate = (Number(inputs.rate)||0)/1200; const years = Number(inputs.years)||30; const rent = Number(inputs.rent)||0; const rentGrowth = (Number(inputs.rentGrowth)||3)/100; const appreciation = (Number(inputs.appreciation)||3)/100; const compareYears = Number(inputs.compareYears)||10; if (price<=0||rent<=0) return { 'Error': 'Enter home price and monthly rent.' }; const loan = price-down; const n = years*12; const payment = rate===0 ? loan/n : loan*rate*Math.pow(1+rate,n)/(Math.pow(1+rate,n)-1); const totalBuyPayments = payment*12*compareYears; const homeValueLater = price*Math.pow(1+appreciation, compareYears); const buyNetCost = down+totalBuyPayments-(homeValueLater-price); let totalRent=0; let curRent=rent; for (let y=0;y<compareYears;y++){ totalRent += curRent*12; curRent *= (1+rentGrowth); } return { 'Net Cost of Buying': '$'+buyNetCost.toFixed(2), 'Total Cost of Renting': '$'+totalRent.toFixed(2), 'Better Option': buyNetCost<totalRent ? 'Buying' : 'Renting' };
    },
  },
  "heloc-calculator": {
    ...{"name":"HELOC calculator","inputs":[{"id":"draw","label":"Amount drawn","type":"number","placeholder":"40000","required":true,"suffix":"$"},{"id":"rate","label":"Interest rate (%)","type":"number","placeholder":"9","required":true,"suffix":"%"},{"id":"drawYears","label":"Draw period (years)","type":"number","placeholder":"10","suffix":"yr"},{"id":"repayYears","label":"Repayment period (years)","type":"number","placeholder":"15","suffix":"yr"}],"output":{"type":"key-value","summary":"During the draw period you'd pay **{Interest-OnlyPayment(DrawPeriod)}**/month; once repayment starts, expect **{PaymentDuringRepaymentPeriod}**/month."}},
    calc(inputs) {
      const draw = Number(inputs.draw)||0; const rate = (Number(inputs.rate)||0)/1200; const drawYears = Number(inputs.drawYears)||10; const repayYears = Number(inputs.repayYears)||15; if (draw<=0) return { 'Error': 'Enter the amount drawn.' }; const interestOnlyPayment = draw*rate; const repayN = repayYears*12; const repayPayment = rate===0 ? draw/repayN : draw*rate*Math.pow(1+rate,repayN)/(Math.pow(1+rate,repayN)-1); return { 'Interest-Only Payment (Draw Period)': '$'+interestOnlyPayment.toFixed(2), 'Payment During Repayment Period': '$'+repayPayment.toFixed(2), 'Draw Period': drawYears+' years', 'Repayment Period': repayYears+' years' };
    },
  },
  "auto-lease-calculator": {
    ...{"name":"Auto lease calculator","inputs":[{"id":"price","label":"Vehicle price (capitalized cost)","type":"number","placeholder":"35000","required":true,"suffix":"$"},{"id":"down","label":"Down payment","type":"number","placeholder":"2000","suffix":"$"},{"id":"residual","label":"Residual value (%)","type":"number","placeholder":"55","required":true,"suffix":"%"},{"id":"moneyFactor","label":"Money factor","type":"number","placeholder":"0.0025","required":true},{"id":"term","label":"Lease term (months)","type":"number","placeholder":"36","required":true,"suffix":"mo"}],"output":{"type":"key-value","summary":"Your estimated monthly lease payment is **{MonthlyLeasePayment}**."}},
    calc(inputs) {
      const price = Number(inputs.price)||0; const residualPct = (Number(inputs.residual)||50)/100; const mf = Number(inputs.moneyFactor)||0; const term = Number(inputs.term)||36; const down = Number(inputs.down)||0; if (price<=0||term<=0) return { 'Error': 'Enter vehicle price and lease term.' }; const residualValue = price*residualPct; const depreciation = (price-down-residualValue)/term; const financeFee = (price-down+residualValue)*mf; const monthly = depreciation+financeFee; return { 'Monthly Lease Payment': '$'+monthly.toFixed(2), 'Residual Value': '$'+residualValue.toFixed(2), 'Total Lease Cost': '$'+(monthly*term+down).toFixed(2) };
    },
  },
  "lease-calculator": {
    ...{"name":"Lease calculator","inputs":[{"id":"cost","label":"Equipment/asset cost","type":"number","placeholder":"50000","required":true,"suffix":"$"},{"id":"residual","label":"Residual (buyout) value","type":"number","placeholder":"10000","suffix":"$"},{"id":"rate","label":"Lease rate (%)","type":"number","placeholder":"7","required":true,"suffix":"%"},{"id":"term","label":"Term (months)","type":"number","placeholder":"36","required":true,"suffix":"mo"}],"output":{"type":"key-value","summary":"The monthly lease payment is **{MonthlyLeasePayment}**."}},
    calc(inputs) {
      const cost = Number(inputs.cost)||0; const residual = Number(inputs.residual)||0; const rate = (Number(inputs.rate)||0)/1200; const term = Number(inputs.term)||36; if (cost<=0||term<=0) return { 'Error': 'Enter the asset cost and term.' }; const pvResidual = residual/Math.pow(1+rate, term); const financeAmount = cost-pvResidual; const payment = rate===0 ? financeAmount/term : financeAmount*rate*Math.pow(1+rate,term)/(Math.pow(1+rate,term)-1); return { 'Monthly Lease Payment': '$'+payment.toFixed(2), 'Total Payments': '$'+(payment*term).toFixed(2), 'Residual (Buyout) Value': '$'+residual.toFixed(2) };
    },
  },
  "cash-back-or-low-interest-calculator": {
    ...{"name":"Cash back or low interest calculator","inputs":[{"id":"price","label":"Vehicle price","type":"number","placeholder":"30000","required":true,"suffix":"$"},{"id":"cashBack","label":"Cash back offer","type":"number","placeholder":"2000","required":true,"suffix":"$"},{"id":"lowRate","label":"Low interest rate offer (%)","type":"number","placeholder":"1.9","required":true,"suffix":"%"},{"id":"stdRate","label":"Standard rate (with cash back) (%)","type":"number","placeholder":"6.5","required":true,"suffix":"%"},{"id":"term","label":"Loan term (months)","type":"number","placeholder":"60","required":true,"suffix":"mo"}],"output":{"type":"key-value","summary":"The **{BetterOption}** offer costs less overall."}},
    calc(inputs) {
      const price = Number(inputs.price)||0; const cashBack = Number(inputs.cashBack)||0; const lowRate = (Number(inputs.lowRate)||0)/1200; const stdRate = (Number(inputs.stdRate)||0)/1200; const term = Number(inputs.term)||60; if (price<=0||term<=0) return { 'Error': 'Enter the vehicle price and term.' }; function pay(P,r,n){ return r===0 ? P/n : P*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1); } const cashBackPayment = pay(price-cashBack, stdRate, term); const lowRatePayment = pay(price, lowRate, term); const cashBackTotal = cashBackPayment*term; const lowRateTotal = lowRatePayment*term; return { 'Cash Back Option — Payment': '$'+cashBackPayment.toFixed(2), 'Cash Back Option — Total': '$'+cashBackTotal.toFixed(2), 'Low Interest Option — Payment': '$'+lowRatePayment.toFixed(2), 'Low Interest Option — Total': '$'+lowRateTotal.toFixed(2), 'Better Option': cashBackTotal<lowRateTotal ? 'Cash Back' : 'Low Interest' };
    },
  },
  "budget-calculator": {
    ...{"name":"Budget calculator","inputs":[{"id":"income","label":"Monthly income (after tax)","type":"number","placeholder":"5000","required":true,"suffix":"$"},{"id":"housing","label":"Housing","type":"number","placeholder":"1500","suffix":"$"},{"id":"transport","label":"Transportation","type":"number","placeholder":"500","suffix":"$"},{"id":"food","label":"Food & groceries","type":"number","placeholder":"600","suffix":"$"},{"id":"other","label":"Other expenses","type":"number","placeholder":"700","suffix":"$"}],"output":{"type":"pie-chart","summary":"You're saving **{SavingsRate}** of your income (**{Savings}**/month)."}},
    calc(inputs) {
      const income = Number(inputs.income)||0; const housing = Number(inputs.housing)||0; const transport = Number(inputs.transport)||0; const food = Number(inputs.food)||0; const other = Number(inputs.other)||0; if (income<=0) return { 'Error': 'Enter your monthly income.' }; const totalExpenses = housing+transport+food+other; const savings = income-totalExpenses; const breakdown = [{ name: 'Housing', value: housing }, { name: 'Transportation', value: transport }, { name: 'Food', value: food }, { name: 'Other', value: other }, { name: 'Savings', value: Math.max(savings,0) }].filter(item => item.value > 0); return { 'Total Expenses': '$'+totalExpenses.toFixed(2), 'Savings': '$'+savings.toFixed(2), 'Savings Rate': (savings/income*100).toFixed(1)+'%', breakdown };
    },
  },
  "debt-to-income-ratio-calculator": {
    ...{"name":"Debt-to-income ratio calculator","inputs":[{"id":"debt","label":"Total monthly debt payments","type":"number","placeholder":"1800","required":true,"suffix":"$"},{"id":"income","label":"Gross monthly income","type":"number","placeholder":"6000","required":true,"suffix":"$"}],"output":{"type":"key-value","summary":"Your DTI ratio is **{Debt-to-IncomeRatio}** — {Assessment}."}},
    calc(inputs) {
      const debt = Number(inputs.debt)||0; const income = Number(inputs.income)||0; if (income<=0) return { 'Error': 'Enter your gross monthly income.' }; const dti = debt/income*100; let rating = 'Excellent'; if (dti>43) rating = 'Too high — may struggle to qualify for a mortgage'; else if (dti>36) rating = 'Manageable, but on the higher side'; else if (dti>20) rating = 'Good'; return { 'Debt-to-Income Ratio': dti.toFixed(1)+'%', 'Assessment': rating };
    },
  },
  "real-estate-calculator": {
    ...{"name":"Real estate calculator","inputs":[{"id":"price","label":"Purchase price","type":"number","placeholder":"250000","required":true,"suffix":"$"},{"id":"down","label":"Down payment","type":"number","placeholder":"50000","suffix":"$"},{"id":"rate","label":"Loan rate (%)","type":"number","placeholder":"7","suffix":"%"},{"id":"years","label":"Loan term (years)","type":"number","placeholder":"30","suffix":"yr"},{"id":"rent","label":"Monthly rent","type":"number","placeholder":"2000","required":true,"suffix":"$"},{"id":"expenses","label":"Monthly expenses (tax, insurance, maintenance)","type":"number","placeholder":"400","suffix":"$"}],"output":{"type":"key-value","summary":"This property nets **{MonthlyCashFlow}**/month, a cap rate of **{CapRate}**, and a cash-on-cash return of **{Cash-on-CashReturn}**."}},
    calc(inputs) {
      const price = Number(inputs.price)||0; const down = Number(inputs.down)||0; const rate = (Number(inputs.rate)||0)/1200; const years = Number(inputs.years)||30; const rent = Number(inputs.rent)||0; const expenses = Number(inputs.expenses)||0; if (price<=0) return { 'Error': 'Enter the purchase price.' }; const loan = price-down; const n = years*12; const payment = (rate===0||loan<=0) ? loan/Math.max(n,1) : loan*rate*Math.pow(1+rate,n)/(Math.pow(1+rate,n)-1); const monthlyCashFlow = rent-payment-expenses; const capRate = ((rent-expenses)*12)/price*100; const cashOnCash = down>0 ? (monthlyCashFlow*12)/down*100 : 0; return { 'Monthly Cash Flow': '$'+monthlyCashFlow.toFixed(2), 'Cap Rate': capRate.toFixed(2)+'%', 'Cash-on-Cash Return': cashOnCash.toFixed(2)+'%' };
    },
  },
  "rental-property-calculator": {
    ...{"name":"Rental property calculator","inputs":[{"id":"rent","label":"Monthly rent","type":"number","placeholder":"2000","required":true,"suffix":"$"},{"id":"vacancy","label":"Vacancy rate (%)","type":"number","placeholder":"5","suffix":"%"},{"id":"mgmt","label":"Property management fee (%)","type":"number","placeholder":"8","suffix":"%"},{"id":"maintenance","label":"Maintenance reserve (%)","type":"number","placeholder":"5","suffix":"%"},{"id":"mortgage","label":"Mortgage payment","type":"number","placeholder":"1200","suffix":"$"},{"id":"other","label":"Other monthly costs (tax, insurance)","type":"number","placeholder":"300","suffix":"$"}],"output":{"type":"key-value","summary":"After vacancy, management, and maintenance, monthly cash flow is **{MonthlyCashFlow}**."}},
    calc(inputs) {
      const rent = Number(inputs.rent)||0; const vacancy = (Number(inputs.vacancy)||5)/100; const mgmt = (Number(inputs.mgmt)||8)/100; const maintenance = (Number(inputs.maintenance)||5)/100; const mortgage = Number(inputs.mortgage)||0; const other = Number(inputs.other)||0; if (rent<=0) return { 'Error': 'Enter the monthly rent.' }; const effectiveRent = rent*(1-vacancy); const mgmtCost = effectiveRent*mgmt; const maintCost = rent*maintenance; const NOI = effectiveRent-mgmtCost-maintCost-other; const cashFlow = NOI-mortgage; return { 'Effective Rental Income': '$'+effectiveRent.toFixed(2), 'Net Operating Income': '$'+NOI.toFixed(2), 'Monthly Cash Flow': '$'+cashFlow.toFixed(2) };
    },
  },
  "depreciation-calculator": {
    ...{"name":"Depreciation calculator","inputs":[{"id":"cost","label":"Asset cost","type":"number","placeholder":"20000","required":true,"suffix":"$"},{"id":"salvage","label":"Salvage value","type":"number","placeholder":"2000","suffix":"$"},{"id":"life","label":"Useful life (years)","type":"number","placeholder":"5","required":true,"suffix":"yr"},{"id":"method","label":"Method","type":"select","required":true,"options":["Straight-Line","Declining Balance"]}],"output":{"type":"table","summary":"Using the {Method} method, average annual depreciation is **{AnnualDepreciation(avg)}**."}},
    calc(inputs) {
      const cost = Number(inputs.cost)||0; const salvage = Number(inputs.salvage)||0; const life = Number(inputs.life)||0; if (cost<=0||life<=0) return { 'Error': 'Enter cost and useful life.' }; const rows = []; let book = cost; if (inputs.method==='Declining Balance') { const rate = 2/life; for (let y=1;y<=life;y++){ let dep = book*rate; if (book-dep<salvage) dep = book-salvage; book -= dep; rows.push({ year: 'Year '+y, depreciation: '$'+dep.toFixed(2), bookValue: '$'+book.toFixed(2) }); if (book<=salvage) break; } } else { const annualDep = (cost-salvage)/life; for (let y=1;y<=life;y++){ book -= annualDep; rows.push({ year: 'Year '+y, depreciation: '$'+annualDep.toFixed(2), bookValue: '$'+Math.max(book,salvage).toFixed(2) }); } } return { 'Annual Depreciation (avg)': '$'+((cost-salvage)/life).toFixed(2), 'Method': inputs.method||'Straight-Line', table: { columns: [{ key: 'year', label: 'Year' }, { key: 'depreciation', label: 'Depreciation' }, { key: 'bookValue', label: 'Book Value' }], rows } };
    },
  },
  "average-return-calculator": {
    ...{"name":"Average return calculator","inputs":[{"id":"returns","label":"Yearly returns (%, comma separated)","type":"text","placeholder":"12, -5, 20, 8, 15","required":true}],"output":{"type":"key-value","summary":"The arithmetic average return is **{ArithmeticAverageReturn}**, while the geometric (compound) average is **{GeometricAverageReturn(CAGR)}**."}},
    calc(inputs) {
      const returns = String(inputs.returns||'').split(',').map(s=>parseFloat(s.trim())/100).filter(v=>!isNaN(v)); if (returns.length===0) return { 'Error': 'Enter at least one yearly return.' }; const arithMean = returns.reduce((a,b)=>a+b,0)/returns.length; const geoProduct = returns.reduce((a,b)=>a*(1+b),1); const geoMean = Math.pow(geoProduct, 1/returns.length)-1; return { 'Arithmetic Average Return': (arithMean*100).toFixed(2)+'%', 'Geometric Average Return (CAGR)': (geoMean*100).toFixed(2)+'%', 'Number of Years': String(returns.length) };
    },
  },
  "401k-calculator": {
    ...{"name":"401(k) calculator","inputs":[{"id":"currentAge","label":"Current age","type":"number","placeholder":"30","required":true},{"id":"retireAge","label":"Retirement age","type":"number","placeholder":"65","required":true},{"id":"balance","label":"Current 401(k) balance","type":"number","placeholder":"20000","suffix":"$"},{"id":"salary","label":"Annual salary","type":"number","placeholder":"80000","required":true,"suffix":"$"},{"id":"contribution","label":"Your contribution (%)","type":"number","placeholder":"10","required":true,"suffix":"%"},{"id":"match","label":"Employer match (up to %)","type":"number","placeholder":"4","suffix":"%"},{"id":"rate","label":"Expected annual return (%)","type":"number","placeholder":"7","suffix":"%"}],"output":{"type":"key-value","summary":"At this rate, your 401(k) could reach **{BalanceatRetirement}** by retirement."}},
    calc(inputs) {
      const currentAge = Number(inputs.currentAge)||0; const retireAge = Number(inputs.retireAge)||0; const balance = Number(inputs.balance)||0; const salary = Number(inputs.salary)||0; const contribPct = (Number(inputs.contribution)||0)/100; const matchPct = (Number(inputs.match)||0)/100; const returnRate = (Number(inputs.rate)||7)/100; const years = Math.max(retireAge-currentAge, 0); if (years<=0) return { 'Error': 'Retirement age must be greater than current age.' }; const monthlyContrib = salary*contribPct/12; const monthlyMatch = salary*Math.min(contribPct, matchPct)/12; const totalMonthly = monthlyContrib+monthlyMatch; const monthlyRate = returnRate/12; const n = years*12; const fv = balance*Math.pow(1+monthlyRate,n) + (monthlyRate===0 ? totalMonthly*n : totalMonthly*((Math.pow(1+monthlyRate,n)-1)/monthlyRate)); return { 'Balance at Retirement': '$'+fv.toFixed(2), 'Your Monthly Contribution': '$'+monthlyContrib.toFixed(2), 'Employer Match (monthly)': '$'+monthlyMatch.toFixed(2) };
    },
  },
  "roth-ira-calculator": {
    ...{"name":"Roth IRA calculator","inputs":[{"id":"currentAge","label":"Current age","type":"number","placeholder":"30","required":true},{"id":"retireAge","label":"Retirement age","type":"number","placeholder":"65","required":true},{"id":"balance","label":"Current balance","type":"number","placeholder":"10000","suffix":"$"},{"id":"contribution","label":"Annual contribution","type":"number","placeholder":"7000","required":true,"suffix":"$"},{"id":"rate","label":"Expected annual return (%)","type":"number","placeholder":"7","suffix":"%"}],"output":{"type":"key-value","summary":"Your Roth IRA could grow to **{BalanceatRetirement(untaxed)}**, withdrawable completely untaxed in retirement."}},
    calc(inputs) {
      const currentAge = Number(inputs.currentAge)||0; const retireAge = Number(inputs.retireAge)||0; const balance = Number(inputs.balance)||0; const annualContrib = Number(inputs.contribution)||0; const rate = (Number(inputs.rate)||7)/100; const years = Math.max(retireAge-currentAge, 0); if (years<=0) return { 'Error': 'Retirement age must be greater than current age.' }; const fv = balance*Math.pow(1+rate, years) + (rate===0 ? annualContrib*years : annualContrib*((Math.pow(1+rate, years)-1)/rate)); return { 'Balance at Retirement (tax-free)': '$'+fv.toFixed(2), 'Total Contributed': '$'+(balance+annualContrib*years).toFixed(2) };
    },
  },
  "ira-calculator": {
    ...{"name":"IRA calculator","inputs":[{"id":"currentAge","label":"Current age","type":"number","placeholder":"30","required":true},{"id":"retireAge","label":"Retirement age","type":"number","placeholder":"65","required":true},{"id":"balance","label":"Current balance","type":"number","placeholder":"10000","suffix":"$"},{"id":"contribution","label":"Annual contribution","type":"number","placeholder":"7000","required":true,"suffix":"$"},{"id":"rate","label":"Expected annual return (%)","type":"number","placeholder":"7","suffix":"%"}],"output":{"type":"key-value","summary":"Your traditional IRA could grow to **{BalanceatRetirement(pre-tax)}** before withdrawal taxes."}},
    calc(inputs) {
      const currentAge = Number(inputs.currentAge)||0; const retireAge = Number(inputs.retireAge)||0; const balance = Number(inputs.balance)||0; const annualContrib = Number(inputs.contribution)||0; const rate = (Number(inputs.rate)||7)/100; const years = Math.max(retireAge-currentAge, 0); if (years<=0) return { 'Error': 'Retirement age must be greater than current age.' }; const fv = balance*Math.pow(1+rate, years) + (rate===0 ? annualContrib*years : annualContrib*((Math.pow(1+rate, years)-1)/rate)); return { 'Balance at Retirement (pre-tax)': '$'+fv.toFixed(2), 'Total Contributed': '$'+(balance+annualContrib*years).toFixed(2) };
    },
  },
  "rmd-calculator": {
    ...{"name":"RMD calculator","inputs":[{"id":"balance","label":"Account balance (as of Dec 31 prior year)","type":"number","placeholder":"500000","required":true,"suffix":"$"},{"id":"age","label":"Your age this year","type":"number","placeholder":"75","required":true}],"output":{"type":"key-value","summary":"Your required minimum distribution this year is **{RequiredMinimumDistribution}**."}},
    calc(inputs) {
      const balance = Number(inputs.balance)||0; const age = Number(inputs.age)||72; if (balance<=0) return { 'Error': 'Enter your account balance.' }; const table = {72:27.4,73:26.5,74:25.5,75:24.6,76:23.7,77:22.9,78:22.0,79:21.1,80:20.2,81:19.4,82:18.5,83:17.7,84:16.8,85:16.0,86:15.2,87:14.4,88:13.7,89:12.9,90:12.2,91:11.5,92:10.8,93:10.1,94:9.5,95:8.9,96:8.4,97:7.8,98:7.3,99:6.8,100:6.4}; const clampedAge = Math.max(72, Math.min(100, Math.round(age))); const factor = table[clampedAge]||27.4; const rmd = balance/factor; return { 'Required Minimum Distribution': '$'+rmd.toFixed(2), 'Distribution Factor': factor.toFixed(1), 'Based on Age': String(clampedAge) };
    },
  },
  "pension-calculator": {
    ...{"name":"Pension calculator","inputs":[{"id":"years","label":"Years of service","type":"number","placeholder":"25","required":true,"suffix":"yr"},{"id":"salary","label":"Final average salary","type":"number","placeholder":"75000","required":true,"suffix":"$"},{"id":"multiplier","label":"Benefit multiplier (%)","type":"number","placeholder":"2","suffix":"%"}],"output":{"type":"key-value","summary":"Your estimated pension is **{AnnualPension}** per year (**{MonthlyPension}**/month)."}},
    calc(inputs) {
      const years = Number(inputs.years)||0; const salary = Number(inputs.salary)||0; const multiplier = (Number(inputs.multiplier)||2)/100; if (years<=0||salary<=0) return { 'Error': 'Enter years of service and salary.' }; const annualPension = years*salary*multiplier; return { 'Annual Pension': '$'+annualPension.toFixed(2), 'Monthly Pension': '$'+(annualPension/12).toFixed(2) };
    },
  },
  "social-security-calculator": {
    ...{"name":"Social Security calculator","inputs":[{"id":"aime","label":"Average indexed monthly earnings (AIME)","type":"number","placeholder":"5000","required":true,"suffix":"$"},{"id":"claimAge","label":"Claiming age","type":"number","placeholder":"67","required":true}],"output":{"type":"key-value","summary":"At age {ClaimingAge}, your estimated monthly benefit is **{EstimatedMonthlyBenefitatClaimAge}**."}},
    calc(inputs) {
      const aime = Number(inputs.aime)||0; const claimAge = Number(inputs.claimAge)||67; if (aime<=0) return { 'Error': 'Enter your average indexed monthly earnings.' }; let pia = 0; if (aime<=1286) pia = aime*0.9; else if (aime<=7749) pia = 1286*0.9 + (aime-1286)*0.32; else pia = 1286*0.9 + (7749-1286)*0.32 + (aime-7749)*0.15; const fra = 67; let benefit = pia; if (claimAge<fra) { const monthsEarly = (fra-claimAge)*12; const reduction = monthsEarly<=36 ? monthsEarly*(5/9)/100 : 36*(5/9)/100 + (monthsEarly-36)*(5/12)/100; benefit = pia*(1-reduction); } else if (claimAge>fra) { const monthsLate = Math.min((claimAge-fra)*12, 36); benefit = pia*(1+monthsLate*(2/3)/100); } return { 'Primary Insurance Amount (at FRA)': '$'+pia.toFixed(2), 'Estimated Monthly Benefit at Claim Age': '$'+benefit.toFixed(2), 'Claiming Age': String(claimAge) };
    },
  },
  "annuity-calculator": {
    ...{"name":"Annuity calculator","inputs":[{"id":"initial","label":"Initial deposit","type":"number","placeholder":"20000","required":true,"suffix":"$"},{"id":"monthly","label":"Monthly contribution","type":"number","placeholder":"300","suffix":"$"},{"id":"rate","label":"Annual rate (%)","type":"number","placeholder":"5","required":true,"suffix":"%"},{"id":"years","label":"Years","type":"number","placeholder":"15","required":true,"suffix":"yr"}],"output":{"type":"key-value","summary":"The annuity could grow to **{FutureValueofAnnuity}**."}},
    calc(inputs) {
      const P = Number(inputs.initial)||0; const pmt = Number(inputs.monthly)||0; const r = (Number(inputs.rate)||0)/100/12; const n = (Number(inputs.years)||0)*12; if (n<=0) return { 'Error': 'Enter the number of years.' }; const fv = P*Math.pow(1+r,n) + (r===0 ? pmt*n : pmt*((Math.pow(1+r,n)-1)/r)); return { 'Future Value of Annuity': '$'+fv.toFixed(2), 'Total Contributed': '$'+(P+pmt*n).toFixed(2) };
    },
  },
  "annuity-payout-calculator": {
    ...{"name":"Annuity payout calculator","inputs":[{"id":"principal","label":"Annuity principal","type":"number","placeholder":"200000","required":true,"suffix":"$"},{"id":"rate","label":"Annual rate (%)","type":"number","placeholder":"5","required":true,"suffix":"%"},{"id":"years","label":"Payout period (years)","type":"number","placeholder":"20","required":true,"suffix":"yr"}],"output":{"type":"key-value","summary":"This annuity can pay out **{MonthlyPayout}** per month over the chosen payout period."}},
    calc(inputs) {
      const P = Number(inputs.principal)||0; const r = (Number(inputs.rate)||0)/100/12; const years = Number(inputs.years)||0; const n = years*12; if (P<=0||n<=0) return { 'Error': 'Enter principal and payout years.' }; const payout = r===0 ? P/n : (P*r)/(1-Math.pow(1+r,-n)); return { 'Monthly Payout': '$'+payout.toFixed(2), 'Total Payout Over Period': '$'+(payout*n).toFixed(2) };
    },
  },
  "cd-calculator": {
    ...{"name":"CD calculator","inputs":[{"id":"deposit","label":"Deposit amount","type":"number","placeholder":"10000","required":true,"suffix":"$"},{"id":"apy","label":"APY (%)","type":"number","placeholder":"4.5","required":true,"suffix":"%"},{"id":"months","label":"Term (months)","type":"number","placeholder":"12","required":true,"suffix":"mo"}],"output":{"type":"key-value","summary":"At maturity your CD will be worth **{MaturityValue}**, earning **{InterestEarned}** in interest."}},
    calc(inputs) {
      const deposit = Number(inputs.deposit)||0; const apy = (Number(inputs.apy)||0)/100; const months = Number(inputs.months)||0; if (deposit<=0||months<=0) return { 'Error': 'Enter deposit and term.' }; const years = months/12; const maturity = deposit*Math.pow(1+apy, years); return { 'Maturity Value': '$'+maturity.toFixed(2), 'Interest Earned': '$'+(maturity-deposit).toFixed(2) };
    },
  },
  "bond-calculator": {
    ...{"name":"Bond calculator","inputs":[{"id":"face","label":"Face (par) value","type":"number","placeholder":"1000","required":true,"suffix":"$"},{"id":"coupon","label":"Annual coupon rate (%)","type":"number","placeholder":"5","required":true,"suffix":"%"},{"id":"years","label":"Years to maturity","type":"number","placeholder":"10","required":true,"suffix":"yr"},{"id":"yield","label":"Market yield (%)","type":"number","placeholder":"6","required":true,"suffix":"%"}],"output":{"type":"key-value","summary":"This bond's fair price is **{BondPrice}** — {Status}."}},
    calc(inputs) {
      const face = Number(inputs.face)||0; const coupon = (Number(inputs.coupon)||0)/100; const years = Number(inputs.years)||0; const yieldRate = (Number(inputs.yield)||0)/100; if (face<=0||years<=0) return { 'Error': 'Enter face value and years to maturity.' }; const annualCoupon = face*coupon; let price = 0; for (let y=1;y<=years;y++) { price += annualCoupon/Math.pow(1+yieldRate, y); } price += face/Math.pow(1+yieldRate, years); return { 'Bond Price': '$'+price.toFixed(2), 'Annual Coupon Payment': '$'+annualCoupon.toFixed(2), 'Status': price>face ? 'Trading at a premium' : (price<face ? 'Trading at a discount' : 'Trading at par') };
    },
  },
  "mutual-fund-calculator": {
    ...{"name":"Mutual fund calculator","inputs":[{"id":"initial","label":"Initial investment","type":"number","placeholder":"10000","required":true,"suffix":"$"},{"id":"monthly","label":"Monthly investment","type":"number","placeholder":"300","suffix":"$"},{"id":"rate","label":"Expected gross return (%)","type":"number","placeholder":"8","required":true,"suffix":"%"},{"id":"expense","label":"Expense ratio (%)","type":"number","placeholder":"0.5","suffix":"%"},{"id":"years","label":"Years invested","type":"number","placeholder":"20","required":true,"suffix":"yr"}],"output":{"type":"key-value","summary":"After fees, this fund could grow to **{FutureValue(netoffees)}**."}},
    calc(inputs) {
      const P = Number(inputs.initial)||0; const pmt = Number(inputs.monthly)||0; const grossRate = (Number(inputs.rate)||0)/100; const expenseRatio = (Number(inputs.expense)||0)/100; const years = Number(inputs.years)||0; const netRate = grossRate-expenseRatio; if (years<=0) return { 'Error': 'Enter the number of years.' }; const r = netRate/12; const n = years*12; const fv = P*Math.pow(1+r,n) + (r===0 ? pmt*n : pmt*((Math.pow(1+r,n)-1)/r)); const invested = P+pmt*n; return { 'Future Value (net of fees)': '$'+fv.toFixed(2), 'Total Invested': '$'+invested.toFixed(2), 'Net Annual Return': (netRate*100).toFixed(2)+'%' };
    },
  },
  "marriage-tax-calculator": {
    ...{"name":"Marriage tax calculator","inputs":[{"id":"income1","label":"Spouse 1 income","type":"number","placeholder":"70000","required":true,"suffix":"$"},{"id":"income2","label":"Spouse 2 income","type":"number","placeholder":"70000","required":true,"suffix":"$"}],"output":{"type":"key-value","summary":"Filing jointly costs **{TaxifFilingJointly}** in federal tax versus **{TaxifFilingasTwoSingles}** filing separately as singles."}},
    calc(inputs) {
      const BRACKETS_SINGLE = [[0,0.10],[12400,0.12],[50400,0.22],[105700,0.24],[201775,0.32],[256225,0.35],[640600,0.37]]; const BRACKETS_MFJ = [[0,0.10],[24800,0.12],[100800,0.22],[211400,0.24],[403550,0.32],[512450,0.35],[768700,0.37]]; function taxFor(income, brackets) { let tax = 0; for (let i=0;i<brackets.length;i++) { const [threshold, rate] = brackets[i]; const next = i+1<brackets.length ? brackets[i+1][0] : Infinity; if (income>threshold) tax += (Math.min(income, next)-threshold)*rate; } return tax; } const income1 = Number(inputs.income1)||0; const income2 = Number(inputs.income2)||0; if (income1<=0 && income2<=0) return { 'Error': 'Enter at least one income.' }; const singleTax = taxFor(income1-16100, BRACKETS_SINGLE)+taxFor(income2-16100, BRACKETS_SINGLE); const jointTax = taxFor(income1+income2-32200, BRACKETS_MFJ); const diff = jointTax-singleTax; const label = diff>0 ? 'Marriage Penalty' : 'Marriage Bonus'; const result = { 'Tax if Filing as Two Singles': '$'+singleTax.toFixed(2), 'Tax if Filing Jointly': '$'+jointTax.toFixed(2) }; result[label] = '$'+Math.abs(diff).toFixed(2); return result;
    },
  },
  "estate-tax-calculator": {
    ...{"name":"Estate tax calculator","inputs":[{"id":"estate","label":"Total estate value","type":"number","placeholder":"20000000","required":true,"suffix":"$"},{"id":"exemption","label":"Exemption amount","type":"number","placeholder":"15000000","suffix":"$"},{"id":"rate","label":"Estate tax rate (%)","type":"number","placeholder":"40","suffix":"%"}],"output":{"type":"key-value","summary":"Estimated federal estate tax is **{EstimatedEstateTax}**, leaving **{NettoHeirs}** to heirs."}},
    calc(inputs) {
      const estate = Number(inputs.estate)||0; const exemption = Number(inputs.exemption)||15000000; const rate = (Number(inputs.rate)||40)/100; if (estate<=0) return { 'Error': 'Enter the estate value.' }; const taxable = Math.max(estate-exemption, 0); const tax = taxable*rate; return { 'Taxable Estate': '$'+taxable.toFixed(2), 'Estimated Estate Tax': '$'+tax.toFixed(2), 'Net to Heirs': '$'+(estate-tax).toFixed(2) };
    },
  },
  "credit-card-calculator": {
    ...{"name":"Credit card calculator","inputs":[{"id":"balance","label":"Current balance","type":"number","placeholder":"5000","required":true,"suffix":"$"},{"id":"rate","label":"Interest rate (APR %)","type":"number","placeholder":"24","required":true,"suffix":"%"},{"id":"payment","label":"Monthly payment","type":"number","placeholder":"200","required":true,"suffix":"$"}],"output":{"type":"key-value","summary":"At that payment, you'll be debt-free in **{MonthstoPayOff}** months, paying **{TotalInterest}** in interest."}},
    calc(inputs) {
      const B = Number(inputs.balance)||0; const r = (Number(inputs.rate)||0)/1200; const pmt = Number(inputs.payment)||0; if (B<=0||pmt<=0) return { 'Error': 'Enter a balance and monthly payment.' }; if (pmt <= B*r) return { 'Error': 'Payment is too small — it does not even cover monthly interest of $'+(B*r).toFixed(2)+'.' }; const n = r===0 ? Math.ceil(B/pmt) : Math.ceil(-Math.log(1-B*r/pmt)/Math.log(1+r)); const totalInterest = Math.max(pmt*n-B,0); return { 'Months to Pay Off': String(n), 'Total Interest': '$'+totalInterest.toFixed(2), 'Total Paid': '$'+(pmt*n).toFixed(2) };
    },
  },
  "credit-cards-payoff-calculator": {
    ...{"name":"Credit cards payoff calculator","inputs":[{"id":"cards","label":"Cards (one per line: balance:APR:min payment)","type":"textarea","placeholder":"5000:24:150\n3000:19:100\n1500:22:60","required":true},{"id":"extra","label":"Extra monthly payment (applied to highest APR first)","type":"number","placeholder":"200","suffix":"$"}],"output":{"type":"key-value","summary":"Using the avalanche method, all cards are paid off in **{MonthstoPayOffAllCards}** months, costing **{TotalInterestPaid}** in interest."}},
    calc(inputs) {
      const lines = String(inputs.cards||'').split('\n').map(l=>l.trim()).filter(Boolean); const extra = Number(inputs.extra)||0; let cards = lines.map(line=>{ const parts = line.split(':').map(p=>parseFloat(p.trim())); return { balance: parts[0]||0, rate: (parts[1]||0)/1200, minPayment: parts[2]||0 }; }).filter(c=>c.balance>0); if (cards.length===0) return { 'Error': 'Enter at least one card as balance:APR:minpayment, e.g. 5000:24:150' }; cards.sort((a,b)=>b.rate-a.rate); let month = 0; let totalInterest = 0; const maxMonths = 600; while (cards.some(c=>c.balance>0.01) && month<maxMonths) { month++; let availableExtra = extra; cards.forEach(c=>{ if (c.balance<=0) return; const interest = c.balance*c.rate; totalInterest += interest; const pay = Math.min(c.minPayment, c.balance+interest); c.balance = Math.max(c.balance+interest-pay, 0); }); for (const c of cards) { if (availableExtra<=0) break; if (c.balance<=0) continue; const pay = Math.min(availableExtra, c.balance); c.balance -= pay; availableExtra -= pay; } } return { 'Months to Pay Off All Cards': String(month), 'Total Interest Paid': '$'+totalInterest.toFixed(2), 'Cards Entered': String(cards.length) };
    },
  },
  "debt-consolidation-calculator": {
    ...{"name":"Debt consolidation calculator","inputs":[{"id":"total","label":"Total existing debt","type":"number","placeholder":"20000","required":true,"suffix":"$"},{"id":"newRate","label":"New consolidation loan rate (%)","type":"number","placeholder":"10","required":true,"suffix":"%"},{"id":"years","label":"New loan term (years)","type":"number","placeholder":"5","required":true,"suffix":"yr"},{"id":"currentPayment","label":"Current total monthly payments (optional)","type":"number","placeholder":"900","suffix":"$"}],"output":{"type":"key-value","summary":"Your new consolidated payment is **{NewConsolidatedPayment}** per month."}},
    calc(inputs) {
      const total = Number(inputs.total)||0; const newRate = (Number(inputs.newRate)||0)/1200; const years = Number(inputs.years)||0; const n = years*12; const currentPayment = Number(inputs.currentPayment)||0; if (total<=0||n<=0) return { 'Error': 'Enter total debt and new loan term.' }; const newPayment = newRate===0 ? total/n : total*newRate*Math.pow(1+newRate,n)/(Math.pow(1+newRate,n)-1); const result = { 'New Consolidated Payment': '$'+newPayment.toFixed(2), 'Total Interest (New Loan)': '$'+Math.max(newPayment*n-total,0).toFixed(2) }; if (currentPayment>0) result['Monthly Savings'] = '$'+(currentPayment-newPayment).toFixed(2); return result;
    },
  },
  "repayment-calculator": {
    ...{"name":"Repayment calculator","inputs":[{"id":"balance","label":"Loan balance","type":"number","placeholder":"30000","required":true,"suffix":"$"},{"id":"rate","label":"Interest rate (%)","type":"number","placeholder":"6","required":true,"suffix":"%"}],"output":{"type":"table","summary":"Compare monthly payments across common repayment terms for your **{Balance}** balance."}},
    calc(inputs) {
      const balance = Number(inputs.balance)||0; const rate = (Number(inputs.rate)||0)/1200; if (balance<=0) return { 'Error': 'Enter your loan balance.' }; const terms = [10, 15, 20]; const rows = terms.map(years => { const n = years*12; const payment = rate===0 ? balance/n : balance*rate*Math.pow(1+rate,n)/(Math.pow(1+rate,n)-1); return { term: years+' years', payment: '$'+payment.toFixed(2), totalPaid: '$'+(payment*n).toFixed(2) }; }); return { 'Balance': '$'+balance.toFixed(2), table: { columns: [{ key: 'term', label: 'Term' }, { key: 'payment', label: 'Monthly Payment' }, { key: 'totalPaid', label: 'Total Paid' }], rows } };
    },
  },
  "student-loan-calculator": {
    ...{"name":"Student loan calculator","inputs":[{"id":"balance","label":"Loan balance","type":"number","placeholder":"35000","required":true,"suffix":"$"},{"id":"rate","label":"Interest rate (%)","type":"number","placeholder":"5.5","required":true,"suffix":"%"},{"id":"years","label":"Standard term (years)","type":"number","placeholder":"10","suffix":"yr"},{"id":"income","label":"Annual income (for income-driven estimate)","type":"number","placeholder":"50000","suffix":"$"}],"output":{"type":"key-value","summary":"Your standard payment is **{StandardMonthlyPayment}** per month."}},
    calc(inputs) {
      const balance = Number(inputs.balance)||0; const rate = (Number(inputs.rate)||0)/1200; const years = Number(inputs.years)||10; const income = Number(inputs.income)||0; if (balance<=0) return { 'Error': 'Enter your loan balance.' }; const n = years*12; const standardPayment = rate===0 ? balance/n : balance*rate*Math.pow(1+rate,n)/(Math.pow(1+rate,n)-1); const out = { 'Standard Monthly Payment': '$'+standardPayment.toFixed(2), 'Total Interest (Standard Plan)': '$'+Math.max(standardPayment*n-balance,0).toFixed(2) }; if (income>0) { const povertyLine = 15060; const discretionary = Math.max(income-1.5*povertyLine, 0); const idrPayment = discretionary*0.10/12; out['Est. Income-Driven Payment (10% of discretionary income)'] = '$'+idrPayment.toFixed(2); } return out;
    },
  },
  "college-cost-calculator": {
    ...{"name":"College cost calculator","inputs":[{"id":"currentCost","label":"Current annual cost","type":"number","placeholder":"25000","required":true,"suffix":"$"},{"id":"yearsUntil","label":"Years until enrollment","type":"number","placeholder":"10","required":true,"suffix":"yr"},{"id":"inflation","label":"College cost inflation (%/yr)","type":"number","placeholder":"5","suffix":"%"},{"id":"schoolYears","label":"Years of school","type":"number","placeholder":"4","suffix":"yr"}],"output":{"type":"table","summary":"Total projected college cost is **{TotalProjectedCost}**."}},
    calc(inputs) {
      const currentCost = Number(inputs.currentCost)||0; const yearsUntil = Number(inputs.yearsUntil)||0; const inflation = (Number(inputs.inflation)||5)/100; const schoolYears = Number(inputs.schoolYears)||4; if (currentCost<=0) return { 'Error': 'Enter the current annual cost.' }; let total = 0; const rows = []; for (let y=0;y<schoolYears;y++) { const yearCost = currentCost*Math.pow(1+inflation, yearsUntil+y); total += yearCost; rows.push({ year: 'School Year '+(y+1), cost: '$'+yearCost.toFixed(2) }); } return { 'Total Projected Cost': '$'+total.toFixed(2), 'First Year Cost': '$'+(currentCost*Math.pow(1+inflation, yearsUntil)).toFixed(2), table: { columns: [{ key: 'year', label: 'School Year' }, { key: 'cost', label: 'Projected Cost' }], rows } };
    },
  },
  "take-home-paycheck-calculator": {
    ...{"name":"Take-home pay calculator","inputs":[{"id":"salary","label":"Gross annual salary","type":"number","placeholder":"80000","required":true,"suffix":"$"},{"id":"status","label":"Filing status","type":"select","required":true,"options":["Single","Married Filing Jointly"]},{"id":"contribution401k","label":"401(k) contribution (%)","type":"number","placeholder":"5","suffix":"%"},{"id":"health","label":"Health insurance (monthly)","type":"number","placeholder":"200","suffix":"$"},{"id":"stateTax","label":"State tax rate (%, enter 0 if none)","type":"number","placeholder":"5","suffix":"%"}],"output":{"type":"key-value","summary":"Your estimated take-home pay is **{NetMonthlyPay}** per month (**{NetAnnualPay}**/year)."}},
    calc(inputs) {
      const BRACKETS_SINGLE = [[0,0.10],[12400,0.12],[50400,0.22],[105700,0.24],[201775,0.32],[256225,0.35],[640600,0.37]]; const BRACKETS_MFJ = [[0,0.10],[24800,0.12],[100800,0.22],[211400,0.24],[403550,0.32],[512450,0.35],[768700,0.37]]; function taxFor(income, brackets) { let tax = 0; for (let i=0;i<brackets.length;i++) { const [threshold, rate] = brackets[i]; const next = i+1<brackets.length ? brackets[i+1][0] : Infinity; if (income>threshold) tax += (Math.min(income, next)-threshold)*rate; } return tax; } const gross = Number(inputs.salary)||0; const contrib401k = (Number(inputs.contribution401k)||0)/100; const healthMonthly = Number(inputs.health)||0; const stateTaxRate = (Number(inputs.stateTax)||0)/100; if (gross<=0) return { 'Error': 'Enter your gross annual salary.' }; const contribution = gross*contrib401k; const taxableIncome = gross-contribution; const brackets = inputs.status==='Married Filing Jointly' ? BRACKETS_MFJ : BRACKETS_SINGLE; const fedTax = taxFor(taxableIncome-(inputs.status==='Married Filing Jointly' ? 32200 : 16100), brackets); const stateTax = taxableIncome*stateTaxRate; const ficaTax = Math.min(gross, 184500)*0.062 + gross*0.0145; const healthAnnual = healthMonthly*12; const netAnnual = gross-contribution-fedTax-stateTax-ficaTax-healthAnnual; return { 'Federal Tax': '$'+fedTax.toFixed(2), 'FICA (SS + Medicare)': '$'+ficaTax.toFixed(2), 'State Tax': '$'+stateTax.toFixed(2), '401(k) Contribution': '$'+contribution.toFixed(2), 'Net Annual Pay': '$'+netAnnual.toFixed(2), 'Net Monthly Pay': '$'+(netAnnual/12).toFixed(2) };
    },
  },
  "interest-rate-calculator": {
    ...{"name":"Interest rate calculator","inputs":[{"id":"amount","label":"Loan amount","type":"number","placeholder":"20000","required":true,"suffix":"$"},{"id":"payment","label":"Monthly payment","type":"number","placeholder":"400","required":true,"suffix":"$"},{"id":"years","label":"Term (years)","type":"number","placeholder":"5","required":true,"suffix":"yr"}],"output":{"type":"key-value","summary":"The implied annual interest rate is **{ImpliedAnnualRate(APR)}**."}},
    calc(inputs) {
      const P = Number(inputs.amount)||0; const pmt = Number(inputs.payment)||0; const n = (Number(inputs.years)||0)*12; if (P<=0||pmt<=0||n<=0) return { 'Error': 'Enter loan amount, payment, and term.' }; function paymentAt(r) { return r===0 ? P/n : P*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1); } let low=0, high=0.5, mid=0; for (let i=0;i<100;i++) { mid = (low+high)/2; const val = paymentAt(mid); if (Math.abs(val-pmt)<0.01) break; if (val>pmt) high=mid; else low=mid; } return { 'Implied Monthly Rate': (mid*100).toFixed(4)+'%', 'Implied Annual Rate (APR)': (mid*1200).toFixed(2)+'%' };
    },
  },
  "down-payment-calculator": {
    ...{"name":"Down payment calculator","inputs":[{"id":"price","label":"Home price","type":"number","placeholder":"400000","required":true,"suffix":"$"},{"id":"percent","label":"Down payment (%)","type":"number","placeholder":"20","required":true,"suffix":"%"}],"output":{"type":"key-value","summary":"You need **{DownPayment}** down, leaving a mortgage of **{LoanAmount}**."}},
    calc(inputs) {
      const p = Number(inputs.price)||0; const pct = (Number(inputs.percent)||0)/100; if (p<=0) return { 'Error': 'Enter the home price.' }; const down = p*pct; return { 'Down Payment': '$'+down.toFixed(2), 'Loan Amount': '$'+(p-down).toFixed(2), 'At 5% Down': '$'+(p*0.05).toFixed(2), 'At 10% Down': '$'+(p*0.10).toFixed(2), 'At 20% Down': '$'+(p*0.20).toFixed(2) };
    },
  },
  "canadian-mortgage-calculator": {
    ...{"name":"Canadian mortgage calculator","inputs":[{"id":"amount","label":"Mortgage amount","type":"number","placeholder":"360000","required":true,"suffix":"$"},{"id":"rate","label":"Nominal interest rate (% per year)","type":"number","placeholder":"5.5","required":true,"suffix":"%"},{"id":"years","label":"Amortization (years)","type":"number","placeholder":"25","required":true,"suffix":"yr"}],"output":{"type":"key-value","summary":"Your estimated monthly payment is **{MonthlyPayment}**, using Canadian semi-annual compounding."}},
    calc(inputs) {
      const P = Number(inputs.amount)||0; const rate = (Number(inputs.rate)||0)/100; const years = Number(inputs.years)||0; if (P<=0||years<=0) return { 'Error': 'Enter mortgage amount and amortization period.' }; const n = years*12; const canadianMonthlyRate = Math.pow(1+rate/2, 2/12)-1; const payment = canadianMonthlyRate===0 ? P/n : P*canadianMonthlyRate*Math.pow(1+canadianMonthlyRate,n)/(Math.pow(1+canadianMonthlyRate,n)-1); return { 'Monthly Payment': '$'+payment.toFixed(2), 'Total Interest': '$'+(payment*n-P).toFixed(2), 'Total Cost': '$'+(payment*n).toFixed(2), 'Effective Monthly Rate': (canadianMonthlyRate*100).toFixed(4)+'%' };
    },
  },
  "sip-calculator": {
    ...{"name":"SIP calculator","inputs":[{"id":"mode","label":"Solve for","type":"select","ui":"segmented","options":["Future value","Monthly amount"],"placeholder":"Future value","required":true},{"id":"monthly","label":"Monthly investment","type":"number","placeholder":"5000","required":true,"suffix":"$","showWhen":{"id":"mode","value":"Future value"}},{"id":"goal","label":"Amount you want to reach","type":"number","placeholder":"5000000","required":true,"suffix":"$","showWhen":{"id":"mode","value":"Monthly amount"}},{"id":"rate","label":"Expected return (per year)","type":"number","placeholder":"12","required":true,"suffix":"%"},{"id":"years","label":"Investment period","type":"number","placeholder":"10","required":true,"suffix":"yr"},{"id":"stepup","label":"Raise the amount every year by (optional)","type":"number","placeholder":"0","required":false,"suffix":"%"},{"id":"inflation","label":"Inflation per year (optional)","type":"number","placeholder":"0","required":false,"suffix":"%"}],"output":{"types":["line-chart","table"],"chartSeries":[{"key":"Invested","label":"Invested"},{"key":"Value","label":"Value"}],"summary":"Investing for {Period} could be worth about {Amountinvested} put in plus {Estimatedgain} of growth, if the return holds. Returns are not guaranteed."},"stacked":true},
    calc(inputs) {
      const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
      const fmt = (n) => '$' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      const plain = (n) => Number(n).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
      
      const years = Math.floor(num(inputs.years));
      const annual = num(inputs.rate);
      const step = Math.max(0, num(inputs.stepup)) / 100;
      const inflation = Math.max(0, num(inputs.inflation)) / 100;
      if (years < 1 || years > 60) return { 'Error': 'Enter a period between 1 and 60 years.' };
      if (annual < 0 || annual > 100) return { 'Error': 'Enter an expected return between 0 and 100.' };
      if (step > 1) return { 'Error': 'Enter a yearly step-up of 100 or less.' };
      const i = annual / 12 / 100;
      const simulate = (first) => {
        let balance = 0; let invested = 0;
        const rows = [];
        for (let y = 0; y < years; y++) {
          const amount = first * Math.pow(1 + step, y);
          for (let m = 0; m < 12; m++) { balance = (balance + amount) * (1 + i); invested += amount; }
          rows.push({ year: y + 1, invested, value: balance });
        }
        return { balance, invested, rows };
      };
      const solveAmount = inputs.mode === 'Monthly amount';
      let first;
      if (solveAmount) {
        const goal = num(inputs.goal);
        if (goal <= 0) return { 'Error': 'Enter the amount you want to reach.' };
        first = goal / simulate(1).balance;
      } else {
        first = num(inputs.monthly);
        if (first <= 0) return { 'Error': 'Enter the monthly amount you invest.' };
      }
      const run = simulate(first);
      const out = {};
      if (solveAmount) { out['Monthly SIP needed'] = fmt(first); out['Target amount'] = fmt(run.balance); } else { out['Future value'] = fmt(run.balance); }
      out['Amount invested'] = fmt(run.invested);
      out['Estimated gain'] = fmt(run.balance - run.invested);
      if (inflation > 0) out['Value in today\'s money'] = fmt(run.balance / Math.pow(1 + inflation, years));
      out['Period'] = years + (years === 1 ? ' year' : ' years');
      out.series = run.rows.map((r) => ({ x: 'Y' + r.year, Invested: Math.round(r.invested), Value: Math.round(r.value) }));
      out.table = { columns: [{ key: 'year', label: 'Year' }, { key: 'invested', label: 'Invested' }, { key: 'value', label: 'Value' }, { key: 'gain', label: 'Gain' }], rows: run.rows.map((r) => ({ year: r.year, invested: plain(r.invested), value: plain(r.value), gain: plain(r.value - r.invested) })) };
      return out;
    },
  },
  "gst-calculator": {
    ...{"name":"GST calculator","inputs":[{"id":"mode","label":"What do you want to do","type":"select","ui":"segmented","options":["Add GST","Remove GST"],"placeholder":"Add GST","required":true},{"id":"amount","label":"Amount","type":"number","placeholder":"10000","required":true,"suffix":"$"},{"id":"rate","label":"GST rate","type":"number","placeholder":"18","required":true,"suffix":"%","presets":[],"note":"Rates change and differ by item. Confirm the rate for your goods or service on the official GST site before you rely on this.","noteHref":"https://www.cbic.gov.in/","noteLink":"Official source: cbic.gov.in"},{"id":"supply","label":"Type of supply","type":"select","ui":"segmented","options":["Within one state","Between states"],"placeholder":"Within one state","required":true}],"output":{"type":"key-value","summary":"The GST is **{GST}** and the amount including GST is **{AmountincludingGST}**."}},
    calc(inputs) {
      const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
      const fmt = (n) => '$' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      const plain = (n) => Number(n).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
      
      const amount = num(inputs.amount);
      const rate = num(inputs.rate);
      if (amount <= 0) return { 'Error': 'Enter an amount greater than 0.' };
      if (rate < 0 || rate > 100) return { 'Error': 'Enter a GST rate between 0 and 100.' };
      const cents = (n) => Math.round(n * 100) / 100;
      let base; let gst; let total;
      if (inputs.mode === 'Remove GST') {
        total = amount;
        base = cents(amount * 100 / (100 + rate));
        gst = cents(total - base);
      } else {
        base = amount;
        gst = cents(amount * rate / 100);
        total = cents(base + gst);
      }
      const out = {};
      if (inputs.mode === 'Remove GST') { out['Amount before GST'] = fmt(base); out['GST'] = fmt(gst); out['Amount including GST'] = fmt(total); } else { out['Amount including GST'] = fmt(total); out['GST'] = fmt(gst); out['Amount before GST'] = fmt(base); }
      if (inputs.supply === 'Between states') { out['IGST'] = fmt(gst); } else { out['CGST'] = fmt(gst / 2); out['SGST'] = fmt(gst / 2); }
      return out;
    },
  },
};
