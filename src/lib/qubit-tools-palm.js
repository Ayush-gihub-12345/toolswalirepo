// The Palmistry kind: its groups and the newer tools. The questions are in lib/qubit/palmistry-more.js and the screens
// in components_qubittools/astro/palm_tools.
export const PALM_SUBS = [
  ["palm-read", "Read your hand", "The whole palm, both hands, two people or a photo of your own", "eye"],
  ["palm-lines", "Line by line", "Heart, head, life, fate, sun, marriage, money, travel and rare lines", "activity"],
  ["palm-hand", "Shape, fingers and mounts", "Hand type, fingers, thumb, pads, marks and fingerprints", "target"],
  ["palm-learn", "Learn palmistry", "An interactive map of the palm and a quiz", "graduation"],
].map(([id, label, about, icon]) => ({ id, cat: "palmistry", label, about, icon }));
const T = [
  ["left-and-right-hand-reading", "read", "Left and right hand reading", "Compare the lines on both hands: what you were born with and what you made of it.", "gitCompare", "#7c3aed", "left hand right hand palm difference dominant"],
  ["palmistry-compatibility", "read", "Palmistry compatibility", "See how two hand types get along: Earth, Air, Fire and Water.", "users", "#e11d48", "hand type match couple love palm"],
  ["palm-line-tracer", "read", "Palm line tracer", "Open a photo of your palm, draw over the lines and save the picture.", "image", "#0369a1", "palm photo draw lines picture hand scan"],
  ["heart-line-reading", "lines", "Heart line reading", "What the top line of your palm says about love and feelings.", "heart", "#dc2626", "love line hriday rekha palm emotion"],
  ["head-line-reading", "lines", "Head line reading", "What the middle line of your palm says about how you think.", "lightbulb", "#2563eb", "mastishk rekha mind line thinking palm"],
  ["life-line-reading", "lines", "Life line reading", "What the curve around your thumb says about energy and change.", "activity", "#16a34a", "jeevan rekha palm vitality"],
  ["fate-line-reading", "lines", "Fate line reading", "What the upright line in your palm says about work and direction.", "briefcase", "#9333ea", "bhagya rekha career line destiny line palm"],
  ["sun-line-reading", "lines", "Sun line reading", "What the line under your ring finger says about talent and success.", "star", "#d97706", "surya rekha apollo line fame success"],
  ["marriage-line-reading", "lines", "Marriage line reading", "What the short lines below your little finger say about close bonds.", "users", "#db2777", "vivah rekha love marriage relationship union line"],
  ["money-line-palmistry", "lines", "Money line in palmistry", "The Mercury line, the money triangle and finger gaps, read together.", "dollar", "#0d9488", "dhan rekha wealth money triangle palm"],
  ["travel-line-palmistry", "lines", "Travel lines in palmistry", "What the small lines on the edge of your palm say about journeys.", "globe", "#0284c7", "foreign travel abroad videsh yatra rekha"],
  ["bracelet-lines-palmistry", "lines", "Bracelet lines on the wrist", "How to read the rascettes, the lines across your wrist.", "award", "#7c3aed", "rascette wrist lines manibandh rekha"],
  ["rare-palm-lines", "lines", "Rare palm lines", "The simian line, girdle of Venus, ring of Solomon and five more.", "sparkles", "#c2410c", "simian line girdle of venus ring of solomon intuition mars line healer"],
  ["hand-shape-calculator", "hand", "Hand shape calculator", "Measure your palm and finger to find your type: Earth, Air, Fire or Water.", "ruler", "#0d9488", "hand type element earth air fire water palm"],
  ["finger-length-palmistry", "hand", "Finger length reading", "What long or short ring, index and little fingers are said to mean.", "barChart", "#4338ca", "index finger ring finger longer fingers palmistry"],
  ["thumb-reading", "hand", "Thumb reading", "What your thumb's angle, bend and length are said to show.", "thumbsUp", "#b45309", "thumb palmistry flexible stiff will power"],
  ["palm-mounts-reading", "hand", "Palm mounts reading", "Mark which pads of your palm are full or flat and read what it means.", "target", "#be185d", "mount of venus jupiter saturn apollo mercury moon parvat"],
  ["palm-markings-meaning", "hand", "Palm markings and their meaning", "Star, cross, triangle, island and other marks, place by place.", "sparkles", "#9a3412", "star cross triangle square trident fish sign palm"],
  ["fingerprint-palmistry", "hand", "Fingerprint pattern reading", "Count the loops, whorls and arches on your fingers and read the mix.", "search", "#475569", "dermatoglyphics loop whorl arch fingerprint shankh chakra"],
  ["palmistry-quiz", "learn", "Palmistry quiz", "Name the line or mount on the palm and keep score.", "graduation", "#2563eb", "learn palmistry test practice lines mounts"],
];
export const PALM_TOOLS = T.map(([id, sub, name, about, icon, tone, keywords]) => ({ id, cat: "palmistry", sub: `palm-${sub}`, name, about, icon, tone, keywords }));
export const PALM_LINE_IDS = T.filter((t) => t[1] === "lines" && t[0] !== "rare-palm-lines").map((t) => t[0]);
