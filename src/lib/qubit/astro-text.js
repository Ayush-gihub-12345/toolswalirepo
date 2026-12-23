// The long text of the astrology pages. Short, plain readings from traditional associations: for reflection and fun,
// not for big decisions. Read only when a page is opened.

// ─── Western: strengths | weak spots | in love | at work | jobs | stone | colour | day | body ───────────────────────
export const W = [
  ["courage, drive, honesty and a quick start", "impatience, a hot temper and dropping things before the finish", "Aries falls fast and loves openly. You like the chase and a partner who matches your energy, and you show care by doing things, not by long talks.", "You work best when you lead, compete or start something new. Waiting for approval or doing slow routine tasks wears you down.", "entrepreneur, athlete, firefighter, sales lead, surgeon, soldier", "Diamond", "Red", "Tuesday", "head and face"],
  ["patience, loyalty, taste and staying power", "stubbornness, possessiveness and resisting change", "Taurus loves slowly and for good. Touch, food, comfort and being reliable are how you show it, and once trust is there you rarely leave.", "You like steady work with a visible result and fair pay. Money, craft, food, land and design suit you, and you outlast people who rush.", "banker, chef, gardener, architect, musician, estate agent", "Emerald", "Green", "Friday", "neck and throat"],
  ["wit, curiosity, adaptability and a gift with words", "restlessness, nerves and spreading yourself thin", "Gemini needs to talk. You fall for a quick mind, love banter and messages through the day, and you get bored if the chat dries up.", "You do well where words and ideas move fast: writing, teaching, selling, media and tech. Variety keeps you sharp; long repetitive tasks do not.", "writer, journalist, teacher, marketer, translator, presenter", "Agate", "Yellow", "Wednesday", "hands, arms and lungs"],
  ["care, intuition, memory and loyalty to family", "moodiness, clinging on and taking things personally", "Cancer loves with the whole heart and wants a safe home together. You remember small things, and you need to feel needed and understood.", "You are strongest where you can look after people or a place: health, teaching, food, property and family business. A warm team helps you more than a big title.", "nurse, counsellor, chef, teacher, historian, hotel manager", "Pearl", "Silver and white", "Monday", "chest and stomach"],
  ["warmth, generosity, creativity and natural presence", "pride, needing applause and a stubborn ego", "Leo loves big and wants to be adored back. You are loyal, playful and generous, and you need praise and a partner who is proud of you.", "You shine when you are seen: leading a team, performing, teaching or building a brand. Being ignored or working unseen drains you.", "manager, actor, teacher, designer, event host, politician", "Ruby", "Gold", "Sunday", "heart and back"],
  ["care for detail, reliability, helpfulness and clear thinking", "worry, over-criticism and perfectionism", "Virgo shows love through acts: remembering, fixing and helping. You are shy at first, choosy, and very loyal to the person you pick.", "You are at your best in careful, skilled work where accuracy counts: health, research, editing, analysis and crafts.", "doctor, editor, accountant, analyst, nutritionist, engineer", "Sapphire", "Navy and earth tones", "Wednesday", "digestion and gut"],
  ["fairness, charm, tact and a sense of beauty", "indecision, avoiding conflict and wanting to please", "Libra loves being in love. You want a partner and a peaceful home, you are romantic and fair, and you hate quarrels more than most.", "You do well in work with people, design or fairness: law, diplomacy, art, fashion and any team role that needs balance.", "lawyer, diplomat, designer, mediator, stylist, HR manager", "Opal", "Pink and pastels", "Friday", "kidneys and lower back"],
  ["depth, focus, loyalty and willpower", "jealousy, secrecy and holding grudges", "Scorpio loves intensely and all in. You want total trust and honesty, you guard your heart, and once it is given you are fiercely loyal.", "You thrive on deep, serious work: research, investigation, psychology, medicine, finance and anything that needs nerve and focus.", "researcher, detective, surgeon, psychologist, investor, forensic analyst", "Topaz", "Deep red and black", "Tuesday", "reproductive system"],
  ["optimism, honesty, humour and a love of learning", "bluntness, overpromising and a dislike of limits", "Sagittarius wants a partner who is also a friend and an adventure. You need freedom and laughter, and you say what you feel, sometimes too bluntly.", "You like wide-open work with travel, learning or big ideas: teaching, publishing, travel, law, sport and outdoor jobs.", "teacher, travel writer, pilot, lawyer, coach, guide", "Turquoise", "Purple", "Thursday", "hips and thighs"],
  ["discipline, patience, ambition and responsibility", "being too serious, going cold under stress and overwork", "Capricorn is slow to open up but loves for the long run. You show care by providing and planning, and you value a partner who shares your goals.", "You climb steadily and plan for the long term. Management, finance, engineering and government suit you, and you often do better with age.", "manager, banker, engineer, civil servant, builder, planner", "Garnet", "Brown and dark green", "Saturday", "knees and bones"],
  ["originality, independence, friendliness and big ideas", "detachment, stubborn views and being hard to read", "Aquarius wants friendship first and loves a partner who respects space and thinks differently. You are loyal in your own way, not clingy.", "You do well where new ideas count: tech, science, social causes and teams that value independence. Strict routine and heavy rules do not suit you.", "engineer, scientist, programmer, inventor, campaigner, researcher", "Amethyst", "Electric blue", "Saturday", "ankles and circulation"],
  ["compassion, imagination, intuition and gentleness", "escaping reality, over-giving and soaking up other people's moods", "Pisces loves deeply, romantically and without limits. You want a soul-level bond and need a partner who is kind and does not take advantage.", "You are at your best in creative or caring work: art, music, healing, film and charity. You need meaning more than a big pay cheque.", "artist, musician, nurse, therapist, photographer, charity worker", "Aquamarine", "Sea green", "Thursday", "feet and immune system"],
];
export const MODALITY = {
  Cardinal: "Cardinal signs start things. They set goals, take the first step and like to lead.",
  Fixed: "Fixed signs finish things. They are steady, loyal and hard to move once they have decided.",
  Mutable: "Mutable signs adapt. They are flexible, good at change and quick to learn from others.",
};
export const ELEMENT_NOTE = {
  Fire: "Fire signs bring energy, courage and enthusiasm.",
  Earth: "Earth signs bring patience, practicality and a feel for what lasts.",
  Air: "Air signs bring ideas, talk and a wish to connect.",
  Water: "Water signs bring feeling, intuition and a wish to care.",
};

