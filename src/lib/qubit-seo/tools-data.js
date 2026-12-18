// Search copy for the data, favicon, collage and video tools. Same shape as tools-docs.js.
export const DATA_SEO = {
  // ─── Data tools ───
  "json-xml": {
    title: "JSON to XML and XML to JSON converter online",
    steps: ["Pick JSON to XML or XML to JSON.", "Paste your text, or open a file.", "Copy or download the result."],
    faq: [
      ["How are XML attributes handled?", "Attributes become keys that start with @, and text inside an element with attributes goes under #text. Going back, the same keys turn into attributes again."],
      ["Why does a list become repeated elements?", "XML has no list type, so each item in a JSON list is written as its own element with the same name."],
      ["Is my data sent anywhere?", "No. The conversion runs in your browser."],
    ],
  },
  "json-yaml": {
    title: "JSON to YAML and YAML to JSON converter online",
    steps: ["Pick JSON to YAML or YAML to JSON.", "Paste your text, or open a file.", "Copy or download the result."],
    faq: [
      ["Does it keep comments?", "No. JSON has nowhere to store comments, so they are dropped when YAML becomes JSON."],
      ["Are anchors and aliases supported?", "Not in this tool. Write those values out in full, and it will tell you which line it stopped at."],
      ["Can I sort the keys?", "Yes. Turn on sorting to put every key in A to Z order, which makes two files easier to compare."],
    ],
  },
  "json-toml": {
    title: "JSON to TOML and TOML to JSON converter online",
    steps: ["Pick JSON to TOML or TOML to JSON.", "Paste your text, or open a file.", "Copy or download the result."],
    faq: [
      ["What happens to null values?", "TOML has no null, so empty values are left out when JSON becomes TOML, and the tool tells you how many."],
      ["Why must the top level be an object?", "A TOML file is a set of named values, so a bare list or number at the top cannot be written."],
      ["How are dates read?", "Dates and times in TOML come out as text in ISO format, because JSON has no date type."],
    ],
  },
  "json-csv": {
    title: "JSON to CSV and CSV to JSON converter online",
    steps: ["Pick JSON to CSV or CSV to JSON.", "Paste your text, or open a file.", "Copy or download the result."],
    faq: [
      ["What JSON shape works best?", "A list of objects with the same keys. Each object becomes a row and the keys become the header."],
      ["Which separators does it read?", "Comma, semicolon, tab and pipe. Leave it on automatic and the tool picks the one your file uses."],
      ["Are numbers kept as numbers?", "Yes, when the option is on. Values such as 007 stay as text so the leading zeros are not lost."],
    ],
  },
  "json-query": {
    title: "JSON to query string and query string to JSON converter",
    steps: ["Pick JSON to query or query to JSON.", "Paste your object or your web address.", "Copy the result."],
    faq: [
      ["How are lists written?", "Choose tags[0]=a, tags[]=a or repeated tags=a&tags=b, whichever your server expects."],
      ["Can I paste a whole address?", "Yes. Everything before the question mark and after the # is ignored, and the parameters are read."],
      ["Are special characters encoded?", "Yes. Spaces, symbols and non-English letters are percent-encoded, and decoded again going the other way."],
    ],
  },
  "url-encoder": {
    title: "URL encoder and decoder: percent-encode text for links",
    steps: ["Choose Encode or Decode.", "Choose one value or a whole address.", "Paste your text and copy the result."],
    faq: [
      ["What is the difference between one value and a whole address?", "One value encodes everything except letters, digits and - _ . ~, which suits a search word. A whole address keeps : / ? & = # so the link still works."],
      ["Why does a space become %20?", "Links cannot contain spaces, so each unsafe character is written as a % and its two-digit code."],
      ["Why does decoding say my text is broken?", "A % must be followed by two hex digits. A stray % breaks the sequence, so it cannot be decoded."],
    ],
  },
  "jwt-decoder": {
    title: "JWT decoder: read a token's header, payload and expiry",
    steps: ["Paste your JSON Web Token.", "Read the header, payload and times.", "Add a secret to check an HMAC signature."],
    faq: [
      ["Is it safe to paste a token here?", "The token is decoded in your browser and not sent anywhere. Still, treat live tokens like passwords and prefer test tokens."],
      ["Does decoding prove a token is genuine?", "No. Anyone can read a token. Only a matching signature shows it was issued by someone who holds the key."],
      ["Which signatures can it check?", "HS256, HS384 and HS512, which use a shared secret. Tokens signed with a private key (RS256, ES256) are decoded but not verified."],
    ],
  },
  "hash-generator": {
    title: "Hash generator: MD5, SHA-1, SHA-256 and SHA-512 of text or files",
    steps: ["Type text, or choose a file.", "Read every hash, in hex or Base64.", "Paste a hash you were given to see if it matches."],
    faq: [
      ["Can I check a download with it?", "Yes. Choose the file, then paste the hash the publisher lists. The matching row is marked."],
      ["Which hash should I use?", "SHA-256 or SHA-512 for anything that matters. MD5 and SHA-1 are fine for spotting accidental changes, but they can be forged on purpose."],
      ["Does it hash the file on my device?", "Yes. The file is read in your browser and never uploaded."],
    ],
  },
  "regex-tester": {
    title: "Regex tester: test regular expressions with matches and groups",
    steps: ["Type your pattern and choose the flags.", "Paste the text to search.", "See the highlighted matches, groups and any replacement."],
    faq: [
      ["Which regex flavour is it?", "The one your browser's JavaScript uses, including named groups and lookbehind where the browser supports them."],
      ["Why was my pattern stopped?", "Patterns with nested repeats such as (a+)+ can take forever on some text. The tester stops after two seconds so the page stays usable."],
      ["How do I use groups in a replacement?", "Write $1, $2 for numbered groups, $<name> for named ones, and $& for the whole match."],
    ],
  },
  "text-diff": {
    title: "Text compare: find the difference between two texts online",
    steps: ["Paste the original and the changed text.", "Choose side by side or one list.", "Read the added and removed lines."],
    faq: [
      ["How does it compare?", "Line by line. A line that is not the same counts as removed from the original and added in the changed text."],
      ["Can it ignore small differences?", "Yes. You can ignore capital letters and extra spaces, which helps when only the formatting changed."],
      ["Can I compare files?", "Yes. Use Open original and Open changed to load text files. They are read in your browser, not uploaded."],
    ],
  },
  // ─── Image ───
  "favicon-generator": {
    title: "Favicon generator: make favicon.ico and every icon size",
    steps: ["Choose letters, an emoji or a picture.", "Set the shape, colours and border.", "Download the ZIP and paste the tags into your page."],
    faq: [
      ["Which sizes do I get?", "16, 32 and 48 pixels for browser tabs, 180 for iPhone home screens, and 192 and 512 for Android, plus a favicon.ico holding 16, 32 and 48."],
      ["What picture works best?", "A simple, square design with few details. Tiny sizes lose fine lines, so check the 16 pixel preview."],
      ["Do my pictures leave my device?", "No. The icons are drawn in your browser."],
    ],
  },
  "collage-maker": {
    title: "Photo collage maker: grid, bento, masonry and polaroid layouts",
    steps: ["Add your pictures.", "Pick a layout and move each picture in its tile.", "Save the collage as PNG or JPG."],
    faq: [
      ["How many pictures can I add?", "Up to 30. Ready-made layouts cover 1 to 9, and Bento, Masonry and Polaroid fit any number."],
      ["How do I change what shows in a tile?", "Click the tile, drag inside it to move the picture, and use the zoom slider, rotate, flip, swap or replace."],
      ["What is the endless wall?", "A wall of your pictures that repeats in every direction. Drag it to look around and save the view you like."],
    ],
  },
  // ─── Video ───
  "video-to-screenshot": {
    title: "Video screenshot taker: save frames from a video as PNG or JPG",
    steps: ["Open a video.", "Capture the current frame, or set a start, end and gap.", "Download the pictures one by one or as a ZIP."],
    faq: [
      ["Can I take many screenshots at once?", "Yes. Choose a start, an end and how many seconds apart, and the tool takes each one in turn."],
      ["Which video files work?", "Whatever your browser can play, usually MP4 (H.264), WebM and MOV."],
      ["Is my video uploaded?", "No. The frames are taken in your browser from a copy that never leaves your device."],
    ],
  },
  "video-crop-resize": {
    title: "Video crop and resize: reframe a video for Shorts, Reels or YouTube",
    steps: ["Open a video and drag the crop box.", "Pick a size such as 1080×1920, and trim the start and end.", "Make the video and download it."],
    faq: [
      ["How is the new video made?", "Your browser plays the video once and records the cropped picture, so a one minute clip takes about a minute."],
      ["Which format do I get?", "MP4 when your browser can record it, otherwise WebM."],
      ["Can I keep the sound?", "Yes. Sound is kept unless you tick Remove the sound."],
    ],
  },
  "video-collage-maker": {
    title: "Video collage maker: play clips side by side in one video",
    steps: ["Add videos and pictures.", "Pick a layout, move each tile and set the sound.", "Record the collage and download it."],
    faq: [
      ["How many clips can I add?", "Up to 12 videos and pictures together."],
      ["Can I choose which clip you hear?", "Yes. Every clip starts silent. Raise the sound level of the ones you want in the final video."],
      ["How long does saving take?", "The collage is recorded live, so the saved video takes as long as the length you pick."],
    ],
  },
};
