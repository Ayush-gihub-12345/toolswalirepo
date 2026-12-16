// Kan't Think content: traditions (topics), thinkers and questions, written for BookQubit. Books for each come live from
// Open Library (`subject` for a topic, `olName` for a thinker) and link to BookQubit's own book pages.

export const TOPICS = [
  {
    slug: "stoicism", name: "Stoicism", era: "Greece and Rome, from about 300 BCE", line: "Tell apart what you control from what you don't, and put your effort only into the first.",
    intro: [
      "Stoicism began in Athens with Zeno of Citium, who taught from a painted porch, the stoa. It grew into the working philosophy of Roman statesmen, a freed slave and an emperor.",
      "Its promise is calm that does not depend on luck. Events are not up to us; our judgements about them are. Train those judgements and you can meet loss, insult and fear with a steady mind.",
    ],
    ideas: [["The dichotomy of control", "Some things are up to us (our choices and judgements) and some are not (health, reputation, other people). Peace comes from caring about the first kind."], ["Virtue is the only good", "Wisdom, courage, justice and self-control are always worth having. Wealth and comfort are 'preferred' but never make a life good or bad."], ["Practise in advance", "Imagine losses before they happen, so they do not catch you unprepared, and enjoy what you have while you have it."]],
    questions: ["If an insult only hurts once you agree with it, who is really insulting you?", "What would you stop worrying about if you only cared about what is up to you?", "Is it possible to be calm without becoming cold?"],
    thinkers: ["seneca", "epictetus", "marcus-aurelius"], subject: "stoics",
  },
  {
    slug: "existentialism", name: "Existentialism", era: "Europe, 19th and 20th centuries", line: "No one hands you a meaning. You make one by how you choose to live.",
    intro: [
      "Existentialism starts from the lived experience of a single person: choosing, doubting, fearing death. Kierkegaard and Nietzsche laid the ground; Sartre, de Beauvoir and Camus made it a movement after the Second World War.",
      "Its central claim is uncomfortable and freeing. There is no fixed human nature to follow, so we are responsible for what we become, and pretending otherwise is a kind of self-deception.",
    ],
    ideas: [["Existence comes before essence", "We are not made for a purpose like a tool. We exist first and define ourselves through our actions."], ["Bad faith", "Telling yourself you had no choice, when you did, to escape the weight of freedom."], ["The absurd", "The clash between our hunger for meaning and a world that gives none back. Camus asked how to live fully anyway."]],
    questions: ["If you could not blame your upbringing, your job or your era, what would you choose differently?", "Is a life still meaningful if the meaning was made up by you?", "What does it mean to live authentically?"],
    thinkers: ["kierkegaard", "nietzsche", "simone-de-beauvoir", "camus"], subject: "existentialism",
  },
  {
    slug: "ethics", name: "Ethics", era: "Every age", line: "How should we live, and what do we owe one another?",
    intro: [
      "Ethics asks what makes an action right, a person good, or a life worth living. Three big families of answers have shaped the debate for centuries.",
      "Consequentialists judge actions by their results. Deontologists, following Kant, hold that some duties bind us whatever the outcome. Virtue ethicists, following Aristotle, ask instead what a person of good character would do.",
    ],
    ideas: [["Consequences", "The right act is the one that brings about the most good, counted fairly for everyone affected."], ["Duty", "Act only on a rule you could want everyone to follow, and never treat a person merely as a means."], ["Character", "Good actions flow from good habits. Courage, honesty and generosity are learned by practice, like a craft."]],
    questions: ["Would you lie to protect a friend from a murderer at the door?", "Is it wrong to spend on luxuries while others lack food?", "Do animals have rights, or only interests?"],
    thinkers: ["aristotle", "kant", "mill"], subject: "ethics",
  },
  {
    slug: "eastern-philosophy", name: "Eastern philosophy", era: "India and China, from about 600 BCE", line: "Harmony, impermanence and the self, seen from Asia's great traditions.",
    intro: [
      "Between roughly 600 and 300 BCE, India and China produced traditions that still shape billions of lives: the Upanishads and Buddhism in India, Confucianism and Daoism in China.",
      "They differ widely, but many share a practical aim. Philosophy is a path to live well, ease suffering and act in tune with the way things are, not only a set of arguments.",
    ],
    ideas: [["Impermanence", "Buddhism teaches that everything changes, the self included. Suffering comes from clinging to what cannot last."], ["The Dao", "Daoism describes a natural way of things that works without forcing. Wisdom is acting with it, not against it."], ["Ritual and relationship", "Confucius held that a good society is built from well-tended relationships, respect and the cultivation of character."]],
    questions: ["If the self is always changing, who is it that wants to be happy?", "When is doing less the wiser choice?", "Can good manners make a person good?"],
    thinkers: ["confucius", "laozi", "buddha"], subject: "eastern_philosophy",
  },
  {
    slug: "mind", name: "Philosophy of mind", era: "From Descartes to today", line: "What is a mind, and how does it fit in a physical world?",
    intro: [
      "Descartes argued that mind and body are two different kinds of thing. Ever since, philosophers have asked how a thought, a pain or the redness of red relates to the brain.",
      "Today the questions meet neuroscience and thinking machines. Could a machine understand? Is consciousness something extra, or what brain activity is like from the inside?",
    ],
    ideas: [["Dualism", "The mind is not physical. It interacts with the body but is a different kind of thing."], ["Physicalism", "Everything mental is, in the end, physical: states and processes of the brain."], ["The hard problem", "Even a full account of brain function seems to leave out why there is something it is like to be you."]],
    questions: ["Could a computer that talks exactly like you be conscious?", "If your brain were replaced cell by cell, would you still be you?", "How do you know anyone else has a mind?"],
    thinkers: ["descartes"], subject: "philosophy_of_mind",
  },
  {
    slug: "political-philosophy", name: "Political philosophy", era: "From Plato to today", line: "What makes power legitimate, and what is a just society?",
    intro: [
      "Political philosophy asks why anyone should obey a government, what freedom means, and how goods and burdens should be shared.",
      "Plato imagined rule by philosophers; Hobbes, Locke and Rousseau imagined a social contract; Mill defended individual liberty; modern thinkers argue over justice, equality and rights.",
    ],
    ideas: [["The social contract", "Governments are justified because free people would agree to them, to escape a worse life without rules."], ["The harm principle", "Power over a person is only justified to stop harm to others, not to protect them from themselves."], ["Justice as fairness", "Choose the rules of society as if you did not know what place in it you would have."]],
    questions: ["Is it ever right to break an unjust law?", "Should a society aim for equal outcomes or equal chances?", "How much freedom would you give up for safety?"],
    thinkers: ["plato", "mill"], subject: "political_science_philosophy",
  },
  {
    slug: "ancient-greek", name: "Ancient Greek philosophy", era: "Greece, about 600 to 300 BCE", line: "Where Western philosophy began: questions about everything.",
    intro: [
      "Greek thinkers first tried to explain the world by reason rather than myth. Socrates turned the questions toward how to live, Plato toward ideal forms, Aristotle toward careful study of everything from ethics to biology.",
      "Their questions about knowledge, justice, friendship and happiness remain the backbone of philosophy courses today.",
    ],
    ideas: [["The examined life", "Socrates held that wisdom begins in admitting what you do not know, and that questioning is how we improve."], ["The Forms", "Plato argued that beyond changing things are perfect, unchanging ideas, such as Justice itself, that the mind can grasp."], ["Flourishing", "Aristotle's eudaimonia: a whole life lived well, through reason and virtue, not a passing mood."]],
    questions: ["Is it better to suffer injustice than to commit it?", "Can you know something without being able to define it?", "What would a happy life look like over eighty years, not one day?"],
    thinkers: ["plato", "aristotle"], subject: "greek_philosophy",
  },
  {
    slug: "meaning-of-life", name: "Meaning of life", era: "Every age", line: "Why live, and what makes a life go well?",
    intro: [
      "Religious traditions, philosophers and novelists have offered many answers: serve God, seek pleasure, cultivate virtue, love others, create, or accept that there is no given answer and live anyway.",
      "Philosophy will not hand you a meaning, but it can help you tell a good answer from a hollow one.",
    ],
    ideas: [["Happiness", "Many hold that the good life is the happy life. The hard part is saying what happiness is."], ["Purpose", "Meaning may come from projects larger than ourselves: people, work, causes and craft."], ["Acceptance", "Some traditions find peace not in answers but in letting go of the need for them."]],
    questions: ["Would you plug into a machine that gave you a perfect experience for life?", "Does a life need to matter to others to matter at all?", "If you had a year left, what would stay on your list?"],
    thinkers: ["camus", "nietzsche", "buddha"], subject: "conduct_of_life",
  },
];

