// Palmistry for QubitTools: a guided reader. You look at your own palm, answer a few questions about the lines and shape
// of your hand, and get the traditional meaning of each answer. Palmistry is a tradition for reflection and fun, not
// science: it cannot tell health, life span or the future. Everything runs in the browser.

export const QUESTIONS = [
  {
    id: "palm", group: "Hand shape", title: "What shape is your palm?", hint: "Measure from the wrist crease to the base of the middle finger, and across the palm below the fingers.",
    options: [
      { id: "square", label: "Square (about as long as it is wide)" },
      { id: "long", label: "Rectangular (clearly longer than it is wide)" },
    ],
  },
  {
    id: "fingers", group: "Hand shape", title: "How long are your fingers compared with your palm?", hint: "Compare your middle finger with the length of your palm.",
    options: [
      { id: "short", label: "Shorter than the palm" },
      { id: "longer", label: "As long as the palm or longer" },
    ],
  },
  {
    id: "heart", group: "Heart line", title: "Where does your heart line end?", hint: "It is the top line across the palm, below the fingers. Its end is on the side under your fingers.",
    options: [
      { id: "between", label: "Curves up between the index and middle fingers" },
      { id: "index", label: "Ends under the index finger" },
      { id: "middle", label: "Ends under the middle finger" },
      { id: "straight", label: "Runs straight across and stays short of the fingers" },
      { id: "chained", label: "Looks faint, chained or broken in places" },
    ],
  },
  {
    id: "head", group: "Head line", title: "What does your head line look like?", hint: "It starts between the thumb and index finger and runs across the middle of the palm.",
    options: [
      { id: "straight", label: "Long and fairly straight" },
      { id: "sloping", label: "Long and sloping down toward the wrist side" },
      { id: "short", label: "Short, ending under the middle or ring finger" },
      { id: "forked", label: "Forks at the end" },
    ],
  },
  {
    id: "life", group: "Life line", title: "How does your life line curve around the base of your thumb?", hint: "It starts between the thumb and index finger and arcs around the thumb's base.",
    options: [
      { id: "wide", label: "A wide, generous curve" },
      { id: "close", label: "Hugs close to the thumb" },
      { id: "deep", label: "Deep and clear all the way" },
      { id: "broken", label: "Faint, broken or chained in places" },
    ],
  },
  {
    id: "fate", group: "Fate line", title: "Do you have a fate line?", hint: "A vertical line running up the middle of the palm toward the middle finger. Many people have none.",
    options: [
      { id: "none", label: "No fate line" },
      { id: "strong", label: "Yes, strong and fairly straight" },
      { id: "life", label: "Yes, and it starts from the life line" },
      { id: "faint", label: "Yes, but faint or broken" },
    ],
  },
  {
    id: "sun", group: "Sun line", title: "Do you have a sun line?", hint: "A vertical line under the ring finger. It is often faint or missing.",
    options: [
      { id: "no", label: "No" },
      { id: "yes", label: "Yes" },
    ],
  },
  {
    id: "thumb", group: "Thumb", title: "How does your thumb bend?", hint: "Gently bend the tip of your thumb backwards.",
    options: [
      { id: "flex", label: "It bends back easily" },
      { id: "stiff", label: "It stays fairly straight" },
    ],
  },
  {
    id: "mount", group: "Mounts", title: "Which mount (fleshy pad) stands out most?", hint: "Look at the pads under each finger and at the base of the thumb.",
    options: [
      { id: "jupiter", label: "Under the index finger" },
      { id: "saturn", label: "Under the middle finger" },
      { id: "apollo", label: "Under the ring finger" },
      { id: "mercury", label: "Under the little finger" },
      { id: "venus", label: "At the base of the thumb" },
      { id: "moon", label: "On the outer edge, near the wrist" },
      { id: "flat", label: "None really stands out" },
    ],
  },
];

export const ELEMENTS = {
  "square-short": { name: "Earth hand", text: "Practical, steady and reliable. You like clear routines, working with your hands and things you can see and measure." },
  "square-longer": { name: "Air hand", text: "Curious, talkative and quick to think. You enjoy ideas, learning and meeting people, and you can overthink." },
  "long-short": { name: "Fire hand", text: "Energetic, bold and spontaneous. You learn by doing, like a challenge and can run out of patience." },
  "long-longer": { name: "Water hand", text: "Sensitive, intuitive and imaginative. You feel things deeply and notice moods around you." },
};

