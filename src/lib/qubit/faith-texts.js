// Short texts and facts for the Hindu tools and the tools of other religions. Old prayers and scriptures are given in the
// original; the meanings are our own plain words, except the Bible verses, which are from the King James Version (1611).
const rows = (s) => s.trim().split("\n").map((l) => l.split(" | ").map((x) => x.trim()));

// Hanuman Chalisa, by Tulsidas (16th century): [text, meaning]. The first two are dohas, then 40 chaupais, then a doha.
export const CHALISA = rows(`
श्रीगुरु चरन सरोज रज, निज मनु मुकुरु सुधारि। बरनउँ रघुबर बिमल जसु, जो दायकु फल चारि॥ | With the dust of my teacher's feet I clean the mirror of my mind, and tell the pure glory of Rama, which gives the four fruits of life.
बुद्धिहीन तनु जानिके, सुमिरौं पवन-कुमार। बल बुधि बिद्या देहु मोहिं, हरहु कलेस बिकार॥ | Knowing myself to be without wisdom, I think of you, son of the wind. Give me strength, sense and knowledge, and take away my pains and faults.
जय हनुमान ज्ञान गुन सागर। जय कपीस तिहुँ लोक उजागर॥ | Victory to Hanuman, ocean of wisdom and virtue, lord of the monkeys, known in the three worlds.
राम दूत अतुलित बल धामा। अंजनि-पुत्र पवनसुत नामा॥ | Messenger of Rama, home of strength beyond measure, called son of Anjani and son of the wind.
महाबीर बिक्रम बजरंगी। कुमति निवार सुमति के संगी॥ | Great hero, strong as a thunderbolt, you drive off bad thoughts and are a friend of good ones.
कंचन बरन बिराज सुबेसा। कानन कुंडल कुंचित केसा॥ | Golden in colour and finely dressed, with rings in your ears and curly hair.
हाथ बज्र औ ध्वजा बिराजै। काँधे मूँज जनेऊ साजै॥ | A thunderbolt and a flag shine in your hands, and a thread of munja grass lies on your shoulder.
संकर सुवन केसरीनंदन। तेज प्रताप महा जग बंदन॥ | Born of Shiva's power, joy of Kesari, the whole world honours your glow and might.
बिद्यावान गुनी अति चातुर। राम काज करिबे को आतुर॥ | Learned, good and very clever, you are always eager to do Rama's work.
प्रभु चरित्र सुनिबे को रसिया। राम लखन सीता मन बसिया॥ | You love to hear the story of the Lord. Rama, Lakshmana and Sita live in your heart.
सूक्ष्म रूप धरि सियहिं दिखावा। बिकट रूप धरि लंक जरावा॥ | You showed yourself to Sita in a tiny form, and burned Lanka in a fearful one.
भीम रूप धरि असुर सँहारे। रामचंद्र के काज सँवारे॥ | In a mighty form you struck down the demons and completed Rama's task.
लाय सजीवन लखन जियाये। श्रीरघुबीर हरषि उर लाये॥ | You brought the herb of life and saved Lakshmana, and Rama embraced you with joy.
रघुपति कीन्ही बहुत बड़ाई। तुम मम प्रिय भरतहि सम भाई॥ | Rama praised you greatly: you are as dear to me as my brother Bharata.
सहस बदन तुम्हरो जस गावैं। अस कहि श्रीपति कंठ लगावैं॥ | May the thousand-headed serpent sing your fame, he said, and took you in his arms.
सनकादिक ब्रह्मादि मुनीसा। नारद सारद सहित अहीसा॥ | Sanaka and the sages, Brahma and the gods, Narada, Saraswati and the king of serpents,
जम कुबेर दिगपाल जहाँ ते। कबि कोबिद कहि सके कहाँ ते॥ | Yama, Kubera and the guards of the directions, poets and scholars: none can tell all your glory.
तुम उपकार सुग्रीवहिं कीन्हा। राम मिलाय राज पद दीन्हा॥ | You did Sugriva a great favour: you led him to Rama and won him his throne.
तुम्हरो मंत्र बिभीषन माना। लंकेस्वर भए सब जग जाना॥ | Vibhishana took your advice and became king of Lanka, as all the world knows.
जुग सहस्र जोजन पर भानू। लील्यो ताहि मधुर फल जानू॥ | You flew to the far-off Sun and swallowed it, thinking it was a sweet fruit.
प्रभु मुद्रिका मेलि मुख माहीं। जलधि लाँघि गये अचरज नाहीं॥ | With the Lord's ring in your mouth you leapt over the sea, and that is no wonder.
दुर्गम काज जगत के जेते। सुगम अनुग्रह तुम्हरे तेते॥ | All the hard tasks of the world become easy with your grace.
राम दुआरे तुम रखवारे। होत न आज्ञा बिनु पैसारे॥ | You guard Rama's door. Nobody enters without your leave.
सब सुख लहै तुम्हारी सरना। तुम रच्छक काहू को डर ना॥ | Whoever comes to you finds every joy. With you as guard there is nothing to fear.
आपन तेज सम्हारो आपै। तीनों लोक हाँक तें काँपै॥ | Only you can hold your own power. The three worlds tremble at your roar.
भूत पिसाच निकट नहिं आवै। महाबीर जब नाम सुनावै॥ | Ghosts and evil spirits do not come near when the name of the great hero is spoken.
नासै रोग हरै सब पीरा। जपत निरंतर हनुमत बीरा॥ | Illness ends and pain goes when brave Hanuman's name is repeated without pause.
संकट तें हनुमान छुड़ावै। मन क्रम बचन ध्यान जो लावै॥ | Hanuman frees from trouble those who think of him in mind, deed and word.
सब पर राम तपस्वी राजा। तिन के काज सकल तुम साजा॥ | Rama, the ascetic king, rules over all, and you carried out all his work.
और मनोरथ जो कोई लावै। सोइ अमित जीवन फल पावै॥ | Whoever comes to you with a wish receives the endless fruit of life.
चारों जुग परताप तुम्हारा। है परसिद्ध जगत उजियारा॥ | Your glory shines through the four ages and lights up the world.
साधु संत के तुम रखवारे। असुर निकंदन राम दुलारे॥ | You protect the good and the saints, destroy demons and are dear to Rama.
अष्ट सिद्धि नौ निधि के दाता। अस बर दीन जानकी माता॥ | Mother Sita gave you the boon to grant the eight powers and the nine treasures.
राम रसायन तुम्हरे पासा। सदा रहो रघुपति के दासा॥ | You hold the elixir of Rama's name. May you always be his servant.
तुम्हरे भजन राम को पावै। जनम जनम के दुख बिसरावै॥ | Through singing of you one reaches Rama and forgets the sorrows of many lives.
अंत काल रघुबर पुर जाई। जहाँ जन्म हरि-भक्त कहाई॥ | At the end one goes to Rama's home, and in every birth is called a devotee of Hari.
और देवता चित्त न धरई। हनुमत सेइ सर्ब सुख करई॥ | One need not keep another god in mind: serving Hanuman brings every joy.
संकट कटै मिटै सब पीरा। जो सुमिरै हनुमत बलबीरा॥ | Troubles are cut and pains are wiped away for those who remember strong Hanuman.
जै जै जै हनुमान गोसाईं। कृपा करहु गुरु देव की नाईं॥ | Victory, victory, victory to you, lord Hanuman. Be kind to me as a teacher is.
जो सत बार पाठ कर कोई। छूटहि बंदि महा सुख होई॥ | Whoever recites this a hundred times is freed from bonds and finds great joy.
जो यह पढ़ै हनुमान चलीसा। होय सिद्धि साखी गौरीसा॥ | Whoever reads this Hanuman Chalisa succeeds. Shiva is the witness.
तुलसीदास सदा हरि चेरा। कीजै नाथ हृदय महँ डेरा॥ | Tulsidas is forever a servant of Hari. Lord, make your home in my heart.
पवनतनय संकट हरन, मंगल मूरति रूप। राम लखन सीता सहित, हृदय बसहु सुर भूप॥ | Son of the wind, remover of trouble, image of blessing: live in my heart with Rama, Lakshmana and Sita, king of the gods.`);

