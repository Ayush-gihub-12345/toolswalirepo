// Personality tests. Each has statements to agree or disagree with; every statement counts for one scale.
// The Big Five statements are the 20 of the Mini-IPIP, which are in the public domain (ipip.ori.org). All others are our own.
//   scales: { key: [name, colour, what a high score means, what a low score means (or a tip)] }
//   items: "key text", with "-" before the key when agreeing counts the other way.
//   how: "all" shows every scale, "top" names the strongest one, "types" makes four letters from four pairs.
const T = (o) => ({ ...o, items: o.items.trim().split("\n").map((l) => { const [k, ...t] = l.split(" "), neg = k[0] === "-"; return { k: neg ? k.slice(1) : k, neg, text: t.join(" ") }; }) });
export const TYPES = {
  ISTJ: ["The Keeper", "Careful, loyal and thorough. You trust facts and what has worked before, and you finish what you promise.", "order, records, law, accounts, operations"], ISFJ: ["The Helper", "Warm, patient and observant. You notice what people need and quietly take care of it.", "care, teaching, support, design with detail"],
  INFJ: ["The Guide", "Thoughtful and idealistic. You look for meaning, understand people well and work for a long-term purpose.", "counselling, writing, teaching, planning"], INTJ: ["The Planner", "Independent and strategic. You see how a system works and make a plan to improve it.", "engineering, research, strategy, analysis"],
  ISTP: ["The Tinkerer", "Calm, practical and curious about how things work. You learn by taking them apart.", "repair, engineering, sport, emergency work"], ISFP: ["The Artist", "Gentle, present and sensitive to beauty. You show who you are by what you make and do.", "art, craft, nature, care"],
  INFP: ["The Dreamer", "Imaginative and led by values. You look for the good in people and for work that matters.", "writing, art, psychology, social work"], INTP: ["The Thinker", "Curious and logical. You love ideas and patterns, and you question what others accept.", "science, software, philosophy, analysis"],
  ESTP: ["The Doer", "Energetic, direct and quick to act. You solve the problem in front of you and enjoy a risk.", "sales, sport, business, rescue work"], ESFP: ["The Entertainer", "Lively, generous and spontaneous. You bring people together and make an ordinary day fun.", "events, performing, hospitality, teaching"],
  ENFP: ["The Spark", "Enthusiastic and full of ideas. You see possibilities everywhere and carry people along.", "media, start-ups, teaching, creative work"], ENTP: ["The Debater", "Quick, inventive and playful with ideas. You like a challenge and see both sides of an argument.", "product, law, consulting, invention"],
  ESTJ: ["The Organiser", "Practical, clear and decisive. You bring people and tasks in order and get results.", "management, administration, finance, public service"], ESFJ: ["The Host", "Friendly, dutiful and caring. You keep a group together and remember what everyone likes.", "health, education, human resources, events"],
  ENFJ: ["The Mentor", "Warm and persuasive. You see what people could become and help them get there.", "teaching, coaching, leading teams, public work"], ENTJ: ["The Leader", "Confident, organised and long-sighted. You set a direction and move people towards it.", "leading, law, business, engineering management"],
};
export const PERSONALITY = {
  "big-five-personality-test": T({ how: "all", radar: true, note: "The Big Five is the model that psychologists use most. This is its short form with 20 statements, so take each score as a rough place, not an exact one.",
    scales: { E: ["Extraversion", "#f59e0b", "You get energy from people and like to be where things happen.", "You prefer calm, small groups and time alone."], A: ["Agreeableness", "#16a34a", "You feel with others and like to cooperate.", "You are direct, and put facts or your own aims first."], C: ["Conscientiousness", "#2563eb", "You plan, tidy and finish.", "You are flexible and relaxed about order."], N: ["Emotional sensitivity", "#dc2626", "You feel stress and mood changes strongly.", "You stay even and recover fast."], O: ["Openness and imagination", "#7c3aed", "You enjoy ideas, art and new things.", "You like what is concrete and proven."] },
    items: `
E I am the life of the party.
A I sympathise with others' feelings.
C I get chores done right away.
N I have frequent mood swings.
O I have a vivid imagination.
-E I don't talk a lot.
-A I am not interested in other people's problems.
-C I often forget to put things back in their proper place.
-N I am relaxed most of the time.
-O I am not interested in abstract ideas.
E I talk to a lot of different people at parties.
A I feel others' emotions.
C I like order.
N I get upset easily.
-O I have difficulty understanding abstract ideas.
-E I keep in the background.
-A I am not really interested in others.
-C I make a mess of things.
-N I seldom feel blue.
-O I do not have a good imagination.` }),
  "16-personality-types-test": T({ how: "types", pairs: ["EI", "SN", "TF", "JP"], note: "Four letters describe what you lean towards, not what you can do. Most people are near the middle on at least one pair and get other letters on another day.",
    scales: { E: ["Outgoing", "#f59e0b"], I: ["Inward", "#0369a1"], S: ["Facts and detail", "#16a34a"], N: ["Ideas and patterns", "#7c3aed"], T: ["Logic first", "#2563eb"], F: ["People first", "#db2777"], J: ["Planned", "#b45309"], P: ["Open", "#0d9488"] },
    items: `
E After a day with many people I feel full of energy.
S I trust what I can see and check more than a hunch.
T In a hard decision I look for the fair rule before I think about feelings.
J I feel better once a plan is fixed.
I I think a thing through before I say it aloud.
N I often think about what something could become.
F I would rather be kind than right.
P I like to keep my choices open until the last moment.
E I start conversations with strangers easily.
S I follow instructions step by step.
T I can point out a mistake without worrying how it sounds.
J My things have a fixed place.
I A quiet evening alone is a treat.
N I notice links between things that seem to have nothing in common.
F I sense the mood in a room straight away.
P I work best in bursts when the deadline is close.
E I think best while talking.
S I remember details such as names, dates and prices.
T People come to me for a clear, honest analysis.
J I make lists and enjoy crossing things off.
I I have a few close friends rather than many.
N I get bored by routine and look for new ways.
F My values matter more to me than being efficient.
P A sudden change of plan is fun.` }),
  "enneagram-test": T({ how: "top", second: true, note: "The Enneagram is a tradition of nine types, not a scientific measure. Read the two highest types and see which one describes your reasons best.",
    scales: { 1: ["Type 1: the Reformer", "#0369a1", "You want to be good and do things right. Rest when it is good enough."], 2: ["Type 2: the Helper", "#db2777", "You want to be needed. Ask for help as often as you give it."], 3: ["Type 3: the Achiever", "#f59e0b", "You want to succeed. You are worth something without a result, too."], 4: ["Type 4: the Individualist", "#7c3aed", "You want to be yourself and be understood. Ordinary days have beauty as well."], 5: ["Type 5: the Investigator", "#0d9488", "You want to understand. Share what you know before it is complete."], 6: ["Type 6: the Loyalist", "#2563eb", "You want to be safe and have support. Trust your own judgement more."], 7: ["Type 7: the Enthusiast", "#ea580c", "You want freedom and joy. Stay with one thing a little longer."], 8: ["Type 8: the Challenger", "#dc2626", "You want to be strong and protect others. Showing doubt is not weakness."], 9: ["Type 9: the Peacemaker", "#16a34a", "You want peace. Your own wishes count, so say them."] },
    items: `
1 I notice at once when something is not done properly.
2 I know what others need before they ask.
3 I like to be seen as successful.
4 I often feel different from everyone else.
5 I need to understand a thing fully before I join in.
6 I think about what could go wrong, so that I am ready.
7 I always have a new plan or trip in mind.
8 I say what I think, even when it makes trouble.
9 I go along with others to keep the peace.
1 My inner critic is seldom quiet.
2 I feel best when someone needs me.
3 I change how I act to make a good impression.
4 My moods are deep, and I would not want to lose them.
5 I guard my time and energy closely.
6 I want to know whom I can really trust.
7 I would rather look at the bright side than sit with pain.
8 I take charge when nobody else does.
9 I put off my own priorities without noticing it.
1 I would rather redo a task than hand in sloppy work.
2 Saying no feels almost rude to me.
3 I measure my day by what I got done.
4 I long for something that is missing.
5 I like to watch from the side before I take part.
6 I ask several people before a big decision.
7 I hate being tied down.
8 I protect people who cannot defend themselves.
9 I can see every side of a quarrel.` }),
  "disc-personality-test": T({ how: "top", second: true, note: "DISC describes how you act at work. It goes back to William Marston's book of 1928. It says nothing about how skilled you are.",
    scales: { D: ["D: Dominance", "#dc2626", "Direct, quick and focused on results. Others may need more time and reasons than you do."], I: ["I: Influence", "#f59e0b", "Open, cheerful and persuasive. Write the details down so that they do not get lost."], S: ["S: Steadiness", "#16a34a", "Calm, loyal and a good listener. Say so early when a change is too fast for you."], C: ["C: Conscientiousness", "#2563eb", "Exact, careful and logical. Sometimes a good answer today beats a perfect one next week."] },
    items: `
D I decide quickly and correct later.
I I win people over with enthusiasm.
S I stay calm when others get excited.
C I check the numbers twice.
D I like to compete.
I I would rather talk than write.
S I like a steady rhythm at work.
C I want clear rules and standards.
D I get impatient when a meeting has no result.
I I know a lot of people and like to introduce them.
S People tell me their problems.
C I ask many questions before I agree.
D I take on hard tasks because they are hard.
I I bring the fun to a team.
S I finish one thing before I start the next.
C A mistake in my work bothers me for days.` }),
  "four-temperaments-test": T({ how: "top", second: true, note: "The four temperaments come from ancient Greek medicine. The idea of body fluids behind them is wrong, but the four portraits are still a nice mirror.",
    scales: { S: ["Sanguine", "#f59e0b", "Cheerful, sociable and quickly inspired. Finishing is your exercise."], C: ["Choleric", "#dc2626", "Strong-willed, active and a born leader. Patience is your exercise."], M: ["Melancholic", "#2563eb", "Deep, precise and sensitive. Letting go is your exercise."], P: ["Phlegmatic", "#16a34a", "Calm, kind and hard to upset. Getting started is your exercise."] },
    items: `
S I make friends within minutes.
C I take the lead without being asked.
M I think about things for a long time.
P Little can upset me.
S I laugh easily and often.
C Obstacles make me push harder.
M I notice small flaws that others miss.
P I like a slow, comfortable pace.
S I am quickly excited about something new.
C I get angry fast, and it passes fast.
M Music or a film can move me deeply.
P I would rather listen than argue.
S I forget appointments when I am having fun.
C I know what I want.
M I need time alone to recover.
P Friends call me patient.` }),
  "introvert-extrovert-test": T({ how: "all", mid: "You are an ambivert: you enjoy people and quiet about equally, and can switch when it helps.", note: "Being an introvert is not the same as being shy. It is about where you get your energy.",
    scales: { E: ["Extraversion", "#f59e0b", "You are more of an extrovert. People, noise and new places charge you up.", "You are more of an introvert. You recharge in quiet, and think before you speak."] },
    items: `
E I feel lively in a crowd.
-E After a party I need a quiet day.
E I speak up first in a group.
-E I would rather text than call.
E I like to work with music, people and movement around me.
-E I listen more than I talk.
E Silence in a conversation makes me start talking.
-E I like to do my hobbies alone.
E I make plans with friends for most free evenings.
-E I avoid being the centre of attention.
E I tell people about myself easily.
-E I think of the best answer after the conversation is over.` }),
  "emotional-intelligence-test": T({ how: "all", radar: true, note: "This is how you see yourself. Ask a friend to answer for you, and compare: the differences are the interesting part.",
    scales: { A: ["Knowing my feelings", "#7c3aed", "You can name what you feel while you feel it.", "Try naming one feeling, three times a day."], R: ["Handling my feelings", "#2563eb", "Strong feelings do not run away with you.", "Before you answer in anger, take ten slow breaths."], M: ["Drive", "#f59e0b", "You keep going without being pushed.", "Cut a goal into steps small enough for today."], E: ["Empathy", "#16a34a", "You see the world through other eyes.", "Repeat what someone said in your own words before you reply."], S: ["Social skill", "#db2777", "You handle groups, praise and conflict well.", "Give one honest compliment a day."] },
    items: `
A I can say exactly what I am feeling right now.
R I can calm myself down when I am upset.
M I keep working on a goal when it gets dull.
E I notice when someone is sad although they smile.
S I can settle a quarrel between friends.
A I know what triggers my anger.
R I think before I send an angry message.
M I bounce back after a failure.
E I can understand a view I do not share.
S I can tell someone hard news kindly.
A I notice stress in my body early.
-R My mood decides how my day goes.
-M I give up when nobody praises me.
-E I do not see why people get so emotional.
-S I do not know what to say in a group.` }),
  "attachment-style-test": T({ how: "top", second: true, note: "Attachment style is about how safe closeness feels to you. It can change with good experiences, and it differs from one relationship to the next.",
    scales: { S: ["Secure", "#16a34a", "Closeness feels natural to you, and so does time apart. You say what you need."], A: ["Anxious", "#f59e0b", "You love deeply and worry about losing it. Ask plainly for reassurance instead of testing for it."], V: ["Avoidant", "#0369a1", "You value your independence and step back when it gets close. Try to share one feeling before you withdraw."], D: ["Fearful", "#7c3aed", "You want closeness and mistrust it at once. Go slowly with people who are steady, and a counsellor can help too."] },
    items: `
S I find it easy to rely on people I love.
A I worry when a message is not answered.
V I need a lot of space in a relationship.
D I want closeness, but it scares me.
S I can say what I need without fear.
A I often ask whether everything is all right between us.
V I solve my problems alone and tell others later.
D I pull someone close and then push them away.
S A quarrel does not make me doubt the whole relationship.
A I think about my relationships more than about anything else.
V I feel trapped when someone needs me too much.
D I expect to be hurt in the end.` }),
  "how-you-show-love-test": T({ how: "top", second: true, note: "People show love in different ways. Do the test together and compare what each of you likes to give and to get.",
    scales: { W: ["With words", "#db2777", "Praise, thanks and a kind message mean a lot to you."], T: ["With time", "#2563eb", "Full attention, without a phone, is what counts for you."], H: ["With help", "#16a34a", "Someone who takes work off your hands says it best."], G: ["With gifts", "#f59e0b", "A small, well-chosen thing shows you were thought of."], C: ["With closeness", "#7c3aed", "A hug or a hand on the shoulder says more than words."] },
    items: `
W A sincere compliment makes my whole day.
T I feel loved when someone puts the phone away for me.
H Doing a chore for someone is my way of saying I care.
G I keep small presents for years.
C I greet people I love with a hug.
W I write long messages on birthdays.
T A walk together is worth more than a present.
H I feel cared for when someone cooks for me after a long day.
G I notice something in a shop and think of a friend.
C I like to sit close when we watch a film.
W Harsh words stay with me for a long time.
T Cancelled plans hurt me more than most things.
H Promises of help that are not kept upset me.
G I put thought into wrapping a gift.
C After a quarrel a touch settles it for me.` }),
  "conflict-style-test": T({ how: "top", second: true, note: "No style is the right one for every quarrel. The skill is to choose one on purpose.",
    scales: { C: ["Competing", "#dc2626", "You stand your ground. Useful in an emergency, costly with friends."], L: ["Collaborating", "#16a34a", "You look for an answer that works for all. It takes time, so keep it for what matters."], M: ["Compromising", "#f59e0b", "You meet in the middle. Fast and fair, though nobody gets all they need."], A: ["Avoiding", "#0369a1", "You let it rest. Good for small things, risky for big ones."], G: ["Giving way", "#db2777", "You put the relationship first. Make sure your side is heard as well."] },
    items: `
C I hold on to my view until the other person agrees.
L I ask what lies behind a quarrel.
M I suggest that both of us give up something.
A I change the subject when it gets heated.
G I give in to keep the other person happy.
C Winning an argument feels good.
L I put all the facts on the table so that we can solve it together.
M A fast, fair deal is better than a long discussion.
A I hope that a problem sorts itself out.
G I apologise even when I am not sure I was wrong.
C I raise my voice when something is important.
L I am ready to spend an hour on finding an answer that suits us both.
M I look for the middle.
A I keep out of other people's quarrels.
G I rarely say when something has hurt me.` }),
  "communication-style-test": T({ how: "top", second: true, note: "Assertive speech can be learned: say what happened, how it affects you, and what you would like.",
    scales: { S: ["Assertive", "#16a34a", "You say what you mean and leave room for the other person."], P: ["Passive", "#0369a1", "You hold back. Start with one small wish a day, said aloud."], G: ["Aggressive", "#dc2626", "You push through. Ask one question before you give your answer."], X: ["Indirect", "#7c3aed", "You show it in hints, jokes or silence. Say the thing itself, in one plain sentence."] },
    items: `
S I can say no without a long excuse.
P I say it is fine when it is not.
G I interrupt when I know I am right.
X I go quiet so that they notice something is wrong.
S I tell people directly when something bothers me.
P I let others choose, even if I mind.
G People have told me that I sound harsh.
X I use sarcasm to make a point.
S I can take criticism without hitting back.
P I apologise a lot.
G I believe being loud helps to be heard.
X I tell a third person instead of the one it is about.` }),
  "leadership-style-test": T({ how: "top", second: true, note: "Good leaders change their style with the task and the team. Your result is the one you reach for first.",
    scales: { D: ["Directive", "#dc2626", "You decide and give clear orders. Best in a crisis or with a new team."], V: ["Visionary", "#7c3aed", "You show where it is going. Make sure somebody holds the details."], T: ["Democratic", "#2563eb", "You ask and involve. Set a time when the talking ends."], C: ["Coaching", "#16a34a", "You help people grow. Remember the goal of this week as well."], H: ["Hands-off", "#0d9488", "You trust experts to do their work. Check in now and then, so nobody feels alone."] },
    items: `
D I would rather give a clear order than discuss.
V I talk about the big picture a lot.
T I ask everyone before I decide.
C I enjoy it when someone I taught gets better than me.
H I let people choose how they do their work.
D I check that my instructions are followed exactly.
V I can get people excited about a goal far away.
T A decision by the team is stronger than mine.
C I give feedback often and in detail.
H I step in only when I am asked.
D When time is short I take over.
V I would rather change things than run them.
T I change my mind when the team has a better idea.
C I ask people where they want to be in three years.
H Good people need freedom, not control.` }),
  "career-interest-test": T({ how: "top", second: true, code: 3, radar: true, note: "The six themes are those of John Holland. Your three strongest letters are your code: look for work that uses all three. Interest is not talent, so try things out as well.",
    scales: { R: ["R: Realistic", "#b45309", "Working with hands, tools, machines or plants: mechanic, engineer, farmer, pilot, technician."], I: ["I: Investigative", "#2563eb", "Finding out how things work: scientist, doctor, analyst, software developer."], A: ["A: Artistic", "#db2777", "Making something new: designer, writer, musician, architect, film-maker."], S: ["S: Social", "#16a34a", "Helping and teaching people: teacher, nurse, counsellor, trainer."], E: ["E: Enterprising", "#dc2626", "Leading and selling: manager, founder, lawyer, sales, politics."], C: ["C: Conventional", "#0d9488", "Bringing order to data: accountant, banker, administrator, logistics."] },
    items: `
R I would enjoy repairing a bike or a machine.
I I would enjoy running an experiment.
A I would enjoy designing a poster.
S I would enjoy teaching someone to read.
E I would enjoy starting a business.
C I would enjoy keeping accounts in order.
R I would enjoy building furniture.
I I would enjoy working out why a program fails.
A I would enjoy writing a story or a song.
S I would enjoy listening to people with problems.
E I would enjoy speaking in front of a crowd.
C I would enjoy sorting records or data.
R I would enjoy working outdoors.
I I would enjoy reading about new discoveries.
A I would enjoy acting or playing music.
S I would enjoy caring for sick people.
E I would enjoy talking someone into a good deal.
C I would enjoy following a clear procedure.
R I would enjoy driving a truck, a tractor or a crane.
I I would enjoy solving a hard maths puzzle.
A I would enjoy taking and editing photos.
S I would enjoy organising help in my area.
E I would enjoy leading a team to a target.
C I would enjoy finding mistakes in a table of figures.` }),
  "learning-preference-test": T({ how: "all", note: "This shows what you like, not what works best. Studies found no gain from teaching people in their favourite style. Mixing ways, testing yourself and spacing your study out helps everyone.",
    scales: { V: ["Seeing", "#2563eb", "You like diagrams, colours and maps.", "Try a quick sketch of a new idea."], A: ["Hearing", "#f59e0b", "You like talks, discussion and saying it aloud.", "Try explaining a topic aloud."], R: ["Reading and writing", "#7c3aed", "You like texts, lists and notes.", "Try writing a summary in five lines."], K: ["Doing", "#16a34a", "You like trying, moving and examples from life.", "Try solving a task before you read the answer."] },
    items: `
V I remember a page by how it looked.
A I remember what was said better than what was written.
R I make lists and notes to understand a topic.
K I learn a tool by using it, not from the manual.
V A diagram helps me more than a paragraph.
A I like to talk a problem through.
R I would rather read the instructions than watch a video.
K I walk around while I think.
V I use colours in my notes.
A I read aloud when a text is hard.
R I rewrite things in my own words.
K I need an example from real life.` }),
  "decision-making-style-test": T({ how: "top", second: true, note: "Big decisions gain from a second style: ask the thinker for facts, and your gut for a warning.",
    scales: { R: ["Rational", "#2563eb", "You compare facts and options. Set a time limit so that it ends."], I: ["Intuitive", "#7c3aed", "You go by feel. Check it against one hard fact."], D: ["Dependent", "#16a34a", "You want advice first. Write down your own view before you ask."], A: ["Avoidant", "#0369a1", "You wait. Decide the smallest first step today."], S: ["Spontaneous", "#ea580c", "You decide at once. Sleep on it when it costs more than a week's pay."] },
    items: `
R I write down points for and against.
I I know the answer in my stomach first.
D I ask friends or family before I choose.
A I put off decisions as long as I can.
S I decide on the spot.
R I look for facts from more than one source.
I I trust my feeling even when the numbers disagree.
D I need someone to tell me I chose well.
A I hope a decision will become unnecessary.
S Thinking too long only makes it harder.
R I compare at least three options.
I A good choice simply feels right.
D I follow the advice of experienced people.
A I freeze when there are too many choices.
S I buy things without planning to.` }),
  "procrastination-test": T({ how: "all", mid: "You put things off now and then, like most people.", note: "Putting things off is mostly about mood, not laziness. Make the first step tiny: open the file, write one line, stop after five minutes if you like.",
    scales: { P: ["Putting things off", "#ea580c", "You put off a lot, and it costs you peace of mind. Start with the task you avoid, for five minutes.", "You get going early. Keep it up, and allow yourself breaks."] },
    items: `
P I start when the deadline is close.
P I clean my desk instead of doing the real work.
-P I begin a task on the day I get it.
P I say I work better under pressure.
P I wait for the right mood.
-P I finish before the deadline.
P I check my phone when a task gets hard.
P I pay for things late because I did not get round to it.
-P I do the unpleasant task first.
P I feel guilty about what I have not started.` }),
  "perseverance-test": T({ how: "all", mid: "You stay with things that matter to you and drop others. That is a healthy mix.", note: "Sticking with it helps, but so does stopping when a goal no longer fits. Ask yourself once a month if you still want it.",
    scales: { G: ["Perseverance", "#dc2626", "You keep going for years, through dull and hard stretches.", "Your interests move on quickly. Pick one goal and give it 30 days."] },
    items: `
G I finish what I begin.
-G New ideas distract me from the old ones.
G A setback makes me try another way.
-G I lose interest after a few months.
G I have worked on one goal for more than two years.
-G I choose what is easy over what I want in the long run.
G I practise even when I see no progress.
-G I start more than I finish.` }),
  "growth-mindset-test": T({ how: "all", mid: "You believe in growth in some areas and in fixed talent in others.", note: "The idea comes from research by Carol Dweck. Its effect on school marks is real but small, so use it as an attitude and not as a miracle.",
    scales: { G: ["Growth mindset", "#16a34a", "You believe ability grows with effort, good methods and help.", "You see ability as something you have or lack. Add one word to \"I can't do it\": yet."] },
    items: `
G I can get much better at almost anything.
-G You have a talent for maths or you do not.
G Mistakes teach me more than success.
-G I avoid things I might be bad at.
G I ask for criticism so that I can improve.
-G If I have to work hard at it, I am not good at it.
G I am curious how people who beat me did it.
-G My intelligence is what it is.` }),
  "optimism-test": T({ how: "all", mid: "You are a realist: you hope for the best and look at the facts.", note: "Optimists tend to cope better, and pessimists prepare better. Both are useful on the right day.",
    scales: { O: ["Optimism", "#f59e0b", "You expect things to go well, and look for a way when they do not.", "You expect trouble. Write down three things that went well each evening for a week."] },
    items: `
O I expect more good things than bad ones.
-O If something can go wrong for me, it will.
O After a bad day I believe the next will be better.
-O I do not count on good luck.
O I find something good in most situations.
-O I imagine the worst outcome first.
O I trust that problems have a solution.
-O I am surprised when things work out.` }),
  "risk-taking-test": T({ how: "all", radar: true, note: "People are rarely brave in everything. Look at which kind of risk you like, and which you avoid.",
    scales: { M: ["Money", "#16a34a", "You accept swings for a chance of more.", "You like your money safe."], P: ["Body and adventure", "#dc2626", "You enjoy speed, height and thrill.", "You like solid ground."], S: ["Among people", "#db2777", "You speak up and stand out.", "You keep unpopular views to yourself."], C: ["Career", "#2563eb", "You would leave a safe job for a dream.", "You like a secure path."] },
    items: `
M I would invest a month's pay in something uncertain.
P I would like to try a parachute jump.
S I say so when I disagree with everyone.
C I would leave a safe job for a better idea.
-M I sleep badly when an investment falls.
-P I avoid rides at the fair.
-S I worry about what others think of me.
-C A fixed salary matters more to me than a chance.
M I have lent or bet money I might not see again.
P I like to travel without a booking.
S I talk to people I admire although I am nervous.
C I apply for jobs I am not fully qualified for.` }),
  "chronotype-test": T({ how: "all", mid: "You are in between, like most people: neither a lark nor an owl.", note: "When you feel awake is partly in your genes and changes with age. Daylight in the morning and less light in the evening move it earlier.",
    scales: { L: ["Morning person", "#f59e0b", "You are a lark. Put hard work before noon and wind down early.", "You are an owl. Keep hard work for later in the day, and protect your sleep in the morning when you can."] },
    items: `
L I wake up without an alarm.
-L My best ideas come after ten at night.
L I am hungry soon after I get up.
-L I snooze the alarm more than once.
L I would choose an exam at eight in the morning.
-L On free days I sleep two hours longer.
L I am tired by ten in the evening.
-L I would do sport at nine in the evening rather than at seven in the morning.` }),
  "money-personality-test": T({ how: "top", second: true, note: "Most quarrels about money are between two of these types. Compare your results with your partner's.",
    scales: { S: ["Saver", "#16a34a", "You feel safe with a cushion. Set aside a small sum just for fun."], P: ["Spender", "#db2777", "You enjoy what money can do today. Move savings out on pay day, before you see them."], A: ["Avoider", "#0369a1", "You would rather not look. Ten minutes a week with your account is enough to begin."], G: ["Giver", "#f59e0b", "You are generous. Fix a yearly sum for it, so that you do not run short yourself."], I: ["Investor", "#2563eb", "You want money to work. Keep enough in cash for six months first."] },
    items: `
S I feel uneasy when I spend on myself.
P I buy things to cheer myself up.
A I do not open bills straight away.
G I pay for the whole table.
I I read about shares and funds.
S I know the price of almost everything.
P My money is gone before the month ends.
A I have no idea what I spent last month.
G I lend money and do not ask for it back.
I I think about what my money earns.
S I compare prices for small things.
P I like to have the newest model.
A Talking about money makes me nervous.
G I would rather give a present than get one.
I I accept a loss now for a gain in ten years.` }),
  "self-discipline-test": T({ how: "all", mid: "You are disciplined where it counts and relaxed elsewhere.", note: "People with strong habits do not fight temptation more, they meet it less. Change the surroundings before you try harder.",
    scales: { D: ["Self-discipline", "#2563eb", "You do what you decided, even without the mood for it.", "Plans slip away from you. Tie a new habit to one you have already: after tea, ten minutes of reading."] },
    items: `
D I go to bed when I planned to.
-D I eat the whole packet once it is open.
D I exercise even when I do not feel like it.
-D One episode turns into four.
D I stick to a budget.
-D I check my phone during conversations.
D I keep promises I made to myself.
-D I need someone to push me.` }),
  "left-brain-right-brain-test": T({ how: "all", mid: "You use both ways of thinking about equally.", note: "Just for fun: the idea that people use one half of the brain more is a myth. Brain scans show that everyone uses both. The two ways of thinking are real, though.",
    scales: { L: ["Step-by-step thinking", "#2563eb", "You like logic, order and words, the side people call the left brain.", "You like pictures, feeling and the whole view, the side people call the right brain."] },
    items: `
L I plan a trip hour by hour.
-L I find my way by landmarks, not by street names.
L I like puzzles with one right answer.
-L I doodle while I listen.
L I read instructions first.
-L I follow my feeling when I decorate a room.
L I finish one task before the next.
-L I remember faces, not names.` }),
  "spirit-animal-quiz": T({ how: "top", second: true, note: "Just for fun. Send it to a friend and see who is the owl.",
    scales: { W: ["Wolf", "#475569", "Loyal, watchful and at your best with your pack."], O: ["Owl", "#7c3aed", "Quiet, wise and awake when others sleep."], D: ["Dolphin", "#0891b2", "Playful, clever and good company."], L: ["Lion", "#d97706", "Proud, brave and used to being looked at."], T: ["Tortoise", "#16a34a", "Patient and steady. You get there."], F: ["Fox", "#ea580c", "Quick, charming and never without a trick."] },
    items: `
W I would do anything for my closest friends.
O I like to watch before I speak.
D I make work feel like play.
L People listen when I speak.
T I would rather be slow than sorry.
F I find a clever way round a rule.
W I notice at once when someone is left out.
O My best hours are at night.
D I cheer up a gloomy room.
L I defend what is mine.
T Nothing can hurry me.
F I can talk my way out of anything.` }),
};
export const LIKERT = [["Strongly disagree", 1], ["Disagree", 2], ["Neutral", 3], ["Agree", 4], ["Strongly agree", 5]];
/** Scores of 0 to 100 for each scale. `answers` holds 1 to 5 for each statement. */
export function scoreTest(id, answers) {
  const t = PERSONALITY[id], sum = {};
  t.items.forEach((q, i) => { const a = answers[i]; if (!a) return; const s = (sum[q.k] ||= [0, 0]); s[0] += q.neg ? 5 - a : a - 1; s[1] += 4; });
  const scores = Object.keys(t.scales).map((k) => ({ k, name: t.scales[k][0], tone: t.scales[k][1], pct: sum[k] ? Math.round((100 * sum[k][0]) / sum[k][1]) : 0 }));
  if (t.how === "types") { const of = (k) => scores.find((s) => s.k === k).pct; const pairs = t.pairs.map(([a, b]) => { const x = of(a), y = of(b), lean = Math.round(50 + (x - y) / 2); return { a, b, lean, letter: lean >= 50 ? a : b, by: Math.abs(lean - 50) * 2 }; }); return { scores, pairs, type: pairs.map((p) => p.letter).join("") }; }
  const order = [...scores].sort((a, b) => b.pct - a.pct); return { scores, order, code: t.code ? order.slice(0, t.code).map((s) => s.k).join("") : "" };
}
export const levelOf = (p) => (p >= 65 ? "High" : p >= 36 ? "Middle" : "Low");
/** How two four-letter types get along: what they share and where they differ. */
export function typeMatch(a, b) {
  const AREA = [["energy", "One of you wants company while the other wants quiet. Plan both."], ["what you notice", "One sees details, the other the big picture. Together you miss little, if you listen."], ["how you decide", "One starts from logic, the other from people. Say which one you are using."], ["how you live", "One plans, the other improvises. Fix what must be fixed and leave the rest open."]], same = [...a].map((c, i) => c === b[i]), n = same.filter(Boolean).length;
  return { same: n, alike: AREA.filter((_, i) => same[i]).map((x) => x[0]), apart: AREA.filter((_, i) => !same[i]), text: ["Opposites in every letter: a lot to learn from each other, and a lot to explain.", "Mostly different, with one thing in common to build on.", "Half alike, half different: often a lively and balanced pair.", "Very much alike, with one difference that adds spice.", "The same type: easy to understand each other, and the same blind spots."][n] };
}