const MEANINGS = {
  heart: {
    between: "A balanced heart. You give love with care and expect it back, and you are loyal without being possessive.",
    index: "Idealistic in love. You want a partner you can admire and hold high standards for a relationship.",
    middle: "Independent in love. You value your freedom and your own space, and you like to take your time before opening up.",
    straight: "Practical about feelings. You are reserved in showing emotion and prefer actions over big words.",
    chained: "Sensitive and easily affected by others. Your feelings can run in waves, and you may have learned to guard your heart.",
  },
  head: {
    straight: "Logical and focused. You like facts, clear plans and solving problems step by step.",
    sloping: "Imaginative and creative. You think in pictures and ideas, and you often find unusual ways to do things.",
    short: "Practical and direct. You make decisions quickly and prefer simple, workable answers.",
    forked: "Versatile, able to see both sides. Tradition calls a fork at the end the writer's fork, a sign of imagination balanced with realism.",
  },
  life: {
    wide: "An open, energetic outlook. You like to travel, meet people and take chances on new experiences.",
    close: "A careful approach to energy. You think before you act and may tire quickly, so you do well with rest and routine.",
    deep: "A strong sense of vitality and resilience. You tend to bounce back after hard times.",
    broken: "A life with seasons of change, such as moves, new careers or fresh starts. It says nothing about health or life span.",
  },
  fate: {
    none: "No fate line is very common. Tradition reads it as a person who shapes their own path rather than following one set course.",
    strong: "A strong sense of direction. You have a clear path in work and stick with it.",
    life: "A self-made path. You build your own career and achievements, often starting from your own efforts.",
    faint: "A changing path. You may try several careers or change course, and that suits you.",
  },
  sun: {
    no: "No sun line is common. It does not mean a lack of talent.",
    yes: "A sun line is read as a love of creativity, recognition and enjoying the good things in life.",
  },
  thumb: {
    flex: "An adaptable, generous nature. You go with the flow and can see other points of view.",
    stiff: "A firm, determined nature. You stick to your decisions and can be stubborn when pushed.",
  },
  mount: {
    jupiter: "A prominent Jupiter mount: ambition, confidence and leadership.",
    saturn: "A prominent Saturn mount: seriousness, responsibility and a love of solitude.",
    apollo: "A prominent Apollo mount: charm, creativity and a bright, sociable spirit.",
    mercury: "A prominent Mercury mount: quick wits, good communication and a head for business.",
    venus: "A prominent Venus mount: warmth, affection and a love of comfort, family and beauty.",
    moon: "A prominent Moon mount: a rich imagination, intuition and a love of stories and dreams.",
    flat: "A balanced palm with no one mount standing out: an even temperament with no strong extremes.",
  },
};

/** The reading for a set of answers ({ questionId: optionId }). Returns { element, sections } with only the answered parts. */
export function readPalm(answers) {
  const a = answers || {};
  const element = a.palm && a.fingers ? { ...ELEMENTS[`${a.palm}-${a.fingers}`] } : null;
  const sections = QUESTIONS.filter((q) => !["palm", "fingers"].includes(q.id) && a[q.id] && MEANINGS[q.id]?.[a[q.id]]).map((q) => {
    const opt = q.options.find((o) => o.id === a[q.id]);
    return { id: q.id, group: q.group, you: opt.label, text: MEANINGS[q.id][a[q.id]] };
  });
  return { element, sections, answered: QUESTIONS.filter((q) => q.options.some((o) => o.id === a[q.id])).length };
}

export const LINES = [
  { id: "heart", name: "Heart line", where: "The top curved line across the palm, under the fingers.", means: "Emotions, how you give and receive love, and your emotional health." },
  { id: "head", name: "Head line", where: "Starts between the thumb and index finger and crosses the middle of the palm.", means: "Thinking style, learning, curiosity and how you make decisions." },
  { id: "life", name: "Life line", where: "Arcs around the base of the thumb.", means: "Vitality, energy and big life changes. It does not show how long you will live." },
  { id: "fate", name: "Fate line", where: "A vertical line up the middle of the palm. Not everyone has one.", means: "Career, direction and how much your path is shaped by outside events." },
  { id: "sun", name: "Sun (Apollo) line", where: "A vertical line under the ring finger. Often faint or missing.", means: "Creativity, recognition and enjoyment of life." },
];
export const MOUNTS = [
  { id: "jupiter", name: "Mount of Jupiter", where: "Under the index finger", means: "Ambition, leadership, confidence" },
  { id: "saturn", name: "Mount of Saturn", where: "Under the middle finger", means: "Responsibility, wisdom, seriousness" },
  { id: "apollo", name: "Mount of Apollo", where: "Under the ring finger", means: "Creativity, charm, success" },
  { id: "mercury", name: "Mount of Mercury", where: "Under the little finger", means: "Communication, wit, business sense" },
  { id: "venus", name: "Mount of Venus", where: "Base of the thumb", means: "Love, warmth, vitality" },
  { id: "moon", name: "Mount of the Moon", where: "Outer edge of the palm, near the wrist", means: "Imagination, intuition, dreams" },
];
