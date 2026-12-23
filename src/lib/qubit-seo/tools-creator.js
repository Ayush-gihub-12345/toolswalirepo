// Page text for the creator tools. Each entry: title | step | step | step, then two or more questions with answers ("Q? A").
const T = `
youtube-view-counter: YouTube view counter: current views of any video | Paste the video link. | Press Show the count. | Press it again for a newer number.
Why do views stop for a while? YouTube checks that views are real and updates the public number in steps, so it can stand still and then jump.
Is it the same number as on YouTube? Yes. It comes from YouTube and can be a few minutes behind the video page.
youtube-like-counter: YouTube like counter: likes on any video now | Paste the video link. | Press Show the count. | Press it again for a newer number.
Why does it show no likes? The channel can hide the like count. YouTube then gives no number.
Can I see dislikes too? YouTube hides them. The dislike viewer gives an estimate.
youtube-live-viewer-counter: YouTube live viewer counter: who is watching now | Paste the link of a live stream. | Press Show viewers. | Press again to refresh the number.
Why is the number hidden? A channel can turn off its public viewer count.
Does it work after the stream? No. YouTube gives the number only while the stream is live. You still see when it started and ended.
youtube-dislike-viewer: YouTube dislike viewer: estimated dislikes | Paste the video link. | Press Show dislikes. | Compare the likes with the estimate.
Is the number exact? No. YouTube stopped showing dislikes in 2021. The estimate comes from Return YouTube Dislike, which counts votes of people who use its extension.
Why does a new video show few dislikes? The estimate needs votes. New and small videos have too few to be close.
youtube-engagement-calculator: YouTube engagement rate calculator for any video | Paste the video link. | Press Work it out. | Read the rate and how it compares.
What is the formula? Likes plus comments, divided by views, times 100.
What is a good rate? Between 2% and 6% is usual. Small channels are often higher and very large ones lower.
youtube-virality-checker: YouTube virality checker: did this video go viral? | Paste the video link. | Press Check. | Compare its views with the channel's usual ones.
When is a video viral? Here, when it has 10 times the channel's average views, or 5 times its subscribers.
Why compare with the channel? A million views is normal for a huge channel and remarkable for a small one.
youtube-category-checker: YouTube category checker: find a video's category | Paste a video link or a channel. | Press Check the category. | Read the category and its number.
Can I change the category of my video? Yes. In YouTube Studio, open the video, choose Show more, and pick a category.
Does the category matter? A little. It helps YouTube group videos, but the title and the video itself matter far more.
youtube-video-seo-checker: YouTube video SEO checker: title, tags and more | Paste the video link. | Add your main keyword if you have one. | Fix what is marked in the list.
What does it check? Title length, description, tags, chapters, hashtags, thumbnail size, captions and language.
Will fixing these make me rank first? Not alone. How long people watch and whether they click count for more.
youtube-video-license-checker: YouTube video licence checker: can I reuse it? | Paste the video link. | Press Check. | Read the licence and the claim line.
What does Creative Commons mean? You may reuse the video, also in your own work, if you name the creator.
Can it tell me which song is claimed? No. YouTube shows only whether a partner has claimed content in the video.
youtube-video-visibility-checker: YouTube shadowban checker: is my video hidden? | Paste the video link. | Press Check. | Look at what is marked.
Is a shadowban real? YouTube says it does not hide videos in secret. Age limits, privacy settings and blocked countries do limit who sees them, and this page checks those.
Why does search not find my video? New videos can take some hours. A title that many videos share also makes one hard to find.
youtube-deleted-video-finder: Deleted YouTube video finder: recover the title | Paste the link of the missing video. | Press Look for copies. | Open a saved page to read its title and details.
Can I watch the deleted video? Seldom. The archive mostly keeps the page, not the video.
Where do I find the link? In your browser history, a playlist, a message or an old post.
youtube-chapter-extractor: YouTube chapter extractor: copy times and names | Paste the video link. | Press Get the chapters. | Copy them or save them as CSV.
Why are there no chapters? The tool reads the times in the description. Chapters that YouTube made by itself are not written there.
What makes chapters work? Three or more times, the first at 0:00, each at least 10 seconds long.
youtube-description-extractor: YouTube description extractor: copy the full text | Paste the video link. | Press Get the description. | Copy the text or download it.
Does it keep the line breaks? Yes. The text is the same as the creator wrote it.
Can I use someone's description? Use it to learn from. Copying it word for word is not allowed and does not help your video.
youtube-hashtag-extractor: YouTube hashtag extractor for any video | Paste the video link. | Press Get the hashtags. | Copy them all with one button.
How many hashtags show above a title? Up to three, taken from the description.
Can a video have too many? Yes. With more than 60, YouTube ignores all of them.
random-youtube-video: Random YouTube video generator by country | Pick a country and a kind. | Press Show a random video. | Press again for another one.
Where do the videos come from? From YouTube's own list of popular videos in the country you pick.
Is each video equally likely? Yes. One is drawn at random from the list.
youtube-subscriber-counter: YouTube subscriber counter: live sub count | Enter a channel link or @handle. | Press Show the count. | Press it again for a newer number.
Why is the number rounded? YouTube shows three figures to everyone above 1,000 subscribers, such as 12,300.
Can I see the exact count? Only the owner can, in YouTube Studio.
youtube-channel-audit: YouTube channel audit: what to fix first | Enter a channel link or @handle. | Press Check the channel. | Start with the red marks.
Which videos does it look at? The newest 50.
Can I check another channel? Yes, any public channel. It is a good way to compare with one you admire.
youtube-channel-tracker: YouTube channel tracker: follow growth by day | Enter a channel. | Press Save today's numbers. | Come back another day to see the change.
Why is there no past data on the first day? YouTube gives only the numbers of today. The history starts when you do.
Can I export it? Yes. Download the table as CSV.
youtube-monetization-checker: YouTube monetization checker: am I ready to earn? | Enter a channel link or @handle. | Press Check. | See which rules are met.
How many subscribers do I need? 500 for memberships and Super Thanks, and 1,000 for ads.
Can I see if another channel earns money? No. YouTube shows that only to the owner.
youtube-best-time-to-post: Best time to post on YouTube for your channel | Enter your channel. | Press Find the best time. | Read the best day and hour, in your time zone.
Is there one best time for everyone? No. It depends on where your viewers live and when they are awake.
How many videos does it need? At least 8 that are a few days old. More give a better answer.
youtube-channel-video-list: YouTube channel video list: export all videos to CSV | Enter a channel. | Choose how many videos. | Download the CSV or copy the links.
How many videos can I list? The newest 500.
What does the file hold? Title, date, length, views, likes and comments.
youtube-channel-search: YouTube channel search by topic, country and size | Type a topic or a name. | Pick a country and a size. | Open a channel or save the list.
Why are there at most 50 results? YouTube gives 50 for one search. Try other words to find more.
Does the country limit the channels? It shows what people there would see. It does not leave out channels from abroad.
youtube-similar-channel-finder: YouTube similar channel finder | Enter a channel you like. | Press Find similar channels. | Look at the ones closest in size first.
How does it decide? It searches for the channel's own keywords and puts results of a similar size first.
Why are some results off? Channels with no keywords are searched by name, which is less exact.
youtube-influencer-finder: YouTube influencer finder with contact emails | Type a topic. | Pick a country and a size. | Save the list as CSV.
How are creators ordered? By average views for their number of subscribers, so active audiences come first.
Why do some have no email? The creator did not write one in the description. Many keep it on the About page.
youtube-top-channels: Top YouTube channels by country right now | Pick a country. | Pick a kind if you like. | Press Show the channels.
Is this the list of the biggest channels in the world? No. It holds channels with a popular video today, ordered by subscribers.
How often does it change? YouTube refreshes its popular videos several times a day.
youtube-channel-keywords-extractor: YouTube channel keywords extractor | Enter a channel. | Press Get the keywords. | Copy them all.
What are channel keywords? Words the owner sets in Studio to describe the whole channel.
Where do I set mine? In YouTube Studio, under Settings, Channel, Basic info.
youtube-channel-contact-finder: YouTube email finder: contact a channel | Enter a channel. | Press Find links. | Copy the address or open the About page.
Does it find hidden emails? No. It shows only what the channel wrote in its public description.
What if there is none? Open the About page. Signed-in people can often view a business email there.
youtube-handle-checker: YouTube handle checker: is the name available? | Type one or more handles. | Press Check. | Pick one that no channel uses.
What may a handle hold? 3 to 30 letters or numbers, with dots, hyphens and underscores inside.
Does unused mean I can have it? Nearly always. YouTube can hold back a handle that was given up a short time ago.
youtube-rss-feed-generator: YouTube RSS feed generator for channels and playlists | Enter a channel or a playlist link. | Press Make the feed. | Paste the address into your feed reader.
Can I leave out Shorts? Yes. Use the address for long videos only.
How many videos are in a feed? The 15 newest.
youtube-playlist-length-calculator: YouTube playlist length calculator: total time | Paste the playlist link. | Press Add it up. | See the time at normal and faster speeds.
Does it work with private playlists? No. The playlist must be public or unlisted.
How many videos can it add up? The first 500.
youtube-comment-finder: YouTube comment finder: search comments on a video | Paste the video link. | Type a word or part of a name. | Press Find comments and open one on YouTube.
How many comments does it search? The first 1,000 that match.
Does it search replies? No, only the main comments.
youtube-comment-picker: YouTube comment picker: random giveaway winner | Paste the video link. | Set the number of winners and the rules. | Press Pick winners.
Is the pick fair? Yes. Every entry that fits your rules has the same chance.
Can one person enter more than once? Not with “One entry for each person” ticked.
youtube-comment-downloader: YouTube comment downloader: export to CSV | Paste the video link. | Choose how many and which first. | Press Get comments and download the CSV.
Can I open the file in Excel? Yes. It opens in Excel, Google Sheets and Numbers.
Are replies in the file? No. The file shows how many replies each comment has.
youtube-first-comment-finder: First YouTube comment finder: the oldest comments | Paste the video link. | Press Find the first comment. | Open it on YouTube.
Does it work on every video? It is exact for videos with up to 5,000 main comments. On larger ones it shows the oldest it could read.
What if the first comment was deleted? Then the oldest one that is still there comes first.
youtube-comment-mood-checker: YouTube comment sentiment checker | Paste the video link. | Press Check the mood. | Compare happy and unhappy comments.
How does it judge a comment? It counts common English words of praise and complaint.
Can it be wrong? Yes. Jokes and sarcasm fool it, so use it as a rough picture.
comment-spam-checker: Comment spam checker: scams, links and insults | Paste comments, one on each line. | Read why each one is marked. | Decide what to remove.
What does it look for? Links, phone numbers, get-rich promises, “sub for sub”, shouting and common insults.
Does it delete comments? No. It only marks them. You remove them on YouTube.
youtube-keyword-tool: YouTube keyword tool: what people search for | Type a keyword. | Choose letters or questions. | Copy the list or download it.
Where do the keywords come from? From YouTube's own search suggestions for the country you pick.
Does it show search volume? No. YouTube does not publish it.
youtube-tag-generator: YouTube tag generator from real searches | Type what the video is about. | Press Make tags. | Remove what does not fit and copy the rest.
How many tags can a video have? As many as fit in 500 characters.
Do tags still matter? Only a little. They help most with names people misspell.
youtube-rank-checker: YouTube rank checker: where does my video rank? | Type the search words. | Add your video link or channel name. | Press Check the place.
How far does it look? Through the first 50 results.
Why do I see another place on YouTube? YouTube fits results to each person. This is the order for someone not signed in.
youtube-keyword-competition-checker: YouTube keyword competition checker | Type a keyword. | Press Check the competition. | Look for a low score with a topic you know well.
How is the score made? From the usual views of the top videos, how many titles hold the keyword, and how new they are.
Is a hard keyword a bad idea? Not always. A more exact version of it is often easier.
youtube-niche-finder: YouTube niche finder: smaller topics people search | Type a wide topic. | Press Find niches. | Test the best ones for competition.
What is a niche? A small part of a topic with its own audience, such as “bread without yeast” in baking.
How are niches found? By grouping real YouTube searches that share a word.
youtube-shorts-hashtag-generator: YouTube Shorts hashtag generator | Type what the Short is about. | Press Make hashtags. | Copy three to five that fit.
Do I need #Shorts? No. YouTube knows a Short from its shape and length.
Where do I put them? In the title or the description.
youtube-title-generator: YouTube title generator: ideas for any topic | Type the topic. | Pick the kind of video. | Copy a title and make it your own.
Are the titles clickbait? They are patterns. Use one only if the video keeps its promise.
How long may a title be? 100 characters, but aim for under 70.
youtube-title-checker: YouTube title checker: length and cut-off preview | Type the title. | Add the keyword. | Change what is marked.
How many characters show in search? About 70 on a computer and 50 on a phone.
Should the keyword come first? Near the start is best, if the title still reads well.
youtube-video-idea-generator: YouTube video idea generator: twenty ideas a topic | Type your topic. | Read the list. | Copy the ideas or download them.
How do I choose one? Pick an idea you can film this week and that people search for.
Does the list change? The same topic gives the same list. Try a narrower topic for new ones.
youtube-channel-name-generator: YouTube channel name generator from your words | Type a word or two. | Add your name if you like. | Copy a name and check that it is not taken.
What makes a good name? It is short, easy to spell and tells what the channel is about.
Can I change it later? Yes, in YouTube Studio, up to twice in 14 days.
youtube-username-generator: YouTube username generator: handle ideas | Type your name or words. | Pick a handle. | Check it with the handle checker.
What is a handle? The name after the @ in your channel address. No two channels share one.
How long may it be? 3 to 30 characters.
youtube-channel-description-generator: YouTube channel description generator | Fill in the facts about your channel. | Pick one of three versions. | Copy it into YouTube Studio.
How long may it be? 1,000 characters. The first line matters most, as it shows in search.
What should it say? What the channel is about, who it is for and when new videos come.
youtube-shorts-title-generator: YouTube Shorts title generator | Type what the Short is about. | Read the titles. | Copy one that fits.
How long should a Shorts title be? About 40 characters, so it is not cut off in the feed.
Does a Short need a title? Yes. Search uses it, and it shows over the video.
youtube-shorts-caption-generator: YouTube Shorts caption generator | Type the topic. | Pick what people should do next. | Copy a caption and the hashtags.
Where does the caption go? In the title or description, or as text on the video.
How long should it be? One or two short lines.
youtube-script-template: YouTube script template with timing | Type the topic and length. | Pick the kind of video. | Download the plan or the script to fill in.
How many words is a 10 minute video? About 1,500 at a normal speaking pace of 150 words a minute.
Why start with a hook? Many people leave in the first 30 seconds. A hook tells them why to stay.
youtube-transcript-formatter: YouTube transcript formatter: clean text and SRT | Copy the transcript from YouTube. | Paste it here. | Copy the clean text or save captions.
Where is the transcript on YouTube? Press “more” under the video, then “Show transcript”.
Which files can I paste? SRT, VTT and the text you copy from YouTube.
youtube-citation-generator: YouTube citation generator: APA, MLA and more | Paste the video link. | Press Make citations. | Copy the style you need.
How do I cite one moment? Add its time in the text, such as (Smith, 2024, 2:15).
Who is the author? The person if you know them, else the channel that posted the video.
youtube-video-share-post-maker: YouTube video to social media post | Paste the video link. | Add a line of your own. | Copy the post you need.
Does the short post fit on X? Yes. It is kept within 280 characters.
Where do the words come from? From the video's own title, description and tags.
youtube-content-calendar: YouTube content calendar: plan your uploads | Pick the first day and the days to post. | Write your video ideas. | Download the plan as CSV or a calendar file.
How do I add it to Google Calendar? Open its settings, choose Import, and pick the calendar file.
How often should I post? As often as you can keep up. One good video a week beats a week of rushed ones.
youtube-thumbnail-tester: YouTube thumbnail tester: preview in every place | Add your thumbnail. | Type the title and channel name. | Look at each size, light and dark.
Why test it small? Most people see it on a phone, not much larger than a stamp.
What size should it be? 1280 × 720 px.
youtube-thumbnail-analyzer: YouTube thumbnail analyzer: contrast and clarity | Add your thumbnail. | Read the scores. | Fix what is marked.
What makes a thumbnail easy to read? Strong contrast, one subject and at most a few large words.
Does it say how many people will click? No. It checks the picture, not the idea behind it.
youtube-image-resizer: YouTube image resizer: thumbnail, banner, profile | Add a picture. | Pick the size. | Choose how it fits and download it.
What size is a YouTube banner? 2560 × 1440 px, with the main part in the middle 1546 × 423 px.
Will a small picture look good? Making a picture larger does not add detail. Start with the largest you have.
youtube-banner-maker: YouTube banner maker with safe area guide | Type the name and a line. | Pick letters, colours and a picture. | Keep the words inside the guide and download.
Why is only the middle safe? Phones and computers cut the banner. Only TVs show all of it.
How large may the file be? 6 MB. The download stays under that.
youtube-logo-maker: YouTube logo maker: channel profile picture | Type one or two letters. | Pick a shape, letters and colours. | Download the picture.
What size does YouTube want? 800 × 800 px, shown as a circle.
Can I use my photo? Yes. Add it as your picture, with or without letters.
youtube-milestone-maker: YouTube milestone maker: subscriber celebration | Enter a channel or type the number. | Pick colours and a size. | Download the picture.
Which sizes are there? Square, story and wide.
Can I use it for views? Yes. Change the words under the number.
youtube-comment-card-maker: YouTube comment card maker: comment to picture | Type the name and the comment. | Pick the look. | Download the card.
Does it look like YouTube? No. It is a card in its own style, so nobody takes it for a screenshot.
May I show people's names? Ask them first, or leave the name out.
youtube-channel-preview-maker: YouTube channel preview maker: plan the look | Type the name, handle and video titles. | Add a banner, a picture and thumbnails. | Download the preview.
What is it for? To see whether everything fits together before you open or change a channel.
Does it make a real channel? No. It draws a picture, marked as a preview.
youtube-subscribe-animation-maker: Subscribe button animation maker, green screen | Pick the words and colours. | Press Make the video. | Remove the green in your editor.
How long is the clip? Four seconds.
Which file do I get? MP4 or WebM, whichever your browser can record.
youtube-full-size-image-finder: YouTube full size image finder | Copy the address of the picture. | Paste it and press Find the largest size. | Open it and save it.
How do I copy the address? Right-click the picture and choose Copy image address.
May I reuse the picture? Not without asking. It belongs to its creator.
youtube-link-shortener: YouTube link shortener: youtu.be with start time | Paste the long link. | Keep or drop the start time. | Copy the short link.
Does the short link run out? No. youtu.be is YouTube's own address.
What is removed? Playlist places and tracking codes. The video stays the same.
youtube-qr-code-generator: YouTube QR code generator for videos and channels | Paste the link. | Add words and a colour. | Download the picture.
Will the code stop working? No. It holds the link itself, so it works as long as the video does.
How large should I print it? At least 2 cm wide, and larger for a poster.
youtube-video-share-links: YouTube share links for ten sites | Paste the video link. | Add a message. | Press a site to share it.
Do these links help my video? They bring people to it. Share it where the topic fits.
Why not a thousand backlinks? Made-up links bring no viewers and can count as spam.
link-in-bio-page-maker: Link in bio page maker: one file, your own site | Type your name and links. | Pick two colours. | Download the file and put it on a web host.
Where can I host it? Any web host works, as it is a single HTML file.
Can I change it later? Yes. Keep your list of links, change it here and upload the new file.
youtube-multi-view: YouTube multi view: watch videos side by side | Paste up to nine links. | Press Show the videos. | Play, pause and match them together.
Can I watch live streams? Yes, if the channel lets other sites show them.
Why does one not play? Its owner does not allow it on other sites.
youtube-frame-by-frame: YouTube frame by frame player with slow motion | Paste the video link. | Pause where you want. | Step forward or back one frame.
Is there a shortcut on YouTube? Yes. Pause and press the full stop or comma key.
Why does a step sometimes skip? YouTube's player moves by time. Set the right frames a second for the closest step.
creative-commons-music-finder: Creative Commons music finder on YouTube | Type a style or a mood. | Pick a length. | Open a track and note its creator.
May I use the music in my video? Yes with credit, if the person who uploaded it owns it. Check that first.
Where else can I look? In the YouTube Audio Library, inside YouTube Studio.
youtube-shorts-earnings-calculator: YouTube Shorts earnings calculator | Enter your monthly views. | Set the rate for 1,000 views. | Read the day, month and year.
How much do Shorts pay? Creators often report 1 to 7 US cents for 1,000 views.
Why is it less than for long videos? Ads play between Shorts, not on them, and the money is shared out by views.
youtube-bulk-video-stats: YouTube bulk video stats: up to 200 videos at once | Paste the video links, one on each line. | Press Get the numbers. | Sort the table or save it as CSV.
How many videos can I check at once? Up to 200. Links that appear twice are counted once.
Why is a video missing from the table? It is private, deleted or typed wrong. The page lists those links below the table.
youtube-upload-date-checker: YouTube upload date checker: exact day and time | Paste the video link. | Press Show the date. | Read the time in your zone and in UTC.
Why does YouTube show another day? YouTube shows the day in its own way for each viewer. Near midnight, the day differs between time zones.
What about a premiere or a video that was private? The date is the moment it became public.
youtube-live-stream-finder: YouTube live stream finder: what is live right now | Type a topic. | Choose the order. | Open a stream from the list.
Does it find every stream? No. YouTube returns up to 50 streams for a search, so use exact words for a wide topic.
Why is the number of viewers hidden? The channel can turn that number off.
youtube-channel-age-checker: YouTube channel age checker: when did it start? | Type the channel link or @handle. | Press Check the age. | Read its start date and averages.
Is the start date the date of the first video? No. It is the day the channel was made. The first video often came later.
What are the averages for? They show the pace over the channel's whole life. A newer channel with the same total has grown faster.
youtube-most-viewed-videos-finder: Most viewed videos of any YouTube channel | Type the channel link or @handle. | Choose all videos, long ones or Shorts. | Press Find the top videos.
Why are Shorts apart from long videos? A Short gets views in another way, so the two are hard to compare in one list.
How many videos does it show? The top 50, with views, likes, comments, length and date.
youtube-first-video-finder: First video of a YouTube channel: find the oldest | Type the channel link or @handle. | Press Find the first videos. | Open the oldest one from the list.
Is it really the first video? It is the oldest one still public. Many channels delete or hide their earliest videos.
Why does a large channel take longer? The page reads its videos from the newest back, or searches its first months when there are too many.
youtube-channel-video-search: Search inside a YouTube channel by word | Type the channel link or @handle. | Type the words to look for. | Press Search the channel.
Where does it look? In the titles and descriptions of the newest 1,000 videos. A video must hold every word you type.
Can it search what is said in a video? No. It reads only the title and the description.
youtube-shorts-vs-long-videos: Shorts or long videos: which works better? | Type the channel link or @handle. | Press Compare them. | Look at the views on a middle video.
Why use a middle video and not the average? One viral video can lift an average a lot. The middle one shows what usually happens.
Does it mean I should stop making the weaker kind? Not always. Shorts often bring new viewers, and long videos earn more watch time.
youtube-playlist-duplicate-finder: YouTube playlist duplicate finder: clean your list | Paste the playlist link. | Press Check the playlist. | Remove the extra copies on YouTube.
Can it remove them for me? No. It shows the place of each copy, so you can remove it on YouTube.
Why does it list videos with no title? They are private or deleted. YouTube gives only their ID.
youtube-top-commenters-finder: YouTube top commenters: who writes the most? | Paste the video link. | Press Find the top commenters. | Save the list as CSV if you need it.
Does it count replies? No. It counts comments, not the replies under them.
How many comments does it read? Up to 2,000 of the top comments of the video.
youtube-comment-question-finder: YouTube comment questions: what viewers ask | Paste the video link. | Press Find the questions. | Answer them, or make a video about them.
How does it know that a comment is a question? It looks for a question mark, or a short comment that starts with a word such as how or where.
Which questions should I answer first? The ones with the most likes and no reply. Many people wait for that answer.
youtube-comment-word-counter: YouTube comment word counter: words and emoji | Paste the video link. | Press Count the words. | Look for topics that come back often.
Why is a common word missing? Words such as the, this and just are left out, as they say little.
How are emoji counted? By the number of comments that hold them, so a row of ten hearts counts once.
youtube-competitor-tag-finder: YouTube competitor tags: what top videos use | Type your keyword. | Press Find their tags. | Copy the ones that fit your video.
Do tags help a video to rank? Only a little. YouTube says they help mostly with words that people misspell.
May I copy all of them? Use only tags that describe your video. Misleading tags are against YouTube's rules.
youtube-script-length-calculator: YouTube script length calculator: words to minutes | Paste your script. | Choose how fast you speak. | Add the seconds without speech.
How many words are in a minute? Most people say about 150 words a minute on video. Lively hosts reach 170 or more.
How do I split the script into parts? Leave an empty line between them. The table then shows when each part begins.
youtube-playlist-maker: YouTube playlist link maker: no account needed | Paste the video links, one on each line. | Copy the link. | Open it or send it to someone.
How long does the link work? As long as the videos are online. YouTube makes the list again each time the link is opened.
How many videos can it hold? Up to 50. Use a playlist in your account for more.
youtube-loop-player: YouTube loop player: repeat a video or a part | Paste the video link. | Set where to start and where to go back. | Choose the speed and press play.
How do I repeat one line of a song? Play the video, press Now beside Start at when it begins, and Now beside Go back at when it ends.
Why does a video not play here? Its owner does not allow it on other sites. It then plays only on YouTube.
youtube-playlist-shuffler: YouTube playlist shuffler: a truly mixed order | Paste the playlist link. | Press Shuffle it. | Use Next, or pick a video from the list.
How is this different from shuffle on YouTube? YouTube often plays the same few videos of a long list. This mixes the whole list, up to 500 videos.
Can I use my private playlist? No. Set it to unlisted or public first.
youtube-thumbnail-maker: YouTube thumbnail maker: words, picture, done | Type a few words. | Add a picture and choose the colours. | Download the JPG.
What size is the picture? It is 1280 by 720 pixels and under 2 MB, which is what YouTube asks for.
How many words should a thumbnail have? Three to five. Many people see it on a phone, where small letters cannot be read.
youtube-end-screen-maker: YouTube end screen maker: videos and subscribe | Choose what the screen shows. | Set the words, colours and background. | Download it and put it at the end of your video.
How long can an end screen be? From 5 to 20 seconds, and the video must be at least 25 seconds long.
How do the frames become real videos? In YouTube Studio, open the video, choose End screen, and place each part on top of its frame.
youtube-shorts-safe-zone-checker: YouTube Shorts safe zone: what gets covered? | Add a frame or cover of your Short. | Look at the red parts. | Move words and faces into the green frame.
What size should a Short be? 1080 by 1920 pixels, which is 9 by 16.
Why does the green part look small? The app puts the title, sound and buttons on top of the video. Phones differ, so the frame leaves some room.
youtube-sponsorship-rate-calculator: YouTube sponsorship rate calculator: what to ask | Type your usual views and engagement. | Choose your topic and the kind of deal. | Use the range when you talk to a brand.
Should I count subscribers or views? Views. Brands pay for the people who will see the video.
Why does my topic change the price? Some buyers earn more from each new customer. Money and software brands often pay more than game brands.
youtube-super-chat-calculator: Super Chat calculator: what do you really keep? | Type what viewers send. | Add your members and the price. | Read what is left for you.
What part does YouTube take? YouTube keeps 30% after taxes and app store fees, and you keep 70%.
Why does an iPhone matter? Purchases inside an iPhone app carry a store fee, so less is left to share.
youtube-subscriber-goal-calculator: YouTube subscriber goal calculator: when will you get there? | Type your subscribers and your goal. | Type how many you gained in 30 days. | Read the day you may reach it.
What growth should I use? Compare the last two months in YouTube Studio. If both are alike, use 0.
Is the day exact? No. One strong video can bring it closer, and a quiet month moves it back.
youtube-watch-hours-calculator: YouTube 4,000 watch hours calculator: how far to go? | Type your views and the minutes watched. | Add the hours you have. | Read the months and views that are left.
Do Shorts count? Views in the Shorts feed do not count. Shorts have their own goal of 10 million views in 90 days.
Which hours count? Public hours from the last 12 months. Private, unlisted and deleted videos are left out.
youtube-upload-settings-calculator: YouTube upload settings: bitrate, size and time | Choose the picture size and frames a second. | Type the length and your upload speed. | Use the bitrate when you export.
Does a higher bitrate look better? A little at most. YouTube makes its own copies, so going far above the advice only makes the file larger.
Should I upload in 4K if I film in 1080p? It can look slightly sharper, because YouTube gives 4K uploads better copies. The file is four times as large.
video-to-gif: Video to GIF converter: MP4 to animated GIF | Drop a video. | Pick the part, width and frames a second. | Press Make the GIF.
How long can the GIF be? Up to 30 seconds. Under 6 works best.
How do I make the file smaller? Pick a smaller width, fewer frames a second or a shorter part.
video-trimmer: Video trimmer: cut one part out of a video | Drop a video. | Set the start and end. | Press Save this part.
Why does it take as long as the clip? The part is played and recorded at normal speed.
Which file do I get? MP4 where the browser can record it, otherwise WebM.
video-to-audio: Video to audio converter: save the sound as WAV | Drop a video. | Set the start and end, or keep it all. | Press Save the sound.
Why WAV? It keeps the full quality and opens in every audio program.
Can I get the sound of a YouTube video? Only of your own file. In YouTube Studio you can download your own videos.`;
export const CREATOR_SEO = {};
let now = null;
for (const line of T.trim().split("\n")) {
  const m = /^([a-z0-9-]+): (.+)$/.exec(line);
  if (m && m[2].includes(" | ")) { const [title, ...steps] = m[2].split(" | "); now = CREATOR_SEO[m[1]] = { title, steps, faq: [] }; }
  else { const at = line.indexOf("? ") + 1; now.faq.push([line.slice(0, at), line.slice(at + 1)]); }
}
