// Faith and stars: the festivals whose dates move every year, and the things people look up alongside them.
// The dates themselves are worked out by lib/qubit/faith-dates.js in the visitor's browser, because the astronomy
// takes too long to do on the server for every page view.
import { range, rows } from "./make.js";

/** The years the festival pages cover. */
export const FAITH_YEARS = range(2024, 2040);

// The festivals lib/qubit/faith-dates.js can place in any year. name | faith | what it marks
export const FESTIVAL_LIST = rows(`
Makar Sankranti and Pongal|Hindu|The Sun turns north: harvest, kites and sesame sweets
Vasant Panchami|Hindu|Saraswati is honoured, and children are often taught their first letters
Maha Shivaratri|Hindu|The great night of Shiva, kept with fasting and a night vigil
Holika Dahan|Hindu|The bonfire on the eve of Holi
Holi|Hindu|The festival of colours, on the day after the bonfire
Ugadi / Gudi Padwa (Hindu New Year)|Hindu|New year in the Deccan and Maharashtra
Rama Navami|Hindu|The birth of Rama, at midday
Hanuman Jayanti|Hindu|The birth of Hanuman
Akshaya Tritiya|Hindu|A day said to make anything begun on it last; gold is bought
Jagannath Rath Yatra|Hindu|The chariot festival of Puri
Guru Purinma|Hindu|Teachers are honoured on the full Moon of Ashadha
Guru Purnima|Hindu|Teachers are honoured on the full Moon of Ashadha
Nag Panchami|Hindu|Serpents are honoured
Raksha Bandhan|Hindu|Sisters tie a thread on their brothers' wrists
Krishna Janmashtami|Hindu|The birth of Krishna, at midnight
Ganesh Chaturthi|Hindu|Ganesha is brought home for ten days
Sharad Navratri begins|Hindu|Nine nights of the Goddess
Dussehra (Vijayadashami)|Hindu|Rama's victory, and the end of Navratri
Karwa Chauth|Hindu|A day-long fast kept until the Moon is seen
Dhanteras|Hindu|The first day of Diwali, when metal is bought
Naraka Chaturdashi (Chhoti Diwali)|Hindu|The small Diwali, the day before the main night
Diwali (Lakshmi Puja)|Hindu|The night of lamps and the worship of Lakshmi
Govardhan Puja|Hindu|The hill Krishna lifted is honoured
Bhai Dooj|Hindu|Brothers visit their sisters
Chhath Puja (main day)|Hindu|Offerings to the setting and rising Sun, mainly in Bihar
Dev Uthani Ekadashi|Hindu|Vishnu wakes, and the wedding season opens
Kartik Purnima|Hindu|Lamps are floated on the full Moon of Kartik
First day of Ramadan|Muslim|The month of fasting begins
Laylat al-Qadr (27 Ramadan, by common tradition)|Muslim|The night of power, kept in the last ten nights
Eid al-Fitr|Muslim|The festival at the end of Ramadan
Day of Arafah|Muslim|The day pilgrims stand at Arafat
Eid al-Adha|Muslim|The festival of sacrifice
Islamic New Year|Muslim|The first of Muharram
Day of Ashura|Muslim|The tenth of Muharram
Mawlid (Milad-un-Nabi)|Muslim|The birth of the Prophet
Isra and Mi'raj (Shab-e-Meraj)|Muslim|The night journey
Mid-Sha'ban (Shab-e-Barat)|Muslim|A night of prayer and forgiveness
Ash Wednesday|Christian|Lent begins
Good Friday|Christian|The crucifixion
Easter Sunday|Christian|The resurrection
Orthodox Easter|Christian|Easter on the Julian reckoning
Pentecost|Christian|Fifty days after Easter
Christmas Day|Christian|The birth of Christ
Birthday of Guru Gobind Singh|Sikh|The tenth Guru
Hola Mohalla|Sikh|Mock battles and gatherings the day after Holi
Sikh new year (1 Chet)|Sikh|The Nanakshahi new year
Vaisakhi, birth of the Khalsa (1699)|Sikh|The Khalsa was founded
Martyrdom of Guru Arjan Dev|Sikh|The fifth Guru
Bandi Chhor Divas|Sikh|Guru Hargobind's release, kept with lamps
Guru Nanak Jayanti|Sikh|The birth of the first Guru
Martyrdom of Guru Tegh Bahadur|Sikh|The ninth Guru
Purim|Jewish|Esther's deliverance, read from the megillah
Passover begins|Jewish|The exodus from Egypt
Shavuot|Jewish|The giving of the Torah
Tisha B'Av|Jewish|The destruction of both Temples
Rosh Hashanah|Jewish|The Jewish new year
Yom Kippur|Jewish|The day of atonement
Sukkot begins|Jewish|Booths are built and lived in
Hanukkah begins|Jewish|Eight nights of lights
Mahavir Jayanti|Jain|The birth of Mahavira
Samvatsari|Jain|The day of forgiveness that ends Paryushan
Anant Chaturdashi|Jain|The last day of Paryushan in the Digambar tradition
Mahavira Nirvana|Jain|Mahavira's liberation, kept on Diwali night
Gyan Panchami|Jain|Books and learning are honoured
Maun Ekadashi|Jain|A day of silence and fasting
Buddha Purnima|Buddhist|The birth, awakening and passing of the Buddha
Bodhi Day|Buddhist|The awakening under the bodhi tree
Navroz|Parsi and Baha'i|The spring new year
Parsi New Year (Shahenshahi)|Parsi and Baha'i|New year on the Shahenshahi reckoning
`).filter(([name]) => name !== "Guru Purinma").map(([name, faith, marks]) => ({ name, faith, marks }));

export const FAITHS = [...new Set(FESTIVAL_LIST.map((f) => f.faith))];

// Rudraksha beads. mukhi | ruling planet | what it is said to be for
export const RUDRAKSHA = rows(`
1|Sun|The rarest bead, linked with Shiva himself and with clear purpose
2|Moon|Harmony between two people, kept for marriage and friendship
3|Mars|Letting go of the past, and freedom from guilt
4|Mercury|Study, speech and clear thinking
5|Jupiter|The commonest bead, worn for calm and good health
6|Venus|Steadiness, and the discipline to finish what is begun
7|Saturn|Relief from money troubles and long hardship
8|Rahu|Removing obstacles, linked with Ganesha
9|Ketu|Courage and energy, linked with Durga
10|All planets|Protection, said to need no particular planet
11|Hanuman|Strength of body and mind, and self-control
12|Sun|Leadership and standing, worn by those who must decide
13|Venus|Attraction and fulfilment of wishes, linked with Kamadeva
14|Saturn|The devil's eye, said to be worn on the forehead by sages
15|Pashupati|Devotion, linked with Shiva as the lord of animals
16|Shiva|Freedom from illness, called the Jaya bead
17|Mother Sita|Unexpected gain and the finding of lost things
18|Mother Earth|Health of the body and success in building
19|Narayan|Completeness, said to join all wishes
20|Brahma|Knowledge and the power to teach
21|Kubera|Wealth, the rarest bead after the one-faced
`).map(([mukhi, planet, about]) => ({ mukhi: Number(mukhi), planet, about }));