// ─── Vedic ────────────────────────────────────────────────────────────────────
// per rashi: lord | element | quality | the Moon here | marriage and love
export const RASHI = [
  ["Mars", "Fire", "Movable", "Energetic, brave and quick to act. With the Moon here you feel strongly and want to move, lead and win. Patience is the lesson.", "Wants an active, honest partner. Quick to fall in love and quick to anger; marriage works when each gives the other room to lead."],
  ["Venus", "Earth", "Fixed", "Steady, sensual and loyal. The Moon here wants comfort, good food and security, and holds on to people and habits.", "Seeks a stable, loving home and a faithful partner. Slow to trust and deeply loyal once settled; money matters should be shared openly."],
  ["Mercury", "Air", "Dual", "Curious, talkative and quick-minded. The Moon here needs variety, learning and conversation to feel settled.", "Needs a clever, friendly partner who talks. Can be changeable; marriage lasts when the friendship stays alive."],
  ["Moon", "Water", "Movable", "Caring, emotional and protective. The Moon is at home here, so feelings, family and memories run deep.", "Wants a warm, caring home and a partner who is emotionally loyal. Moods need patience, and family bonds are central."],
  ["Sun", "Fire", "Fixed", "Proud, warm and generous. The Moon here wants respect and a place to lead or create.", "Seeks a loyal partner who admires them. Generous and protective; pride is the weak spot, so share the spotlight."],
  ["Mercury", "Earth", "Dual", "Careful, practical and modest. The Moon here wants order and to be useful, and notices every detail.", "Looks for a reliable, sensible partner. Shows love by helping; over-criticism is the thing to watch."],
  ["Venus", "Air", "Movable", "Balanced, polite and fair. The Moon here needs harmony, beauty and company.", "Wants partnership above all and a peaceful home. Avoids conflict, which can leave problems unspoken."],
  ["Mars", "Water", "Fixed", "Intense, private and determined. The Moon is traditionally weak here, so feelings run strong and are often hidden; self-care helps.", "Wants total loyalty and depth. Jealousy and secrecy are the risks; trust built slowly makes the bond strong."],
  ["Jupiter", "Fire", "Dual", "Hopeful, honest and free. The Moon here seeks meaning, travel and learning.", "Needs a partner who is also a friend and shares ideals. Freedom matters, and tact helps with blunt words."],
  ["Saturn", "Earth", "Movable", "Serious, patient and ambitious. The Moon here is disciplined and often reserved.", "Seeks a mature, dependable partner and often marries with duty in mind. Affection grows with time."],
  ["Saturn", "Air", "Fixed", "Independent, thoughtful and humane. The Moon here likes friends, ideas and causes more than drama.", "Needs friendship and space. Loyal but not clingy; a partner who respects independence suits best."],
  ["Jupiter", "Water", "Dual", "Gentle, intuitive and dreamy. The Moon here feels the world around it and wants calm and meaning.", "Wants a kind, spiritual bond. Gives a lot, and needs a partner who is steady and honest."],
];
// per nakshatra: deity | symbol | animal | gana | nature | the four name sounds
export const NAK = [
  ["Ashwini Kumaras, the divine healers", "a horse's head", "Horse", "Deva", "Quick, healing and pioneering. Ashwini starts things fast and likes to help.", "Chu Che Cho La"],
  ["Yama, lord of restraint", "the yoni", "Elephant", "Manushya", "Intense and disciplined. Bharani carries heavy responsibility and themes of restraint and change.", "Li Lu Le Lo"],
  ["Agni, the fire", "a razor or flame", "Sheep", "Rakshasa", "Sharp, purifying and direct. Krittika cuts to the point and burns away what is false.", "A I U E"],
  ["Prajapati, the creator", "a chariot or ox cart", "Serpent", "Manushya", "Beautiful, fertile and fond of comfort. Rohini loves creativity, growth and good things.", "O Va Vi Vu"],
  ["Soma, the Moon", "a deer's head", "Serpent", "Deva", "Curious, gentle and searching. Mrigashira is always looking for the next thing.", "Ve Vo Ka Ki"],
  ["Rudra, the storm", "a teardrop", "Dog", "Manushya", "Stormy and analytical. Ardra grows through struggle and change, and cleans the air after.", "Ku Gha Ng Chha"],
  ["Aditi, mother of the gods", "a quiver of arrows", "Cat", "Deva", "Hopeful and renewing. Punarvasu returns after setbacks and starts again.", "Ke Ko Ha Hi"],
  ["Brihaspati, teacher of the gods", "a flower or a cow's udder", "Sheep", "Deva", "Nourishing and caring, and counted among the most auspicious. Pushya supports others.", "Hu He Ho Da"],
  ["the Nagas, the serpents", "a coiled serpent", "Cat", "Rakshasa", "Magnetic, perceptive and strategic. Ashlesha reads people well and can be secretive.", "Di Du De Do"],
  ["the Pitris, the ancestors", "a royal throne", "Rat", "Rakshasa", "Regal and proud of its roots. Magha is about leadership, honour and heritage.", "Ma Mi Mu Me"],
  ["Bhaga, giver of fortune", "the front legs of a bed", "Rat", "Manushya", "Playful and creative. Purva Phalguni loves rest, romance and pleasure.", "Mo Ta Ti Tu"],
  ["Aryaman, god of contracts", "the back legs of a bed", "Cow", "Manushya", "Helpful and loyal. Uttara Phalguni is about partnership, promises and steady support.", "Te To Pa Pi"],
  ["Savitar, the sun god", "an open hand", "Buffalo", "Deva", "Skilled with the hands and quick with wit. Hasta likes craft, detail and getting things done.", "Pu Sha Na Tha"],
  ["Tvashtar, the divine maker", "a bright jewel", "Tiger", "Rakshasa", "Creative and striking. Chitra is a maker of beautiful things and has a sharp eye.", "Pe Po Ra Ri"],
  ["Vayu, the wind", "a young shoot in the wind", "Buffalo", "Deva", "Independent and flexible. Swati likes freedom, trade and moving with the wind.", "Ru Re Ro Ta"],
  ["Indra and Agni", "a triumphal arch", "Tiger", "Rakshasa", "Determined and goal-driven. Vishakha keeps going until it gets there.", "Ti Tu Te To"],
  ["Mitra, god of friendship", "a lotus", "Deer", "Deva", "Devoted and friendly. Anuradha succeeds through cooperation and loyalty.", "Na Ni Nu Ne"],
  ["Indra, king of the gods", "a circular amulet", "Deer", "Rakshasa", "Senior, protective and strong-willed. Jyeshtha takes charge and looks after its own.", "No Ya Yi Yu"],
  ["Nirriti, goddess of dissolution", "a bunch of roots", "Dog", "Rakshasa", "Root-seeking and investigative. Mula digs to the bottom of things and rebuilds.", "Ye Yo Bha Bhi"],
  ["Apas, the waters", "a winnowing fan", "Monkey", "Manushya", "Persuasive and energising. Purva Ashadha is hard to defeat and good at winning people over.", "Bhu Dha Pha Dha"],
  ["the Vishvadevas, the universal gods", "an elephant's tusk", "Mongoose", "Manushya", "Principled and patient. Uttara Ashadha wins lasting victories.", "Bhe Bho Ja Ji"],
  ["Vishnu, the preserver", "an ear", "Monkey", "Deva", "A listener and learner. Shravana values wisdom, learning and good advice.", "Ju Je Jo Gha"],
  ["the Vasus, gods of abundance", "a drum", "Lion", "Rakshasa", "Rhythmic, musical and ambitious. Dhanishta is tied to wealth and to group effort.", "Ga Gi Gu Ge"],
  ["Varuna, god of the waters", "an empty circle", "Horse", "Rakshasa", "Private and healing, the 'hundred physicians'. Shatabhisha keeps its own counsel.", "Go Sa Si Su"],
  ["Aja Ekapada, the one-footed goat", "the front of a funeral cot", "Lion", "Manushya", "Intense, idealistic and transformative. Purva Bhadrapada burns with ideas.", "Se So Da Di"],
  ["Ahir Budhnya, the serpent of the deep", "the back of a funeral cot", "Cow", "Manushya", "Deep, calm and wise. Uttara Bhadrapada is patient and gives freely.", "Du Tha Jha Na"],
  ["Pushan, protector of travellers", "a fish", "Elephant", "Deva", "Gentle and protective. Revati is the guide at the end of the journey.", "De Do Cha Chi"],
];
export const SIGN_ENGLISH = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
// per graha: nature | day | gem | metal | colour | direction | deity | dasha years | themes
export const GRAHA = [
  ["a hot, bright, royal planet", "Sunday", "ruby", "gold or copper", "red or orange", "east", "Surya and Shiva", 6, "the self, the soul, the father, authority, health and vitality"],
  ["a cool, gentle, nourishing planet", "Monday", "pearl", "silver", "white", "north-west", "Parvati and Chandra", 10, "the mind, emotions, the mother, nourishment and the public"],
  ["a fiery, forceful planet", "Tuesday", "red coral", "copper", "red", "south", "Hanuman and Kartikeya", 7, "energy, courage, drive, brothers, land and property"],
  ["a quick, changeable, young planet", "Wednesday", "emerald", "brass or bronze", "green", "north", "Vishnu", 17, "speech, intellect, trade, learning and humour"],
  ["a wise, expansive, kind planet", "Thursday", "yellow sapphire", "gold", "yellow", "north-east", "Brihaspati and Vishnu", 16, "wisdom, teachers, children, wealth, faith and good fortune"],
  ["a soft, charming, pleasure-loving planet", "Friday", "diamond", "silver", "white or pink", "south-east", "Lakshmi", 20, "love, marriage, art, comfort, beauty and luxury"],
  ["a slow, cold, serious planet", "Saturday", "blue sapphire", "iron", "black or dark blue", "west", "Shani Dev and Hanuman", 19, "discipline, time, hard work, delay, duty and karma"],
  ["a shadow planet that stirs and stretches", "no day of its own (often linked to Saturday)", "hessonite (gomed)", "mixed metal", "smoky or dark", "south-west", "Durga", 18, "ambition, foreign things, obsession, tech and sudden change"],
  ["a shadow planet of detachment", "no day of its own (often linked to Tuesday)", "cat's eye", "mixed metal", "grey or mixed", "south-west", "Ganesha", 7, "letting go, past skills, intuition, loss and spiritual search"],
];
export const DASHA_ORDER = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"];
export const DASHA_TEXT = {
  Sun: "A period of identity, confidence and dealing with authority. Career standing and health matter; ego is the thing to watch.",
  Moon: "A period of feelings, home, the mother and the public. The mind is active, moods rise and fall, and care and rest matter.",
  Mars: "A period of energy, action and drive. Good for building and competing; temper, haste and conflict need watching.",
  Mercury: "A period of learning, trade and communication. Good for study, business and skills; keep the mind from scattering.",
  Jupiter: "A period of growth, teaching and good fortune. Wisdom, children and wealth often rise; avoid overdoing things.",
  Venus: "A period of love, art, comfort and money. Relationships and pleasures come forward; avoid excess.",
  Saturn: "A period of work, discipline and lessons. Results come slowly and through effort; patience and honesty pay off.",
  Rahu: "A period of ambition, change and the unusual. Chances come from far or new places; watch for illusion and shortcuts.",
  Ketu: "A period of detachment and inner search. Old attachments loosen; it suits study, spiritual practice and simplifying.",
};
export const VARA = [
  ["Surya", "Sun", "orange or red", "authority, health, government work and starting things with confidence", "Offering water to the rising sun and keeping a simple fast are common."],
  ["Chandra", "Moon", "white", "home, the mind, the mother, travel by water and caring tasks", "White clothes and kindness to the mother are traditional, and Shiva is worshipped."],
  ["Mangal", "Mars", "red", "energy, sport, property and courage, though not a day for quarrels", "Hanuman is worshipped and some keep a fast."],
  ["Budha", "Mercury", "green", "study, trade, writing, contracts and learning new skills", "Green clothes and worship of Vishnu or Ganesha are traditional."],
  ["Guru", "Jupiter", "yellow", "teaching, learning, ceremonies, money matters and seeking advice", "Yellow clothes, worship of Vishnu and respect for teachers are traditional."],
  ["Shukra", "Venus", "white or pink", "love, art, shopping, beauty and gatherings", "Worship of Lakshmi and white or bright clothes are traditional."],
  ["Shani", "Saturn", "black or dark blue", "hard work, discipline, service and patient tasks, though not for rash starts", "Oil lamps, charity and worship of Shani Dev or Hanuman are traditional."],
];