// tag | name | text | how to say it | meaning | when
export const MANTRAS = rows(`
Morning | Gayatri Mantra | ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात् | Om bhur bhuvah svah, tat savitur varenyam, bhargo devasya dhimahi, dhiyo yo nah prachodayat | We think of the glorious light of the divine Sun. May it guide our minds. | At sunrise, noon and sunset
Morning | On waking | कराग्रे वसते लक्ष्मीः करमध्ये सरस्वती। करमूले तु गोविन्दः प्रभाते करदर्शनम्॥ | Karagre vasate Lakshmih, karamadhye Sarasvati, karamule tu Govindah, prabhate karadarshanam | Lakshmi lives in the fingertips, Saraswati in the palm and Govinda at the wrist: so look at your hands in the morning. | On waking up
Morning | Surya mantra | ॐ सूर्याय नमः | Om Suryaya namah | I bow to the Sun. | While offering water to the rising Sun
Ganesha | Vakratunda | वक्रतुण्ड महाकाय सूर्यकोटिसमप्रभ। निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥ | Vakratunda mahakaya, suryakoti samaprabha, nirvighnam kuru me deva, sarvakaryeshu sarvada | Lord with the curved trunk and mighty body, bright as ten million suns, keep my work free of obstacles, always. | Before something new
Ganesha | Ganesha mantra | ॐ गं गणपतये नमः | Om gam Ganapataye namah | I bow to Ganapati. | 108 times, or before a task
Shiva | Panchakshari | ॐ नमः शिवाय | Om namah Shivaya | I bow to Shiva. | At any time, Mondays above all
Shiva | Mahamrityunjaya | ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्। उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय माऽमृतात्॥ | Om tryambakam yajamahe, sugandhim pushtivardhanam, urvarukamiva bandhanan, mrityor mukshiya ma amritat | We honour the three-eyed one who feeds all life. As a ripe cucumber is freed from its stem, may he free us from death, not from immortality. | In illness, or for strength
Vishnu | Twelve-syllable mantra | ॐ नमो भगवते वासुदेवाय | Om namo Bhagavate Vasudevaya | I bow to the Lord, Vasudeva. | On Ekadashi and Thursdays
Vishnu | Hare Krishna | हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे। हरे राम हरे राम राम राम हरे हरे॥ | Hare Krishna Hare Krishna, Krishna Krishna Hare Hare, Hare Rama Hare Rama, Rama Rama Hare Hare | A call to the Lord and his loving power. | On a mala, 16 rounds for initiated Vaishnavas
Vishnu | Shantakaram | शान्ताकारं भुजगशयनं पद्मनाभं सुरेशं विश्वाधारं गगनसदृशं मेघवर्णं शुभाङ्गम्। | Shantakaram bhujagashayanam padmanabham suresham, vishvadharam gaganasadrisham meghavarnam shubhangam | Peaceful in form, resting on the serpent, with a lotus at his navel, lord of the gods, support of the world, wide as the sky, dark as a cloud and beautiful. | Before Vishnu puja
Goddess | Durga: Sarva Mangala | सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके। शरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते॥ | Sarva mangala mangalye, Shive sarvartha sadhike, sharanye Tryambake Gauri, Narayani namo'stu te | You are the blessing in all blessings and fulfil every aim. Refuge of all, three-eyed Gauri, Narayani, I bow to you. | Navratri and Fridays
Goddess | Ya Devi | या देवी सर्वभूतेषु शक्तिरूपेण संस्थिता। नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः॥ | Ya Devi sarvabhuteshu shakti rupena samsthita, namastasyai namastasyai namastasyai namo namah | To the Goddess who lives in all beings as strength: I bow to her, again and again. | Navratri
Goddess | Lakshmi mantra | ॐ श्रीं महालक्ष्म्यै नमः | Om shrim Mahalakshmyai namah | I bow to great Lakshmi. | Fridays and Diwali
Goddess | Saraswati vandana | या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता | Ya kundendu tusharahara dhavala, ya shubhravastravrita | She who is white as jasmine, the moon and snow, dressed in pure white. (The first line.) | Before study, and on Vasant Panchami
Rama and Hanuman | Rama mantra | श्री राम जय राम जय जय राम | Shri Ram jay Ram jay jay Ram | Glory to Rama. | At any time
Rama and Hanuman | Hanuman: Manojavam | मनोजवं मारुततुल्यवेगं जितेन्द्रियं बुद्धिमतां वरिष्ठम्। वातात्मजं वानरयूथमुख्यं श्रीरामदूतं शरणं प्रपद्ये॥ | Manojavam marutatulyavegam, jitendriyam buddhimatam varishtham, vatatmajam vanarayuthamukhyam, Shriramadutam sharanam prapadye | Swift as thought and wind, master of the senses, wisest of the wise, son of the wind, chief of the monkeys, messenger of Rama: I come to you for refuge. | Tuesdays and Saturdays
Teacher and peace | Guru mantra | गुरुर्ब्रह्मा गुरुर्विष्णुः गुरुर्देवो महेश्वरः। गुरुः साक्षात् परं ब्रह्म तस्मै श्रीगुरवे नमः॥ | Gurur Brahma gurur Vishnuh, gurur devo Maheshvarah, guruh sakshat param Brahma, tasmai shrigurave namah | The teacher is Brahma, Vishnu and Shiva, the highest itself. I bow to that teacher. | Before learning, and on Guru Purnima
Teacher and peace | Asato ma | ॐ असतो मा सद्गमय। तमसो मा ज्योतिर्गमय। मृत्योर्मा अमृतं गमय। ॐ शान्तिः शान्तिः शान्तिः॥ | Asato ma sadgamaya, tamaso ma jyotirgamaya, mrityorma amritam gamaya, Om shantih shantih shantih | Lead me from the untrue to the true, from darkness to light, from death to what never dies. Peace, peace, peace. | At the end of a prayer
Teacher and peace | Sarve bhavantu | सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः। सर्वे भद्राणि पश्यन्तु मा कश्चिद्दुःखभाग्भवेत्॥ | Sarve bhavantu sukhinah, sarve santu niramayah, sarve bhadrani pashyantu, ma kashchid duhkhabhag bhavet | May all be happy, may all be well, may all see good, may no one suffer. | At the end of a prayer
Teacher and peace | Saha navavatu | ॐ सह नाववतु। सह नौ भुनक्तु। सह वीर्यं करवावहै। तेजस्वि नावधीतमस्तु मा विद्विषावहै॥ | Om saha navavatu, saha nau bhunaktu, saha viryam karavavahai, tejasvi navadhitamastu, ma vidvishavahai | May we both be protected and fed, may we work with strength, may our study shine, and may we not quarrel. | Before studying together
Food and home | Before eating | ब्रह्मार्पणं ब्रह्म हविर्ब्रह्माग्नौ ब्रह्मणा हुतम्। ब्रह्मैव तेन गन्तव्यं ब्रह्मकर्मसमाधिना॥ | Brahmarpanam Brahma havih, Brahmagnau Brahmana hutam, Brahmaiva tena gantavyam, Brahmakarma samadhina | The offering, the food, the fire and the one who offers are all Brahman. (Gita 4.24) | Before a meal
Food and home | Lighting the lamp | शुभं करोति कल्याणम् आरोग्यं धनसम्पदा। शत्रुबुद्धिविनाशाय दीपज्योतिर्नमोऽस्तु ते॥ | Shubham karoti kalyanam, arogyam dhanasampada, shatrubuddhi vinashaya, dipajyotir namo'stu te | It brings good, health and wealth, and ends hostile thoughts: light of the lamp, I bow to you. | At dusk`);

