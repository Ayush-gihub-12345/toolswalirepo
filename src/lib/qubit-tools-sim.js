// The simulators: tools that run a made-up world, such as random walkers, a pendulum, a share price or a CPU, and show
// what happens. Four groups under one kind. Every one runs in the visitor's browser.
const T = { chance: "#7c3aed", physics: "#0369a1", money: "#059669", cs: "#dc2626" };
const tool = (id, sub, name, about, icon, keywords) => ({ id, cat: sub === "dsa-sort" ? "dsa" : "simulators", sub, name, about, icon, tone: T[sub.slice(4)] || "#7c3aed", keywords });

export const SIM_TOOLS = [
  tool("random-walk-simulator", "sim-chance", "Random walk simulator", "Let walkers take random steps on a line or a grid and see how far they drift.", "trendingUp", "drunkard brownian motion coin flip steps"),
  tool("game-of-life-simulator", "sim-chance", "Game of Life simulator", "Draw cells and watch Conway's Game of Life run, with gliders, pulsars and a glider gun.", "grid", "conway cellular automaton cells glider"),
  tool("pi-monte-carlo-simulator", "sim-chance", "Pi by throwing darts", "Throw random darts at a square and estimate pi from how many land in the circle.", "target", "monte carlo estimate pi darts random"),
  tool("queue-simulator", "sim-chance", "Queue simulator", "Follow customers through tills or a call centre and see the waiting time with one server or more.", "users", "waiting line bank shop servers erlang mm1 checkout"),
  tool("projectile-motion-simulator", "sim-physics", "Projectile motion simulator", "Throw or kick something and see its path, range and flight time, with air and other planets.", "compass", "throw ball trajectory range angle gravity moon mars"),
  tool("pendulum-simulator", "sim-physics", "Pendulum simulator", "Swing a pendulum live and change its length, gravity and start angle to see the period.", "activity", "swing period oscillation physics string"),
  tool("orbit-simulator", "sim-physics", "Orbit simulator", "Start a planet near a star and watch gravity bend its path into a circle, an ellipse or an escape.", "refresh", "planet kepler gravity comet ellipse escape velocity"),
  tool("collision-simulator", "sim-physics", "Collision simulator", "Crash two bodies on a line and see their speeds after, and how much energy is lost.", "gitCompare", "momentum elastic inelastic crash billiard"),
  tool("sip-monte-carlo-simulator", "sim-money", "SIP return simulator", "Try thousands of made-up futures for a monthly investment and see the good, typical and bad outcomes.", "trendingUp", "monte carlo sip mutual fund monthly investing risk volatility"),
  tool("debt-snowball-vs-avalanche-simulator", "sim-money", "Debt snowball vs avalanche simulator", "Compare paying off several debts smallest first or highest rate first, with the interest saved.", "dollar", "pay off debt credit card loan plan interest extra payment"),
  tool("stock-price-path-simulator", "sim-money", "Share price path simulator", "Draw made-up price paths from a growth rate and volatility and see the range of end prices.", "barChart", "stock random geometric brownian motion monte carlo"),
  tool("cpu-scheduling-simulator", "sim-cs", "CPU scheduling simulator", "See FCFS, SJF, SRTF, round robin and priority schedules as a chart, with the waiting times.", "gauge", "operating system fcfs sjf srtf round robin gantt process"),
  tool("page-replacement-simulator", "sim-cs", "Page replacement simulator", "Step through FIFO, LRU and optimal page replacement and count the page faults.", "layers", "operating system memory fifo lru optimal belady frames"),
  tool("disk-scheduling-simulator", "sim-cs", "Disk scheduling simulator", "See how the disk head moves under FCFS, SSTF, SCAN, C-SCAN, LOOK and C-LOOK.", "list", "operating system elevator seek cylinder head movement"),
  tool("sorting-algorithm-visualizer", "dsa-sort", "Sorting algorithm visualizer", "Watch bubble, selection, insertion, merge, quick and heap sort work, with the steps counted.", "barChart", "sort bars animation bubble quick merge heap algorithm"),
];
