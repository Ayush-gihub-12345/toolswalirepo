// Search copy for the distribution and plot calculators. Same shape as tools-prob.js.
export const DIST_SEO = {
  "benfords-law-calculator": {
    title: "Benford's law calculator: test the first digits of your numbers",
    steps: ["Paste your numbers, such as invoice totals or populations.", "Read the verdict and the mean absolute deviation from Benford's law.", "Compare your first-digit shares with the expected ones in the chart and table."],
    faq: [
      ["What is Benford's law?", "In many real data sets the first digit is 1 about 30% of the time and 9 only about 5%. The chance of the first digit d is log10(1 + 1/d)."],
      ["Does failing the test mean fraud?", "No. It is a warning sign only. Data with a narrow range, assigned numbers such as phone numbers, or rounded and capped values often breaks the law for honest reasons."],
      ["How many numbers do I need?", "Aim for at least 100, ideally many more, and numbers that spread over several orders of magnitude. Small samples give shaky results."],
    ],
  },
  "beta-distribution-calculator": {
    title: "Beta distribution calculator: probability, quantile, mean and curve",
    steps: ["Enter the shapes α and β.", "Choose below, above, between, outside or an inverse quantile, and give your value.", "Read the chance, the mean, the variance and the shaded curve."],
    faq: [
      ["What is the beta distribution used for?", "It describes a number between 0 and 1, such as a proportion or a probability. It is the usual prior for a chance in Bayesian statistics."],
      ["How do α and β change the shape?", "Equal values give a symmetric curve. A bigger α pushes it towards 1, a bigger β towards 0. Values below 1 give a U-shape, and 1 and 1 give a flat line."],
    ],
  },
  "binomial-distribution-calculator": {
    title: "Binomial distribution calculator: chance of k successes in n trials",
    steps: ["Enter the number of trials n and the chance of success p.", "Choose exactly, at most, at least or between, and give k.", "Read the chance, the mean and standard deviation, and the bar chart."],
    faq: [
      ["When can I use the binomial distribution?", "When there are a fixed number of independent trials, each with only two outcomes and the same chance of success."],
      ["What are the mean and variance?", "The mean is n × p and the variance is n × p × (1 − p)."],
      ["What if the draws change the chances?", "If you draw without replacement from a small group, the trials are not independent. Use the hypergeometric distribution instead."],
    ],
  },
  "box-plot-calculator": {
    title: "Box plot calculator: five-number summary, IQR and outliers",
    steps: ["Paste your numbers.", "Pick the quartile method and the whisker multiplier (1.5 is usual).", "Read the summary, the outliers and the box plot, and download it as an SVG."],
    faq: [
      ["How are the quartiles worked out?", "By default the data is split at the median and the median of each half is taken, leaving the middle value out when the count is odd. You can switch to the linear method that spreadsheets use."],
      ["What counts as an outlier?", "Any value more than 1.5 × IQR below Q1 or above Q3. The whiskers stop at the furthest values inside those fences."],
      ["Why do I get different quartiles in a spreadsheet?", "Spreadsheets use several different quartile methods. Choose the linear option here to match QUARTILE.INC."],
    ],
  },
  "central-limit-theorem-calculator": {
    title: "Central limit theorem calculator: sample means, totals and a simulation",
    steps: ["Enter the population mean, standard deviation and the sample size.", "Choose the mean or the total, and the chance you want to find.", "Press Draw the samples to see sample means form a bell curve."],
    faq: [
      ["What does the central limit theorem say?", "For a large enough sample, the mean of the sample is close to normal with mean μ and standard deviation σ/√n, whatever the shape of the population."],
      ["How big must n be?", "About 30 is the usual rule. A very skewed population needs more, and a normal population works for any n."],
      ["How is the total different from the mean?", "The total of n values has mean n × μ and standard deviation σ × √n."],
    ],
  },
  "chi-square-calculator": {
    title: "Chi-square calculator: goodness of fit and independence tests",
    steps: ["Choose goodness of fit or independence.", "Enter the observed counts, with expected counts or a table of counts.", "Read χ², the p-value, the critical value and the decision."],
    faq: [
      ["When do I use goodness of fit and when independence?", "Use goodness of fit to compare one set of counts with expected counts. Use independence to test whether two categories in a table of counts are linked."],
      ["What does a small p-value mean?", "If the p-value is below your α, usually 0.05, the counts differ from what H₀ predicts by more than chance would explain."],
      ["When is the test unreliable?", "When expected counts are below 5 in many cells. The calculator warns you."],
    ],
  },
  "class-width-calculator": {
    title: "Class width calculator: width and limits for a frequency table",
    steps: ["Enter the smallest and largest value and the number of classes.", "Say how many decimal places your data has.", "Read the class width and the table of class limits and midpoints."],
    faq: [
      ["How is the class width found?", "Divide the range (largest minus smallest) by the number of classes and round up to the next step of your data's precision."],
      ["Why round up?", "Rounding down could leave the largest value outside the last class. If the division is exact, the width is made one step bigger for the same reason."],
    ],
  },
  "confidence-interval-calculator": {
    title: "Confidence interval calculator: mean and proportion with margin of error",
    steps: ["Choose a mean (from a summary or from your numbers) or a proportion.", "Enter your sample figures and the confidence level.", "Read the interval, the margin of error and the critical value used."],
    faq: [
      ["Do I use t or z?", "Use t when the standard deviation comes from your sample, which is the usual case. Use z only when the population standard deviation is known."],
      ["What does 95% confidence mean?", "If you repeated the sampling many times, about 95% of the intervals built this way would contain the true value."],
      ["Which method for a proportion?", "The Wilson interval is better for small samples or proportions near 0 or 1. The Wald interval is the simple classic formula."],
    ],
  },
  "continuity-correction-calculator": {
    title: "Continuity correction calculator: normal approximation for counts",
    steps: ["Choose a binomial or Poisson count and enter its numbers.", "Choose the chance you want, such as at most 8.", "Compare the exact answer with the corrected and uncorrected normal answers."],
    faq: [
      ["What is the continuity correction?", "A count is a whole number but the normal curve is smooth, so each whole number k is treated as the range from k − 0.5 to k + 0.5."],
      ["When does the approximation work?", "For a binomial when n·p and n·(1 − p) are both at least 5, and for a Poisson when λ is at least 10."],
    ],
  },
  "dot-plot-calculator": {
    title: "Dot plot calculator: stack a dot for every value",
    steps: ["Paste your numbers.", "Look at the dots stacked over a number line.", "Read the most common value and the count at each value."],
    faq: [
      ["When is a dot plot useful?", "For small or medium data sets where you want to see every value, the shape and any gaps or outliers."],
      ["What if I have many different values?", "Use the histogram instead. A dot plot works best when many values repeat."],
    ],
  },
  "effect-size-calculator": {
    title: "Effect size calculator: Cohen's d, Hedges' g and Glass's delta",
    steps: ["Enter the mean, standard deviation and size of each group.", "Read Cohen's d and the size label.", "Check Hedges' g, Glass's Δ, the interval for d and the overlap."],
    faq: [
      ["What is Cohen's d?", "The difference between two means divided by their pooled standard deviation. It tells you how big the difference is in a way that does not depend on the units."],
      ["What counts as a big effect?", "As a rough guide 0.2 is small, 0.5 is medium and 0.8 is large. What matters in practice depends on the field."],
      ["How is Hedges' g different?", "It applies a small-sample correction to d, so it is slightly smaller, mostly for groups under about 20."],
    ],
  },
  "empirical-rule-calculator": {
    title: "Empirical rule calculator: the 68-95-99.7 rule from mean and SD",
    steps: ["Enter the mean and the standard deviation.", "Read the ranges that hold about 68%, 95% and 99.7% of the values.", "Add a value of your own to see its z-score."],
    faq: [
      ["What is the empirical rule?", "For bell-shaped data, about 68% of values lie within one standard deviation of the mean, 95% within two and 99.7% within three."],
      ["Does it work for any data?", "No. It needs a roughly normal distribution. For other shapes use Chebyshev's theorem, which is safer but gives smaller shares."],
    ],
  },
  "exponential-distribution-calculator": {
    title: "Exponential distribution calculator: waiting-time probability",
    steps: ["Enter the rate λ, or the mean waiting time.", "Choose below, above, between or an inverse quantile.", "Read the chance, the mean and the shaded curve."],
    faq: [
      ["What does the exponential distribution model?", "The waiting time until the next event when events happen independently at a steady average rate λ."],
      ["What does memoryless mean?", "Having already waited a while does not change how much longer you wait. The chance of waiting another t is the same as at the start."],
    ],
  },
  "exponential-growth-prediction-calculator": {
    title: "Exponential growth prediction calculator: value, doubling time and target",
    steps: ["Enter the starting value, the growth rate per period and the number of periods.", "Choose growth per period or continuous growth.", "Read the predicted value, the doubling time and the curve."],
    faq: [
      ["What formula is used?", "For growth at the end of each period it is x₀ × (1 + r)ᵗ. For continuous growth it is x₀ × e^(r × t), where r is the rate as a decimal."],
      ["How is the doubling time found?", "It is ln 2 divided by the growth constant. A negative rate gives a half-life in the same way."],
      ["Can I find how long it takes to reach a target?", "Yes. Add a target value and the time is shown."],
    ],
  },
  "frequency-distribution-calculator": {
    title: "Frequency distribution calculator: frequency table with cumulative counts",
    steps: ["Choose numbers in classes, numbers counted one by one, or words.", "Paste your data and set the classes if needed.", "Read the frequency table and the chart."],
    faq: [
      ["What does a frequency distribution show?", "How many times each value, or each range of values, occurs in your data."],
      ["How are the classes made?", "You choose the number of classes or a class width. Each class includes its lower limit and leaves out its upper limit, except the last class."],
      ["What is cumulative frequency?", "A running total of the frequencies up to and including each class."],
    ],
  },
  "frequency-polygon-calculator": {
    title: "Frequency polygon calculator: midpoints, counts and a line graph",
    steps: ["Paste your numbers.", "Choose the number of classes or the class width.", "Read the midpoints and frequencies and see the polygon."],
    faq: [
      ["How is a frequency polygon drawn?", "Plot a dot at each class midpoint at the height of its frequency, join the dots, and close the line at zero one class beyond each end."],
      ["When is it better than a histogram?", "When you want to compare the shapes of two or more distributions on one chart."],
    ],
  },
  "geometric-distribution-calculator": {
    title: "Geometric distribution calculator: chance of the first success on trial k",
    steps: ["Enter the chance of success p on each trial.", "Choose exactly, at most, at least or between, and give k.", "Read the chance, the mean number of trials and the chart."],
    faq: [
      ["What does k mean here?", "The number of the trial on which the first success happens. k = 1 means it succeeds straight away."],
      ["What is the average number of trials?", "1 divided by p. With a chance of 1 in 6, the average wait for the first six is 6 rolls."],
    ],
  },
  "histogram-calculator": {
    title: "Histogram calculator: bins, counts and a chart you can save",
    steps: ["Paste your numbers.", "Choose the number of bins or the bin width, and a first edge if you like.", "Read the counts, the summary figures and the histogram, and save it as an SVG."],
    faq: [
      ["How many bins should I use?", "There is no single rule. Try a few. Too few bins hide the shape, too many make it jagged. A bin count near the square root of the number of values is a common start."],
      ["Which bin does a value on an edge fall in?", "Bars include their lower edge and leave out their upper edge, except the last bar, which includes both."],
    ],
  },
  "hypergeometric-distribution-calculator": {
    title: "Hypergeometric distribution calculator: draws without replacement",
    steps: ["Enter the population size N, the successes K in it and the sample size n.", "Choose exactly, at most, at least or between, and give k.", "Read the chance, the mean and the chart."],
    faq: [
      ["When do I use the hypergeometric distribution?", "When you draw without replacement from a small group with two kinds of item, such as defective and good parts, or winning and losing lottery numbers."],
      ["How is it different from the binomial?", "The binomial assumes independent trials. Without replacement each draw changes the chances of the next, which the hypergeometric takes into account."],
    ],
  },
  "inverse-normal-distribution-calculator": {
    title: "Inverse normal distribution calculator: value and z-score from a chance",
    steps: ["Enter the mean and standard deviation (0 and 1 for a z-score).", "Choose which area you know: left tail, right tail, middle or both tails.", "Read the value x and its z-score, with the area shaded."],
    faq: [
      ["What is the inverse normal distribution?", "It runs the normal distribution backwards: you give the area, or the chance, and it gives back the value that cuts it off."],
      ["How do I get a critical z-value?", "Use mean 0 and standard deviation 1. For a 95% interval choose the middle 95%, which gives about ±1.96."],
    ],
  },
  "lognormal-distribution-calculator": {
    title: "Lognormal distribution calculator: probability, quantile and mean",
    steps: ["Enter μ and σ, the mean and standard deviation of ln X.", "Choose below, above, between, outside or an inverse quantile.", "Read the chance, the mean, median and the shaded curve."],
    faq: [
      ["What is a lognormal distribution?", "A variable is lognormal when its logarithm is normal. It is always positive and skewed to the right, like incomes or stock prices."],
      ["Are μ and σ the mean and standard deviation of X?", "No. They are the mean and standard deviation of ln X. The mean of X is e^(μ + σ²/2)."],
    ],
  },
  "negative-binomial-distribution-calculator": {
    title: "Negative binomial distribution calculator: waiting for r successes",
    steps: ["Enter the number of successes r you want and the chance p of each trial.", "Choose whether k counts trials or failures, then the chance you want.", "Read the chance, the mean and the chart."],
    faq: [
      ["What does the negative binomial count?", "The number of trials needed to get r successes, or equally the number of failures before the r-th success."],
      ["How does it relate to the geometric distribution?", "With r = 1 it is the geometric distribution."],
    ],
  },
  "normal-distribution-calculator": {
    title: "Normal distribution calculator: bell curve probability and z-scores",
    steps: ["Enter the mean and the standard deviation.", "Choose below, above, between, outside or an inverse quantile, and give your value.", "Read the chance, the z-score and the shaded bell curve."],
    faq: [
      ["How is the chance found?", "The chance is the area under the bell curve over the range you choose. The calculator turns your value into a z-score and uses the standard normal curve."],
      ["What is a z-score?", "The number of standard deviations a value is above or below the mean."],
      ["Can I go from a chance back to a value?", "Yes. Choose the inverse option and enter the chance."],
    ],
  },
  "normal-probability-sampling-distributions-calculator": {
    title: "Normal probability calculator for sampling distributions: sample means",
    steps: ["Enter the population mean, standard deviation and the sample size.", "Add the population size if it is small, to apply the finite population correction.", "Choose the chance you want and read it with the z-score and curve."],
    faq: [
      ["What is the standard error?", "The standard deviation of the sample mean, σ divided by the square root of n."],
      ["When is the finite population correction used?", "When you sample more than about 5% of a small population without replacement. It shrinks the standard error by √((N − n)/(N − 1))."],
    ],
  },
  "pie-chart-calculator": {
    title: "Pie chart calculator: percentages, angles and a chart to save",
    steps: ["Type one slice per line: a label and a number.", "Read the percentage and the angle of each slice.", "Download the pie chart as an SVG."],
    faq: [
      ["How is the angle of a slice found?", "Divide the slice's value by the total and multiply by 360 degrees."],
      ["Can I use negative values?", "No. A pie chart shows parts of a whole, so every value must be zero or more."],
    ],
  },
  "poisson-distribution-calculator": {
    title: "Poisson distribution calculator: chance of k events at an average rate",
    steps: ["Enter the average number of events λ in your time or space.", "Choose exactly, at most, at least or between, and give k.", "Read the chance, the mean and the chart."],
    faq: [
      ["When is the Poisson distribution used?", "For counting events in a fixed time or space when they happen independently at a steady average rate, such as calls per hour."],
      ["What are its mean and variance?", "Both equal λ."],
    ],
  },
  "rayleigh-distribution-calculator": {
    title: "Rayleigh distribution calculator: probability, mean and curve",
    steps: ["Enter the scale σ.", "Choose below, above, between, outside or an inverse quantile.", "Read the chance, the mean and the shaded curve."],
    faq: [
      ["Where does the Rayleigh distribution appear?", "It is the length of a two-dimensional vector whose parts are independent normal numbers with the same σ, so it is used for wind speed and signal strength."],
      ["Is σ the standard deviation?", "No. σ is the scale and the mode. The mean is σ√(π/2)."],
    ],
  },
  "relative-frequency-calculator": {
    title: "Relative frequency calculator: counts, shares and percentages",
    steps: ["Paste your values, one per line or separated by commas.", "Choose how to order the table.", "Read the count, relative frequency and percentage of each value."],
    faq: [
      ["What is relative frequency?", "A count divided by the total number of values. All the relative frequencies add up to 1, or 100%."],
      ["What is the cumulative relative frequency?", "The running total of the relative frequencies, which reaches 1 at the last value."],
    ],
  },
  "sampling-distribution-sample-proportion-calculator": {
    title: "Sampling distribution of the sample proportion calculator",
    steps: ["Enter the population proportion p and the sample size n.", "Choose the chance you want for the sample proportion p̂.", "Read the chance, the standard error and the condition check."],
    faq: [
      ["What is the distribution of p̂?", "Approximately normal with mean p and standard deviation √(p(1 − p)/n)."],
      ["When is the normal approximation valid?", "When both n·p and n·(1 − p) are at least 10. The calculator checks it for you."],
    ],
  },
  "smpx-distribution-calculator": {
    title: "SMp(x) distribution calculator: the six-parameter probability function",
    steps: ["Enter PXmin, Xmax, ML, p₁, p₂ and Max.", "Give an x to evaluate, and a range if you want a chance.", "Read SMp(x), the area, the mean and the plotted function."],
    faq: [
      ["What is the SMp(x) function?", "A six-parameter function from the Statistical Models Project. It rises from 0 at PXmin to Max at ML with power p₁, then falls to 0 at Xmax with power p₂."],
      ["How are the chances found?", "The area over your range is divided by the total area under the function. Both are found numerically."],
    ],
  },
  "stem-and-leaf-plot-calculator": {
    title: "Stem and leaf plot calculator: stems, leaves and a key",
    steps: ["Paste your numbers.", "Pick the leaf digit, or let the calculator choose.", "Read the plot and its key."],
    faq: [
      ["What are stems and leaves?", "Each value is split into a stem, all digits but the last, and a leaf, the last digit. Rows with more leaves show where the data is concentrated."],
      ["Can it handle decimals?", "Yes. Choose tenths or hundredths as the leaf digit, or leave it on automatic."],
    ],
  },
  "uniform-distribution-calculator": {
    title: "Uniform distribution calculator: probability between a and b",
    steps: ["Enter the lowest value a and the highest value b.", "Choose below, above, between, outside or an inverse quantile.", "Read the chance, the mean, the variance and the chart."],
    faq: [
      ["How is a chance found for a uniform distribution?", "It is the length of your range divided by the length of the whole interval, b − a."],
      ["What are the mean and the variance?", "The mean is (a + b) / 2 and the variance is (b − a)² / 12."],
    ],
  },
  "upper-control-limit-calculator": {
    title: "Upper control limit calculator: UCL and LCL for control charts",
    steps: ["Choose the kind of control chart.", "Enter the center line and the other figures it asks for.", "Read the upper and lower control limits."],
    faq: [
      ["How are control limits set?", "They are the center line plus and minus L standard deviations of the plotted value. L is usually 3, which gives the familiar three-sigma limits."],
      ["Why is the lower limit sometimes 0?", "For counts and fractions the calculated lower limit can be negative, but nothing can be below zero, so it is shown as 0."],
      ["Which chart should I use?", "X-bar for averages of measurements, p and np for defective items, and c and u for counts of defects."],
    ],
  },
  "weibull-distribution-calculator": {
    title: "Weibull distribution calculator: reliability, failure rate and curve",
    steps: ["Enter the shape k and the scale λ.", "Choose below, above, between, outside or an inverse quantile.", "Read the chance, the failure rate at x, the mean and the curve."],
    faq: [
      ["What does the shape k mean?", "With k below 1 the failure rate falls over time, with k = 1 it is constant (the exponential distribution), and above 1 it rises as parts wear out."],
      ["What is the scale λ?", "The characteristic life: about 63.2% of items have failed by time λ, whatever the shape."],
    ],
  },
};