// name | known for | rides | holds | day | colour or offering | short mantra
export const GODS = rows(`
Ganesha | Beginnings, wisdom, removing obstacles | Mouse | Modak, axe, rope | Wednesday | Durva grass, modak, red flowers | ॐ गं गणपतये नमः
Shiva | Change, meditation, letting go | Nandi the bull | Trident, drum | Monday | Bel leaves, water, milk | ॐ नमः शिवाय
Vishnu | Keeping the world in balance | Garuda the eagle | Conch, discus, mace, lotus | Thursday | Tulsi leaves, yellow flowers | ॐ नमो भगवते वासुदेवाय
Brahma | Creation | Swan | Vedas, water pot, beads | - | Rarely worshipped alone: Pushkar has his best-known temple | ॐ ब्रह्मणे नमः
Lakshmi | Wealth, luck, beauty | Owl | Lotus, gold coins | Friday | Lotus, sweets, lamps | ॐ श्रीं महालक्ष्म्यै नमः
Saraswati | Learning, music, speech | Swan | Veena, book | Thursday | White and yellow flowers, books | ॐ ऐं सरस्वत्यै नमः
Durga | Strength, protection from evil | Lion or tiger | Weapons of all the gods | Tuesday and Friday | Red cloth, red flowers | ॐ दुं दुर्गायै नमः
Parvati | Love, marriage, motherhood | Lion | Lotus | Monday | Red flowers, sindoor | ॐ पार्वत्यै नमः
Kali | Time, end of the ego, fierce protection | - | Sword, severed head | Saturday | Red hibiscus | ॐ क्रीं काल्यै नमः
Rama | Duty, truth, the just king | - | Bow and arrow | Tuesday and Thursday | Tulsi, sweets | श्री रामाय नमः
Krishna | Love, play, the teacher of the Gita | - | Flute, peacock feather | Wednesday | Butter, tulsi | ॐ क्लीं कृष्णाय नमः
Hanuman | Strength, courage, devotion | - | Mace, mountain | Tuesday and Saturday | Sindoor, boondi, jasmine oil | ॐ हं हनुमते नमः
Kartikeya (Murugan) | War against evil, youth | Peacock | Spear | Tuesday | Milk, peacock feather | ॐ सरवणभव
Surya | Light, health, energy | Chariot with seven horses | Two lotuses | Sunday | Water at sunrise, red flowers | ॐ सूर्याय नमः
Shani | Justice, patience, the fruit of deeds | Crow or vulture | Bow, sword | Saturday | Mustard oil, black sesame | ॐ शं शनैश्चराय नमः
Kubera | Treasure of the north | Man or mongoose at his side | Money pot | Dhanteras | Sweets | ॐ यक्षाय कुबेराय नमः
Annapurna | Food for all | - | Bowl and ladle | - | Rice | ॐ अन्नपूर्णायै नमः
Ayyappa | Discipline, unity | Tiger | Bow and arrow | Saturday | Ghee, after 41 days of vows | स्वामिये शरणम् अय्यप्पा
Khatu Shyam | Hope of the defeated | Blue horse | Three arrows | Ekadashi | Sweet churma, roses | जय श्री श्याम
Santoshi Mata | Contentment | Lotus | Trident, sword, bowl of rice | Friday | Jaggery and chana, nothing sour | जय सन्तोषी माता`);

// number | name | meaning of the name | verses | in short
export const GITA_CHAPTERS = rows(`
1 | Arjuna Vishada Yoga | Arjuna's grief | 47 | Arjuna sees his family in both armies, loses heart and puts down his bow.
2 | Sankhya Yoga | The path of knowledge | 72 | The self does not die. Do your duty without clinging to its fruit.
3 | Karma Yoga | The path of action | 43 | Nobody can live without acting, so act for the good of all.
4 | Jnana Karma Sannyasa Yoga | Knowledge and letting go of action | 42 | Krishna tells why he comes to the world, and how knowledge frees action.
5 | Karma Sannyasa Yoga | Letting go | 29 | Letting go inside and working outside lead to the same peace.
6 | Dhyana Yoga | The path of meditation | 47 | How to sit, steady the mind and become your own friend.
7 | Jnana Vijnana Yoga | Knowledge and insight | 30 | Everything rests on him like pearls on a thread.
8 | Akshara Brahma Yoga | The everlasting | 28 | What you think of at the end shapes where you go.
9 | Raja Vidya Raja Guhya Yoga | The royal secret | 34 | A leaf, a flower, a fruit or water given with love is accepted.
10 | Vibhuti Yoga | Divine glories | 42 | The best of everything in the world is a spark of him.
11 | Vishvarupa Darshana Yoga | The vision of the whole | 55 | Arjuna sees the form that holds the whole universe.
12 | Bhakti Yoga | The path of devotion | 20 | Who is dear to him: one who hates no being and stays the same in joy and pain.
13 | Kshetra Kshetrajna Vibhaga Yoga | The field and its knower | 34 | The body is the field, and the self is the one who knows it. Some editions count 35 verses.
14 | Gunatraya Vibhaga Yoga | The three qualities | 27 | Clearness, passion and dullness bind us. Rise above all three.
15 | Purushottama Yoga | The highest person | 20 | The world is a tree with its roots above.
16 | Daivasura Sampad Vibhaga Yoga | Divine and dark qualities | 24 | Lust, anger and greed are the three gates of ruin.
17 | Shraddhatraya Vibhaga Yoga | Three kinds of faith | 28 | Food, gifts and worship each come in three kinds.
18 | Moksha Sannyasa Yoga | Freedom | 78 | The summary: do your own duty, let go, and come to me for refuge.`);

// place | verse | meaning in our words
export const GITA = rows(`
2.14 | मात्रास्पर्शास्तु कौन्तेय शीतोष्णसुखदुःखदाः। आगमापायिनोऽनित्यास्तांस्तितिक्षस्व भारत॥ | Heat and cold, joy and pain come from the touch of the senses. They come and go. Bear them.
2.20 | न जायते म्रियते वा कदाचिन्नायं भूत्वा भविता वा न भूयः। अजो नित्यः शाश्वतोऽयं पुराणो न हन्यते हन्यमाने शरीरे॥ | The self is never born and never dies. It does not come into being and cease. Old and everlasting, it is not killed when the body is.
2.22 | वासांसि जीर्णानि यथा विहाय नवानि गृह्णाति नरोऽपराणि। तथा शरीराणि विहाय जीर्णान्यन्यानि संयाति नवानि देही॥ | As a person puts off worn clothes and takes new ones, the self leaves worn bodies and enters new ones.
2.23 | नैनं छिन्दन्ति शस्त्राणि नैनं दहति पावकः। न चैनं क्लेदयन्त्यापो न शोषयति मारुतः॥ | Weapons do not cut it, fire does not burn it, water does not wet it and wind does not dry it.
2.38 | सुखदुःखे समे कृत्वा लाभालाभौ जयाजयौ। ततो युद्धाय युज्यस्व नैवं पापमवाप्स्यसि॥ | Treat joy and pain, gain and loss, victory and defeat alike, and then take up the fight.
2.47 | कर्मण्येवाधिकारस्ते मा फलेषु कदाचन। मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥ | You have a right to your work, never to its fruit. Do not work for the reward, and do not hold on to doing nothing.
2.48 | योगस्थः कुरु कर्माणि सङ्गं त्यक्त्वा धनञ्जय। सिद्ध्यसिद्ध्योः समो भूत्वा समत्वं योग उच्यते॥ | Steady in yoga, act without clinging, the same in success and failure. This evenness is called yoga.
2.50 | बुद्धियुक्तो जहातीह उभे सुकृतदुष्कृते। तस्माद्योगाय युज्यस्व योगः कर्मसु कौशलम्॥ | One with a steady mind leaves good and bad deeds behind. So give yourself to yoga. Yoga is skill in action.
2.62 | ध्यायतो विषयान्पुंसः सङ्गस्तेषूपजायते। सङ्गात्सञ्जायते कामः कामात्क्रोधोऽभिजायते॥ | Dwelling on things makes one cling to them. From clinging comes desire, and from desire comes anger.
2.63 | क्रोधाद्भवति सम्मोहः सम्मोहात्स्मृतिविभ्रमः। स्मृतिभ्रंशाद् बुद्धिनाशो बुद्धिनाशात्प्रणश्यति॥ | Anger clouds the mind, a clouded mind forgets, forgetting destroys good sense, and without it a person is lost.
2.70 | आपूर्यमाणमचलप्रतिष्ठं समुद्रमापः प्रविशन्ति यद्वत्। तद्वत्कामा यं प्रविशन्ति सर्वे स शान्तिमाप्नोति न कामकामी॥ | As rivers enter the full sea and it stays still, so desires enter the wise one, who finds peace. One who chases desires does not.
3.8 | नियतं कुरु कर्म त्वं कर्म ज्यायो ह्यकर्मणः। शरीरयात्रापि च ते न प्रसिद्ध्येदकर्मणः॥ | Do the work that is yours, for action is better than idleness. Without it you could not even keep your body alive.
3.21 | यद्यदाचरति श्रेष्ठस्तत्तदेवेतरो जनः। स यत्प्रमाणं कुरुते लोकस्तदनुवर्तते॥ | What a leading person does, others do. The standard they set is the one the world follows.
3.35 | श्रेयान्स्वधर्मो विगुणः परधर्मात्स्वनुष्ठितात्। स्वधर्मे निधनं श्रेयः परधर्मो भयावहः॥ | Better your own duty done with faults than another's done well.
4.7 | यदा यदा हि धर्मस्य ग्लानिर्भवति भारत। अभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम्॥ | Whenever right grows weak and wrong rises, I send myself forth.
4.8 | परित्राणाय साधूनां विनाशाय च दुष्कृताम्। धर्मसंस्थापनार्थाय सम्भवामि युगे युगे॥ | To protect the good, to end evil and to set right on its feet, I am born in age after age.
4.38 | न हि ज्ञानेन सदृशं पवित्रमिह विद्यते। तत्स्वयं योगसंसिद्धः कालेनात्मनि विन्दति॥ | Nothing here cleanses like knowledge. One who grows ripe in yoga finds it within, in time.
4.39 | श्रद्धावाँल्लभते ज्ञानं तत्परः संयतेन्द्रियः। ज्ञानं लब्ध्वा परां शान्तिमचिरेणाधिगच्छति॥ | One with faith, eager and self-controlled, gains knowledge, and with it soon comes to deep peace.
5.10 | ब्रह्मण्याधाय कर्माणि सङ्गं त्यक्त्वा करोति यः। लिप्यते न स पापेन पद्मपत्रमिवाम्भसा॥ | One who acts without clinging, giving the work to Brahman, is untouched by wrong, as a lotus leaf is by water.
6.5 | उद्धरेदात्मनात्मानं नात्मानमवसादयेत्। आत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः॥ | Lift yourself by yourself and do not let yourself sink. You are your own friend, and your own enemy.
6.17 | युक्ताहारविहारस्य युक्तचेष्टस्य कर्मसु। युक्तस्वप्नावबोधस्य योगो भवति दुःखहा॥ | For one who is moderate in food, rest, work, sleep and waking, yoga ends sorrow.
6.26 | यतो यतो निश्चरति मनश्चञ्चलमस्थिरम्। ततस्ततो नियम्यैतदात्मन्येव वशं नयेत्॥ | Wherever the restless mind wanders, bring it back from there, again and again, to the self.
6.35 | असंशयं महाबाहो मनो दुर्निग्रहं चलम्। अभ्यासेन तु कौन्तेय वैराग्येण च गृह्यते॥ | The mind is hard to hold, no doubt. But it can be held by practice and by letting go.
7.7 | मत्तः परतरं नान्यत्किञ्चिदस्ति धनञ्जय। मयि सर्वमिदं प्रोतं सूत्रे मणिगणा इव॥ | There is nothing higher than me. All this is strung on me like pearls on a thread.
9.22 | अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते। तेषां नित्याभियुक्तानां योगक्षेमं वहाम्यहम्॥ | For those who think of me alone and are always with me, I carry what they need and keep what they have.
9.26 | पत्रं पुष्पं फलं तोयं यो मे भक्त्या प्रयच्छति। तदहं भक्त्युपहृतमश्नामि प्रयतात्मनः॥ | A leaf, a flower, a fruit or water: what is given with love, I accept.
12.13 | अद्वेष्टा सर्वभूतानां मैत्रः करुण एव च। निर्ममो निरहङ्कारः समदुःखसुखः क्षमी॥ | One who hates no being, who is friendly and kind, free of "mine" and "I", even in pain and joy, and forgiving, is dear to me.
12.15 | यस्मान्नोद्विजते लोको लोकान्नोद्विजते च यः। हर्षामर्षभयोद्वेगैर्मुक्तो यः स च मे प्रियः॥ | One who does not trouble the world and is not troubled by it, free from excitement, envy, fear and worry, is dear to me.
16.21 | त्रिविधं नरकस्येदं द्वारं नाशनमात्मनः। कामः क्रोधस्तथा लोभस्तस्मादेतत्त्रयं त्यजेत्॥ | Three gates lead to hell and ruin the self: lust, anger and greed. So give up these three.
17.15 | अनुद्वेगकरं वाक्यं सत्यं प्रियहितं च यत्। स्वाध्यायाभ्यसनं चैव वाङ्मयं तप उच्यते॥ | Words that hurt nobody, that are true, kind and useful, and the habit of study: this is discipline of speech.
18.66 | सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज। अहं त्वा सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः॥ | Leave all duties behind and come to me alone for refuge. I will free you from every wrong. Do not grieve.
18.78 | यत्र योगेश्वरः कृष्णो यत्र पार्थो धनुर्धरः। तत्र श्रीर्विजयो भूतिर्ध्रुवा नीतिर्मतिर्मम॥ | Where Krishna is, lord of yoga, and Arjuna with his bow, there are fortune, victory, well-being and right conduct.`);

