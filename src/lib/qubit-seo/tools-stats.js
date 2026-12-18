// Search copy for the statistics tools. Same shape as tools-docs.js.
export const STATS_SEO = {
  "accuracy-calculator": {
    title: "Accuracy calculator: precision, recall, F1 and confusion matrix",
    steps: ["Paste two columns: the real answer and the predicted answer.", "Read the accuracy, precision, recall, F1 and confusion matrix, or the error measures for numbers.", "Copy the summary or download a CSV or JSON report."],
    faq: [
      ["What is the difference between accuracy and F1?", "Accuracy is the share of predictions that were right. F1 balances precision and recall, so it is more honest when one class is much rarer than another."],
      ["Does it work for numbers as well as labels?", "Yes. Labels give a classification report. Numbers give MAE, RMSE, R² and the average error."],
      ["Is my data uploaded?", "No. Everything is worked out in your browser."],
    ],
  },
  "anova-calculator": {
    title: "ANOVA calculator: one-way analysis of variance with post-hoc tests",
    steps: ["Paste your groups, one column per group or a group column and a value column.", "Read the F value, p-value, effect size and the ANOVA table.", "Check the pairwise comparisons to see which groups differ."],
    faq: [
      ["What does a small p-value mean?", "That the group averages are unlikely to all be equal. It does not say which groups differ, so check the pairwise table."],
      ["Do the groups need the same size?", "No. Groups can have different numbers of values, and empty cells are skipped."],
      ["What is the post-hoc test?", "Each pair of groups is compared with a t-test, and the p-values are corrected with Bonferroni so many comparisons do not give false alarms."],
    ],
  },
  "bayes-theorem-calculator": {
    title: "Bayes' theorem calculator: posterior probability from a prior and a test",
    steps: ["Enter the prior, the sensitivity and the false positive rate, or add several hypotheses.", "Read the posterior probability and the 2×2 table of counts.", "Copy the result or download a report."],
    faq: [
      ["Why is a positive test often still unlikely to be right?", "When the condition is rare, even a small false positive rate produces many false alarms compared with true cases, so the posterior stays low."],
      ["What is a Bayes factor?", "The sensitivity divided by the false positive rate. It says how many times more likely the evidence is if the condition is present."],
      ["Can I compare more than two explanations?", "Yes. Use the several-hypotheses mode and give each a prior and a likelihood."],
    ],
  },
  "bertrand-box-paradox": {
    title: "Bertrand's box paradox: why the other coin is gold with probability 2/3",
    steps: ["Set up the boxes and how many gold and silver coins each holds.", "Choose which coin you drew.", "Read the probability, the counting argument and run a simulation."],
    faq: [
      ["Why is the answer not 1/2?", "Seeing a gold coin makes the all-gold box twice as likely as the mixed box, because it has two gold coins that could have been drawn."],
      ["Can I change the boxes?", "Yes. Add boxes and change the coin counts to see how the answer moves."],
      ["How does the simulation work?", "It picks a box at random, then a coin from it, and keeps only the trials where the coin matches the one you drew."],
    ],
  },
  "bertrand-paradox": {
    title: "Bertrand's paradox: random chord of a circle, 1/3, 1/2 or 1/4",
    steps: ["Choose one of the three ways of picking a random chord.", "Watch the chords drawn in the circle.", "Run a simulation and compare it with the theory."],
    faq: [
      ["Why are there three answers?", "The phrase random chord does not say how to spread the randomness. Random endpoints, random midpoints on a radius and random midpoints in the disc are different rules."],
      ["What counts as a long chord?", "One longer than the side of the equilateral triangle inside the circle, which happens exactly when the chord's midpoint is closer than half the radius to the centre."],
      ["Which answer is right?", "All three are correct for their own rule. The paradox shows that a probability question needs the sampling method stated."],
    ],
  },
};
