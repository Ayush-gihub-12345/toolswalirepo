// Vastu and feng shui: which direction tradition gives to each room, sleeping directions and the bagua map. Traditions of
// home design for reflection. Light, air, safety and what you can afford come first.
export const DIRS = ["NW", "N", "NE", "W", "C", "E", "SW", "S", "SE"], DIR_NAME = { N: "North", NE: "Northeast", E: "East", SE: "Southeast", S: "South", SW: "Southwest", W: "West", NW: "Northwest", C: "Centre" };
export const DIR_GOD = { N: "Kubera, wealth", NE: "Ishana (Shiva), prayer", E: "Indra, the rising Sun", SE: "Agni, fire", S: "Yama, duty", SW: "Nirriti, stability", W: "Varuna, water", NW: "Vayu, air and movement", C: "Brahma, open space" };
const R = (name, icon, best, fine, why, tip) => ({ name, icon, best: best.split(" "), fine: fine.split(" "), why, tip });
export const ROOMS = {
  door: R("Main door", "key", "N NE E", "W NW", "The door is where light and visitors come in, so the sunlit north and east are preferred.", "Keep the entrance bright, clean and free of shoes and clutter."),
  kitchen: R("Kitchen", "flame", "SE", "NW E S", "Southeast belongs to fire.", "Face east while you cook, and keep the stove away from the sink."),
  master: R("Main bedroom", "moon", "SW", "S W NW", "Southwest stands for weight and stability.", "Place the head of the bed towards the south or east."),
  child: R("Children's room", "user", "W", "NW N E", "West is linked with growth and learning.", "Put the desk so that the child faces east or north."),
  guest: R("Guest room", "users", "NW", "W N E", "Northwest is the corner of movement, for people who come and go.", "Keep it aired and light."),
  pooja: R("Pooja room", "sparkles", "NE", "E N", "Northeast is the corner of prayer and morning light.", "Face east or north while you pray."),
  living: R("Living room", "home", "N NE E", "NW W", "Guests are received on the bright side of the house.", "Heavy furniture goes to the south and west walls."),
  study: R("Study or office", "bookOpen", "E N", "NE W NW", "East and north are linked with learning and money.", "Sit with a wall behind you, facing east or north."),
  toilet: R("Bathroom or toilet", "droplet", "NW", "W SE S", "Waste is kept away from the prayer corner and from the centre.", "Keep the door shut, the floor dry and the fan running."),
  stairs: R("Staircase", "trendingUp", "SW", "S W", "Heavy parts belong to the south and west.", "Light the stairs well and do not store things under them that block the way."),
  store: R("Store room", "layers", "SW", "W S NW", "Stored weight belongs to the southwest.", "Give away what you have not used for a year."),
  tank: R("Overhead water tank", "droplet", "W SW", "S NW", "A tank on the roof is heavy, so it goes to the west or southwest.", "Have an engineer check the load before you move a tank."),
  well: R("Underground water or borewell", "droplet", "NE", "N E", "Water below the ground belongs to the northeast.", "Cover it safely."),
  garage: R("Parking", "compass", "NW SE", "N E W", "Vehicles belong to the corners of movement and energy.", "Leave the entrance to the house free."),
};
export const rate = (room, dir) => (dir === "C" ? "avoid" : ROOMS[room].best.includes(dir) ? "best" : ROOMS[room].fine.includes(dir) ? "fine" : "avoid");
export function homeScore(plan) { const l = Object.entries(plan).filter(([k, v]) => ROOMS[k] && v).map(([k, v]) => ({ room: k, dir: v, rate: rate(k, v) })), pts = { best: 100, fine: 70, avoid: 30 }; return { list: l, score: l.length ? Math.round(l.reduce((s, x) => s + pts[x.rate], 0) / l.length) : null }; }
export const SLEEP = { S: ["best", "Head to the south is the first choice in vastu, linked with deep sleep and long life."], E: ["best", "Head to the east is linked with learning and a clear mind. Often advised for students."], W: ["fine", "Head to the west is accepted, and linked with name and ambition."], N: ["avoid", "Head to the north is avoided by tradition. No study has shown that it harms you."] };
// The bagua laid over a room with the door on the bottom wall.
export const BAGUA = [["Wealth", "Xun", "Wood", "purple and green", "a healthy plant or something you value"], ["Fame", "Li", "Fire", "red", "good light, awards or art you are proud of"], ["Love", "Kun", "Earth", "pink and earth tones", "things in pairs"], ["Family", "Zhen", "Wood", "green", "family photos and wood"], ["Health", "Tai Ji", "Earth", "yellow", "open space, kept clear"], ["Children and ideas", "Dui", "Metal", "white and metal", "artwork, toys and hobbies"], ["Knowledge", "Gen", "Earth", "blue and beige", "books and a quiet seat"], ["Career", "Kan", "Water", "black and navy", "a clear entrance or a picture of water"], ["Helpful people and travel", "Qian", "Metal", "grey and white", "a map or photos of mentors"]].map(([name, gua, element, colour, idea]) => ({ name, gua, element, colour, idea }));