export const PUJA = {
  "Any daily puja": "Lamp and ghee or oil; Cotton wicks; Incense; Matches; Flowers; Kumkum and turmeric; Sandal paste; Rice (akshat); Water in a clean pot; Fruit or sweets; Bell; Clean cloth",
  "Satyanarayan puja": "Picture of Vishnu; Low table and yellow cloth; Kalash, coconut and mango leaves; Banana leaves or stems; Panchamrit: milk, curd, ghee, honey, sugar; Tulsi leaves; Sheera of semolina, ghee, sugar and banana; Betel leaves and nuts; Red thread; Janeu; Rice, wheat; Kumkum, turmeric, sandal paste; Flowers and garland; Incense, lamp, camphor; Fruit; Coins; The katha book",
  "Diwali Lakshmi puja": "Pictures or figures of Lakshmi and Ganesha; Red cloth and low table; Kalash and coconut; Earthen lamps, oil, wicks; Lotus or red flowers; Kheel and batasha; Sweets and fruit; Kumkum, turmeric, rice; Coins and notes; New account book and pen; Incense and camphor; Ganga water; Panchamrit; Rangoli colours; Betel leaves, nuts, cardamom, cloves",
  "Ganesh Chaturthi": "Clay Ganesha (it dissolves in water); Red cloth and low table; 21 blades of durva grass; Modak or laddu; Red flowers; Kalash, coconut, mango leaves; Janeu; Kumkum, rice, turmeric; Panchamrit; Lamp, incense, camphor; Fruit; Betel leaves and nuts; A tub for visarjan at home",
  "Navratri kalash sthapana": "Clay pot with clean soil; Barley seeds; Copper or clay kalash; Coconut in red cloth; Mango leaves; Ganga water; Red thread; Coin, betel nut; Picture of Durga; Red chunri; Red flowers; Lamp for nine days, ghee; Incense, camphor; Rice, kumkum; Fruit; Durga Saptashati",
  "Griha Pravesh": "Kalash, coconut, mango leaves; Garland for the door; Rangoli colours; Rice in a small pot for the doorstep; Milk and a new pot to boil it; Havan kund, wood, ghee, samagri; Kumkum, turmeric, rice; Lamp and incense; Flowers; Sweets and fruit; Panchamrit; Red thread; Ganga water; Conch or bell",
  "Shiva puja and Shivratri": "Water and Ganga water; Milk, curd, honey, ghee, sugar; Bel leaves, whole and clean; White flowers, dhatura; Sandal paste; Bhasma; Janeu; White cloth; Lamp and incense; Fruit; Rudraksha mala",
  "Havan": "Havan kund or metal bowl; Mango wood; Ghee and a long spoon; Havan samagri; Camphor; Rice, sesame, barley; Coconut for the last offering; Red cloth and thread; Water; Sand under the kund; A window open, and water or a fire blanket within reach",
};
export const SANSKAR = rows(`
1 | Garbhadhana | Prayer before a child is conceived | Before pregnancy
2 | Pumsavana | Prayer for a healthy child | Third or fourth month
3 | Simantonnayana | The parting of the hair, today the baby shower (godh bharai) | Seventh or eighth month
4 | Jatakarma | Welcome at birth, with honey and ghee in old texts. Doctors advise no honey in the first year. | At birth
5 | Namakarana | Giving the name | Day 11 or 12, or later
6 | Nishkramana | First time out, to see the Sun and Moon | About the fourth month
7 | Annaprashana | First solid food | About the sixth month
8 | Chudakarana (mundan) | First haircut | First or third year
9 | Karnavedha | Piercing the ears | Third or fifth year
10 | Vidyarambha | First letters, often on Vasant Panchami | Third to fifth year
11 | Upanayana | The sacred thread, start of learning | 8 to 12 years in tradition
12 | Vedarambha | Start of the study of the Vedas | After the thread
13 | Keshanta | First shave | About 16
14 | Samavartana | End of studies, coming home | After studies
15 | Vivaha | Marriage | As an adult
16 | Antyeshti | Last rites | After death`);
// group | name | where | known for | good time
export const PILGRIM = rows(`
Jyotirlinga | Somnath | Prabhas Patan, Gujarat | The first of the twelve, by the sea | October to March
Jyotirlinga | Mallikarjuna | Srisailam, Andhra Pradesh | Also a Shakti Peetha | October to February
Jyotirlinga | Mahakaleshwar | Ujjain, Madhya Pradesh | Bhasma aarti before dawn, book ahead | October to March
Jyotirlinga | Omkareshwar | On an island in the Narmada, Madhya Pradesh | An island shaped like Om | October to March
Jyotirlinga | Kedarnath | Rudraprayag, Uttarakhand | At 3,583 m, a walk of about 16 km | May to October only
Jyotirlinga | Bhimashankar | Near Pune, Maharashtra | Forest and the source of the Bhima | October to March
Jyotirlinga | Kashi Vishwanath | Varanasi, Uttar Pradesh | By the Ganga, with the evening aarti | October to March
Jyotirlinga | Trimbakeshwar | Near Nashik, Maharashtra | Where the Godavari begins | October to March
Jyotirlinga | Vaidyanath | Deoghar, Jharkhand | The Kanwar walk in Shravan. Parli in Maharashtra also claims the name. | October to March
Jyotirlinga | Nageshwar | Near Dwarka, Gujarat | Large seated Shiva | October to March
Jyotirlinga | Rameshwaram | Tamil Nadu | The longest temple corridor, 22 wells | October to March
Jyotirlinga | Grishneshwar | Near Ellora, Maharashtra | Next to the caves | October to March
Char Dham | Badrinath | Chamoli, Uttarakhand | Vishnu, in the north | May to November only
Char Dham | Dwarka | Gujarat | Krishna, in the west | October to March
Char Dham | Jagannath Puri | Odisha | Rath Yatra, in the east | October to February
Char Dham | Rameshwaram (south) | Tamil Nadu | Shiva, in the south | October to March
Himalaya Char Dham | Yamunotri | Uttarakhand | Source of the Yamuna, a walk of about 6 km | May to October only
Himalaya Char Dham | Gangotri | Uttarakhand | Where the Ganga is worshipped | May to October only
Himalaya Char Dham | Kedarnath and Badrinath | Uttarakhand | The third and the fourth stop | May to October only
Sapta Puri | Ayodhya | Uttar Pradesh | Birthplace of Rama | October to March
Sapta Puri | Mathura | Uttar Pradesh | Birthplace of Krishna, with Vrindavan next to it | October to March
Sapta Puri | Haridwar | Uttarakhand | Har Ki Pauri, Ganga aarti | September to April
Sapta Puri | Kanchipuram | Tamil Nadu | City of temples and silk | October to March
Kumbh Mela | Prayagraj | Uttar Pradesh | Where Ganga, Yamuna and Saraswati meet | October to March
Well known | Vaishno Devi | Katra, Jammu | Cave shrine, a walk of about 13 km | March to October
Well known | Tirupati | Andhra Pradesh | Venkateswara on seven hills, book ahead | September to February
Well known | Shirdi | Maharashtra | Sai Baba | October to March
Well known | Sabarimala | Kerala | Ayyappa, after 41 days of vows | November to January
Well known | Meenakshi Temple | Madurai, Tamil Nadu | Towers with thousands of figures | October to March`);
export const VRAT = {
  "Navratri (nine days)": ["Kuttu, singhara and rajgira flour; samak rice; sabudana", "Potato, sweet potato, pumpkin, cucumber, tomato", "Milk, curd, paneer; fruit, nuts, makhana; rock salt", "Wheat, rice, pulses, common salt, onion, garlic, meat, alcohol", "Break it on the ninth day after kanya puja, or on the tenth"],
  "Ekadashi": ["Fruit, milk, nuts, makhana", "Potato, sweet potato", "Sabudana, singhara; rock salt", "Rice, wheat, pulses, beans, onion, garlic", "Next morning after sunrise, in the parana time of the panchang"],
  "Maha Shivratri": ["Fruit, milk, thandai without bhang", "Potato, sweet potato", "Sabudana, singhara, makhana; rock salt", "Grains, pulses, common salt, onion, garlic", "Next morning after a bath and prayer"],
  "Karwa Chauth": ["Sargi before sunrise: fruit, nuts, sweets, paratha", "Nothing in the day by strict custom", "Water only after the Moon is seen, by strict custom", "Food and water from sunrise to moonrise", "At moonrise, first water, then a light meal"],
  "Monday (Somvar)": ["Fruit, milk, curd", "Potato", "One simple meal after the evening prayer", "Onion, garlic, meat, alcohol", "After the evening prayer"],
  "Santoshi Mata Friday": ["Jaggery and roasted chana", "One simple meal", "Milk, fruit that is not sour", "Anything sour: lemon, curd, tamarind, tomato", "After the evening prayer"],
  "Janmashtami": ["Fruit, milk, makhana", "Potato, sweet potato", "Sabudana, singhara; rock salt", "Grains, pulses, onion, garlic", "After midnight prayers, or next morning"],
};
// name | m, f or u | meaning
export const HINDU_NAMES = rows(`
Aarav | m | peaceful
Aarohi | f | rising melody
Aditi | f | boundless, mother of the gods
Aditya | m | the Sun
Advait | m | without a second, unique
Akshara | f | letter, everlasting
Amrita | f | nectar
Ananya | f | without equal
Aniket | m | lord of all, without a home
Anika | f | grace, a name of Durga
Anjali | f | offering with folded hands
Arjun | m | bright, the archer
Arnav | m | ocean
Arya | u | noble
Atharv | m | the fourth Veda, wise
Avani | f | earth
Ayush | m | long life
Bhavya | u | grand
Bhumi | f | earth
Chaitanya | m | consciousness
Chandan | m | sandalwood
Charvi | f | beautiful
Daksh | m | skilled
Darsh | m | sight, the new moon day
Deepika | f | small lamp
Dev | m | divine
Devansh | m | part of the divine
Dhruv | m | the pole star, steadfast
Diya | f | lamp
Divya | f | divine
Eesha | f | goddess, wish
Ekansh | m | whole
Gargi | f | an ancient woman philosopher
Gauri | f | fair, Parvati
Gautam | m | a sage, dispeller of darkness
Gayatri | f | the mantra, mother of the Vedas
Harsh | m | joy
Harini | f | deer
Hriday | m | heart
Ira | f | earth, Saraswati
Ishaan | m | Shiva, the north-east
Ishita | f | mastery, wished for
Jay | m | victory
Janhvi | f | the river Ganga
Jivika | f | source of life
Kabir | m | great, the poet
Kartik | m | a month, Murugan
Kavya | f | poetry
Keshav | m | Krishna
Khushi | f | happiness
Kiara | f | dark, clear
Krish | m | short for Krishna
Kritika | f | the star cluster Pleiades
Kunal | m | lotus
Lakshya | m | aim
Lavanya | f | grace
Madhav | m | Krishna, sweet as honey
Mahika | f | dew, earth
Manav | m | human
Meera | f | devotee of Krishna
Mihir | m | the Sun
Mohini | f | enchanting
Mukund | m | giver of freedom, Vishnu
Naina | f | eyes
Naman | m | bow, greeting
Nandini | f | daughter, joy
Neel | m | blue
Nidhi | f | treasure
Nikhil | m | complete
Nisha | f | night
Ojas | m | vigour
Omkar | m | the sound Om
Pallavi | f | new leaf
Parth | m | Arjuna
Pihu | f | sound of the peacock
Pranav | m | the syllable Om
Prisha | f | gift of God
Priya | f | dear
Raghav | m | Rama
Ranveer | m | hero of battle
Reyansh | m | ray of light
Riddhi | f | good fortune
Rishabh | m | bull, a musical note
Ritika | f | movement, stream
Rohan | m | rising
Rudra | m | Shiva
Saanvi | f | Lakshmi
Samarth | m | capable
Sanya | f | special moment
Shaurya | m | bravery
Shivansh | m | part of Shiva
Shreya | f | the better one, auspicious
Shruti | f | what is heard, the Vedas
Siddharth | m | one who has reached his aim
Suhani | f | pleasant
Surya | m | the Sun
Tanvi | f | slender, delicate
Tanish | m | ambition
Tara | f | star
Tejas | m | brilliance
Trisha | f | wish, thirst
Uday | m | rise
Uma | f | Parvati
Urvi | f | earth
Utkarsh | m | progress
Vaibhav | m | splendour
Vanya | f | of the forest
Varun | m | god of water
Ved | m | sacred knowledge
Vedika | f | altar, full of knowledge
Vihaan | m | dawn
Viraj | m | shining
Vrinda | f | tulsi
Yash | m | fame
Yamini | f | night
Yuvraj | m | prince
Zara | f | blooming (Arabic, used by many)`);
export const SAMVATSARA = "Prabhava Vibhava Shukla Pramoda Prajapati Angirasa Shrimukha Bhava Yuva Dhatri Ishvara Bahudhanya Pramathi Vikrama Vrisha Chitrabhanu Svabhanu Tarana Parthiva Vyaya Sarvajit Sarvadhari Virodhi Vikriti Khara Nandana Vijaya Jaya Manmatha Durmukhi Hevilambi Vilambi Vikari Sharvari Plava Shubhakrit Shobhakrit Krodhi Vishvavasu Parabhava Plavanga Kilaka Saumya Sadharana Virodhikrit Paridhavi Pramadi Ananda Rakshasa Nala Pingala Kalayukta Siddharthi Raudra Durmati Dundubhi Rudhirodgari Raktakshi Krodhana Akshaya".split(" ");