// ─── Chinese ──────────────────────────────────────────────────────────────────
// per animal: strengths | weak spots | love | work | jobs | lucky numbers | lucky colours | own element
export const C = [
  ["quick wit, charm, resourcefulness and thrift", "worry, hoarding and a sharp tongue", "The Rat is charming and loyal once committed, but guards its heart and likes to feel secure. It suits a partner who is steady and values its cleverness.", "Rats see chances early and plan well. Business, writing, research and finance suit them.", "entrepreneur, writer, analyst, banker, journalist", "2 and 3", "blue, gold and green", "Water"],
  ["reliability, patience, honesty and strength", "stubbornness, slowness to change and keeping feelings in", "The Ox is faithful and steady, not flashy. It shows love by being there, and wants a calm home and a partner who does not play games.", "Oxen build slowly and well. Farming, engineering, banking, medicine and management suit them.", "farmer, engineer, surgeon, banker, manager", "1 and 4", "white, yellow and green", "Earth"],
  ["courage, confidence, charisma and a love of challenge", "impulsiveness, rebelliousness and impatience", "The Tiger is passionate and generous but wants freedom. It needs a partner brave enough to keep up and not try to tame it.", "Tigers lead from the front. Sport, the military, entrepreneurship, acting and any job with risk suit them.", "entrepreneur, pilot, athlete, actor, explorer", "1, 3 and 4", "blue, grey and orange", "Wood"],
  ["kindness, tact, taste and calm", "avoiding conflict, shyness and over-caution", "The Rabbit is gentle, romantic and loyal, and wants a quiet, beautiful home. It needs a partner who is kind and does not raise their voice.", "Rabbits work well with people and beauty. Diplomacy, design, teaching, counselling and the arts suit them.", "diplomat, designer, teacher, counsellor, artist", "3, 4 and 6", "red, pink, purple and blue", "Wood"],
  ["energy, ambition, charisma and generosity", "pride, impatience and high expectations", "The Dragon loves big and wants a partner it can admire. It is generous and protective, and needs someone secure enough not to be overshadowed.", "Dragons aim for the top. Leadership, entrepreneurship, law, media and the arts suit them.", "executive, entrepreneur, lawyer, director, inventor", "1, 6 and 7", "gold, silver and grey-white", "Earth"],
  ["wisdom, intuition, poise and focus", "jealousy, secrecy and suspicion", "The Snake is deep, sensual and loyal when it trusts, but can be jealous and private. It wants a partner who is honest and mentally matched.", "Snakes think deeply and see through things. Research, psychology, finance, law and medicine suit them.", "researcher, psychologist, investor, lawyer, scientist", "2, 8 and 9", "black, red and yellow", "Fire"],
  ["energy, independence, warmth and a love of travel", "impatience, restlessness and a short attention span", "The Horse is lively, honest and affectionate but needs freedom. It falls quickly and wants a partner who shares adventures and gives space.", "Horses like movement and people. Sales, travel, sport, media and performing suit them.", "salesperson, journalist, travel guide, athlete, performer", "2, 3 and 7", "yellow and green", "Fire"],
  ["gentleness, creativity, kindness and calm", "worry, indecision and leaning on others", "The Goat is tender, romantic and caring, and wants security and affection. It does best with a partner who is patient and reassuring.", "Goats work best in a supportive, creative setting. Art, design, teaching, care work and music suit them.", "artist, designer, teacher, nurse, musician", "2 and 7", "brown, red and purple", "Earth"],
  ["cleverness, humour, curiosity and quick learning", "restlessness, trickiness and lack of focus", "The Monkey is playful, witty and flirty, and gets bored easily. It needs a partner who keeps up mentally and likes to laugh.", "Monkeys solve problems fast. Technology, trade, teaching, media and entertainment suit them.", "engineer, trader, teacher, comedian, programmer", "4 and 9", "white, blue and gold", "Metal"],
  ["honesty, diligence, courage and an eye for detail", "criticism, vanity and stubborn opinions", "The Rooster is loyal, proud and open, and wants a partner who appreciates its efforts. It shows love by looking after the details.", "Roosters are hard-working and organised. Accounting, hospitality, the military, fashion and farming suit them.", "accountant, chef, stylist, officer, farmer", "5, 7 and 8", "gold, brown and yellow", "Metal"],
  ["loyalty, honesty, fairness and a protective heart", "worry, pessimism and judging too quickly", "The Dog is faithful and sincere, and takes time to trust. It wants a partner who is honest and who values loyalty above all.", "Dogs are trusted. Law, teaching, medicine, social work and security suit them.", "lawyer, teacher, doctor, social worker, police officer", "3, 4 and 9", "red, green and purple", "Earth"],
  ["generosity, warmth, honesty and an easy temper", "naivety, over-indulgence and being taken advantage of", "The Pig is kind, affectionate and sincere. It wants a happy, comfortable home and a partner who is warm and honest.", "Pigs are good with people and pleasure. Hospitality, food, entertainment, care and finance suit them.", "chef, hotel manager, entertainer, carer, accountant", "2, 5 and 8", "yellow, grey, brown and gold", "Water"],
];
// per element: season | direction | colour | body | feeds | controls | people
export const EL = {
  Wood: ["spring", "east", "green", "the liver and eyes", "Fire", "Earth", "Growing, kind and idealistic. Wood people like to learn and to help things grow, and can be impatient when blocked."],
  Fire: ["summer", "south", "red", "the heart and small intestine", "Earth", "Metal", "Passionate, bold and expressive. Fire people bring warmth and drive, and can burn out or flare up."],
  Earth: ["late summer", "the centre", "yellow", "the stomach and spleen", "Metal", "Water", "Steady, practical and caring. Earth people hold things together, and can worry or hold on too long."],
  Metal: ["autumn", "west", "white", "the lungs and large intestine", "Water", "Wood", "Disciplined, precise and determined. Metal people value order and quality, and can be rigid."],
  Water: ["winter", "north", "black or dark blue", "the kidneys and bladder", "Wood", "Fire", "Adaptable, deep and intuitive. Water people sense what is under the surface, and can drift or hold back."],
};
export const EL_MOD = {
  Wood: "Wood adds growth, kindness and ideas, and makes the sign more flexible and idealistic.",
  Fire: "Fire adds passion, speed and warmth, and makes the sign bolder and more restless.",
  Earth: "Earth adds steadiness and practicality, and makes the sign more patient and grounded.",
  Metal: "Metal adds focus and discipline, and makes the sign more determined and exact.",
  Water: "Water adds depth, intuition and adaptability, and makes the sign more thoughtful and flexible.",
};

