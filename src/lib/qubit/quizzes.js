// Quizzes with four answers. One question on each line: question | right answer | wrong | wrong | wrong | why
import { SIGNS } from "./road-signs.js";
const read = (s) => s.trim().split("\n").map((l) => { const [q, right, a, b, c, why] = l.split(" | "); return { q, right, options: [right, a, b, c], why }; });
const signs = SIGNS.map((s, i) => { const near = [...SIGNS.filter((x) => x.kind === s.kind && x.id !== s.id), ...SIGNS.filter((x) => x.kind !== s.kind)], w = [near[i % Math.min(near.length, 6)], near[(i + 2) % Math.min(near.length, 7)], near[(i + 4) % Math.min(near.length, 9)]].map((x) => x.name), u = [...new Set(w)]; for (const x of near) { if (u.length >= 3) break; if (!u.includes(x.name)) u.push(x.name); } return { q: "What does this sign mean?", pic: s.id, right: s.name, options: [s.name, ...u.slice(0, 3)], why: s.means }; });
export const QUIZZES = {
  "road-sign-quiz": { list: signs },
  "road-rules-quiz": { list: read(`
An ambulance with its siren on comes up behind you. What do you do? | Move to the side and let it pass | Speed up to stay ahead | Stop in the middle of the lane | Carry on as before | Move over calmly to the side of your direction of travel, and stop if needed.
The traffic light turns amber as you come near. What does it mean? | Stop if you can do so safely | Go faster to get through | Sound your horn and go | It has no meaning | Amber means stop, unless you are so close that braking would be dangerous.
What is a safe gap to the vehicle ahead on a dry road? | At least two seconds | One car length at any speed | Half a second | Close enough to read its stickers | Pick a post: when the car ahead passes it, you should need two seconds or more. Double it in the rain.
What happens to your stopping distance on a wet road? | It about doubles | It stays the same | It gets shorter | It only changes for trucks | Tyres grip less on water, so braking takes about twice as far.
You feel sleepy on a long drive. What helps? | Stop, rest and take a short nap | Open the window and drive on | Turn up the music | Drive faster to arrive sooner | Only sleep cures sleepiness. A 15 to 20 minute nap in a safe place helps for a while.
When may you use a phone in your hand while driving? | Never | On an empty road | Below 30 km/h | For short calls | Reading a message for 5 seconds at 80 km/h means driving over 100 metres blind.
Two solid lines run along the middle of the road. What does it mean? | You must not cross them | You may overtake with care | The road is one-way | Parking is allowed | Solid lines mark places where it is too dangerous to overtake.
Someone waits at a zebra crossing. What do you do? | Stop and let them cross | Flash your lights and drive on | Go round them | Sound your horn | People on the crossing have the right of way.
What do you do before you change lanes? | Mirror, signal, look over your shoulder | Signal and move at once | Only look in the mirror | Sound the horn | Mirrors have blind spots, so a short look over the shoulder matters.
Why should a child sit in a child seat? | An adult belt does not fit a small body | So that they can see out | It is only for comfort | It is only needed on motorways | A belt that lies on the neck or belly can injure a child badly.
Where should a baby seat facing backwards never go? | In front of an active airbag | On the back seat | Behind the driver | Behind the passenger | An airbag opens with great force and would hit the seat.
What should you do if your brakes fail? | Pump the pedal, shift down and use the handbrake gently | Switch off the engine and pull the key | Jump out | Pull the handbrake hard at once | Lower gears slow the car. Locking the steering or the wheels makes it worse.
Your car starts to slide on water. What do you do? | Ease off the pedal and steer straight | Brake as hard as you can | Turn the wheel sharply | Speed up | This is aquaplaning. Hard moves make the car spin when the tyres grip again.
Who goes first at a roundabout, unless signs say otherwise? | Traffic already on it | Traffic that wants to enter | The larger vehicle | The faster vehicle | In most countries you give way to vehicles on the roundabout.
When do you need to dip your high beam? | When someone comes towards you or you follow a car | Only in town | Only in rain | Never on a highway | High beam blinds others for seconds.
How often should you check your tyre pressure? | About once a month and before long trips | Only at the yearly service | Every five years | Only when a tyre looks flat | Tyres lose a little air all the time. Check them cold.
A helmet protects you best when it | fits tightly and is strapped | is carried on the arm | is a size too large | is worn open | An unstrapped helmet flies off in a crash before your head hits the ground.
What is the safest amount of alcohol before driving? | None | One beer | Two small drinks | As much as you are used to | Even a little slows you down, and in many countries the limit for new drivers is zero.
You miss your exit on a motorway. What do you do? | Drive on to the next exit | Reverse on the shoulder | Turn round | Stop and wait | Reversing or turning on a motorway is one of the most deadly mistakes.
Your car breaks down on a fast road. What first? | Hazard lights on, park at the edge and get behind the barrier | Start the repair in the lane | Wait inside the car on the road | Walk along the lane for help | Stay off the road, then put up the warning triangle and call for help.
A cyclist rides ahead of you. How much room do you leave when you pass? | At least 1.5 metres | 30 centimetres | A hand's width | As little as you like | Cyclists may swerve round a pothole. Wait if there is no room.
A bus with children stops ahead. What do you expect? | A child may run out from behind it | Nothing special | The bus will reverse | The road will be empty | Slow down and be ready to stop.
What should you do after a crash with injured people? | Secure the place, call for help and stay | Drive away | Move everyone out of the cars at once | Post a video | Do not move injured people unless there is fire or other danger.
Fog makes it hard to see. Which lights do you use? | Dipped headlights and fog lights | High beam | Only parking lights | Hazard lights while moving | High beam throws the light back at you from the fog.
Why is it dangerous to coast downhill in neutral? | You lose engine braking and control | It uses more oil | It is noisy | It is not dangerous | The brakes must do all the work and can overheat and fade.
When do you signal before a turn? | Well before you brake and turn | While you are turning | After the turn | Only if someone is behind you | The signal is there so that others can react in time.
Which seat belt rule is right? | Everyone in the car wears one, in the back too | Only the driver needs one | It is not needed in town | Airbags replace belts | Someone unbelted in the back is thrown forward with the force of tonnes.
A dog runs into the road. What is best? | Brake hard if nobody is close behind, and keep your line | Swerve into the other lane | Shut your eyes | Speed up | Swerving often leads to a worse crash.
What does a flashing red light at a railway crossing mean? | Stop, a train is coming | Go quickly | Slow down only | The crossing is broken | Never try to beat a train. It needs a kilometre or more to stop.
What does "blind spot" mean? | An area you cannot see in your mirrors | A road without lights | A place for blind people to cross | The far end of a tunnel | Trucks have large ones on every side. If you cannot see the driver's mirror, the driver cannot see you.`) },
  "ramayana-quiz": { list: read(`
Who is the author of the Sanskrit Ramayana? | Valmiki | Vyasa | Kalidasa | Tulsidas | Valmiki is called the first poet. Tulsidas retold the story in Awadhi as the Ramcharitmanas.
Which city did Rama's father rule? | Ayodhya | Mithila | Lanka | Kishkindha | Dasharatha ruled Kosala from Ayodhya, on the river Sarayu.
How long was Rama's exile? | 14 years | 12 years | 13 years | 7 years | The Pandavas of the Mahabharata had 12 years and one more in hiding.
Who asked for Rama's exile? | Kaikeyi | Kausalya | Sumitra | Urmila | She used two boons that Dasharatha had promised her, after Manthara talked her into it.
Whose bow did Rama break to marry Sita? | Shiva's | Vishnu's | Indra's | Agni's | King Janaka kept the bow, called Pinaka.
Who was Sita's father? | Janaka | Dasharatha | Kushadhvaja | Vishvamitra | Janaka of Mithila found her in a furrow while he ploughed.
Who drew Sita away from the hut in the form of a golden deer? | Maricha | Khara | Kumbhakarna | Subahu | Maricha was an uncle of Ravana and could change his shape.
Which bird fought Ravana to save Sita? | Jatayu | Garuda | Sampati | Hamsa | Jatayu told Rama which way Ravana had gone, and died in his arms.
Who was the king of the monkeys that Rama helped to the throne? | Sugriva | Vali | Angada | Nala | Rama killed his brother Vali, and Sugriva sent out search parties for Sita.
How did Hanuman get to Lanka? | He leapt over the sea | He built a boat | He walked over the bridge | He flew on Pushpaka | The bridge was built later, by Nala and Nila.
In which garden was Sita held? | Ashoka Vatika | Nandana | Panchavati | Madhuvan | Hanuman found her there and gave her Rama's ring.
Who planned the bridge to Lanka? | Nala | Jambavan | Angada | Vibhishana | Nala was the son of the divine builder Vishvakarma.
Which herb did Hanuman bring to save Lakshmana? | Sanjeevani | Tulsi | Brahmi | Neem | He could not tell which plant it was, so he brought the whole mountain.
Which brother of Ravana joined Rama? | Vibhishana | Kumbhakarna | Khara | Ahiravana | He became king of Lanka after the war.
Which brother of Ravana slept for months at a time? | Kumbhakarna | Vibhishana | Dushana | Kubera | He was woken for the war.
Who was the eldest son of Ravana, also called Indrajit? | Meghanada | Akshayakumara | Atikaya | Prahasta | He won the name Indrajit after he had beaten Indra.
Who ruled Ayodhya in Rama's name while he was away? | Bharata | Shatrughna | Lakshmana | Sumantra | He put Rama's sandals on the throne and lived like a hermit.
What are the names of Rama's twin sons? | Lava and Kusha | Nakula and Sahadeva | Nala and Nila | Angada and Chandraketu | They grew up in Valmiki's hermitage and learned the Ramayana by heart.
Which day marks Rama's victory over Ravana? | Dussehra | Diwali | Ram Navami | Holi | Diwali marks his return to Ayodhya, and Ram Navami his birth.
What are the seven parts of the Ramayana called? | Kandas | Parvas | Mandalas | Skandhas | The fifth, Sundara Kanda, tells of Hanuman's visit to Lanka.`) },
  "mahabharata-quiz": { list: read(`
Who, by tradition, composed the Mahabharata? | Vyasa | Valmiki | Panini | Shuka | The story says that Ganesha wrote it down as Vyasa spoke.
How many days did the war last? | 18 | 14 | 21 | 10 | The epic also has 18 books, and the Gita 18 chapters.
Where was the war fought? | Kurukshetra | Hastinapur | Indraprastha | Panchala | It lies in Haryana today.
Who taught archery to the Pandavas and Kauravas? | Drona | Kripa | Bhishma | Parashurama | Drona asked for Drupada's defeat as his fee.
Which Pandava was the son of the wind god? | Bhima | Arjuna | Nakula | Yudhishthira | So he and Hanuman are brothers.
Who was Karna's mother? | Kunti | Radha | Gandhari | Madri | Radha brought him up, so he is called Radheya.
Who drove Arjuna's chariot? | Krishna | Shalya | Sanjaya | Satyaki | He had promised not to take up arms himself.
Who told the blind king what happened in the war? | Sanjaya | Vidura | Vyasa | Kripa | Vyasa gave him the power to see it from afar.
How did Arjuna win Draupadi's hand? | He hit the eye of a fish while looking at its reflection | He broke a bow | He won a dice game | He fought a lion | Later tellings have him look into water or oil.
What did Yudhishthira lose in the dice game? | His kingdom, his brothers, himself and Draupadi | Only his gold | Only his army | Nothing | Shakuni threw the dice for Duryodhana.
Who had the boon to choose the time of his own death? | Bhishma | Drona | Karna | Ashwatthama | He lay on a bed of arrows until the Sun turned north.
Which battle formation did Abhimanyu enter without knowing the way out? | Chakravyuha | Garuda vyuha | Makara vyuha | Vajra vyuha | He had heard only half of it in his mother's womb.
Who was the eldest of the 100 Kaurava brothers? | Duryodhana | Dushasana | Vikarna | Yuyutsu | He and Bhima both fought with the mace.
What did Gandhari do when she married Dhritarashtra? | She covered her eyes | She cut her hair | She gave up food | She went to the forest | She did not want to see more than her blind husband.
What was the name of Arjuna's bow? | Gandiva | Pinaka | Sharanga | Vijaya | Pinaka is Shiva's bow, Sharanga is Vishnu's and Vijaya was Karna's.
Where did the Pandavas spend their year in hiding? | At the court of King Virata | In Dwarka | In Panchala | In Lanka | Bhima worked as a cook and Arjuna as a dance teacher.
What was Karna born with? | Armour and earrings | A bow and arrows | A crown | A sword | Indra came as a beggar and asked for them.
Which elephant's death was used to trick Drona? | Ashwatthama | Airavata | Gajendra | Bhagadatta | Drona's son had the same name, and Drona put down his weapons in grief.
Who followed Yudhishthira on his last journey to the Himalayas? | A dog | A horse | An eagle | A deer | It was the god Dharma, who tested him.
Who became king after the Pandavas? | Parikshit | Janamejaya | Abhimanyu | Yuyutsu | He was the grandson of Arjuna.`) },
  "bible-quiz": { list: read(`
How many books are in the Protestant Bible? | 66 | 73 | 27 | 39 | Catholic Bibles have 73. The New Testament has 27 in both.
Who built the ark? | Noah | Moses | Abraham | David | The rain lasted forty days and forty nights.
Who led Israel out of Egypt? | Moses | Joshua | Aaron | Joseph | Joshua led them into the land after his death.
On which mountain did Moses receive the Ten Commandments? | Sinai | Ararat | Zion | Carmel | It is also called Horeb.
Whom did David defeat with a sling? | Goliath | Samson | Saul | Absalom | David was still a shepherd boy.
Which king was known for his wisdom? | Solomon | Saul | Ahab | Herod | He asked God for wisdom instead of riches.
Who was swallowed by a great fish? | Jonah | Job | Elijah | Peter | He was on the run from his task in Nineveh.
Where was Jesus born? | Bethlehem | Nazareth | Jerusalem | Capernaum | He grew up in Nazareth.
Who baptised Jesus? | John the Baptist | Peter | Paul | James | It happened in the river Jordan.
What was Jesus's first miracle in the Gospel of John? | Turning water into wine | Walking on water | Healing a blind man | Feeding five thousand | It was at a wedding in Cana.
How many disciples did Jesus choose? | Twelve | Ten | Seven | Forty | The number recalls the twelve tribes of Israel.
Who denied Jesus three times before the cock crowed? | Peter | Judas | Thomas | John | Jesus forgave him, and he became a leader of the first church.
Who sold Jesus for thirty pieces of silver? | Judas Iscariot | Pilate | Barabbas | Caiaphas | He pointed him out with a kiss.
Which Gospel comes first in the New Testament? | Matthew | Mark | Luke | John | Mark is thought to be the oldest.
Which is the longest book of the Bible by chapters? | Psalms | Isaiah | Genesis | Jeremiah | It has 150 psalms.
What is the last book of the Bible? | Revelation | Jude | Acts | Malachi | It tells of visions seen on the island of Patmos.
Who wrote many letters to young churches? | Paul | Matthew | Luke | Barnabas | He had first hunted down Christians, under the name Saul.
What do Christians remember at Pentecost? | The coming of the Holy Spirit | The birth of Jesus | The flight from Egypt | The last supper | It is fifty days after Easter, counting both Sundays.`) },
  "world-religions-quiz": { list: read(`
What is the holy book of the Sikhs? | Guru Granth Sahib | Tripitaka | Agamas | Torah | It is treated as a living Guru.
Who founded Sikhism? | Guru Nanak | Guru Gobind Singh | Guru Arjan | Kabir | He was born in 1469 at Talwandi, now Nankana Sahib in Pakistan.
What is the kitchen that feeds everyone at a gurdwara called? | Langar | Seva | Kirtan | Nishan | People of all backgrounds sit in one row and eat the same food.
How many pillars does Islam have? | Five | Four | Six | Seven | Faith, prayer, zakat, fasting and the pilgrimage.
In which direction do Muslims pray? | Towards the Kaaba in Mecca | Towards Medina | Towards the east | Towards Jerusalem | It is called the qibla. In the first years it was Jerusalem.
In which month do Muslims fast? | Ramadan | Muharram | Shawwal | Rajab | Eid al-Fitr follows on the first of Shawwal.
Where did the Buddha reach enlightenment? | Bodh Gaya | Lumbini | Sarnath | Kushinagar | He was born at Lumbini, first taught at Sarnath and died at Kushinagar.
What is the first of the Four Noble Truths? | Life holds suffering | All is one | Do no harm | Speak the truth | The other three name its cause, its end and the path to that end.
Who is the 24th Tirthankara of the Jains? | Mahavira | Parshvanatha | Rishabhanatha | Neminatha | Rishabhanatha was the first.
What is the first vow of the Jains? | Ahimsa, no harm to living beings | Silence | Pilgrimage | Fasting on Sundays | That is why many Jains do not eat root vegetables.
On which evening does the Jewish Sabbath begin? | Friday | Saturday | Sunday | Thursday | It lasts from sunset on Friday to nightfall on Saturday.
Which festival remembers the exodus from Egypt? | Passover | Hanukkah | Purim | Sukkot | Unleavened bread recalls that there was no time to let the dough rise.
What is the oldest Veda? | Rigveda | Samaveda | Yajurveda | Atharvaveda | It holds over a thousand hymns.
What do Hindus call the cycle of birth and death? | Samsara | Dharma | Artha | Yajna | Release from it is moksha.
What does the word Islam mean? | Submission to God | Holy book | Desert | Pilgrim | It shares its root with salam, peace.
Which religion keeps a sacred fire in its temples? | Zoroastrianism | Shinto | Sikhism | Judaism | The fire at Udvada in Gujarat is said to have burned for over a thousand years.
Which religion has shrines with a torii gate? | Shinto | Buddhism | Taoism | Confucianism | The gate marks the way from the everyday to the sacred.
Which temple in Delhi is shaped like a lotus and open to all faiths? | The Baha'i House of Worship | Akshardham | Birla Mandir | Bangla Sahib | It opened in 1986 and has 27 marble petals.`) },
};