// ── Islam: the 99 names, short duas and the units of prayer ─────────────────────────────────────────────────────────
export const NAMES99 = `الرَّحْمَٰن Ar-Rahman, the Most Merciful|الرَّحِيم Ar-Rahim, the Giver of Mercy|الْمَلِك Al-Malik, the King|الْقُدُّوس Al-Quddus, the Pure|السَّلَام As-Salam, the Source of Peace|الْمُؤْمِن Al-Mu'min, the Giver of Safety|الْمُهَيْمِن Al-Muhaymin, the Guardian|الْعَزِيز Al-Aziz, the Mighty|الْجَبَّار Al-Jabbar, the Compeller|الْمُتَكَبِّر Al-Mutakabbir, the Supreme|الْخَالِق Al-Khaliq, the Creator|الْبَارِئ Al-Bari, the Maker|الْمُصَوِّر Al-Musawwir, the Shaper|الْغَفَّار Al-Ghaffar, the Forgiver|الْقَهَّار Al-Qahhar, the One who Prevails|الْوَهَّاب Al-Wahhab, the Giver|الرَّزَّاق Ar-Razzaq, the Provider|الْفَتَّاح Al-Fattah, the Opener|الْعَلِيم Al-Alim, the All-Knowing|الْقَابِض Al-Qabid, the One who Withholds|الْبَاسِط Al-Basit, the One who Extends|الْخَافِض Al-Khafid, the One who Lowers|الرَّافِع Ar-Rafi, the One who Raises|الْمُعِزّ Al-Mu'izz, the Giver of Honour|الْمُذِلّ Al-Mudhill, the One who Humbles|السَّمِيع As-Sami, the All-Hearing|الْبَصِير Al-Basir, the All-Seeing|الْحَكَم Al-Hakam, the Judge|الْعَدْل Al-Adl, the Just|اللَّطِيف Al-Latif, the Gentle|الْخَبِير Al-Khabir, the All-Aware|الْحَلِيم Al-Halim, the Forbearing|الْعَظِيم Al-Azim, the Magnificent|الْغَفُور Al-Ghafur, the Much-Forgiving|الشَّكُور Ash-Shakur, the Appreciative|الْعَلِيّ Al-Ali, the Most High|الْكَبِير Al-Kabir, the Most Great|الْحَفِيظ Al-Hafiz, the Preserver|الْمُقِيت Al-Muqit, the Sustainer|الْحَسِيب Al-Hasib, the Reckoner|الْجَلِيل Al-Jalil, the Majestic|الْكَرِيم Al-Karim, the Generous|الرَّقِيب Ar-Raqib, the Watchful|الْمُجِيب Al-Mujib, the One who Answers|الْوَاسِع Al-Wasi, the All-Embracing|الْحَكِيم Al-Hakim, the Wise|الْوَدُود Al-Wadud, the Loving|الْمَجِيد Al-Majid, the Glorious|الْبَاعِث Al-Ba'ith, the One who Raises the Dead|الشَّهِيد Ash-Shahid, the Witness|الْحَقّ Al-Haqq, the Truth|الْوَكِيل Al-Wakil, the Trustee|الْقَوِيّ Al-Qawiyy, the Strong|الْمَتِين Al-Matin, the Firm|الْوَلِيّ Al-Waliyy, the Protecting Friend|الْحَمِيد Al-Hamid, the Praiseworthy|الْمُحْصِي Al-Muhsi, the One who Counts All|الْمُبْدِئ Al-Mubdi, the Originator|الْمُعِيد Al-Mu'id, the Restorer|الْمُحْيِي Al-Muhyi, the Giver of Life|الْمُمِيت Al-Mumit, the Bringer of Death|الْحَيّ Al-Hayy, the Ever-Living|الْقَيُّوم Al-Qayyum, the Self-Sustaining|الْوَاجِد Al-Wajid, the Finder|الْمَاجِد Al-Majid, the Noble|الْوَاحِد Al-Wahid, the One|الْأَحَد Al-Ahad, the Only One|الصَّمَد As-Samad, the Eternal Refuge|الْقَادِر Al-Qadir, the Able|الْمُقْتَدِر Al-Muqtadir, the Powerful|الْمُقَدِّم Al-Muqaddim, the One who Brings Forward|الْمُؤَخِّر Al-Mu'akhkhir, the One who Delays|الْأَوَّل Al-Awwal, the First|الْآخِر Al-Akhir, the Last|الظَّاهِر Az-Zahir, the Manifest|الْبَاطِن Al-Batin, the Hidden|الْوَالِي Al-Wali, the Governor|الْمُتَعَالِي Al-Muta'ali, the Exalted|الْبَرّ Al-Barr, the Source of Goodness|التَّوَّاب At-Tawwab, the Accepter of Repentance|الْمُنْتَقِم Al-Muntaqim, the Avenger|الْعَفُوّ Al-Afuww, the Pardoner|الرَّؤُوف Ar-Ra'uf, the Kind|مَالِكُ الْمُلْك Malik al-Mulk, the Owner of All|ذُو الْجَلَالِ وَالْإِكْرَام Dhul-Jalali wal-Ikram, the Lord of Majesty and Honour|الْمُقْسِط Al-Muqsit, the Equitable|الْجَامِع Al-Jami, the Gatherer|الْغَنِيّ Al-Ghaniyy, the Self-Sufficient|الْمُغْنِي Al-Mughni, the Enricher|الْمَانِع Al-Mani, the Preventer|الضَّارّ Ad-Darr, the One who can Harm|النَّافِع An-Nafi, the One who Benefits|النُّور An-Nur, the Light|الْهَادِي Al-Hadi, the Guide|الْبَدِيع Al-Badi, the Incomparable Originator|الْبَاقِي Al-Baqi, the Everlasting|الْوَارِث Al-Warith, the Inheritor|الرَّشِيد Ar-Rashid, the Guide to the Right Path|الصَّبُور As-Sabur, the Patient`.split("|").map((s, i) => { const m = /^([\u0600-\u06ff\s]+) ([A-Z][^,]*), (.+)$/.exec(s); return [String(i + 1), m[2], m[1].trim(), m[3]]; });
export const DUAS = rows(`
Start and end | Before anything | بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ | Bismillahir rahmanir rahim | In the name of Allah, the Most Merciful, the Giver of Mercy.
Start and end | Saying thanks | الْحَمْدُ لِلَّهِ | Alhamdulillah | All praise is for Allah.
Start and end | On hearing of a death or loss | إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ | Inna lillahi wa inna ilayhi raji'un | We belong to Allah, and to Him we return.
Food | Before eating | بِسْمِ اللَّهِ | Bismillah | In the name of Allah.
Food | After eating | الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ | Alhamdu lillahil-ladhi at'amana wa saqana wa ja'alana muslimin | Praise be to Allah who gave us food and drink and made us Muslims.
Day and night | On waking | الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ | Alhamdu lillahil-ladhi ahyana ba'da ma amatana wa ilayhin-nushur | Praise be to Allah who gave us life after making us die, and to Him is the return.
Day and night | Before sleep | بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا | Bismika Allahumma amutu wa ahya | In Your name, O Allah, I die and I live.
Home and travel | On leaving home | بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ | Bismillahi tawakkaltu 'alallah, wa la hawla wa la quwwata illa billah | In the name of Allah, I trust in Allah. There is no might nor power but with Allah.
Home and travel | On a journey | سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَىٰ رَبِّنَا لَمُنْقَلِبُونَ | Subhanal-ladhi sakhkhara lana hadha wa ma kunna lahu muqrinin, wa inna ila rabbina lamunqalibun | Glory to Him who put this at our service, for we could not have done it, and to our Lord we return.
Learning and need | For knowledge | رَبِّ زِدْنِي عِلْمًا | Rabbi zidni 'ilma | My Lord, increase me in knowledge.
Learning and need | For ease before speaking | رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي | Rabbishrah li sadri wa yassir li amri | My Lord, open my heart and make my task easy.
Learning and need | For parents | رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا | Rabbir-hamhuma kama rabbayani saghira | My Lord, have mercy on them as they brought me up when I was small.
Learning and need | For good here and after | رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ | Rabbana atina fid-dunya hasanah, wa fil-akhirati hasanah, wa qina 'adhaban-nar | Our Lord, give us good in this world and good in the next, and keep us from the fire.
Fasting | On breaking the fast | ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ | Dhahabaz-zama'u wabtallatil-'uruqu wa thabatal-ajru in sha Allah | The thirst is gone, the veins are moist, and the reward is sure, if Allah wills.`);
export const RAKAT = rows(`
Fajr | 2 | 2 | - | - | Before sunrise
Zuhr | 4 | 4 | 2 | - | After the Sun has passed its highest point
Asr | 4 (light sunnah) | 4 | - | - | In the late afternoon
Maghrib | - | 3 | 2 | - | Right after sunset
Isha | 4 (light sunnah) | 4 | 2 | 3 | When it is fully dark
Jumu'ah (Friday, in place of Zuhr) | 4 | 2 | 4 and 2 | - | At noon, with a sermon`);