// ─── Mayan: meaning | nature | love | work ────────────────────────────────────
export const MDAY = [
  ["Crocodile or water lily: the first waters", "Nurturing and intuitive, a starter in spirit. You begin things and care for those who depend on you.", "Loving and protective. You give a safe, nourishing home and want to be needed.", "care, medicine, farming, teaching and starting new projects"],
  ["Wind: breath and spirit", "Free and communicative, and restless. You carry ideas on the air and need space to move.", "You need freedom and honest talk, and a partner who does not try to hold you still.", "speaking, writing, music, breathwork, travel and communication"],
  ["Night or house: darkness and dreams", "Quiet, inward and dreamy. You find answers in stillness and in dreams.", "Private and loyal. You open slowly and value a calm home.", "research, writing, therapy, designing homes and night work"],
  ["Seed or net: ripening", "Patient, fertile and generous. You plant ideas and wait for them to ripen.", "Warm and steady. Commitment grows slowly, like a crop.", "farming, business, teaching, creative projects and anything long-term"],
  ["Serpent: life force", "Vital, instinctive and passionate, with a strong body and a strong drive.", "Physical, intense and loyal. You need real chemistry.", "sport, healing, dance, fieldwork and hands-on jobs"],
  ["Death or transformation: letting go", "Reflective and wise about endings. You help others let go and begin again.", "Deep and serious. Bonds are worked through loss and change.", "counselling, hospice, healing, restructuring and ritual"],
  ["Deer or hand: healing", "Capable, gentle and skilled with your hands, a natural healer.", "Kind and practical. You show love through service.", "healing, craft, massage, art and making things by hand"],
  ["Star or rabbit: harmony and abundance", "Bright, playful and creative. You see beauty and multiply it.", "Joyful and generous. You like play and harmony.", "the arts, entertainment, teaching and design"],
  ["Water or jade: offering and flow", "Emotional, giving and flowing. You feel deeply and cleanse as you go.", "Tender and sensitive. You need emotional honesty.", "healing, water work, arts, counselling and giving professions"],
  ["Dog: loyalty", "Loyal, loving and honest. You are faithful to friends and family.", "Devoted and protective. Trust is everything.", "service, law, security, community work and teaching"],
  ["Monkey or artisan: play and craft", "Creative, funny and inventive. You make and weave things into being.", "Playful and light. You need fun in a bond.", "art, craft, comedy, media and design"],
  ["Road or grass: the human path", "Kind, steady and community-minded. You walk the path of service.", "Warm and dutiful. You value family and community.", "teaching, social work, travel and community leadership"],
  ["Reed: authority and home", "Authoritative, protective and grounded, a leader in your own home and community.", "Loyal and caring. You build a strong household.", "leadership, education, family business and law"],
  ["Jaguar: the earth's magic", "Mystic, powerful and intuitive. You feel nature's power and move quietly.", "Magnetic, sensual and private.", "nature work, healing arts, spiritual guidance and research"],
  ["Eagle: vision", "Visionary and independent. You see the big picture from above.", "You need space and a mental connection.", "planning, strategy, design, aviation and creative direction"],
  ["Owl: wisdom, memory and forgiveness", "Wise, patient and thoughtful, a keeper of memory.", "Mature and forgiving, with deep, quiet bonds.", "counselling, history, law, research and mentoring"],
  ["Earth: thought and movement", "Grounded, thoughtful and in step with the world around you.", "Present, intuitive and committed.", "science, geology, the environment, navigation and research"],
  ["Flint or mirror: truth", "Direct, honest and sharp. You cut to the truth.", "Honest to a fault. You need truth in a bond.", "law, editing, surgery, debate and any work that needs clarity"],
  ["Storm or rain: cleansing", "Intense, energetic and cleansing. You bring change and renewal like rain.", "Passionate and stormy. You clear the air.", "healing, reform, the environment and crisis work"],
  ["Sun or lord: enlightenment", "Bright, confident and a natural leader. You carry light to others.", "Warm, loyal and proud.", "leadership, ceremony, teaching and the arts"],
];
// per tone: purpose | action | power
export const MTONE = [
  ["Purpose", "Unify", "attraction"], ["Challenge", "Polarize", "stabilising"], ["Service", "Activate", "bonding"], ["Form", "Define", "measuring"],
  ["Radiance", "Empower", "commanding"], ["Equality", "Organize", "balancing"], ["Attunement", "Channel", "inspiring"], ["Integrity", "Harmonize", "modelling"],
  ["Intention", "Pulse", "realising"], ["Manifestation", "Perfect", "perfecting"], ["Liberation", "Dissolve", "releasing"], ["Cooperation", "Dedicate", "universalising"], ["Presence", "Endure", "transcending"],
];
export const MDIR = [
  ["Lak'in", "red", "sunrise and beginnings", "The east is where the sun comes up, the start of the day and of life. Red is its colour."],
  ["Xaman", "white", "the ancestors and the cold wind", "The north is linked with white, the ancestors and the cold winds, and with wisdom and the dead."],
  ["Chik'in", "black", "sunset and the underworld", "The west is where the sun goes down and enters the underworld. Black is its colour."],
  ["Nohol", "yellow", "the sun at noon and ripe maize", "The south is linked with yellow, the sun high in the sky and the maize that feeds people."],
  ["Yax Kan", "green or blue", "the world tree and the middle of the world", "The centre holds the world tree that links the sky, the earth and the underworld. Its colour is green or blue."],
];

