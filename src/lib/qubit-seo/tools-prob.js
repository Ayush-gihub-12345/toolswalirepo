// Search copy for the probability and odds calculators. Same shape as tools-stats.js.
export const PROB_SEO = {
  "birthday-paradox-calculator": {
    title: "Birthday paradox calculator: chance of a shared birthday in a group",
    steps: ["Enter the number of people, or the chance you want to reach.", "Read the chance that two people share a birthday, or the group size you need.", "Look at the table to see how fast the chance grows."],
    faq: [
      ["Why are 23 people enough for about 50%?", "Because you compare every pair, not one person with the rest. 23 people make 253 pairs, and each pair has a small chance of matching."],
      ["Does it work for days other than 365?", "Yes. Change the days in the year to test other cases, such as a 360-day calendar or a die with many faces."],
      ["Are leap days and twins counted?", "No. The classic problem assumes every day is equally likely and ignores 29 February and twins."],
    ],
  },
  "boy-or-girl-paradox": {
    title: "Boy or girl paradox calculator: two children and what you are told",
    steps: ["Choose what you know about the two children.", "Read the chance that both are boys, as a fraction and a percent.", "Compare the cases to see how the wording changes the answer."],
    faq: [
      ["Why is it 1/3 and not 1/2?", "If all you know is that at least one is a boy, three equally likely families fit and only one has two boys. If you know the older child is a boy, only two families fit."],
      ["What changes when a weekday is added?", "Telling you a boy was born on a certain weekday makes the families with two boys fit more often, so the answer rises to 13/27."],
    ],
  },
  "chebyshev-theorem-calculator": {
    title: "Chebyshev's theorem calculator: share of data within k standard deviations",
    steps: ["Enter the mean and the standard deviation.", "Give k, an interval, or the share of data you want inside.", "Read the guaranteed share inside and the most that can lie outside."],
    faq: [
      ["What does Chebyshev's theorem say?", "For any data with a mean and a standard deviation, at least 1 − 1/k² of the values lie within k standard deviations of the mean."],
      ["Why is the answer lower than the 68-95-99.7 rule?", "That rule needs a normal curve. Chebyshev's rule holds for any distribution, so it is more cautious."],
      ["What if k is 1 or less?", "Then 1/k² is 100% or more and the rule guarantees nothing."],
    ],
  },
  "coin-flipper": {
    title: "Coin flipper: flip one or many coins online",
    steps: ["Choose how many coins to flip.", "Press Flip and watch the coins land.", "Read the heads and tails counts, and keep flipping to build up the tally."],
    faq: [
      ["Is the flip really random?", "Each flip uses your browser's secure random number generator, which is the same source used for encryption keys."],
      ["Why are the counts rarely equal?", "Chance makes the counts drift apart. The share of heads moves toward 50% over many flips, but the gap in counts keeps growing."],
      ["Is anything sent anywhere?", "No. Flips are worked out in your browser."],
    ],
  },
  "coin-flip-probability-calculator": {
    title: "Coin flip probability calculator: chance of k heads in n flips",
    steps: ["Enter the number of flips and the number of heads.", "Set the chance of heads if the coin is not fair.", "Read the chance of exactly, at most, at least, fewer than and more than that many heads."],
    faq: [
      ["Which formula is used?", "The binomial formula: C(n, k) × p^k × (1 − p)^(n − k) for exactly k heads."],
      ["Can I use a biased coin?", "Yes. Change the chance of heads, for example to 0.6 for a coin that lands heads 60% of the time."],
      ["How big can n be?", "Up to 100,000 flips."],
    ],
  },
  "coin-toss-streak-calculator": {
    title: "Coin toss streak calculator: chance of a run in a row",
    steps: ["Enter the number of flips and the run length.", "Choose heads only, or heads or tails.", "Read the chance of such a run and the average number of flips to get one."],
    faq: [
      ["Are long streaks really that common?", "Yes. In 100 fair flips a run of 6 or more of the same face is more likely than not."],
      ["How is it worked out?", "By following the chance of every possible current run through each flip, so the answer is exact, not a simulation."],
    ],
  },
  "combination-calculator": {
    title: "Combination calculator: n choose r, with or without repetition",
    steps: ["Enter n, the items to choose from, and r, the items chosen.", "Tick repetition if an item can be chosen more than once.", "Read the exact number of combinations."],
    faq: [
      ["What is a combination?", "A way of choosing items where the order does not matter, so choosing A then B is the same as B then A."],
      ["What is the formula?", "C(n, r) = n! ÷ (r! × (n − r)!). With repetition it is C(n + r − 1, r)."],
      ["Are big answers exact?", "Yes. Numbers are worked out in full, with no rounding, up to n of 5,000."],
    ],
  },
  "conditional-probability-calculator": {
    title: "Conditional probability calculator: P(A given B)",
    steps: ["Choose what you know: P(A and B) with P(B), or P(B given A) with P(A) and P(B).", "Enter the chances as decimals, percents or fractions.", "Read P(A given B) and how knowing B changes the chance of A."],
    faq: [
      ["What is conditional probability?", "The chance that A happens when you already know B has happened. It is P(A and B) ÷ P(B)."],
      ["How does this relate to Bayes' theorem?", "Bayes' rule is the second option: P(A | B) = P(B | A) × P(A) ÷ P(B)."],
    ],
  },
  "confusion-matrix-calculator": {
    title: "Confusion matrix calculator: accuracy, precision, recall and F1",
    steps: ["Enter the four counts: true positives, false positives, false negatives and true negatives.", "Read the matrix with its totals.", "Read accuracy, precision, recall, specificity, F1, MCC and the likelihood ratios."],
    faq: [
      ["What is a confusion matrix?", "A table that compares what a test or model predicted with what was true, split into four boxes."],
      ["Why does a score show n/a?", "The score divides by zero for those counts, for example precision when nothing was predicted positive."],
      ["Is MCC better than accuracy?", "When one class is much rarer than the other, yes. MCC stays low if the model only predicts the common class."],
    ],
  },
  "dice-average-calculator": {
    title: "Dice average calculator: expected total for 2d6+3 and other rolls",
    steps: ["Type a roll such as 2d6+3, 2d20kh1 or 4d6dl1.", "Read the exact average, lowest and highest total.", "Try other rolls to compare them."],
    faq: [
      ["How is the average of one die found?", "(sides + 1) ÷ 2, so a d6 averages 3.5. Several dice add up."],
      ["What do kh, kl and dl mean?", "kh keeps the highest dice, kl keeps the lowest, and dl drops the lowest. 2d20kh1 is rolling with advantage, worth about 13.8."],
      ["Is the average exact?", "Yes, including kept and dropped dice, which are worked out from the chances of each die."],
    ],
  },
  "dice-probability-calculator": {
    title: "Dice probability calculator: chance of a total with any number of dice",
    steps: ["Enter the number of dice, the sides on each, and the total you ask about.", "Read the chance of exactly, at most, at least, below and above that total.", "Check the table or chart for every total."],
    faq: [
      ["What is the chance of rolling 7 with two dice?", "6 in 36, which is 1 in 6. It is the most likely total."],
      ["Can I use dice with many sides?", "Yes, up to 200 dice with up to 1,000 sides each."],
    ],
  },
  "dice-roller": {
    title: "Dice roller: roll d4, d6, d8, d10, d12, d20 and d100 online",
    steps: ["Type a roll like 2d6+3, or press a die button.", "Press Roll, or roll several times at once.", "See each die, the dropped ones struck out, and the total."],
    faq: [
      ["What does 4d6kh3 mean?", "Roll four six-sided dice and keep the three highest."],
      ["Is the roll fair?", "Yes. Each die uses your browser's secure random number generator."],
      ["Can I roll more than one kind of die?", "Yes. Join them with plus or minus, such as 1d8+1d4+2."],
    ],
  },
  "expected-value-calculator": {
    title: "Expected value calculator: average result of a bet or decision",
    steps: ["List each outcome as a value and its chance, one per line.", "Add the cost to play if there is one.", "Read the expected value, the net value, the variance and the standard deviation."],
    faq: [
      ["What is expected value?", "The average result you would get if you could repeat the same chance process again and again."],
      ["What if my chances do not add up to 100%?", "The tool tells you. You can also treat the numbers as weights and it scales them."],
      ["Does a positive expected value mean I will win?", "Not every time. Expected value is a long-run average. The standard deviation shows how much results swing."],
    ],
  },
  "false-positive-paradox-calculator": {
    title: "False positive paradox calculator: why accurate tests give false alarms",
    steps: ["Enter how common the condition is, and the sensitivity and specificity of the test.", "Read the chance that a positive result is real.", "Check the table of real and false results among everyone tested."],
    faq: [
      ["What is the false positive paradox?", "When a condition is rare, even an accurate test finds more healthy people with a positive result than sick ones, because there are far more healthy people."],
      ["What is the fix?", "Think about how common the condition is as well as how good the test is, or retest after a positive result."],
    ],
  },
  "implied-probability-calculator": {
    title: "Implied probability calculator: betting odds to chance and margin",
    steps: ["Choose how the odds are written: decimal, fractional or American.", "Enter one odds, or one per line for every outcome of an event.", "Read the implied chance, and the margin with the fair chances for several outcomes."],
    faq: [
      ["How is implied probability found?", "From decimal odds it is 1 ÷ odds. From American odds it is 100 ÷ (odds + 100) for plus odds, and odds ÷ (odds + 100) for minus odds."],
      ["What is the overround?", "The amount by which the implied chances add up to more than 100%. It is the bookmaker's built-in margin."],
      ["Is this betting advice?", "No. It only converts numbers."],
    ],
  },
  "joint-probability-calculator": {
    title: "Joint probability calculator: chance that events all happen",
    steps: ["Choose independent events, a dependent chain, or two events with P(A or B).", "Enter the chances separated by commas.", "Read the chance that all happen, none happen, and exactly how many."],
    faq: [
      ["How do you find a joint probability?", "For independent events, multiply their chances. For dependent events, multiply each chance given the ones before."],
      ["What does the table show?", "The chance that exactly 0, 1, 2 and so on of the events happen."],
    ],
  },
  "lottery-calculator": {
    title: "Lottery calculator: jackpot and prize odds for any game",
    steps: ["Pick a game, or enter your own numbers drawn and numbers to choose from.", "Set how many tickets you buy.", "Read the jackpot odds and the odds of every prize tier."],
    faq: [
      ["Do my chosen numbers matter?", "No. Every ticket has exactly the same chance, so 1-2-3-4-5-6 is as likely as any other combination."],
      ["How are the odds worked out?", "With combinations: the ways to match some of the drawn numbers divided by all the possible tickets."],
      ["Does buying more tickets help?", "It raises your chance in proportion, but the chance stays tiny."],
    ],
  },
  "monty-hall-problem-calculator": {
    title: "Monty Hall problem calculator: should you switch doors?",
    steps: ["Set the number of doors and how many the host opens.", "Choose whether the host knows where the car is.", "Read the chance of winning by staying or switching, then run a simulation to check."],
    faq: [
      ["Why does switching win 2/3 of the time?", "Your first pick is right 1 time in 3. The host knows where the car is, so that chance stays put and the other 2/3 shifts to the door left."],
      ["What if the host does not know?", "If the host opens a door at random and it happens to be a goat, staying and switching are equally good."],
    ],
  },
  "odds-calculator": {
    title: "Odds calculator: convert chance, fractional, decimal and American odds",
    steps: ["Choose how your value is written.", "Enter a chance, or odds in any style.", "Read every other way of writing it, including 1 in N."],
    faq: [
      ["What is the difference between odds and probability?", "Probability compares wins to all cases. Odds compare wins to losses. A 25% chance is odds of 1 to 3 for, or 3 to 1 against."],
      ["How do American odds work?", "Plus odds show the profit on a 100 stake. Minus odds show the stake needed to win 100."],
    ],
  },
  "parrondo-paradox-calculator": {
    title: "Parrondo's paradox calculator: two losing games that win together",
    steps: ["Set the small bias against you, the number of turns and the number of players.", "Press Play.", "Compare the average money for game A, game B, a random mix and an AABB pattern."],
    faq: [
      ["What is Parrondo's paradox?", "Two games that each lose on average can win when you switch between them."],
      ["Why does it work?", "Game B loses when your money is a multiple of 3. Game A moves your money around so you land there less often."],
    ],
  },
  "password-combination-calculator": {
    title: "Password combination calculator: possible passwords, strength and guess time",
    steps: ["Tick the kinds of characters and set the length.", "Pick how fast an attacker can guess.", "Read the number of passwords, the strength in bits and the time to guess."],
    faq: [
      ["Does length or variety matter more?", "Length. Each extra character multiplies the work by the number of characters you can use."],
      ["Is my password sent anywhere?", "No. You never type a password here, only the rules, and the sums are done in your browser."],
      ["Are the times reliable?", "They assume every character is random. Passwords people pick themselves are guessed much faster."],
    ],
  },
  "permutation-calculator": {
    title: "Permutation calculator: nPr, arrangements with or without repetition",
    steps: ["Enter n, the items to choose from, and r, the items arranged.", "Tick repetition if an item can be used more than once.", "Read the exact number of arrangements."],
    faq: [
      ["What is a permutation?", "A way of arranging items where the order matters, so A then B differs from B then A."],
      ["What is the formula?", "P(n, r) = n! ÷ (n − r)!. With repetition it is n to the power r."],
      ["How is a 4-digit PIN counted?", "10 digits, 4 places, repeats allowed: 10^4 = 10,000."],
    ],
  },
  "p-hat-calculator": {
    title: "P-hat calculator: sample proportion, margin of error and confidence interval",
    steps: ["Enter the successes and the sample size.", "Choose a confidence level.", "Read p-hat, the standard error, the margin of error and the interval."],
    faq: [
      ["What is p-hat?", "The share of your sample with the trait: successes ÷ sample size."],
      ["Normal or Wilson interval?", "The normal interval is simple but unreliable for small samples or shares near 0% or 100%. The Wilson interval stays sensible there."],
    ],
  },
  "post-test-probability-calculator": {
    title: "Post-test probability calculator: chance after a positive or negative test",
    steps: ["Enter the chance before the test.", "Give the sensitivity and specificity, or the likelihood ratios.", "Read the chance after a positive and after a negative result."],
    faq: [
      ["How is it worked out?", "Pre-test odds are multiplied by the likelihood ratio, then turned back into a chance."],
      ["What are likelihood ratios?", "LR+ is sensitivity ÷ (1 − specificity). LR− is (1 − sensitivity) ÷ specificity."],
    ],
  },
  "probability-calculator": {
    title: "Probability calculator: A and B, A or B, neither and more",
    steps: ["Enter P(A) and P(B).", "Say how they relate: independent, exclusive, or a number you know.", "Read every combination: and, or, neither, only one and conditional chances."],
    faq: [
      ["What is the difference between and and or?", "P(A and B) is the chance both happen. P(A or B) is the chance at least one happens: P(A) + P(B) − P(A and B)."],
      ["What if my numbers cannot be true together?", "The tool says so, for example when P(A and B) would be more than P(A)."],
    ],
  },
  "probability-of-3-events-calculator": {
    title: "Probability of 3 events calculator: all, none, one or two",
    steps: ["Enter P(A), P(B) and P(C).", "Choose independent or mutually exclusive.", "Read the chance that all, none, exactly one, exactly two or at least one happen."],
    faq: [
      ["How is exactly one worked out?", "Add the chance that only A happens, only B, and only C, each found by multiplying P of that event by the others not happening."],
      ["What if the events are linked in another way?", "Use the probability calculator for two linked events, or the joint probability calculator for a chain of conditional chances."],
    ],
  },
  "quiz-dice-average-calculator": {
    title: "Quiz: dice average calculator, practise averages of dice rolls",
    steps: ["Read the roll in the question.", "Type its average and press Check.", "Press Next question for another, and watch your score."],
    faq: [
      ["How is the answer found?", "Each die averages (sides + 1) ÷ 2. Add the dice and any modifier. Rolls with kh keep the highest dice and are a little higher."],
      ["Is there a time limit?", "No. Take as long as you like."],
    ],
  },
  "quiz-lottery-calculator": {
    title: "Quiz: lottery calculator, practise counting tickets with combinations",
    steps: ["Read the question about a lottery.", "Type your answer and press Check.", "Press Next question to keep practising."],
    faq: [
      ["Which formula do I need?", "The combination formula: choosing k from n gives n! ÷ (k! × (n − k)!) tickets."],
      ["How do I count matching exactly j numbers?", "Choose j of your k winning numbers, then choose the rest from the n − k numbers that were not drawn."],
    ],
  },
  "random-number-generator": {
    title: "Random number generator: whole numbers or decimals in any range",
    steps: ["Set the lowest and highest numbers and how many you want.", "Choose decimals, no repeats or sorting.", "Press Generate and copy the numbers."],
    faq: [
      ["How random are the numbers?", "They come from your browser's secure random generator, which is made for cryptography."],
      ["Can I get numbers with no repeats?", "Yes. Tick No repeats. It needs the range to hold at least as many different numbers as you ask for."],
    ],
  },
  "relative-risk-calculator": {
    title: "Relative risk calculator: risk ratio, odds ratio and confidence intervals",
    steps: ["Enter the people with the outcome and the total in each group.", "Choose a confidence level.", "Read the relative risk, risk difference, odds ratio and number needed to treat."],
    faq: [
      ["What does a relative risk of 2 mean?", "The outcome is twice as likely in the exposed group as in the unexposed group."],
      ["What if the interval includes 1?", "Then the difference could be due to chance."],
      ["Why is the interval n/a?", "The log method needs at least one case in each group."],
    ],
  },
  "risk-calculator": {
    title: "Risk calculator: risk over time, relative risk and 1 in N",
    steps: ["Choose what you want: repeated risk, relative risk or a conversion.", "Enter the chances.", "Read the risk, and how it looks as 1 in N or per 100,000 people."],
    faq: [
      ["How does a small risk add up?", "The chance of it happening at least once in n times is 1 − (1 − p)^n. A 1% risk taken 100 times is about 63%."],
      ["Why show absolute as well as relative risk?", "A relative risk of 2 on a baseline of 0.01% is still a tiny absolute risk."],
    ],
  },
  "roulette-payout-calculator": {
    title: "Roulette payout calculator: payouts, odds and house edge",
    steps: ["Choose the wheel and the bet.", "Enter your stake and the number of spins.", "Read the payout, the chance to win and the house edge."],
    faq: [
      ["What is the house edge?", "The share of each stake the casino keeps on average: 2.70% on a one-zero wheel and 5.26% with a double zero."],
      ["Does one bet beat the others?", "No. Every bet on the same wheel has the same edge. They differ in how often you win and how much."],
      ["Is this gambling advice?", "No. It explains the numbers."],
    ],
  },
  "sensitivity-and-specificity-calculator": {
    title: "Sensitivity and specificity calculator: test accuracy and predictive values",
    steps: ["Enter the four counts, or the sensitivity, specificity and how common the condition is.", "Read the sensitivity and specificity with their intervals.", "Check the predictive values and likelihood ratios."],
    faq: [
      ["What are sensitivity and specificity?", "Sensitivity is the share of people with the condition whom the test finds. Specificity is the share without it whom the test clears."],
      ["Why do predictive values change with prevalence?", "Because the same test gives more false alarms when few people have the condition."],
    ],
  },
  "two-envelopes-paradox-calculator": {
    title: "Two envelopes paradox calculator: should you swap? Simulated",
    steps: ["Set the largest smaller amount and the number of games.", "Press Simulate.", "Compare keeping, always swapping and the swap-if-small rule."],
    faq: [
      ["What is the paradox?", "If your envelope holds X, the other holds 2X or X/2, which suggests swapping is worth 1.25X. Yet the same argument applies to the other envelope."],
      ["Does the simulation settle it?", "It shows that keeping and always swapping give the same average. The flawed step is treating the other envelope's chances as 50/50 for every amount."],
    ],
  },
};