// ── Christianity ────────────────────────────────────────────────────────────────────────────────────────────────────
export const BIBLE = "Genesis 50,Exodus 40,Leviticus 27,Numbers 36,Deuteronomy 34,Joshua 24,Judges 21,Ruth 4,1 Samuel 31,2 Samuel 24,1 Kings 22,2 Kings 25,1 Chronicles 29,2 Chronicles 36,Ezra 10,Nehemiah 13,Esther 10,Job 42,Psalms 150,Proverbs 31,Ecclesiastes 12,Song of Solomon 8,Isaiah 66,Jeremiah 52,Lamentations 5,Ezekiel 48,Daniel 12,Hosea 14,Joel 3,Amos 9,Obadiah 1,Jonah 4,Micah 7,Nahum 3,Habakkuk 3,Zephaniah 3,Haggai 2,Zechariah 14,Malachi 4,Matthew 28,Mark 16,Luke 24,John 21,Acts 28,Romans 16,1 Corinthians 16,2 Corinthians 13,Galatians 6,Ephesians 6,Philippians 4,Colossians 4,1 Thessalonians 5,2 Thessalonians 3,1 Timothy 6,2 Timothy 4,Titus 3,Philemon 1,Hebrews 13,James 5,1 Peter 5,2 Peter 3,1 John 5,2 John 1,3 John 1,Jude 1,Revelation 22".split(",").map((s, i) => { const m = /^(.*) (\d+)$/.exec(s); return { name: m[1], n: Number(m[2]), old: i < 39 }; });
const KIND = [["Law", 0, 5, "How the world and Israel began, and the law given to Moses."], ["History", 5, 17, "The land, the kings, the exile and the way back."], ["Wisdom and poetry", 17, 22, "Prayers, songs and questions about life."], ["Major prophets", 22, 27, "The longer books of the prophets."], ["Minor prophets", 27, 39, "The twelve shorter books of the prophets."], ["Gospels", 39, 43, "The life, death and rising of Jesus."], ["History of the church", 43, 44, "How the message spread from Jerusalem to Rome."], ["Letters of Paul", 44, 57, "Letters to young churches and to friends."], ["Other letters", 57, 65, "Letters by or to other early Christians."], ["Prophecy", 65, 66, "Visions of the end and of a new earth."]];
export const kindOfBook = (i) => KIND.find(([, a, b]) => i >= a && i < b);
export const KJV = rows(`
John 3:16 | For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.
Psalm 23:1 | The LORD is my shepherd; I shall not want.
Psalm 23:4 | Yea, though I walk through the valley of the shadow of death, I will fear no evil: for thou art with me; thy rod and thy staff they comfort me.
Philippians 4:13 | I can do all things through Christ which strengtheneth me.
Philippians 4:6 | Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.
Proverbs 3:5 | Trust in the LORD with all thine heart; and lean not unto thine own understanding.
Romans 8:28 | And we know that all things work together for good to them that love God, to them who are the called according to his purpose.
Isaiah 40:31 | But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.
Isaiah 41:10 | Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness.
Matthew 6:34 | Take therefore no thought for the morrow: for the morrow shall take thought for the things of itself. Sufficient unto the day is the evil thereof.
Matthew 7:7 | Ask, and it shall be given you; seek, and ye shall find; knock, and it shall be opened unto you.
Matthew 7:12 | Therefore all things whatsoever ye would that men should do to you, do ye even so to them: for this is the law and the prophets.
Matthew 11:28 | Come unto me, all ye that labour and are heavy laden, and I will give you rest.
Matthew 5:9 | Blessed are the peacemakers: for they shall be called the children of God.
1 Corinthians 13:13 | And now abideth faith, hope, charity, these three; but the greatest of these is charity.
1 Corinthians 13:4 | Charity suffereth long, and is kind; charity envieth not; charity vaunteth not itself, is not puffed up.
Joshua 1:9 | Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.
Jeremiah 29:11 | For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end.
Psalm 46:10 | Be still, and know that I am God: I will be exalted among the heathen, I will be exalted in the earth.
Psalm 118:24 | This is the day which the LORD hath made; we will rejoice and be glad in it.
Psalm 121:1 | I will lift up mine eyes unto the hills, from whence cometh my help.
Psalm 119:105 | Thy word is a lamp unto my feet, and a light unto my path.
Ecclesiastes 3:1 | To every thing there is a season, and a time to every purpose under the heaven.
Galatians 5:22 | But the fruit of the Spirit is love, joy, peace, longsuffering, gentleness, goodness, faith.
Galatians 6:9 | And let us not be weary in well doing: for in due season we shall reap, if we faint not.
Hebrews 11:1 | Now faith is the substance of things hoped for, the evidence of things not seen.
James 1:19 | Wherefore, my beloved brethren, let every man be swift to hear, slow to speak, slow to wrath.
1 John 4:8 | He that loveth not knoweth not God; for God is love.
John 14:6 | Jesus saith unto him, I am the way, the truth, and the life: no man cometh unto the Father, but by me.
John 14:27 | Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you. Let not your heart be troubled, neither let it be afraid.
Micah 6:8 | He hath shewed thee, O man, what is good; and what doth the LORD require of thee, but to do justly, and to love mercy, and to walk humbly with thy God?
Romans 12:21 | Be not overcome of evil, but overcome evil with good.
2 Timothy 1:7 | For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind.
Lamentations 3:22 | It is of the LORD's mercies that we are not consumed, because his compassions fail not.
Proverbs 15:1 | A soft answer turneth away wrath: but grievous words stir up anger.
Proverbs 17:17 | A friend loveth at all times, and a brother is born for adversity.`);
export const ROSARY = {
  prayers: { cross: ["Sign of the Cross and Apostles' Creed", "In the name of the Father, and of the Son, and of the Holy Spirit. Amen. Then: I believe in God, the Father almighty..."], our: ["Our Father", "Our Father, who art in heaven, hallowed be thy name; thy kingdom come; thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen."], hail: ["Hail Mary", "Hail Mary, full of grace, the Lord is with thee; blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen."], glory: ["Glory Be", "Glory be to the Father, and to the Son, and to the Holy Spirit; as it was in the beginning, is now, and ever shall be, world without end. Amen."], queen: ["Hail, Holy Queen", "Hail, holy Queen, Mother of mercy, our life, our sweetness and our hope..."] },
  sets: { Joyful: ["The Annunciation", "The Visitation", "The Birth of Jesus", "The Presentation", "Finding Jesus in the Temple"], Sorrowful: ["The Agony in the Garden", "The Scourging", "The Crowning with Thorns", "The Carrying of the Cross", "The Crucifixion"], Glorious: ["The Resurrection", "The Ascension", "The Coming of the Holy Spirit", "The Assumption", "The Crowning of Mary"], Luminous: ["The Baptism in the Jordan", "The Wedding at Cana", "The Proclaiming of the Kingdom", "The Transfiguration", "The Eucharist"] },
  days: ["Glorious", "Joyful", "Sorrowful", "Glorious", "Luminous", "Sorrowful", "Joyful"],
};

