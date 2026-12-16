// Search copy for the network, CSS, audio, music and sleep tools. Same shape as tools-docs.js. Questions lean on
// facts about the subject; steps stay at the level of what every one of these tools shows.
export const WEB_SEO = {
  // ─── Network ───
  "speed-test": {
    title: "Internet speed test: download, upload and ping",
    steps: ["Start the test.", "Wait while download, upload and delay are measured.", "Read your speeds in Mbps."],
    faq: [
      ["What is a good internet speed?", "For HD video calls and streaming, 10–25 Mbps per person is usually plenty. 4K streaming and large downloads need more."],
      ["Why are my results lower over Wi-Fi?", "Walls, distance and other devices slow Wi-Fi down. Test near the router, or with a cable, to compare."],
    ],
  },
  "my-ip": {
    title: "What is my IP address? See your public IP and location",
    steps: ["Open the page.", "See your public IP address.", "Check the approximate location and network."],
    faq: [
      ["Why is the location not exact?", "An IP address only points to your provider's network area, usually a city or region, never your street."],
      ["Does a VPN change my IP?", "Yes. With a VPN on, sites see the VPN server's address instead of yours."],
    ],
  },
  "ping-test": {
    title: "Ping test: check latency, jitter and packet loss",
    steps: ["Start the test.", "Watch delay readings come in.", "Read the average ping, jitter and loss."],
    faq: [
      ["What is a good ping for gaming?", "Under 50 ms feels responsive. Over 100 ms is noticeable in fast games."],
      ["What is jitter?", "How much the delay changes from one reading to the next. Low jitter means a steady connection."],
    ],
  },
  "network-info": {
    title: "Network info: connection type and what your browser reports",
    steps: ["Open the page.", "Read your online status and connection type.", "Check the speed estimate your browser gives."],
    faq: [
      ["Why does it say 4g on Wi-Fi?", "Browsers report an effective type based on measured speed, not the actual technology."],
      ["Why are some details missing?", "Some browsers don't share connection details, so those fields stay empty."],
    ],
  },
  "subnet-calculator": {
    title: "Subnet calculator: network, broadcast and host range",
    steps: ["Enter an IP address.", "Enter the prefix, such as /24, or a subnet mask.", "Read the network, broadcast, host range and masks."],
    faq: [
      ["How many hosts are in a /24?", "256 addresses, 254 of them usable for hosts."],
      ["What is a wildcard mask?", "The inverse of the subnet mask, used in router access lists. For /24 it's 0.0.0.255."],
    ],
  },
  "ip-converter": {
    title: "IP address converter: dotted, decimal, hex, binary and IPv6",
    steps: ["Paste an IPv4 or IPv6 address.", "See it in every format.", "Copy the one you need."],
    faq: [
      ["What is an IP address as a number?", "An IPv4 address is a 32-bit number. 192.168.1.1 is 3232235777."],
      ["How do I expand a shortened IPv6 address?", "Paste it in and read the full form, with every group written out."],
    ],
  },
  "mac-address": {
    title: "MAC address formatter and random MAC generator",
    steps: ["Paste a MAC address in any format.", "Pick the format you need.", "Read its flags, or make a random one."],
    faq: [
      ["What MAC formats are there?", "Colons (00:1A:2B…), hyphens (00-1A-2B…) and Cisco-style dots (001a.2b3c…)."],
      ["What does a locally administered address mean?", "The address was set by software, not burned in by the maker. Random MACs use this bit."],
    ],
  },
  "dns-lookup": {
    title: "DNS lookup: A, AAAA, MX, TXT, NS and CNAME records",
    steps: ["Type a domain name.", "Pick the record type.", "Read the records it returns."],
    faq: [
      ["How do I check a domain's mail servers?", "Look up its MX records."],
      ["Why don't my new DNS changes show yet?", "Records are cached for their TTL, so changes can take minutes to hours to appear everywhere."],
    ],
  },
  "port-lookup": {
    title: "Port number lookup: what is this port used for?",
    steps: ["Type a port number or a service name.", "Read what uses that port.", "See whether it's TCP, UDP or both."],
    faq: [
      ["What is port 443?", "HTTPS, the secure web."],
      ["What is port 22 used for?", "SSH, for logging in to servers securely."],
    ],
  },
  "http-status": {
    title: "HTTP status codes explained: 404, 301, 500 and more",
    steps: ["Type a code, a group such as 5xx, or a word such as redirect.", "Find the code in the list.", "Read what it means."],
    faq: [
      ["What is the difference between 301 and 302?", "301 means the page has moved for good. 302 means it has moved for now."],
      ["What does a 500 error mean?", "Something went wrong on the server, not in your browser."],
    ],
  },
  "url-parser": {
    title: "URL parser: split a link into parts and edit its query",
    steps: ["Paste a web address.", "See its protocol, host, path, query and fragment.", "Edit the query and copy the new address."],
    faq: [
      ["What is a query string?", "The part after ?, made of key=value pairs joined by &."],
      ["Can I remove tracking parameters?", "Yes. Delete them from the query list and copy the clean link."],
    ],
  },
  "transfer-time": {
    title: "Download time calculator: how long will a file take?",
    steps: ["Enter the file size.", "Enter your connection speed.", "Read how long it takes."],
    faq: [
      ["Why is my download slower than my plan's speed?", "Plans are sold in megabits per second, and file sizes are in megabytes. 100 Mbps is about 12.5 MB per second at best."],
      ["How long does 1 GB take at 50 Mbps?", "About 2 minutes 40 seconds at full speed."],
    ],
  },
  "connection-test": {
    title: "WebRTC connection test: STUN, relay and peer-to-peer",
    steps: ["Start the test.", "Wait while it tries direct and relay routes.", "Read whether device-to-device connections can work."],
    faq: [
      ["Why does peer-to-peer fail on some networks?", "Strict firewalls and some mobile networks block direct connections, so traffic needs a relay."],
      ["What is STUN?", "A way for your device to learn its public address so another device can reach it directly."],
    ],
  },
  "user-agent": {
    title: "User agent reader: your browser, system and device",
    steps: ["Open the page.", "Read your browser, operating system and device.", "Copy the full user agent if support asks for it."],
    faq: [
      ["What is a user agent?", "A line of text your browser sends with each request, naming the browser and system."],
      ["Can I paste someone else's user agent?", "Yes. Paste any user agent string to read it."],
    ],
  },
  "ip-range-cidr": {
    title: "IP range to CIDR converter",
    steps: ["Enter the first and last IP address.", "Convert the range.", "Copy the CIDR blocks."],
    faq: [
      ["Why do I get more than one block?", "Only some ranges fit a single CIDR block. Others need a few blocks to cover them exactly."],
      ["Can I paste a range like 10.0.0.5 – 10.0.0.20?", "Yes. Enter the first and last address and you get the blocks that cover exactly that range."],
    ],
  },
  "ip-in-cidr": {
    title: "IP in CIDR checker: is an address in a range?",
    steps: ["Enter an IP address.", "Paste your list of CIDR blocks.", "See which blocks contain it."],
    faq: [
      ["Is 10.0.5.7 inside 10.0.0.0/16?", "Yes. A /16 covers 10.0.0.0 to 10.0.255.255."],
      ["Does it support IPv6?", "Yes. IPv4 and IPv6 addresses and blocks both work."],
    ],
  },
  "cidr-merge": {
    title: "CIDR merger: combine overlapping IP ranges",
    steps: ["Paste your list of CIDR blocks.", "Merge them.", "Copy the shortest list that covers the same addresses."],
    faq: [
      ["When is merging useful?", "Firewall and allow lists get shorter and easier to read with the same coverage."],
      ["Do two /25 blocks merge into a /24?", "Yes, when they're the two halves of the same /24."],
    ],
  },
  // ─── CSS ───
  "css-gradient": {
    title: "CSS gradient generator: linear, radial and conic",
    steps: ["Pick the gradient type.", "Set the colours and their positions.", "Copy the CSS."],
    faq: [
      ["What is a conic gradient?", "Colours sweep around a centre point like a colour wheel or a pie chart."],
      ["Do CSS gradients work in every browser?", "Linear, radial and conic gradients work in all current browsers."],
    ],
  },
  "box-shadow": {
    title: "CSS box shadow generator",
    steps: ["Set the offset, blur, spread and colour.", "Add more layers, or make it inset.", "Copy the box-shadow code."],
    faq: [
      ["Why use several shadow layers?", "Two or three soft layers look more natural than one heavy shadow."],
      ["What does inset do?", "It draws the shadow inside the box, so it looks pressed in."],
    ],
  },
  "border-radius": {
    title: "CSS border radius generator: rounded corners and blobs",
    steps: ["Round all corners, or each one on its own.", "Try a blob shape if you like.", "Copy the border-radius code."],
    faq: [
      ["How do I make a circle?", "Give a square element a border-radius of 50%."],
      ["What do the slash values mean?", "Values after the slash set the vertical radius, which makes oval corners and blob shapes."],
    ],
  },
  "css-clamp": {
    title: "CSS clamp() generator for fluid font sizes",
    steps: ["Enter the smallest and largest size.", "Enter the screen widths where it should grow.", "Copy the clamp() value."],
    faq: [
      ["What does clamp() do?", "It picks a value between a minimum and a maximum that grows with the screen width."],
      ["Should I use rem or px?", "rem respects the reader's own text size setting, so it's the better choice for fonts."],
    ],
  },
  "css-units": {
    title: "CSS unit converter: px to rem, em, pt, vw and more",
    steps: ["Enter a value and its unit.", "Set the base font size and screen size if needed.", "Read it in every other unit."],
    faq: [
      ["How many pixels is 1rem?", "16px by default, unless the root font size has been changed."],
      ["How many pixels is 1pt?", "1pt is 1.333px at standard screen resolution."],
    ],
  },
  "css-minifier": {
    title: "CSS minifier and beautifier",
    steps: ["Paste your CSS.", "Choose Minify or Beautify.", "Copy the result."],
    faq: [
      ["What does minifying remove?", "Spaces, line breaks and comments the browser doesn't need."],
      ["Does minifying change how the page looks?", "No. The rules stay the same, only the file gets smaller."],
    ],
  },
  "flexbox-playground": {
    title: "Flexbox playground: try flex settings and copy the CSS",
    steps: ["Change direction, wrapping, justify and align.", "Watch the boxes move in the preview.", "Copy the CSS."],
    faq: [
      ["What is the difference between justify-content and align-items?", "justify-content spaces items along the main direction. align-items lines them up across it."],
      ["How do I centre something with flexbox?", "Use justify-content: center and align-items: center on the parent."],
    ],
  },
  // ─── Audio ───
  "audio-trimmer": {
    title: "Audio trimmer: cut MP3 and WAV, add fades",
    steps: ["Open an audio file.", "Choose the part to keep, and add fades or other changes.", "Save it as a WAV file."],
    faq: [
      ["Which files can I open?", "Common formats your browser can play, such as MP3, WAV, OGG and M4A."],
      ["Why is the result a WAV?", "WAV keeps full quality and plays everywhere. Convert it later if you need a smaller file."],
    ],
  },
  "audio-joiner": {
    title: "Audio joiner: merge MP3 and WAV files into one",
    steps: ["Add the audio files.", "Put them in order, with silence between if you like.", "Save the joined WAV."],
    faq: [
      ["Can I join files of different formats?", "Yes. Any format your browser can play can be joined."],
      ["Can I leave a gap between tracks?", "Yes. Add a short silence between each file."],
    ],
  },
  "tone-generator": {
    title: "Tone generator: play any frequency from 20 Hz to 20 kHz",
    steps: ["Set the frequency.", "Pick the wave shape.", "Play the tone, or save it as a WAV."],
    faq: [
      ["What frequency is the A note used for tuning?", "440 Hz, the A above middle C."],
      ["Is it safe for my speakers?", "Start quietly. Very low and very high tones at full volume can strain small speakers and your ears."],
    ],
  },
  metronome: {
    title: "Online metronome with accents and subdivisions",
    steps: ["Set the tempo in BPM.", "Choose the beats per bar and the clicks between beats.", "Start it and play along."],
    faq: [
      ["What tempo should I practise at?", "Start slow enough to play cleanly, then raise it a few BPM at a time."],
      ["What are subdivisions?", "Extra clicks between beats, such as eighths, triplets or sixteenths, to help with timing."],
    ],
  },
  "tap-tempo": {
    title: "Tap tempo: find the BPM of a song",
    steps: ["Play the song.", "Tap along to the beat.", "Read the BPM and note lengths in milliseconds."],
    faq: [
      ["How many taps do I need?", "Eight or more steady taps give a reliable BPM."],
      ["What are the millisecond values for?", "Setting delay and echo effects so they land on the beat."],
    ],
  },
  "instrument-tuner": {
    title: "Online tuner for guitar, bass, ukulele and violin",
    steps: ["Pick your instrument.", "Allow the microphone, then play one string.", "Turn the peg until the needle is centred."],
    faq: [
      ["What is standard guitar tuning?", "E A D G B E, from the thickest string to the thinnest."],
      ["Can I tune without a microphone?", "Yes. Play each reference string and tune by ear."],
    ],
  },
  "note-frequency": {
    title: "Note to frequency converter: note names, MIDI and Hz",
    steps: ["Enter a note, MIDI number or frequency.", "Read the other two.", "Play the note to hear it."],
    faq: [
      ["What frequency is middle C?", "About 261.63 Hz in standard tuning, where A4 is 440 Hz."],
      ["What MIDI number is A4?", "69."],
    ],
  },
  // ─── Music ───
  "virtual-piano": {
    title: "Virtual piano: play piano online with your keyboard",
    steps: ["Pick a sound such as piano or organ.", "Play with your mouse, finger or computer keyboard.", "Change octave to reach more notes."],
    faq: [
      ["Can I play with my computer keyboard?", "Yes. A W S E D F T G Y H U J K O L P play the notes, and Z and X move the octave."],
      ["Does it work on a phone?", "Yes. Tap the keys on the screen."],
    ],
  },
  synthesizer: {
    title: "Online synthesizer with filter, envelope and effects",
    steps: ["Pick a wave shape.", "Shape the sound with the envelope, filter and effects.", "Play it with your mouse, finger or keyboard."],
    faq: [
      ["What does ADSR mean?", "Attack, decay, sustain and release: how a note starts, settles, holds and fades."],
      ["What does the filter do?", "It cuts high or low frequencies to make the sound darker or brighter."],
    ],
  },
  "drum-machine": {
    title: "Drum machine: 16-step beat maker with WAV export",
    steps: ["Click the grid to place kicks, snares and hats.", "Set the tempo and press play.", "Save your beat as a WAV."],
    faq: [
      ["What is a 16-step sequencer?", "A bar split into 16 equal steps. Each lit step plays its drum."],
      ["What's a simple beat to start with?", "Kick on steps 1 and 9, snare on 5 and 13, hats on every odd step."],
    ],
  },
  "virtual-guitar": {
    title: "Virtual guitar: strum chords online",
    steps: ["Pick a chord.", "Strum up or down, or pluck single strings.", "Switch chords to play a progression."],
    faq: [
      ["Which chords are easiest for beginners?", "G, C, D, E minor and A minor cover a huge number of songs."],
      ["Does it show where to put my fingers?", "Yes. Each chord lists its frets, starting from the low E string."],
    ],
  },
  "chord-player": {
    title: "Chord progression player: hear progressions in any key",
    steps: ["Pick a key.", "Pick a progression.", "Listen to it loop, or save it as a WAV."],
    faq: [
      ["What is a I–V–vi–IV progression?", "One of the most common pop progressions. In C major it's C, G, A minor, F."],
      ["Can I use the loop to practise?", "Yes. Play or sing along while it loops."],
    ],
  },
  "scale-finder": {
    title: "Scale and chord finder: notes on a keyboard",
    steps: ["Pick a root note.", "Pick a scale or chord type.", "See the notes on the keyboard and hear them."],
    faq: [
      ["What notes are in C major?", "C, D, E, F, G, A and B, all the white keys."],
      ["What is a pentatonic scale?", "A five-note scale that sounds good over most chords in its key."],
    ],
  },
  theremin: {
    title: "Online theremin: play a gliding electronic instrument",
    steps: ["Move across the pad.", "Left and right changes the pitch, up and down the volume.", "Glide slowly for that classic sound."],
    faq: [
      ["What is a theremin?", "An electronic instrument played without touching it, famous from old science-fiction films."],
      ["Does it work with touch?", "Yes. Drag your finger across the pad."],
    ],
  },
  // ─── Sleep ───
  "sleep-mixer": {
    title: "Sleep sounds mixer: rain, waves, fire and noise with a timer",
    steps: ["Turn up the sounds you like.", "Balance them with their sliders.", "Set a timer so they fade out as you fall asleep."],
    faq: [
      ["Will the sound stop by itself?", "Yes. Set the timer and the mix fades out gently."],
      ["Does it need an internet connection while playing?", "The sounds are made in your browser, so they keep playing once the page is open."],
    ],
  },
  "noise-generator": {
    title: "White noise, pink noise and brown noise generator",
    steps: ["Pick white, pink or brown noise.", "Set the volume.", "Leave it running for sleep or focus."],
    faq: [
      ["What is the difference between white, pink and brown noise?", "White is bright and hissy. Pink is softer. Brown is deep and rumbling, like a strong waterfall."],
      ["Which noise is best for sleep?", "Many people find pink or brown noise more relaxing than white noise."],
    ],
  },
  "rain-sounds": {
    title: "Rain sounds for sleep: drizzle to downpour, with thunder",
    steps: ["Set how hard it rains.", "Add distant thunder if you like.", "Set the volume and relax."],
    faq: [
      ["Why do rain sounds help with sleep?", "Steady rain covers sudden noises that would otherwise wake you."],
      ["Does the rain loop audibly?", "No. It's made fresh as it plays, so there's no repeating loop."],
    ],
  },
  "ocean-waves": {
    title: "Ocean wave sounds for sleep and relaxing",
    steps: ["Set the wave speed.", "Add surf and sea breeze.", "Set the volume and listen."],
    faq: [
      ["Can I slow the waves down?", "Yes. Slower waves are calmer and easy to breathe along with."],
      ["Does it loop audibly?", "No. The waves are made as they play, so they never repeat exactly."],
    ],
  },
  "binaural-beats": {
    title: "Binaural beats generator: delta, theta, alpha and beta",
    steps: ["Put on headphones.", "Pick delta, theta, alpha or beta.", "Set a low volume and listen."],
    faq: [
      ["Why do I need headphones?", "Each ear gets a slightly different tone. The beat is heard only when the two stay separate."],
      ["Which beat is for sleep?", "Delta (about 1–4 Hz) is the one usually chosen for sleep."],
    ],
  },
  "lullaby-music-box": {
    title: "Lullaby music box: gentle sleep music for babies",
    steps: ["Start the music box.", "Set the volume low.", "Let it play its gentle, ever-changing tune."],
    faq: [
      ["Does the tune repeat?", "No. It makes new gentle melodies as it goes, so it doesn't loop."],
      ["How loud should it be for a baby?", "Keep it quiet, about as loud as a soft shower, and away from the cot."],
    ],
  },
  "breathing-478": {
    title: "4-7-8 breathing exercise: paced guide for sleep",
    steps: ["Pick 4-7-8, box or slow breathing.", "Follow the circle: breathe in, hold, breathe out.", "Repeat for a few minutes."],
    faq: [
      ["How does 4-7-8 breathing work?", "Breathe in for 4 counts, hold for 7, and breathe out slowly for 8."],
      ["What is box breathing?", "In, hold, out and hold again, each for the same count, often 4."],
    ],
  },
};
