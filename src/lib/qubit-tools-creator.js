// The creator tools: YouTube lookups, writers and picture makers, and three tools for your own video files.
// One line per tool under its heading: id | name | what it does | icon | search words
const TONE = { "yt-video": "#dc2626", "yt-channel": "#be123c", "yt-comments": "#c2410c", "yt-words": "#7c3aed", "yt-write": "#4f46e5", "yt-pictures": "#db2777", "yt-links": "#0f766e", "yt-watch": "#0369a1", "yt-money": "#15803d", clips: "#0ea5e9" };
const LIST = {
  "yt-video": `
youtube-view-counter | YouTube view counter | See the newest view count YouTube gives for any public video. | eye | live views real time count
youtube-like-counter | YouTube like counter | See how many likes a public video has right now. | thumbsUp | live likes real time count
youtube-live-viewer-counter | YouTube live viewer counter | See how many people are watching a live stream now, and when it started. | users | concurrent viewers stream watching now
youtube-dislike-viewer | YouTube dislike viewer | See an estimate of a video's hidden dislikes, next to its likes. | thumbsUp | return dislikes count checker ratio
youtube-engagement-calculator | YouTube engagement calculator | Work out a video's engagement rate from its likes, comments and views. | percent | engagement rate likes comments
youtube-virality-checker | YouTube virality checker | See whether a video did better than usual for the size of its channel. | flame | viral score video
youtube-category-checker | YouTube category checker | See the category of any video, or of a channel's newest videos. | layers | video category id
youtube-video-seo-checker | YouTube video SEO checker | Check a video's title, description, tags, chapters and captions for things to fix. | search | seo score audit video grade
youtube-video-license-checker | YouTube video licence checker | See whether a video is Creative Commons, has claimed content and may be embedded. | shieldCheck | copyright music checker license reuse
youtube-video-visibility-checker | YouTube shadowban checker | Check what may keep a video out of sight: privacy, age limits, blocks and search. | eyeOff | shadowban visibility hidden search
youtube-deleted-video-finder | Deleted YouTube video finder | Look for saved copies of a deleted or private video's page and find its title. | clock | recover removed private archive wayback
youtube-chapter-extractor | YouTube chapter extractor | List the chapters of a video with their times, ready to copy. | list | chapters timestamps get
youtube-description-extractor | YouTube description extractor | Copy the full title and description of any public video. | copy | description copy get text
youtube-hashtag-extractor | YouTube hashtag extractor | Get every hashtag from a video's title and description. | hash | hashtags get copy
random-youtube-video | Random YouTube video | Open a random popular video by country and kind. | dice | random video generator bored`,
  "yt-channel": `
youtube-subscriber-counter | YouTube subscriber counter | See the subscribers, views and videos of any channel now. | users | live sub count subs real time
youtube-channel-audit | YouTube channel audit | Check a channel's setup, posting pace, titles and usual views, with things to fix. | shieldCheck | channel review grade health
youtube-channel-tracker | YouTube channel tracker | Save a channel's numbers each day and see how it grows. | trendingUp | growth history track subscribers
youtube-monetization-checker | YouTube monetization checker | See how close a channel is to the rules for earning money on YouTube. | dollar | partner program monetized requirements ypp
youtube-best-time-to-post | Best time to post on YouTube | Compare the past videos of a channel to find its best day and time to post. | clock | upload schedule publish hour day
youtube-channel-video-list | YouTube channel video list | List a channel's videos with dates, views and links, and save them as CSV. | list | export links extractor all videos
youtube-channel-search | YouTube channel search | Find channels by topic, country and size. | search | channel finder lookup
youtube-similar-channel-finder | YouTube similar channel finder | Find channels on the same topic, closest in size first. | users | related competitors like alternative
youtube-influencer-finder | YouTube influencer finder | Find creators on a topic by size, with the email they give. | star | influencers creators outreach sponsor
youtube-top-channels | Top YouTube channels by country | See the channels behind today's popular videos in a country, largest first. | trophy | top 100 biggest ranking most subscribed
youtube-channel-keywords-extractor | YouTube channel keywords extractor | Get the keywords a channel has set for itself. | key | channel tags copy
youtube-channel-contact-finder | YouTube channel email finder | Get the email addresses and links a channel gives in its description. | message | email contact business
youtube-handle-checker | YouTube handle checker | Check whether a channel handle is taken, up to 20 at a time. | check | username availability name available
youtube-rss-feed-generator | YouTube RSS feed generator | Get the feed address of a channel or playlist, with or without Shorts. | bellRing | rss feed subscribe reader
youtube-playlist-length-calculator | YouTube playlist length calculator | Add up how long a playlist takes, also at faster speeds. | clock | total duration time hours`,
  "yt-comments": `
youtube-comment-finder | YouTube comment finder | Search a video's comments by word or by name. | search | find comments search filter
youtube-comment-picker | YouTube comment picker | Pick random winners from the comments of a video for a giveaway. | gift | random winner giveaway raffle contest
youtube-comment-downloader | YouTube comment downloader | Save up to 5,000 comments of a video as a CSV file. | download | export comments csv excel scraper
youtube-first-comment-finder | First YouTube comment finder | Find the oldest comments on a video. | clock | first comment oldest who
youtube-comment-mood-checker | YouTube comment mood checker | See how many comments are happy, plain or unhappy, with the most liked of each. | message | sentiment analysis positive negative
comment-spam-checker | Comment spam checker | Check comments for signs of spam, scams and insults before you approve them. | shieldCheck | moderation toxic spam filter`,
  "yt-words": `
youtube-keyword-tool | YouTube keyword tool | Find what people type into YouTube search, from A to Z or as questions. | search | keyword generator research autocomplete suggestions
youtube-tag-generator | YouTube tag generator | Get tags for a video from real searches, within the 500 character limit. | hash | tags generator video seo
youtube-rank-checker | YouTube rank checker | See where your video or channel comes in YouTube search for a keyword. | barChart | ranking position search tracker
youtube-keyword-competition-checker | YouTube keyword competition checker | See how hard a keyword is by looking at the videos that rank for it. | target | keyword difficulty analyzer competition analysis
youtube-niche-finder | YouTube niche finder | Split a wide topic into smaller niches that people really search for. | compass | niche ideas topic profitable
youtube-shorts-hashtag-generator | YouTube Shorts hashtag generator | Get hashtags that fit a Short, from real searches on its topic. | hash | shorts hashtags`,
  "yt-write": `
youtube-title-generator | YouTube title generator | Turn a topic into title ideas for five kinds of video. | penSquare | title ideas clickbait headline
youtube-title-checker | YouTube title checker | See where a title is cut off on each screen, and what to change. | check | title length preview characters
youtube-video-idea-generator | YouTube video idea generator | Get twenty video ideas for any topic. | lightbulb | content ideas what to make
youtube-channel-name-generator | YouTube channel name generator | Get channel names made from your own words and name. | sparkles | name ideas channel
youtube-username-generator | YouTube username generator | Get handles made from your name that follow YouTube's rules. | user | handle name ideas
youtube-channel-description-generator | YouTube channel description generator | Fill in a few facts and get a short, a friendly and a full channel description. | book | about section bio
youtube-shorts-title-generator | YouTube Shorts title generator | Get short titles that fit the Shorts feed. | zap | shorts title ideas
youtube-shorts-caption-generator | YouTube Shorts caption generator | Get captions with a clear next step for a Short. | quote | shorts captions
youtube-script-template | YouTube script template | Get a timed plan for a video, with the words to speak in each part. | list | script generator outline writing
youtube-transcript-formatter | YouTube transcript formatter | Turn a copied transcript, SRT or VTT into clean text and captions. | quote | subtitles transcript generator text srt
youtube-citation-generator | YouTube citation generator | Cite a video in APA, MLA, Chicago and Harvard style. | graduation | cite apa mla reference
youtube-video-share-post-maker | YouTube video to social post | Turn a video into a short post, a long post, a caption and an email. | share | tweet caption social media
youtube-content-calendar | YouTube content calendar | Plan upload days for weeks ahead and save them as CSV or a calendar file. | calendar | upload schedule planner`,
  "yt-pictures": `
youtube-thumbnail-tester | YouTube thumbnail tester | See a thumbnail and title on the home page, in search and beside a video. | eye | thumbnail preview check
youtube-thumbnail-analyzer | YouTube thumbnail analyzer | Check a thumbnail's size, brightness, contrast and detail. | gauge | thumbnail grader score check
youtube-image-resizer | YouTube image resizer | Resize a picture for a thumbnail, banner, profile, Short or end screen. | crop | thumbnail resizer banner size
youtube-banner-maker | YouTube banner maker | Make a channel banner with the part that every device shows marked. | image | channel art generator cover 2560 1440
youtube-logo-maker | YouTube logo maker | Make a round channel picture from letters, a symbol or a photo. | palette | profile picture generator pfp
youtube-milestone-maker | YouTube milestone maker | Make a picture to celebrate subscribers or views, in three sizes. | award | subscriber celebration graphic
youtube-comment-card-maker | YouTube comment card maker | Turn a viewer's comment into a picture to share. | quote | comment generator image screenshot
youtube-channel-preview-maker | YouTube channel preview maker | See your name, banner, picture and thumbnails together before you start a channel. | layers | channel mockup generator plan
youtube-subscribe-animation-maker | Subscribe animation maker | Make a subscribe button clip on a green screen for your videos. | play | subscribe button overlay green screen
youtube-full-size-image-finder | YouTube full size image finder | Get the largest size of a community post picture, profile picture or video still. | image | community post image downloader hd`,
  "yt-links": `
youtube-link-shortener | YouTube link shortener | Turn a long YouTube link into a short youtu.be one, with the start time. | external | url clean shorten
youtube-qr-code-generator | YouTube QR code generator | Make a QR code for a video, channel or playlist, with words under it. | grid | qr code video channel
youtube-video-share-links | YouTube share link maker | Get ready-made links to share a video on ten sites and by message. | share | backlink generator promote
link-in-bio-page-maker | Link in bio page maker | Make a one page site with your links and download it as one file. | globe | linktree links page builder`,
  "yt-watch": `
youtube-multi-view | YouTube multi view | Watch up to nine videos side by side and control them together. | grid | multiple videos sync viewsync
youtube-frame-by-frame | YouTube frame by frame | Step through a YouTube video one frame at a time, or in slow motion. | skipNext | frame advance slow motion
creative-commons-music-finder | Creative Commons music finder | Find music on YouTube that its owner lets others reuse with credit. | headphones | royalty music no copyright background`,
  "yt-money": `
youtube-shorts-earnings-calculator | YouTube Shorts earnings calculator | Estimate what your Shorts views may earn in a day, a month and a year. | dollar | shorts money revenue rpm`,
  clips: `
video-to-gif | Video to GIF converter | Turn part of a video file into an animated GIF. | image | mp4 to gif maker animated
video-trimmer | Video trimmer | Cut out one part of a video file and save it. | crop | clipper cut clip trim mp4
video-to-audio | Video to audio converter | Save the sound of a video file as a WAV file. | headphones | extract audio mp4 to wav sound`,
};
export const CREATOR_TOOLS = Object.entries(LIST).flatMap(([sub, text]) => text.trim().split("\n").map((l) => {
  const [id, name, about, icon, keywords] = l.split("|").map((x) => x.trim());
  return { id, cat: sub === "clips" ? "video" : "youtube", ...(sub === "clips" ? {} : { sub }), name, about, icon, tone: TONE[sub], keywords };
}));