// ── Sikhism, Buddhism, Jainism ──────────────────────────────────────────────────────────────────────────────────────
export const GURUS = rows(`
1 | Guru Nanak Dev | 1469 to 1539 | Founded the faith: one God, honest work, sharing. Travelled widely and settled at Kartarpur.
2 | Guru Angad Dev | 1504 to 1552 | Gave the Gurmukhi script its form and taught children to read.
3 | Guru Amar Das | 1479 to 1574 | Made the langar a rule: first eat together, then meet. Spoke against sati and the veil.
4 | Guru Ram Das | 1534 to 1581 | Founded the city that became Amritsar and wrote the wedding hymns, the Lavan.
5 | Guru Arjan Dev | 1563 to 1606 | Built Harmandir Sahib and put together the Adi Granth. The first martyr.
6 | Guru Hargobind | 1595 to 1644 | Wore two swords, for spirit and world. Built the Akal Takht.
7 | Guru Har Rai | 1630 to 1661 | Kept a garden of healing plants and an animal shelter.
8 | Guru Har Krishan | 1656 to 1664 | Guru at five. Cared for the sick in Delhi, where Bangla Sahib stands today.
9 | Guru Tegh Bahadur | 1621 to 1675 | Gave his life in Delhi for the right of others to their own faith.
10 | Guru Gobind Singh | 1666 to 1708 | Founded the Khalsa in 1699 and named the Guru Granth Sahib as Guru for ever.
11 | Guru Granth Sahib | Since 1708 | The living Guru: 1,430 pages with hymns of the Gurus and of saints of other faiths and castes.`);
export const MOOL = rows(`
ੴ | Ik Onkar | There is one God.
ਸਤਿ ਨਾਮੁ | Sat Naam | Truth is the name.
ਕਰਤਾ ਪੁਰਖੁ | Karta Purakh | The creator of all.
ਨਿਰਭਉ | Nirbhau | Without fear.
ਨਿਰਵੈਰੁ | Nirvair | Without hate.
ਅਕਾਲ ਮੂਰਤਿ | Akaal Moorat | Beyond time.
ਅਜੂਨੀ | Ajooni | Beyond birth and death.
ਸੈਭੰ | Saibhang | Existing by itself.
ਗੁਰ ਪ੍ਰਸਾਦਿ | Gur Prasad | Known by the Guru's grace.`);
export const EIGHT = rows(`
Wisdom | Right view | See things as they are: there is suffering, it has a cause, it can end, and there is a way. | Notice one thing today that you wish were different, and let it be as it is for a minute.
Wisdom | Right intention | Let go of greed, ill will and cruelty. | Before a hard talk, wish the other person well.
Conduct | Right speech | No lies, no gossip, no harsh or empty words. | Ask first: is it true, is it kind, is it useful?
Conduct | Right action | Do not kill, steal or misuse sex. | Do one thing today that protects a living being.
Conduct | Right livelihood | Earn your living without doing harm. | Think about who gains and who pays for your work.
Mind | Right effort | Prevent and drop unwholesome states, wake and keep wholesome ones. | Catch one bad habit at its first sign.
Mind | Right mindfulness | Be aware of body, feelings, mind and what passes through it. | Drink one cup of tea without a screen.
Mind | Right concentration | Gather the mind until it is calm and clear. | Sit for five minutes and count ten breaths, again and again.`);
export const TIRTHANKARA = "Rishabhanatha (Adinatha):bull,Ajitanatha:elephant,Sambhavanatha:horse,Abhinandananatha:monkey,Sumatinatha:goose or curlew,Padmaprabha:red lotus,Suparshvanatha:swastika,Chandraprabha:crescent moon,Pushpadanta (Suvidhinatha):crocodile,Shitalanatha:shrivatsa or wishing tree,Shreyansanatha:rhinoceros,Vasupujya:buffalo,Vimalanatha:boar,Anantanatha:falcon or porcupine,Dharmanatha:thunderbolt,Shantinatha:deer,Kunthunatha:goat,Aranatha:nandavarta or fish,Mallinatha:water pot,Munisuvrata:tortoise,Naminatha:blue lotus,Neminatha:conch,Parshvanatha:serpent,Mahavira:lion".split(",").map((s, i) => { const [n, sign] = s.split(":"); return [String(i + 1), n, sign]; });