export const THINKERS = [
  { slug: "seneca", name: "Seneca", years: "c. 4 BCE to 65 CE", from: "Rome", olName: "Seneca", line: "Statesman and Stoic who wrote letters on how to live and how to die.", about: "Seneca advised the emperor Nero, grew rich, and wrote some of the most readable moral philosophy of antiquity. His letters to his friend Lucilius treat anger, grief, friendship and the shortness of life in plain, vivid prose.", ideas: ["Life is long enough if you know how to use it.", "We suffer more in imagination than in reality.", "Wealth is a servant to the wise and a master to the fool."], start: "Letters from a Stoic", topics: ["stoicism"] },
  { slug: "epictetus", name: "Epictetus", years: "c. 50 to 135 CE", from: "Greece and Rome", olName: "Epictetus", line: "A freed slave who taught that freedom lives in how we judge events.", about: "Born a slave, Epictetus became one of the most influential Stoic teachers. He wrote nothing himself; his student Arrian recorded his lessons in the Discourses and the short handbook, the Enchiridion.", ideas: ["Some things are up to us and some are not.", "It is not things that upset us but our judgements about them.", "Freedom is wanting what is in your power."], start: "Enchiridion", topics: ["stoicism"] },
  { slug: "marcus-aurelius", name: "Marcus Aurelius", years: "121 to 180 CE", from: "Rome", olName: "Marcus Aurelius", line: "Roman emperor whose private notebook became a classic.", about: "Marcus ruled the Roman Empire through plague and war. In the evenings he wrote notes to himself, never meant for publication, reminding himself to be patient, just and unafraid of death. We know them as the Meditations.", ideas: ["You have power over your mind, not outside events.", "What stands in the way becomes the way.", "Do every act as if it were your last."], start: "Meditations", topics: ["stoicism"] },
  { slug: "kierkegaard", name: "Søren Kierkegaard", years: "1813 to 1855", from: "Denmark", olName: "Søren Kierkegaard", line: "The first existentialist, writing on anxiety, faith and choosing a self.", about: "Kierkegaard wrote under many pen names to show different ways of living: the pleasure-seeker, the dutiful citizen, the believer. He argued that truth that matters must be lived, and that anxiety is the dizziness of freedom.", ideas: ["Life can only be understood backwards, but must be lived forwards.", "Anxiety is the dizziness of freedom.", "The crowd is untruth."], start: "Fear and Trembling", topics: ["existentialism"] },
  { slug: "nietzsche", name: "Friedrich Nietzsche", years: "1844 to 1900", from: "Germany", olName: "Friedrich Nietzsche", line: "Questioned the foundations of morality and asked how to live after them.", about: "Nietzsche argued that the old religious foundations of Western values were collapsing, and that this left people facing nihilism. His answer was to create values that affirm life, and to love one's fate.", ideas: ["God is dead, and we have to face what follows.", "Become who you are.", "Would you live this same life again, endlessly?"], start: "Thus Spoke Zarathustra", topics: ["existentialism", "meaning-of-life"] },
  { slug: "simone-de-beauvoir", name: "Simone de Beauvoir", years: "1908 to 1986", from: "France", olName: "Simone de Beauvoir", line: "Existentialist philosopher and founder of modern feminist thought.", about: "De Beauvoir applied existentialist ideas to ethics and to women's lives. The Second Sex showed how femininity is shaped by society rather than nature, and The Ethics of Ambiguity argued that freedom means willing freedom for others too.", ideas: ["One is not born, but rather becomes, a woman.", "To will oneself free is also to will others free.", "Meaning is made in action, together."], start: "The Second Sex", topics: ["existentialism"] },
  { slug: "camus", name: "Albert Camus", years: "1913 to 1960", from: "France and Algeria", olName: "Albert Camus", line: "Novelist and essayist of the absurd, and of living fully anyway.", about: "Camus asked whether life is worth living if it has no ultimate meaning. His answer, in The Myth of Sisyphus and his novels, was revolt: to live with eyes open, with passion and solidarity, without false hope.", ideas: ["The absurd is born of our need for meaning and the world's silence.", "One must imagine Sisyphus happy.", "In the midst of winter, I found an invincible summer."], start: "The Myth of Sisyphus", topics: ["existentialism", "meaning-of-life"] },
  { slug: "aristotle", name: "Aristotle", years: "384 to 322 BCE", from: "Greece", olName: "Aristotle", line: "Plato's student, who studied everything and founded virtue ethics.", about: "Aristotle wrote on logic, biology, politics, poetry and ethics. His Nicomachean Ethics argues that the goal of life is flourishing, reached by developing good character through practice.", ideas: ["We become just by doing just acts.", "Virtue is a mean between two extremes.", "Humans are by nature social animals."], start: "Nicomachean Ethics", topics: ["ethics", "ancient-greek"] },
  { slug: "plato", name: "Plato", years: "c. 428 to 348 BCE", from: "Greece", olName: "Plato", line: "Wrote the dialogues of Socrates and imagined the ideal city.", about: "Plato founded the Academy in Athens and wrote dialogues in which Socrates questions his fellow citizens about justice, love, knowledge and the soul. The Republic asks what a just person and a just city would be.", ideas: ["The unexamined life is not worth living (from Socrates).", "Beyond appearances lie unchanging Forms.", "Justice is each part doing its proper work."], start: "The Republic", topics: ["ancient-greek", "political-philosophy"] },
  { slug: "kant", name: "Immanuel Kant", years: "1724 to 1804", from: "Prussia", olName: "Immanuel Kant", line: "Grounded morality in reason and duty, and mapped the limits of knowledge.", about: "Kant argued that the mind shapes how we experience the world, and that morality rests on reason, not feelings or results. His categorical imperative asks whether you could will your rule for everyone.", ideas: ["Act only on a rule you could will as a universal law.", "Treat people always as ends, never merely as means.", "Dare to use your own understanding."], start: "Groundwork of the Metaphysics of Morals", topics: ["ethics"] },
  { slug: "mill", name: "John Stuart Mill", years: "1806 to 1873", from: "England", olName: "John Stuart Mill", line: "Defended liberty and the greatest happiness for the greatest number.", about: "Mill refined utilitarianism, arguing that some pleasures are higher than others, and wrote On Liberty, a defence of free speech and individual choice. He also argued early and strongly for women's equality.", ideas: ["Better to be a human dissatisfied than a pig satisfied.", "Power over others is only justified to prevent harm.", "Silencing an opinion robs everyone of the chance to test it."], start: "On Liberty", topics: ["ethics", "political-philosophy"] },
  { slug: "confucius", name: "Confucius", years: "551 to 479 BCE", from: "China", olName: "Confucius", line: "Taught that good character and good relationships make a good society.", about: "Confucius was a teacher and minor official whose sayings, collected by students in the Analects, shaped Chinese ethics and government for two thousand years. He stressed learning, respect, sincerity and the gentleman of good character.", ideas: ["Do not do to others what you would not want done to you.", "Learning without thinking is wasted; thinking without learning is dangerous.", "Character is shown in everyday conduct."], start: "The Analects", topics: ["eastern-philosophy"] },
  { slug: "laozi", name: "Laozi", years: "6th century BCE (traditional)", from: "China", olName: "Laozi", line: "The sage behind the Tao Te Ching and the way of effortless action.", about: "Laozi is the traditional author of the Tao Te Ching, a short book of poems about the Dao, the way of nature. It praises simplicity, humility and wu wei, acting without forcing.", ideas: ["The way that can be told is not the eternal way.", "Water is soft yet wears away stone.", "Knowing others is intelligence; knowing yourself is wisdom."], start: "Tao Te Ching", topics: ["eastern-philosophy"] },
  { slug: "buddha", name: "The Buddha", years: "c. 5th century BCE", from: "India and Nepal", olName: "Gautama Buddha", line: "Taught a path out of suffering through understanding and practice.", about: "Siddhartha Gautama left a princely life to seek the cause of suffering. His teaching of the Four Noble Truths and the Eightfold Path became Buddhism, now practised across the world.", ideas: ["Suffering comes from craving and clinging.", "All things are impermanent.", "A middle way between indulgence and harsh self-denial."], start: "The Dhammapada", topics: ["eastern-philosophy", "meaning-of-life"] },
  { slug: "descartes", name: "René Descartes", years: "1596 to 1650", from: "France", olName: "René Descartes", line: "Doubted everything to find what could not be doubted.", about: "Descartes set out to rebuild knowledge on certain foundations. Doubting the senses and even mathematics, he found one thing he could not doubt: that he was thinking. He also argued that mind and body are distinct.", ideas: ["I think, therefore I am.", "Accept nothing as true that you do not clearly know to be so.", "The mind is a different kind of thing from the body."], start: "Meditations on First Philosophy", topics: ["mind"] },
];

export const QUESTIONS = [
  "If you could know the exact day you will die, would you want to?",
  "Is it possible to be good without believing in anything beyond this life?",
  "If a ship has all its planks replaced one by one, is it still the same ship?",
  "Do you have free will if your choices can be predicted?",
  "Is it wrong to break a promise to someone who will never find out?",
  "Can you be happy and know that you are being deceived?",
  "What do you owe a stranger in need?",
  "Is a memory you are sure of ever proof of what happened?",
  "Would you rather be wise or be happy?",
  "Is fairness the same as treating everyone equally?",
  "If no one ever saw your good deeds, would you still do them?",
  "Can a machine ever truly understand a sentence?",
  "Is it braver to change your mind or to keep your word?",
  "What makes a life a success when it is over?",
];

export const topicBySlug = (s) => TOPICS.find((t) => t.slug === s) || null;
export const thinkerBySlug = (s) => THINKERS.find((t) => t.slug === s) || null;
/** The same question all day for everyone, changing at midnight UTC. */
export const questionOfDay = (d = new Date()) => QUESTIONS[Math.floor(d.getTime() / 86400000) % QUESTIONS.length];