// ─── Numerology: one line for each of 1 2 3 4 5 6 7 8 9 11 22 33 ───────────────────────────────────────────────────
export const N_EXPR = ["initiative, leadership and original ideas; you are built to start and direct", "diplomacy, cooperation and sensitivity; you are built to support, mediate and connect", "self-expression, humour and creativity; you are built to communicate and entertain", "organisation, craft and dependability; you are built to plan and build", "versatility, persuasion and quick learning; you are built to adapt and sell ideas", "care, teaching and a sense of beauty; you are built to nurture and harmonise", "analysis, research and insight; you are built to study and find the truth", "management, finance and drive; you are built to organise people and money", "compassion, vision and artistry; you are built to serve a wider cause", "inspiration, intuition and ideas that lift others; you are built to teach through insight", "large-scale planning and practical skill; you are built to turn big visions into real things", "teaching and healing through care; you are built to uplift others with love"];
export const N_SOUL = ["to be independent and to do things your own way", "peace, closeness and a bond where you feel understood", "to create, share joy and be heard", "security, order and a solid base to build on", "freedom, change and new experiences", "a loving home and people you can look after", "quiet time, knowledge and a sense of meaning", "achievement, respect and the means to make things happen", "to make a difference and to be part of something larger", "spiritual insight and to inspire others", "to build something lasting that helps many", "to serve and teach with love"];
export const N_PERS = ["confident and direct; others see a leader", "gentle and approachable; others see a good listener", "bright and chatty; others see someone fun and creative", "dependable and sensible; others see someone solid", "lively and magnetic; others see someone adventurous", "warm and responsible; others see someone caring", "reserved and thoughtful; others see someone private and wise", "polished and capable; others see authority and success", "kind and broad-minded; others see someone generous and wise", "intense and inspiring; others sense an unusual spark", "capable and impressive; others see a person who gets big things done", "gentle and giving; others see a natural carer"];
export const N_YEAR = [
  "A year of new beginnings. Plant seeds, start projects and take the lead. A good year to start over.",
  "A year of patience and partnership. Things grow slowly; focus on relationships, cooperation and details.",
  "A year of expression and joy. Social life, creative work and travel pick up, so speak up.",
  "A year of work and foundations. Build, organise, save and get your health and money in order.",
  "A year of change and freedom. Expect movement, travel and surprises; stay flexible and avoid rash choices.",
  "A year of home and responsibility. Family, love and commitments come forward; care for others and for yourself.",
  "A year of reflection. Slow down, study, rest and look inward; answers come from quiet.",
  "A year of power and results. Career and money take centre stage; reap what you built and act fairly.",
  "A year of endings. Finish, forgive, let go and clear space for the next cycle.",
];
// Indian numerology, for 1 to 9: planet | day | colour | gem | destiny line
export const N_IN = [
  ["Sun", "Sunday", "gold and orange", "ruby", "Your path is to lead and to begin things. Success comes when you trust your own judgement."],
  ["Moon", "Monday", "white", "pearl", "Your path is partnership and support. Success comes through patience and working with others."],
  ["Jupiter", "Thursday", "yellow", "yellow sapphire", "Your path is learning, teaching and expressing. Success comes through knowledge and optimism."],
  ["Rahu", "Saturday", "grey and blue", "hessonite", "Your path is unusual and self-made. Success comes through hard work and doing things your own way."],
  ["Mercury", "Wednesday", "green", "emerald", "Your path is trade, speech and quick thinking. Success comes through communication and adaptability."],
  ["Venus", "Friday", "white and pink", "diamond or opal", "Your path is love, art and comfort. Success comes through relationships and creative work."],
  ["Ketu", "Monday", "multicolour", "cat's eye", "Your path is inward and spiritual. Success comes through study, research and detachment."],
  ["Saturn", "Saturday", "black and dark blue", "blue sapphire", "Your path is slow and demanding. Success comes late, through discipline and persistence."],
  ["Mars", "Tuesday", "red", "red coral", "Your path is action and courage. Success comes through energy, though anger needs care."],
];
export const GOOD_PAIRS = ["1-3", "1-5", "1-9", "2-4", "2-6", "2-8", "3-5", "3-6", "3-9", "4-6", "4-8", "5-7", "6-9", "7-9"];
export const HARD_PAIRS = ["1-4", "1-8", "2-5", "2-9", "3-4", "3-7", "4-5", "4-9", "5-6", "6-7", "7-8", "8-9"];
export const KARMIC_TEXT = {
  13: ["4", "Said to come from laziness or shortcuts in the past. The lesson is steady, honest work: a lot of effort now, and results that last.", "A 13 shows up when a compound number in your date or name adds to 13 before it reduces to 4."],
  14: ["5", "Said to come from misusing freedom in the past. The lesson is moderation: enjoy change and pleasure without excess or running away.", "A 14 shows up when a compound number in your date or name adds to 14 before it reduces to 5."],
  16: ["7", "Said to come from pride or a broken trust in the past. The lesson is humility: let go of ego, and rebuild on honest ground.", "A 16 shows up when a compound number in your date or name adds to 16 before it reduces to 7."],
  19: ["1", "Said to come from misusing power in the past. The lesson is to be independent without being selfish, and to accept help.", "A 19 shows up when a compound number in your date or name adds to 19 before it reduces to 1."],
};
export const ANGEL_TEXT = {
  111: "Your thoughts are shaping what comes next. Stay positive and focused on what you want.",
  222: "Balance and trust. Things are working out; be patient with people and plans.",
  333: "Creativity and support. Speak up and share your ideas, because you are not alone.",
  444: "Stability and protection. Your foundations are strong, so keep building.",
  555: "Big change is near. Stay open and flexible.",
  666: "Rebalance. Too much worry or focus on money can crowd out home, love and care.",
  777: "Insight and luck. A sign you are on the right path; make time to reflect.",
  888: "Abundance and results. A reward for effort, and a reminder to use power fairly.",
  999: "An ending is near. Finish, release and make room for a new chapter.",
  "000": "A fresh start from zero. Potential, wholeness and a clean slate.",
};