// ── All faiths ──────────────────────────────────────────────────────────────────────────────────────────────────────
export const GREETINGS = rows(`
Hindu | Namaste / Namaskar | नमस्ते | Any day, with folded hands | Namaste
Hindu | Shubh Deepavali | शुभ दीपावली | Diwali | Aapko bhi
Hindu | Holi ki shubhkamnayein | होली की शुभकामनाएँ | Holi | Aapko bhi
Muslim | Assalamu alaykum | السَّلَامُ عَلَيْكُمْ | Any day: peace be upon you | Wa alaykumus-salam
Muslim | Ramadan Mubarak | رَمَضَان مُبَارَك | During Ramadan | Ramadan Mubarak
Muslim | Eid Mubarak | عِيد مُبَارَك | Both Eids | Khair Mubarak
Christian | Merry Christmas | - | 25 December | Merry Christmas, or the same to you
Christian | Happy Easter / Christ is risen | - | Easter Sunday | He is risen indeed
Sikh | Sat Sri Akal | ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ | Any day | Sat Sri Akal
Sikh | Waheguru Ji Ka Khalsa, Waheguru Ji Ki Fateh | ਵਾਹਿਗੁਰੂ ਜੀ ਕਾ ਖ਼ਾਲਸਾ, ਵਾਹਿਗੁਰੂ ਜੀ ਕੀ ਫ਼ਤਹਿ | Among baptised Sikhs | The same words
Jain | Jai Jinendra | जय जिनेन्द्र | Any day | Jai Jinendra
Jain | Micchami Dukkadam | मिच्छा मि दुक्कडं | Samvatsari: forgive me for any harm | Micchami Dukkadam
Buddhist | Namo Buddhaya | नमो बुद्धाय | Any day | Namo Buddhaya
Buddhist | Happy Vesak | - | The Buddha's birthday | Happy Vesak
Jewish | Shalom | שָׁלוֹם | Any day: peace | Shalom
Jewish | Shabbat Shalom | שַׁבַּת שָׁלוֹם | From Friday evening to Saturday evening | Shabbat Shalom
Jewish | Shanah Tovah | שָׁנָה טוֹבָה | Rosh Hashanah, the new year | Shanah Tovah
Jewish | Chag Sameach | חַג שָׂמֵחַ | Joyful holidays. Not on Yom Kippur. | Chag Sameach
Parsi | Navroz Mubarak | نوروز مبارک | The new year | Navroz Mubarak
Baha'i | Allah-u-Abha | اللهُ أبهى | Any day: God is most glorious | Allah-u-Abha`);
export const VISIT = {
  "Hindu temple": ["Take off your shoes before you enter.", "Cover shoulders and knees. Some temples in the south ask men to wear a dhoti.", "Walk round the shrine clockwise.", "Take prasad with your right hand.", "Leather is not welcome in many temples.", "Ask before you take pictures. The inner shrine is almost always off limits."],
  "Mosque": ["Take off your shoes.", "Cover arms and legs. Women usually cover their hair.", "Do not walk in front of someone who prays.", "Visit outside prayer times, above all not at Friday noon.", "Switch off your phone and speak softly.", "Not everyone shakes hands with the other sex: wait for the hand."],
  "Gurdwara": ["Cover your head. Cloths are often there to borrow.", "Take off your shoes and wash your hands.", "Bring no tobacco or alcohol, not even in your pocket.", "Sit on the floor and do not point your feet at the Guru Granth Sahib.", "Take karah prasad with both hands.", "Stay for langar. Everyone is welcome, and you may help to serve or wash up."],
  "Church": ["Take off your hat (men), and keep shoulders covered in many countries.", "Come in quietly and stay at the back during a service.", "Communion is for members in many churches. You may stay seated.", "Stand and sit with the others, but you need not kneel.", "Do not use a flash.", "Lighting a candle is open to all, and a small gift pays for it."],
  "Buddhist temple": ["Take off your shoes and hat.", "Cover shoulders and knees.", "Never point your feet at a Buddha figure, and do not climb on one.", "Walk round a stupa clockwise.", "Women do not touch monks or hand them things directly in Thailand and some other countries.", "Do not touch someone's head."],
  "Jain temple": ["Take off your shoes.", "Leave leather outside: belts, wallets, bags.", "Do not eat or chew inside.", "Speak softly, and mind small living beings.", "Only those who have bathed and changed may touch the figures.", "Many temples ask you not to enter after sunset with food or drink."],
  "Synagogue": ["Men cover their head. A kippah is often there to borrow.", "Dress modestly. In orthodox synagogues men and women sit apart.", "On the Sabbath do not use a phone, camera or pen.", "Stand when the ark is opened.", "Do not touch the Torah scroll.", "Bring an ID and write ahead: many synagogues check visitors."],
};
