// Search copy for the simulators. Same shape as tools-prob.js.
export const SIM_SEO = {
  "random-walk-simulator": {
    title: "Random walk simulator: watch walkers drift on a line or a grid",
    steps: ["Choose a line or a grid, the steps each walker takes and how many walkers.", "Press the button and read how far the walkers got on average.", "Press it again for a new run, and compare with the square-root rule."],
    faq: [
      ["How far does a random walker get?", "About the square root of the number of steps. After 10,000 steps a walker is typically around 100 steps from the start, not 10,000."],
      ["Will a walker come back to the start?", "On a line or a flat grid it almost always does, given enough time. In three dimensions it often does not."],
      ["Where is this used?", "Random walks describe a drop of ink spreading in water, a gambler's money, and the price of a share in simple models."],
    ],
  },
  "game-of-life-simulator": {
    title: "Game of Life simulator: draw cells and watch Conway's patterns run",
    steps: ["Pick a pattern, press Random, or click and drag on the grid to draw cells.", "Press Play to run it, or Step to move one generation at a time.", "Change the speed, and turn wrapping on or off to see what happens at the edges."],
    faq: [
      ["What are the rules?", "A live cell with two or three live neighbours stays alive. A dead cell with exactly three live neighbours comes alive. All other cells die or stay dead."],
      ["What is a glider?", "A small pattern of five cells that walks across the grid forever. The glider gun makes a new one every 30 generations."],
      ["Why does it matter?", "Three simple rules make patterns that move, repeat and even compute, which is why it is the best-known cellular automaton."],
    ],
  },
  "pi-monte-carlo-simulator": {
    title: "Pi by throwing darts: Monte Carlo estimate of pi",
    steps: ["Enter how many darts to throw.", "Read the estimate of pi and how far it is from the true value.", "Throw again, or use more darts, to see the error shrink."],
    faq: [
      ["How can darts give pi?", "Darts land at random in a square. The share that fall inside the quarter circle is pi divided by 4, so four times that share estimates pi."],
      ["How accurate is it?", "With 10,000 darts it is usually right to about 2 decimal places. To get one more digit you need about 100 times more darts."],
      ["Is it a good way to find pi?", "No, other formulas are far faster. It is a clear first example of the Monte Carlo method, which is useful where no formula exists."],
    ],
  },
  "queue-simulator": {
    title: "Queue simulator: waiting time at a till, bank or call centre",
    steps: ["Enter how many customers arrive and how many one server can serve per minute.", "Set the number of servers and press the button.", "Read the average wait and compare one, two and three servers."],
    faq: [
      ["Why does the wait explode when the shop is nearly full?", "When arrivals come close to the speed of service, any random bunching of customers takes a long time to clear, so the queue grows sharply."],
      ["What happens if customers arrive faster than service?", "The queue never settles and the wait keeps growing the longer the shop is open. The simulator shows this and says so."],
      ["Does the answer match theory?", "For a steady queue it shows the textbook figure next to the simulated one, so you can see them agree."],
    ],
  },
  "projectile-motion-simulator": {
    title: "Projectile motion simulator: range, height and flight time of a throw",
    steps: ["Enter the launch speed, angle and start height.", "Choose a planet and how much air resistance there is.", "Read the range, highest point and landing speed, and look at the path."],
    faq: [
      ["What angle goes farthest?", "In a vacuum from flat ground, 45 degrees. With air resistance the best angle is lower, and from a height it is lower too."],
      ["What does air resistance change?", "It shortens the throw and makes the fall steeper than the climb. The chart shows the path with air next to the path without."],
      ["Does the mass matter?", "Not in this model. Without air, every object follows the same path, and the air setting stands in for how much a light object is slowed."],
    ],
  },
  "pendulum-simulator": {
    title: "Pendulum simulator: live swing, period and energy",
    steps: ["Set the length, the start angle and the planet.", "Watch the pendulum swing and read the period and the angle graph.", "Add air resistance to see the swing die away."],
    faq: [
      ["What decides the period?", "The length and gravity. For small swings the weight and the size of the swing do not matter."],
      ["Why does a big swing take longer?", "The simple formula only fits small angles. The simulator uses the exact motion, so large swings come out a little slower."],
      ["Is the energy kept?", "Without air resistance yes, to a tiny rounding error. With air resistance the swing loses energy each time."],
    ],
  },
  "orbit-simulator": {
    title: "Orbit simulator: planets, comets and escape speed",
    steps: ["Set the start distance and speed, compared with a circular orbit.", "Read the shape, the period and the closest and farthest distances.", "Try a comet start or a speed above escape to see the path open up."],
    faq: [
      ["Why is the start speed given as a share of circular speed?", "Because 1 means a perfect circle at that distance, so you can see at once whether the planet is faster or slower."],
      ["What is escape speed?", "About 1.414 times the circular speed. Above it, the path is no longer closed and the body never returns."],
      ["Are the units real?", "Distances are in astronomical units, times in years and the star mass in Suns, so Earth is distance 1 and speed 1."],
    ],
  },
  "collision-simulator": {
    title: "Collision simulator: speeds after two bodies hit on a line",
    steps: ["Enter the mass and speed of each body.", "Set how bouncy the collision is, from 0 to 1.", "Read the speeds after and the energy lost."],
    faq: [
      ["What is conserved in a collision?", "Momentum, always. Kinetic energy is kept only when the collision is perfectly elastic, with bounciness 1."],
      ["What does bounciness 0 mean?", "The bodies stick together and move off with one speed. That loses the most energy possible."],
      ["What if nothing happens?", "If the first body is not moving faster towards the second, they never meet, and the simulator says so."],
    ],
  },
  "sip-monte-carlo-simulator": {
    title: "SIP return simulator: a range of outcomes for monthly investing",
    steps: ["Enter the monthly amount, the years, the average return and the ups and downs.", "Press the button to run thousands of made-up futures.", "Read the bad, typical and good results and the chance of reaching your goal."],
    faq: [
      ["Why is the answer a range?", "Real returns are not steady. Two investors with the same average return can end up far apart depending on the order of good and bad years."],
      ["Is it a forecast?", "No. It shows what could happen if returns behave like the numbers you enter. Real markets can do better or worse."],
      ["What does volatility mean?", "How much returns jump around in a year. Share markets are often 15 to 20 percent, and bonds are lower."],
    ],
  },
  "debt-snowball-vs-avalanche-simulator": {
    title: "Debt snowball vs avalanche simulator: which pays off sooner?",
    steps: ["Enter each debt as a line with its name, balance, yearly rate and minimum payment.", "Enter the extra money you can pay each month.", "Compare months, interest and the order the debts are cleared."],
    faq: [
      ["What is the snowball method?", "Pay the smallest balance first, then roll its payment into the next one. It gives quick wins and keeps many people going."],
      ["What is the avalanche method?", "Pay the highest interest rate first. It costs the least interest, so it is usually the cheapest way."],
      ["Do minimum payments still get paid?", "Yes. Every debt gets its minimum, and only the extra money is aimed at the target debt."],
    ],
  },
  "stock-price-path-simulator": {
    title: "Share price path simulator: made-up price paths and end prices",
    steps: ["Enter the start price, growth rate, volatility and years.", "Draw new paths with the button.", "Read the range of end prices and the chance of losing half."],
    faq: [
      ["Can this predict a share price?", "No. It draws paths that behave like the numbers you enter. It shows how wide the range of outcomes can be, not what will happen."],
      ["What does volatility do?", "More volatility spreads the paths wider and lowers the typical end price compared with the average, because losses hurt more than equal gains help."],
      ["Why are there 2,000 paths in the figures?", "The chart shows a few so it stays readable, and the statistics use many more so they do not jump from run to run."],
    ],
  },
  "cpu-scheduling-simulator": {
    title: "CPU scheduling simulator: FCFS, SJF, round robin and priority",
    steps: ["List the processes with their arrival time and burst time.", "Choose a method, and the time quantum for round robin.", "Read the chart and the waiting and turnaround times, and compare all methods."],
    faq: [
      ["Which method has the shortest waiting time?", "Shortest remaining time first, on average. It can starve long jobs, which is why other methods exist."],
      ["What is the time quantum?", "How long a process may run in round robin before it goes to the back of the line."],
      ["How are turnaround and waiting time worked out?", "Turnaround is the finish time minus the arrival time. Waiting time is turnaround minus the burst time."],
    ],
  },
  "page-replacement-simulator": {
    title: "Page replacement simulator: FIFO, LRU and optimal page faults",
    steps: ["Enter the page requests and the number of frames.", "Choose FIFO, LRU or optimal.", "Read the table of hits and misses, and compare all three methods."],
    faq: [
      ["What is a page fault?", "A request for a page that is not in memory, so one page has to be thrown out to make room."],
      ["What is Belady's anomaly?", "With FIFO, more frames can sometimes give more faults. Try the example with 3 and then 4 frames."],
      ["Which method is best?", "Optimal gives the fewest faults but needs to know the future, so it is used as a yardstick. LRU is the closest practical method."],
    ],
  },
  "disk-scheduling-simulator": {
    title: "Disk scheduling simulator: FCFS, SSTF, SCAN and C-SCAN head movement",
    steps: ["Enter the requested cylinders, the head position and the size of the disk.", "Choose a method and the first direction.", "Read the total head movement and compare all methods."],
    faq: [
      ["What is the difference between SCAN and LOOK?", "SCAN goes to the end of the disk before turning. LOOK turns back at the last request, so it moves less."],
      ["Does the jump in C-SCAN count?", "Yes. This simulator counts the jump back across the disk as head movement, which is how most textbooks count it."],
      ["Which method moves the least?", "Usually SSTF, but it can leave far requests waiting. SCAN and LOOK are fairer."],
    ],
  },
  "sorting-algorithm-visualizer": {
    title: "Sorting algorithm visualizer: bubble, quick, merge and heap sort",
    steps: ["Choose a sorting method and the number of bars.", "Press Sort and watch the bars move, or go one step at a time.", "Read how many comparisons, swaps and writes it needed."],
    faq: [
      ["Which sort is fastest?", "Quick, merge and heap sort take about n log n steps. Bubble, selection and insertion sort take about n squared, so they fall behind on long lists."],
      ["What do the colours mean?", "Amber bars are being compared, red ones are being moved, and green means the list is sorted."],
      ["Why does insertion sort do well sometimes?", "On a list that is already nearly sorted it does very little work, which is why real libraries use it for short pieces."],
    ],
  },
};