// ─── Tarot ────────────────────────────────────────────────────────────────────
export const RANK_TEXT = [
  "new beginnings and the seed of the suit's energy", "choice, balance and partnership", "growth, teamwork and first results", "stability, a pause and structure", "conflict, loss and challenge",
  "movement, harmony and recovery", "assessment, patience and hard choices", "action, mastery and change", "near completion and resilience", "completion, a full cycle, and a burden or a fulfilment",
  "a messenger, a student and a new idea", "action, pursuit and intensity", "maturity, care and inner mastery", "authority, control and outer mastery",
];
export const SUIT_SIGNS = { wands: "Aries, Leo and Sagittarius", cups: "Cancer, Scorpio and Pisces", swords: "Gemini, Libra and Aquarius", pentacles: "Taurus, Virgo and Capricorn" };
export const MAJOR_STAGE = ["the fool's first step", "learning how the world works", "learning how the world works", "learning how the world works", "learning how the world works", "learning how the world works", "learning how the world works", "learning how the world works", "turning inward", "turning inward", "turning inward", "turning inward", "turning inward", "turning inward", "turning inward", "facing the shadow and coming to wholeness", "facing the shadow and coming to wholeness", "facing the shadow and coming to wholeness", "facing the shadow and coming to wholeness", "facing the shadow and coming to wholeness", "facing the shadow and coming to wholeness", "facing the shadow and coming to wholeness"];
