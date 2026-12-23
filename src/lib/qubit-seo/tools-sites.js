// Page text for the web tools in lib/qubit-tools-web.js, and the headings of their categories. Each entry:
// title | step | step | step, then two or more questions with answers.
const T = `
wikipedia-backlink-finder: Wikipedia backlink finder: articles that link to a site | Type a website. | Choose the language of Wikipedia. | Read the list of articles and the pages they link to.
Do links from Wikipedia help my ranking? Not directly, because they are marked nofollow. They bring readers, and writers who look for a source.
Can I add my own link? Wikipedia removes links that people add for their own site. Publish something worth citing, and let others add it.
hacker-news-mention-finder: Hacker News mention finder: posts that link to a site | Type a website. | Press the button. | Open the posts and read what people said.
Does it find comments too? No. It lists posts whose main link goes to the website.
Why is a post missing? Up to 200 posts are listed, the best match first, so a very popular site has more than you see.
stack-overflow-link-finder: Stack Overflow link finder: answers that point to your site | Type a website. | Choose Stack Overflow or one of its sister sites. | Open the questions and answers in the list.
What can I do with the list? Look for answers that point to an old page of yours, and suggest an edit with the new address.
Are these links followed? No, they are marked nofollow. They still bring developers who have a real question.
backlink-gap-finder: Backlink gap finder: sites that link to others but not to you | Paste the websites that link to you. | Paste those that link to one or two competitors. | Start with the websites that link to both.
Where do I get these lists? Your own are in Google Search Console under Links. For competitors you need an export from a link tool.
Why start with sites that link to both? A site that links to two of your competitors writes about your subject, so your chance is better.
backlink-list-analyzer: Backlink list analyzer: from links to websites | Paste the pages that link to you. | Press the button. | See how many different websites they come from.
Why do websites matter more than links? A hundred links from one site count for much less than one link each from a hundred sites.
How do I export my links? In Google Search Console open Links, then Export external links.
backlink-status-checker: Backlink status checker: is the link still there? | Type your website. | Paste the pages that should link to you. | See which links are live, changed or gone.
What should I do when a link is gone? Look at the page first. If it was rewritten, a short and friendly note to the author often brings it back.
Why could a page not be opened? Some sites block automatic visits. Open those pages yourself.
nofollow-link-checker: Nofollow link checker: which links are followed? | Paste the address of a page. | Press the button. | See the kind of every link to another site.
What does nofollow mean? It tells search engines that the page does not vouch for the link.
When should I use sponsored? For links that were paid for or given in return for something. Google asks for it.
anchor-text-analyzer: Anchor text analyzer: the words of your links | Paste the address of a page. | Choose all links, or only those inside or outside the site. | Look for links that say nothing.
What is anchor text? It is the text of a link that people click. It tells readers and search engines what comes next.
What is wrong with “click here”? People who use a screen reader often hear only the links, and ten times “click here” tells them nothing.
internal-link-finder: Internal link finder: places for a new link | Type the words you want to link. | Enter the page they should lead to. | Paste your other pages and see where the words are used.
How many internal links should a page have? There is no fixed number. Add one wherever it helps the reader to go on.
Why do internal links matter? They help search engines find a page and show which of your pages matter most.
disavow-file-generator: Disavow file generator for Google | Paste the bad links or websites. | Choose whole websites or single pages. | Download the file and upload it in Google’s disavow tool.
Do I need to disavow spam links? Usually not. Google ignores most of them by itself.
Should I choose the page or the website? The website. Spam sites tend to link from many pages, and new ones keep appearing.
link-outreach-email-generator: Link outreach email: ask for a link politely | Choose why you write. | Fill in the page and your name. | Change a sentence so it sounds like you, then send it.
How long should the email be? Short. Say what you noticed, what you suggest and why it helps their readers.
Should I send a reminder? One, after about a week. After that, leave it.
website-popularity-checker: Website popularity checker: rank in the world | Type a website. | Press the button. | Read its place and how it moved in the last month.
Where does the rank come from? From the Tranco list, which researchers build every day out of several public lists.
Does it tell how many visitors a site has? No. Only the owner knows that. The rank shows how sites compare.
website-rank-comparison: Website rank comparison for up to six sites | Type the websites, one on each line. | Press the button. | See which one is visited most.
Can I compare small websites? Only those among the first million have a rank. The others are shown as not in the list.
Is a rank the same as a Google position? No. It shows how much a site is used as a whole, not where it stands for a search.
domain-age-checker: Domain age checker: how old is a website? | Type a domain. | Press the button. | Read when it was registered and first saved in the archive.
Does an old domain rank better? Google says that age by itself does not matter. Old sites often have more links and content.
Why does the archive show an older date? The name may have lapsed and been registered again by someone else.
domain-expiry-checker: Domain expiry checker: when does a domain run out? | Type up to ten domains. | Press the button. | See the dates, the nearest one first.
What happens when a domain expires? The site and mail stop. For a few weeks the owner can usually still renew, often at a higher price.
Why is there no date for my domain? Some country endings do not share it. Your registrar shows it in your account.
whois-lookup: WHOIS lookup: registrar, dates and name servers | Type a domain. | Press the button. | Read who registered it for whom and what its state means.
Can I see who owns a domain? Rarely. Most registries hide names since 2018. The registrar can pass on a message.
What is RDAP? It is the newer system that took over from WHOIS. It gives the same facts in a cleaner form.
domain-availability-checker: Domain availability checker for twelve endings | Type a name without its ending. | Press the button. | See which endings look open.
Can I be sure that a name is open? Only a registrar can say for certain. Some names are kept back or cost more.
Which ending should I choose? People remember .com best. An ending of your country is a good choice for a local business.
website-history-viewer: Website history viewer: old versions year by year | Type a website. | Press the button. | Open the copy of any year.
Where do the copies come from? From the Wayback Machine of the Internet Archive, which has saved pages since 1996.
Why does an old page look broken? Pictures or styles were not always saved with it.
competitor-topic-finder: Competitor topic finder: what does a site write about? | Type a website or its sitemap. | Press the button. | See the topics with the most pages.
How does it know the topics? It reads the words in the page addresses of the sitemap, and counts how many pages share them.
What if a site has no sitemap? Then there is nothing to read. Try the address of the sitemap if you know it.
competitor-content-gap-finder: Content gap finder: topics a competitor has | Enter your website. | Enter the other website. | Read the topics that only they have.
Should I write about all of them? No. Choose those your visitors would ask about, and where you know something others do not.
Why is a topic listed that I do cover? You may use another word for it in your addresses.
new-page-finder: New page finder: what did a website change lately? | Type a website or its sitemap. | Press the button. | Read the newest pages first.
Where do the dates come from? From the sitemap of the website. Some sites change all dates at once, which makes them useless.
What can I learn from it? You see what a competitor works on now, and how often they publish.
lost-page-finder: Lost page finder: old addresses that no longer work | Type your website. | Wait while old addresses are checked. | Redirect the lost pages to the best new ones.
Why do lost pages matter? Other sites may still link to them, and those visitors now land on an error.
Where should I redirect them? To the page that answers the same question. Sending everything to the home page does not help.
striking-distance-keyword-finder: Striking distance keywords: close to the top | Copy the rows of the Queries table in Search Console. | Paste them. | Work on the keywords with the most clicks to win.
What is striking distance? It is a position just below the top results, often 5 to 20, where a better page can bring many more clicks.
What should I improve first? Answer the search more fully, add links from your other pages, and make the title fit the search.
low-click-keyword-finder: Low click rate keywords: seen but not clicked | Copy the rows of the Queries table in Search Console. | Paste them. | Rewrite the titles of the pages at the top of the list.
What is a normal click rate? About 28% at position 1, 11% at position 3 and 2 to 3% at position 10. It differs a lot by search.
How do I get more clicks? Say in the title what the searcher wants, and what is special about your page.
keyword-cannibalization-checker: Keyword cannibalization checker: do your pages compete? | Copy keyword, page, clicks and position. | Paste the rows. | See which keywords have two pages or more.
Is it always bad? No. Two pages for one keyword are fine when they answer different questions.
How do I fix it? Join the two pages and redirect the weaker one, or give each its own subject.
rank-change-checker: Rank change checker: compare two lists of positions | Paste the old positions. | Paste the new ones. | See what went up, down, came or went.
How often should I compare? Once a week or month. Positions move a little every day without any reason.
What does New mean? The keyword was not in the first list, so there is nothing to compare it with.
share-of-voice-calculator: Share of voice calculator for search | Paste keywords with searches and both positions. | Press the button. | See your share and where you lose the most.
What is share of voice? It is the part of all possible clicks for your keywords that goes to you.
What if a site does not rank? Enter 0 as its position. It then gets no clicks for that keyword.
branded-keyword-splitter: Branded and non-branded searches, split | Type your brand names. | Paste the rows from Search Console. | Compare the two groups.
Why split them? People who search your name know you already. The other searches show whether new people find you.
Which spellings should I add? Your name with and without spaces, and the mistakes people often make.
app-store-rank-checker: App Store rank checker: where does an app stand? | Type the words people search. | Add the name of your app and a country. | Read its place among the first 100.
Is this the exact order on a phone? No. It is Apple’s public search. A phone can show ads and another order.
Does it work for Google Play? No, only for the App Store of Apple.
topic-trend-checker: Topic trend checker: does interest grow or fall? | Type a topic. | Choose a language. | Read the visits month by month.
Are these Google searches? No. They are visits to the Wikipedia article, which rise and fall in much the same way.
Why does it show another article? It takes the best match on Wikipedia. Type the topic more exactly to change it.
topic-trend-comparison: Topic trend comparison: which topic is read more? | Type up to six topics. | Choose a language. | Compare the visits of the last year.
What can I use it for? Choose which article to write first, or which product to put on your home page.
Why is a topic not found? Wikipedia has no article by that name. Try a more general word.
topic-season-finder: Topic season finder: when to publish | Type a topic. | Press the button. | Read the busiest month and when to have your page ready.
How early should I publish? About two months before the peak, so that search engines find the page in time.
How many years does it use? Up to four. It takes the middle value of each month, so one odd year does not change it.
trending-topics-finder: Trending topics: the most read of yesterday | Choose a language. | Press the button. | Look for topics that fit your readers.
How new is the list? It covers yesterday, or the day before when the numbers are late.
Should I write about a trend? Only when it fits your subject. Most trends are over within days.
page-weight-checker: Page weight checker: what makes a page heavy? | Paste the address of a page. | Press the button. | Look at the biggest files first.
What is a good weight? Under 1 MB is good, and under 2 MB is about usual. Pictures and scripts take the most.
Why are some files not counted? Their server does not tell the size, or a script loads them later.
render-blocking-checker: Render blocking checker: files that hold a page back | Paste the address of a page. | Press the button. | Add defer to the scripts in the list.
What does render blocking mean? The browser waits for the file before it shows anything.
Is defer safe? Usually. Test the page afterwards, because some old scripts must run early.
image-format-checker: Website image checker: big and old pictures | Paste the address of a page. | Press the button. | Change the biggest pictures first.
Which format is best? WebP or AVIF for photos, SVG for logos and simple drawings.
How big may a picture be? Try to stay under 200 KB, also for a big photo at the top of a page.
cache-header-checker: Cache header checker: how long are files kept? | Paste the address of a page. | Press the button. | Look at the files that are kept only a short time.
Why does it matter? On the second visit the browser uses its own copy, so the page opens much faster.
How long should files be kept? A year, when the name of the file changes with each version. Otherwise about a week.
cache-control-header-generator: Cache-Control header generator | Choose what the file is. | Copy the header, or the line for Nginx or Apache. | Test the file with the cache header checker.
What does immutable mean? It tells the browser that this file will never change, so it does not have to ask.
What is the difference between no-cache and no-store? With no-cache the browser keeps a copy but asks first. With no-store it keeps nothing.
responsive-image-code-generator: Responsive image code: srcset and sizes | Enter the address of your picture, with {w} for the width. | List the widths you have. | Copy the tag into your page.
What does srcset do? It lists the same picture in several widths, and the browser loads the one that fits.
Which widths should I make? 480, 800 and 1200 pixels cover most pages. Add 1600 for a picture over the full width.
resource-hints-generator: Preload and preconnect tag generator | Paste the files or websites. | Press the button. | Put the tags at the top of the head.
What is the difference? Preload fetches a file at once. Preconnect only opens the line to another website.
How many should I use? Two to four. More of them compete with each other and slow the page down.
website-security-grade-checker: Website security grade: A+ to F | Type a website. | Press the button. | Open the full report to see each test.
Who gives the grade? The Observatory of Mozilla, the makers of Firefox.
Does a bad grade mean that a site is hacked? No. It means that some protections for visitors are not switched on.
mixed-content-checker: Mixed content checker: parts without https | Paste the address of a page. | Press the button. | Change http to https in the addresses listed.
What is mixed content? It is a page with https that loads a picture, style or script without it.
What do browsers do with it? They block scripts and styles, and try to load pictures with https instead.
hsts-preload-checker: HSTS preload checker: always open with https | Type a website. | Press the button. | See whether it is in the list and what is missing.
What is the preload list? It is a list inside browsers of websites that are only opened with https.
Should I join? Only when every subdomain works with https. Leaving the list takes months.
security-headers-generator: Security headers generator for Nginx and Apache | Choose Nginx, Apache or a file. | Tick the protections you want. | Copy the lines and test your site.
Can these headers break my site? The one against frames can, if other sites show your pages. The rest are safe for most sites.
What about a content security policy? It depends on every script you use, so it cannot be written without knowing your site.
mobile-friendly-checker: Mobile friendly checker for any page | Paste the address of a page. | Press the button. | Fix the points in red first.
Does Google care about phones? Yes. It reads the phone version of your pages to rank them.
What is the viewport tag? It tells a phone to use its own width, instead of shrinking a page made for a computer.
website-accessibility-checker: Website accessibility checker: labels, names, alt text | Paste the address of a page. | Press the button. | Fix the points in red, then look at the rest.
Does a clean list mean that my site is accessible? No. A tool finds only a part of the faults. Try the page with the keyboard as well.
Why does it matter? About one in six people live with a disability, and many countries require it by law.
content-brief-generator: Content brief generator with real questions | Type a keyword. | Press the button. | Fill in who the reader is and what only you can say.
Where do the questions come from? From the suggestions Google and DuckDuckGo show while people type.
What belongs in a brief? The reader, the question to answer, the main points and what makes your text different.
content-calendar-generator: Content calendar generator: a date for every topic | Paste your topics. | Choose the first day and the days of the week. | Download the calendar.
How often should I publish? As often as you can keep up with good work. Once a week for a year beats daily for a month.
Can I open it in a spreadsheet? Yes. The download is a CSV file that Excel and Google Sheets open.
headline-checker: Headline checker: length and form | Paste your headlines, one on each line. | Press the button. | Compare the tips and pick the best.
How long should a headline be? Up to about 60 letters, so Google can show all of it.
Do numbers help? Often, because they tell the reader what to expect. Use one only when it is true.
table-of-contents-generator: Table of contents generator for HTML and Markdown | Paste your article. | Choose which headings to list. | Copy the list to the top of the page.
Why add a table of contents? Readers jump to the part they need, and Google can show links to the parts.
Do my headings need ids? Yes. The tool shows which id belongs to each heading.
content-decay-finder: Content decay finder: pages that lose visitors | Copy page, clicks before and clicks now. | Paste the rows. | Update the pages at the top.
Which periods should I compare? The same months of this year and last year.
How do I update a page? Correct what is out of date, answer new questions, and remove what nobody needs.
content-freshness-checker: Content freshness checker: when was a page changed? | Paste up to 15 pages. | Press the button. | See the oldest first.
Why does a page have no date? It does not tell one in its code. Look for a date in the text.
Do fresh pages rank better? For news and prices, yes. For things that do not change, a good old page is fine.
content-length-comparison: Content length comparison: words, headings and pictures | Paste up to ten pages. | Press the button. | Compare your page with the average.
How long should an article be? Long enough to answer the question. Google has no number of words it wants.
Why is the number higher than in my editor? Words in the menu and footer are counted too.
content-cost-calculator: Content cost calculator: when does an article pay? | Enter the hours and costs. | Enter the visits and what a visit is worth. | Read the cost and the months until it pays.
How do I know what a visit is worth? Divide the income from your site by its visits over the same time.
Should I count my own hours? Yes. Use what you could earn in that hour.
responsive-search-ad-checker: Responsive search ad checker for Google Ads | Paste your headlines and descriptions. | Press the button. | Fix what is too long or repeated.
How long may the texts be? 30 letters for a headline and 90 for a description.
How many should I write? 8 to 15 headlines and 4 descriptions, each saying something different.
ad-text-length-checker: Ad text length checker for five ad platforms | Paste your ad text. | Read where it fits. | Put the main point into the part people see at once.
What is the limit for Facebook ads? The main text can be long, but only about 125 letters show before “See more”.
Do spaces count? Yes. Every space and sign counts as a letter.
keyword-match-type-tool: Keyword match type tool: broad, phrase, exact | Paste your keywords. | Choose the match types. | Copy them into Google Ads.
Which match type should I start with? Exact and phrase keep the cost under control. Broad needs good conversion data first.
What do the signs mean? Quotes mean phrase match, square brackets mean exact match and no sign means broad.
negative-keyword-list-generator: Negative keyword list generator | Paste your keywords. | Tick the kinds of people you do not want. | Copy the list into Google Ads.
What are negative keywords? They are words that stop your ad from showing for a search.
Can they do harm? Yes, when they block people who would buy. Read the list first.
search-term-report-analyzer: Search term report analyzer: words that waste money | Copy term, clicks, cost and conversions from the report. | Paste the rows. | Look at the words without a conversion.
Where is the report? In Google Ads under Insights and reports, then Search terms.
When should I block a word? When it had enough clicks to bring a sale by now, and did not.
display-ad-size-guide: Display ad sizes for Google Ads | Choose a screen. | Read the sizes. | Make the four most used ones first.
Which sizes are used most? 300 × 250, 728 × 90, 300 × 600 and 320 × 50.
How big may the file be? Google Ads takes picture ads up to 150 KB.
break-even-roas-calculator: Break-even ROAS calculator | Enter your price and costs. | Read the break-even number. | Set your target above it.
What does a ROAS of 3 mean? You get 3 in sales for each 1 you spend on ads.
Why is my break-even so high? The less you keep from each order, the more an ad has to bring in.
max-cpc-calculator: Max CPC calculator: the most a click may cost | Enter the profit from a sale. | Enter how many visitors buy. | Use the result as your highest bid.
What if clicks cost more than this? Raise the share of visitors who buy, sell more per order, or choose cheaper keywords.
How do I find my conversion rate? Divide the sales from ads by the clicks from ads.
ad-budget-planner: Ad budget planner: from sales to budget | Enter the sales you want. | Enter the cost of a click and how many visitors buy. | Read the budget for a day and a month.
How do I know the cost of a click before I start? The Keyword Planner in Google Ads shows a range for your keywords.
Why does Google spend more on some days? It may spend up to twice the daily budget on a busy day, and less on others.
ad-spend-pacing-calculator: Ad spend pacing: will the budget last? | Enter the budget and what you spent. | Enter the days that are gone. | Set the daily budget to the number shown.
How often should I check? Once a week, and more often near the end of the month.
Is it bad to spend less than planned? It means you may miss sales. Look for ads that do not show or bids that are too low.
local-keyword-generator: Local keyword generator: services and towns | Type your services. | Type your towns. | Copy the keywords.
Should I use “near me” in my text? No. Google uses the place of the searcher. Name your town instead.
How many towns should I add? Those you really serve, and where people would come to you.
opening-hours-schema-generator: Opening hours schema generator | Enter your business details. | Type the hours, such as Mon-Fri 9:00-17:00. | Paste the code into your page.
Can I add a lunch break? Yes. Write both times on one line: Mon 9:00-12:00 13:00-17:00.
Does this change my hours on Google Maps? No. Change those in your Google Business Profile, and keep both the same.
google-maps-link-generator: Google Maps link generator: place and directions | Type the name and address. | Choose how people travel. | Copy the link or the buttons.
Will the link open the app? Yes, on phones that have Google Maps. Others open it in the browser.
Why add the name and not only the address? The link then opens your business with its hours and reviews.
service-area-page-planner: Service area page planner: one page for each town | Type your services. | Type the towns. | Download the plan with addresses and titles.
Are pages for each town allowed? Yes, when each has something real to say about that town.
What can I write on them? Jobs you did there, photos, prices, travel times and reviews from people who live there.
nap-consistency-checker: NAP consistency checker: name, address, phone | Type your name, phone and street. | Paste the pages that show them. | Correct the pages that differ.
What does NAP mean? Name, address and phone number of a business.
Which pages should I check? Your own site, directories, and sites of your town or trade.
review-goal-calculator: Review goal calculator: how many five stars? | Enter your average and the number of reviews. | Choose the stars you want. | Read how many you need.
Why does it take so many? Each new review counts for less when you have many already.
Does a bad review hurt much? With few reviews, yes. The table shows how it fades when you have more.
review-request-message-generator: Review request message generator | Type your business name and review link. | Add the customer’s name and what they bought. | Copy the text, email or card.
When should I ask? Soon after they got what they paid for, while they still remember it.
May I give a discount for a review? No. Google and most countries do not allow it.
business-description-checker: Google Business Profile description checker | Paste your description. | Press the button. | Fix the points in red.
How long may it be? 750 letters. The first 250 matter most, because people see them first.
What should I write? What you do, where you are, how long you have done it and what makes you different.
x-character-counter: X (Twitter) character counter: the real count | Type or paste your post. | Read how many letters are left. | Shorten it, or make a thread.
How does X count a link? As 23 letters, no matter how long it is.
How are emoji counted? As two letters each, even those that join several signs.
x-thread-maker: Thread maker for X, Bluesky and Threads | Paste your text. | Choose where you post. | Copy the posts one by one.
Where does it cut the text? At the end of a sentence. It cuts between words only when a sentence is too long.
Can I leave out the numbers? Yes. Untick the box, and each post has a little more room.
social-post-length-checker: Social post length checker for nine networks | Paste your post. | Read where it fits. | Move the main point to the start.
Which network allows the longest post? Facebook, with over 63,000 letters. Nobody reads that many.
How long should a post be? Say one thing. On most networks only the first line or two show at once.
hashtag-list-cleaner: Hashtag list cleaner: tidy and ready to paste | Paste hashtags or words. | Choose how many to keep. | Copy the clean list.
How many hashtags should I use? A few that fit well. Instagram itself advises three to five.
Do capitals matter? Not for finding posts. They help screen readers read tags of several words, such as #HomeBaking.
social-media-calendar-generator: Social media calendar generator | Paste your ideas. | List your networks and choose the days. | Download the calendar.
Should I post the same thing everywhere? The idea can be the same. Change the text and the picture to fit each network.
Which day is best? It depends on your followers. Each network shows when they are online.
social-media-image-size-guide: Social media image sizes for eight networks | Choose a network. | Read the sizes. | Make your picture in that size.
Which size works almost everywhere? 1080 × 1350 pixels for posts and 1080 × 1920 for stories and short videos.
What size is a link preview? 1200 × 630 pixels, for Facebook, X, LinkedIn and WhatsApp.
social-share-link-generator: Social share link generator: links and buttons | Paste the address of your page. | Add a text if you like. | Copy the links or the HTML.
Do these slow my page down? No. They are plain links, without scripts from the networks.
Why does Facebook not show my text? It takes the title and picture from the page. Set them with Open Graph tags.
follower-growth-calculator: Follower growth calculator | Enter your followers then and now. | Enter the days between. | Read your growth and the days to your goal.
What is good growth? For a small account 2 to 5% in a month is healthy. Large accounts grow more slowly.
Why are there two answers for the goal? One keeps the percent the same, the other the number a day. The truth is often between them.
cost-per-engagement-calculator: Cost per engagement calculator | Enter the cost. | Enter likes, comments, shares and saves. | Compare the result with other posts.
What counts as an engagement? A like, comment, share or save. Views are not counted.
Is a low cost always good? No. A comment from a buyer is worth more than a hundred likes from people who scroll by.
spf-record-checker: SPF record checker with lookup count | Type a domain. | Press the button. | Fix the points in red.
What is SPF? It is a record that lists the servers that may send mail for your domain.
Why only ten lookups? Mail servers stop after ten, and then the check fails.
dkim-checker: DKIM checker: find the key of a domain | Type a domain. | Add the selector if you know it. | See whether there is a key and how long it is.
What is DKIM? It is a signature on every mail, which shows that nobody changed it on the way.
Where do I find the selector? Open a mail you sent, view its source, and look for s= in the DKIM-Signature line.
dmarc-checker: DMARC checker: what does the record say? | Type a domain. | Press the button. | Read the rule and where the reports go.
What does DMARC do? It tells mail servers what to do with mail that uses your name but fails the checks.
Do I need it? Google and Yahoo ask for it when you send more than 5,000 mails a day. It is wise for everyone.
spf-record-generator: SPF record generator | Tick the services that send your mail. | Add the addresses of other servers. | Copy the record into your DNS settings.
What is the difference between ~all and -all? With ~all other mail is marked as suspect. With -all it is refused.
Can I have two SPF records? No. Join them into one, or both are ignored.
dmarc-record-generator: DMARC record generator | Choose what happens to failing mail. | Add an address for the reports. | Copy the record into your DNS settings.
Which rule should I start with? Start with none, read the reports for a few weeks, and then become stricter.
Where does the record go? Into a TXT record with the name _dmarc.
mail-provider-checker: Mail provider checker: who handles the mail? | Type a domain or an email address. | Press the button. | Read the provider and its servers.
What is an MX record? It tells other mail servers where to deliver mail for a domain.
Can the answer be wrong? A spam filter can stand in front of the real mailbox, and then you see the filter.
email-subject-line-checker: Email subject line checker | Paste your subject lines. | Press the button. | Compare the tips and how they look on a phone.
How long should a subject be? About 40 letters, so that a phone shows all of it.
Do some words send a mail to spam? Not alone. Mail services look at the sender and at what readers do.
email-signature-generator: Email signature generator for Gmail and Outlook | Fill in your details. | Choose a colour. | Copy the preview into your mail settings.
Why is there no picture? Many mail programs block pictures. Text always shows.
What belongs in a signature? Your name, job, company and one or two ways to reach you.
mailto-link-generator: Mailto link generator with subject and message | Enter the address. | Add a subject and a message. | Copy the link or the HTML.
What happens when someone clicks it? Their mail program opens with everything filled in.
Will spammers find my address? They can. Use an address made for the website, or a contact form.
email-list-cleaner: Email list cleaner: addresses without repeats | Paste any text with addresses. | Press the button. | Look at the ones that seem misspelled, then copy the list.
Does it check whether a mailbox exists? No. It checks only how the address is written.
Should I remove addresses such as info@? For newsletters, yes. Nobody in particular signed up with them.
email-campaign-calculator: Email campaign calculator: open, click and bounce rate | Enter the numbers of your campaign. | Read the rates. | Look at the points that need care.
What is a good click rate? Two to three in a hundred is about usual. It differs by trade and list.
Why is my open rate so high? Apple Mail opens mails by itself, so opens are counted that nobody made.
email-size-checker: Email size checker: will Gmail cut it? | Paste the HTML of your email. | Press the button. | Fix the points in red.
When does Gmail cut an email? When its HTML is over about 102 KB. Pictures from the web do not count.
How do I make it smaller? Remove unused styles, comments and empty tags, or put fewer articles into one email.
github-mention-finder: GitHub mention finder: projects that name your site | Type a website. | Press the button. | Open the projects with the most stars first.
Why look at GitHub? Projects with many stars are read by developers and writers, and a mention there often leads to more links.
Does it search the code too? No. It looks at the read-me and the short description of public projects.
reciprocal-link-checker: Reciprocal link checker: do two sites link to each other? | Enter the first page. | Enter the second page. | See the links in both directions.
Are links in both directions bad? Not when they help readers. Swapping many links only to rank is against Google’s rules.
Does it look at the whole website? No, only at the two pages you enter. Use the page where you expect the link.
link-prospect-search-generator: Link prospect searches: find sites that may link to you | Type your subject. | Choose what kind of page you look for. | Open the searches and note the good sites.
What are these odd words in the searches? They are search operators. For example, inurl: looks for a word in the address of a page.
How do I choose a good site? Take sites that people in your field really read. One of those is worth more than fifty lists.
anchor-text-mix-checker: Anchor text mix checker: brand, keyword or address? | Paste the words of the links to you. | Type your brand names and main keywords. | See the share of each kind.
What is a natural mix? Most links that people make by themselves use a name or an address. Exact keywords are a small part.
Where do I find these words? In Google Search Console, open Links and look at Top linking text.
html-link-generator: HTML link generator: nofollow, sponsored and new tab | Enter the address and the words. | Choose the kind of link. | Copy the code you need.
When do I use nofollow? When you link to a page you do not want to vouch for. For paid links, choose sponsored.
Should links open in a new tab? Mostly not. People expect the same tab and can open a new one themselves.
website-social-profile-finder: Social profile finder: every account a website links to | Type a website. | Press the button. | Open the profiles in the list.
Why is a profile missing? Only links on the page you enter are read. Try the contact page as well.
What can I use it for? See where a competitor is active, or check that your own links go to the right accounts.
tracking-id-finder: Tracking ID finder: Analytics, Tag Manager and Pixel | Type a website. | Press the button. | Read the services and their ids.
What does the same id on two sites mean? The sites often have the same owner or the same agency.
Why is no id found? The page may have none, or a tag manager may add it after the page has loaded.
rss-feed-finder: RSS feed finder: the feed of any website | Type a website. | Press the button. | Copy the feed into your reader.
What is an RSS feed? It is a list of the newest posts that an app can read, so you see news from many sites in one place.
What if a site has no feed? Try the address of its blog or news page. Some sites only have a feed there.
website-sitemap-finder: Sitemap finder: where is the sitemap of a website? | Type a website. | Press the button. | Open the sitemaps that were found.
Where is a sitemap usually? The robots.txt file often names it. If not, it is mostly at /sitemap.xml.
What if there is none? Small sites do well without one. For a bigger site, make one and add it in Search Console.
website-page-counter: Website page counter: how many pages does a site have? | Type a website. | Press the button. | Read the number, or download the list.
Is this the number of pages in Google? No. It is the number the site names itself. Google may know more or fewer.
What does folders deep mean? It is the number of parts in the address after the name, so /blog/bread is two deep.
search-console-regex-generator: Search Console regex generator: filter your searches | Choose what to find. | Type your words if they are needed. | Paste the pattern into Search Console.
Where do I paste it? Open Performance, add a filter for Query, and choose Custom (regex).
Why look at questions? They show what people want to know, and each one can be a heading or an article.
average-position-calculator: Average position calculator: weighted by impressions | Paste keywords, impressions and positions. | Press the button. | Read the average and the groups.
Why weigh by impressions? A keyword that thousands see says more about your visibility than one that three people see.
Why did my average get worse while traffic grew? New keywords often start far down. They lower the average and still bring visitors.
keyword-priority-calculator: Keyword priority calculator: which one first? | Paste keywords with searches, difficulty and value. | Press the button. | Start with the top of the list.
What is the value? Your own number from 1 to 5. Give 5 when the searcher wants to buy what you sell.
Where do I get the difficulty? From the keyword tool you use. Take all numbers from the same tool.
position-traffic-calculator: Position traffic calculator: what is a better rank worth? | Type the searches a month. | Type your position now and the one you want. | Read the visits you would gain.
Are these numbers exact? No. They use usual click rates. Ads and answers above the results take some clicks away.
Why does position 1 bring so much more? Most people click one of the first results and do not scroll further.
website-speed-comparison: Website speed comparison: which page answers first? | Paste up to eight addresses. | Press the button. | See the fastest page at the top.
What is measured? The time until the HTML of the page has arrived. Pictures and scripts are not counted.
Why do the numbers change? Servers are sometimes busy, and a second visit is often quicker. Run the check twice.
third-party-script-checker: Third-party script checker: who else does a page call? | Paste the address of a page. | Press the button. | Look at the websites with the most scripts.
Why do they matter? Each one costs time, and a slow one can hold up your page.
Which ones can I remove? Look for old chat boxes, tests and tags that nobody reads any more.
text-compression-checker: Gzip and Brotli checker: is your page compressed? | Paste the address of a page. | Press the button. | Compare the size with and without.
What does compression do? The server packs the text before it sends it, often to a quarter of its size.
Which is better, gzip or Brotli? Brotli makes files a little smaller. Both are fine, and every new browser reads them.
performance-budget-calculator: Page weight budget: how heavy may a page be? | Choose the line of your visitors. | Type the seconds you allow. | Read the weight, and how to share it out.
Which line should I choose? The slow phone line, if many of your visitors are on phones. A page that is fast there is fast everywhere.
What usually takes the most? Pictures first, then scripts. Start with the biggest picture.
error-page-checker: 404 page checker: what happens when a page is missing? | Type a website. | Press the button. | See the status and what is missing.
What is a soft 404? A page that says “not found” to people but tells search engines that all is well.
What belongs on a good error page? A plain sentence, a search box, and links to your most used pages.
article-outline-extractor: Article outline extractor: the headings of any article | Paste up to six addresses. | Press the button. | Compare the outlines.
How do I use it? See what every good article covers, then add what all of them leave out.
May I copy an outline? Use it to learn what readers expect. Write your own structure and your own words.
page-question-finder: Page question finder: which questions does a page answer? | Paste the address of a page. | Press the button. | Read the questions.
What are they good for? They give you ideas for headings and for a list of common questions.
Why are there none? Some pages answer questions without asking them. Try a help page or a forum.
content-audit-sheet-maker: Content audit sheet: every page in one table | Type a website. | Press the button. | Download the sheet and fill in what to do.
What do I do with each page? Keep what works, update what is old, join pages about the same thing, and remove what nobody needs.
How often should I do it? Once a year is enough for most sites.
keyword-placement-checker: Keyword placement checker: title, heading and text | Paste the address of a page. | Type the keyword. | See where it is and where it is missing.
How often should I use the keyword? As often as it reads well. There is no best number.
Must it be word for word? No. Google understands close forms, but the exact words in the title help people see that they are right.
ad-headline-mixer: Ad headline mixer: many headlines from three lists | Type starts, products and ends. | Set the most letters. | Copy the headlines that fit.
Why are some left out? They are longer than the limit. Shorten a word in one of the lists.
How many do I need? A responsive search ad takes up to 15. Choose ones that say different things.
campaign-name-generator: Campaign name generator: one pattern for every ad | Type channels, goals and places. | Choose what goes between the parts. | Copy the names.
Why use a pattern? You can sort and filter reports, and a colleague knows at once what a campaign is about.
What should come first? The part you sort by most. Here it is the month.
lost-impression-share-calculator: Lost impression share calculator: what do you miss? | Type your impressions and your share. | Type click rate, cost and buyers. | Read what you missed.
Where do I find the share? In Google Ads, add the column Search impression share.
Should I aim for 100%? Rarely. The last part is the dearest. Aim for searches that sell.
ctr-improvement-calculator: Click rate improvement: more clicks, same impressions | Type impressions and both click rates. | Type your buyers and income. | Read the clicks and sales you gain.
How do I raise my click rate? Say what the page gives, use a number, and match the words people search for.
Does it work for search results as well? Yes. Take the numbers from Search Console instead.
local-link-idea-finder: Local link ideas: clubs, papers and lists in your town | Type your trade. | Type your town. | Open the searches one by one.
What makes a good local link? A site that people in your town read, such as the paper, a school or a club.
Do I have to pay? Most lists cost nothing. A small gift to a club often brings a link and good will.
call-link-generator: Click-to-call links: phone, text and WhatsApp | Type the number with its country code. | Type a first message if you want one. | Copy the link.
Why do I need the country code? So that the link also works for people from other countries.
What happens on a computer? The browser asks which program should make the call.
review-reply-generator: Review reply generator: good, mixed and bad reviews | Choose what kind of review it is. | Type the name and the subject. | Copy a reply and add a detail.
Should I reply to good reviews? Yes, in a line or two. People see that you read them.
How do I answer an unfair review? Stay calm, give one fact, and offer to talk. Others read your answer more than the review.
social-bio-checker: Social bio checker: does your bio fit everywhere? | Type or paste your bio. | See the letters. | Read where it fits.
What belongs in a bio? What you do, for whom, and one thing to click.
Do emojis count as one letter? Here they do. Some networks count them as two, so leave a little room.
hashtag-generator: Hashtag generator: tags from your own words | Type words about your post. | Choose endings if you like. | Copy the tags that fit.
How many should I use? Three to five that fit the post work better than thirty.
Why do the words start with capitals? So that people and screen readers can tell the words apart.
social-video-length-guide: Social video lengths: Reels, TikTok, Shorts and more | Choose a shape, or see all. | Find your network. | Read the limit and what works well.
Can I use one video everywhere? A tall video of under 60 seconds fits almost all of them.
What matters more than length? The start. Show what the video is about in the first two seconds.
posting-time-converter: Posting time converter: what time is it for them? | Type the time you post. | Choose your time zone. | Read the time in other cities.
When is the best time to post? When your own followers are online. Look in the statistics of your account.
Is summer time counted? Yes, as it is on the day you use the tool.
unsubscribe-header-generator: Unsubscribe header generator: one click, as Gmail asks | Enter your unsubscribe address. | Add an email address if you have one. | Copy the headers.
Who needs it? Everyone who sends more than 5,000 emails a day to Gmail or Yahoo, and it helps smaller senders too.
Do I have to add it myself? Not with most newsletter services. They add it for you.
bimi-record-checker: BIMI record checker: your logo beside your emails | Type a domain. | Press the button. | See what is missing.
What is BIMI? A record that tells mail programs where to find your logo.
Why is my logo not shown? Gmail and Apple Mail also want a certificate, and DMARC has to refuse fakes.
email-preheader-checker: Email preview text checker: the line after the subject | Type the subject. | Type the preview text. | See how both are cut.
What is preview text? The grey words after the subject in the list of emails.
How long should it be? Between 35 and 90 letters, with the point at the start.
email-html-to-text-converter: Email HTML to text: the plain version of your email | Paste the HTML. | Press the button. | Copy the text.
Why send plain text as well? Some people and watches show only text, and spam filters like to see both.
What happens to links? The words stay, with the address after them.
email-list-growth-calculator: Email list growth calculator: month by month | Type your subscribers. | Type how many come and go. | Read the size of the list.
Why does a list stop growing? A bigger list loses more people each month. At some point that equals the new ones.
What is a normal loss? About 1 to 2% a month is common.
newsletter-income-calculator: Newsletter income calculator: ads and paying readers | Type subscribers and open rate. | Type your ad price and paid price. | Read the income.
What does a price for 1,000 opens mean? It is what an advertiser pays each time a thousand people open an issue.
How many readers pay? Often 1 to 5% of the list, more when the subject helps people earn.
product-schema-generator: Product schema generator: price, stock and stars | Fill in the product. | Press the button. | Paste the code into the product page.
What does it do in Google? The result can show price, stock and stars.
May I add stars without reviews? No. The reviews have to be on the page, or Google may ignore or punish the site.
organization-schema-generator: Organization schema generator: name, logo and profiles | Type the name and website. | Add logo, contact and profiles. | Paste the code into your home page.
On which page does it go? On the home page or the About page. One page is enough.
What is sameAs for? It links your profiles to your business, so that search engines know they belong together.
review-schema-generator: Review schema generator: stars for your review page | Type what is reviewed. | Add the reviewer, stars and text. | Paste the code into the page with the review.
Can I mark up reviews of my own business? You can, but Google shows no stars for them.
Does the review have to be on the page? Yes. Visitors must be able to read the same text.
job-posting-schema-generator: Job posting schema generator: into Google’s job search | Fill in the job and the company. | Add place and pay. | Paste the code into the page of the job.
Do I need one page for each job? Yes. A page with a list of jobs does not count.
Should I give the pay? Yes, if you can. Jobs with pay get more clicks, and some places require it.
software-app-schema-generator: App schema generator: price, system and stars | Type the name and kind of app. | Add systems, price and ratings. | Paste the code into the page of the app.
What if the app costs nothing? Type 0 as the price, and leave the currency as it is.
Which ratings may I use? Only ones that visitors can see on your page.
article-schema-generator: Article schema generator: author, date and picture | Type the headline. | Add picture, author and dates. | Paste the code into the article.
Which kind should I choose? Blog post for a blog, news for reports of the day, and article for the rest.
Should I change the date? Only when you have really changed the text.
event-schema-generator: Event schema generator: date, place and tickets | Type the event and its time. | Add the place and the price. | Paste the code into the page of the event.
What does the time zone do? It tells people elsewhere when the event starts for them.
What if there are several dates? Make one block of code for each date.
recipe-schema-generator: Recipe schema generator: time, ingredients and steps | Type the dish and the times. | Paste ingredients and steps. | Paste the code into the recipe.
Is a picture needed? Yes. Google does not show recipes without one.
Do the steps have to match the page? Yes. Use the same ingredients and steps that readers see.
video-schema-generator: Video schema generator: length, picture and chapters | Type the title and the addresses. | Add chapters with their seconds. | Paste the code into the page with the video.
Do I need it for YouTube videos? It helps when the video is on your own page. YouTube marks up its own pages.
What are chapters good for? Google can show them as key moments under the result.
course-schema-generator: Course schema generator: price, hours and school | Type the course. | Add price, hours and weeks. | Paste the code into the page of the course.
What counts as a course? A series of lessons on a subject. One short video is not a course.
Does each course need its own page? Yes, with its own code.
book-schema-generator: Book schema generator: author, ISBN and pages | Type the title and author. | Add the ISBN and the form. | Paste the code into the page of the book.
Is the ISBN checked? Yes. The last digit has to fit the others.
What about an e-book? Choose e-book and use its own ISBN, because each form has another one.
website-schema-finder: Structured data finder: what do other sites use? | Paste up to eight addresses. | Press the button. | Compare the kinds.
Why look at other sites? You see at once which kinds are common for pages like yours.
What does a mistake mean? The block is not valid JSON, so search engines cannot read it.
ab-test-duration-calculator: A/B test duration: how many days do you need? | Type how many visitors buy now. | Type the smallest gain worth finding. | Read the days and visitors.
Why at least seven days? People behave differently on weekdays and weekends.
What if it takes months? Test a bigger change, or test on a page with more visitors.
conversion-uplift-calculator: Conversion uplift: what is a better rate worth? | Type visitors and both rates. | Type your average order. | Read the income you gain.
Why look at this before a test? It shows whether the work is worth it.
Is a small gain worth it? Often. Half a point more can equal thousands of extra visitors.
conversion-funnel-calculator: Conversion funnel calculator: where do people leave? | Type each step with its number of people. | Press the button. | Look at the biggest drop.
Which step should I fix first? The one with the biggest drop, close to the end if two are alike.
Where do I get the numbers? From a funnel report in your analytics, or from the visits to each page.
traffic-change-calculator: Traffic change calculator: what moved your visits? | Paste sources with visits before and now. | Press the button. | Read what moved the total most.
Which periods should I compare? The same number of days with the same weekdays, or the same month a year ago.
Can I use pages instead of sources? Yes. Any names work, such as pages, countries or devices.
utm-link-checker: UTM link checker: find mixed-up campaign tags | Paste your links. | Press the button. | Fix the ones with a remark.
Why do capitals matter? Analytics counts Email and email as two different things.
Which tags are needed? Source, medium and campaign. The others are extra.
ga4-event-code-generator: GA4 event code: count forms, clicks and sales | Choose what happens. | Type the button or form. | Copy the code into your page.
What is a CSS selector? The name of a part of the page. #contact is the part whose id is contact.
How do I test it? Open DebugView in Analytics and try it once yourself.
server-log-bot-analyzer: Server log analyzer: what does Googlebot read? | Paste lines of the server log. | Press the button. | Look at bots, pages and errors.
Where do I find the log? In the panel of your host, often under Logs or Raw access.
What should I look for? Bots that spend their time on pages you do not need, and errors on pages you do.
page-value-calculator: Page value calculator: what is one visit worth? | Type income and goals. | Type the visits to the page. | Read the value of a visit.
What is the worth of a goal? If one in ten forms brings a sale of 200, a form is worth 20.
What do I do with it? Send more people to the pages with a high value.
product-title-checker: Product title checker: does your title fit the shop? | Paste your titles. | Choose where you sell. | Read the tips.
What goes first? The brand and the product, then size, colour or material.
Why no sales words? Marketplaces do not allow them in titles, and people do not search for them.
product-feed-checker: Product feed checker: find faults before Google does | Paste your feed with its column names. | Press the button. | Fix the lines in the list.
Which columns are needed? id, title, description, link, image_link, availability and price.
Does a clean check mean Google accepts it? It clears the common faults. Google also looks at your pages and its shop rules.
sku-generator: SKU generator: article numbers for every variant | Type the product. | Type sizes and colours. | Download the list.
What is a SKU? Your own number for one exact item, such as the red shirt in size M.
Is it the same as a barcode? No. A barcode number is the same in every shop. A SKU is only yours.
barcode-number-checker: Barcode number checker: EAN, UPC and GTIN in bulk | Paste your numbers. | Press the button. | See the right last digit.
What is the check digit? The last digit is worked out from the others, so a scanner can notice a mistake.
Can I invent a barcode? Not for selling. Numbers come from GS1, so that no two products share one.
marketplace-profit-calculator: Marketplace profit calculator: what is left for you? | Type your price and cost. | Type fees, sending and ads. | Read the profit for each order.
Where do I find the fee? In the price list of the marketplace. It differs by category.
Is tax counted? No. Take it off the price first if your price includes it.
cart-abandonment-calculator: Cart abandonment calculator: what do you lose? | Type carts and orders. | Type your average order. | Read what you could win back.
What is a normal rate? About seven in ten carts are left behind.
Why do people leave? Mostly because of delivery costs they see too late, or because they have to make an account.
average-order-value-calculator: Average order value: what does one order bring? | Type income, orders and customers. | Type how far you want to raise it. | Read what it would bring.
How do I raise it? Offer sets, show what goes well together, and send for no cost from a certain sum.
Should returns be taken off? Yes, if you want to know what you really earn.
shipping-threshold-calculator: Shipping threshold: from which order can you pay the postage? | Type your average order. | Type your margin and the cost of sending. | Read the order value.
How high should it be? A little over the average order, so that people add one more thing.
What if the sum is far too high? Pay a part of the postage instead, or use a cheaper way of sending.
return-rate-calculator: Return rate calculator: what do returns cost? | Type orders sent and sent back. | Type the costs. | Read the rate and the total.
What is a normal rate? It depends on what you sell. Clothes often come back in one of four orders, food almost never.
How do I lower it? Give exact sizes, true colours, and pictures of the product in use.
sales-copy-checker: Sales copy checker: does your text speak to the reader? | Paste your text. | Press the button. | Fix the points one by one.
Why count “you” and “we”? Readers care about what they get. More “you” than “we” is a good sign.
Which languages work? The word lists are in English, so use it for English texts.
filler-word-finder: Filler word finder: cut what says nothing | Paste your text. | Press the button. | Take the words out one by one.
What is a filler word? A word you can take out without changing the meaning, such as very or basically.
Should I remove all of them? No. One now and then makes a text sound human.
passive-voice-checker: Passive voice checker: who does what? | Paste your text. | Press the button. | Turn the sentences around.
Is the passive wrong? No. It is right when nobody knows or cares who did it.
How do I change a sentence? Put the person first: “Maya bakes the bread”.
sentence-length-checker: Sentence length checker: find the ones that run on | Paste your text. | Press the button. | Split the longest ones.
How long should a sentence be? 14 to 18 words on average, with short ones in between.
Is a long sentence always bad? No, but two in a row are hard work for the reader.
power-word-finder: Power word finder: the strong words in your headline | Paste a headline or text. | Press the button. | Try a word from a missing group.
What is a power word? A word that makes people feel something, such as new, easy or proven.
Can I use too many? Yes. More than two in a headline sounds like an advert nobody believes.
call-to-action-generator: Call to action generator: words for your button | Choose what people should do. | Type what they get. | Pick a text that fits.
What makes a good button? It says what happens after the click. “Get the recipe” beats “Submit”.
How long may it be? Two to five words fit on every phone.
product-description-template: Product description template: from facts to text | Type the product and who it is for. | Add facts, one on each line. | Copy the text and make it yours.
What should I add myself? How it feels, sounds or smells. That is what a photo cannot show.
Can I use the text of the maker? Better not. Many shops do, and then nothing sets yours apart.
press-release-template: Press release template: the form that papers expect | Type the news and the facts. | Add a quote and your contact. | Copy or download the text.
How long should it be? One page, under 400 words.
Whom do I send it to? Writers who cover your subject or your town. A short personal note helps.`;
export const WEB_TOOLS_TEXT = {};
let now = null;
for (const line of T.trim().split("\n")) {
  const m = /^([a-z0-9-]+): (.+)$/.exec(line);
  if (m && m[2].includes(" | ")) { const [title, ...steps] = m[2].split(" | "); now = WEB_TOOLS_TEXT[m[1]] = { title, steps, faq: [] }; }
  else { const at = line.indexOf("? ") + 1; now.faq.push([line.slice(0, at), line.slice(at + 1)]); }
}
export const WEB_CAT_SEO = {
  backlinks: { title: "Backlink tools: find, check and win links", intro: "See which articles, posts and answers link to a website, check that your links are still there, and find the sites that link to others but not to you." },
  "website-research": { title: "Website and competitor research: rank, age, history and topics", intro: "Look up how popular a website is, when its domain was registered and what it looked like years ago. Then see what a competitor writes about and which pages are new." },
  rankings: { title: "Rankings and topics: positions, trends and seasons", intro: "Paste your rows from Search Console to find keywords close to the top, titles that get too few clicks and pages that compete. See when a topic is read the most." },
  "website-health": { title: "Website health: speed, security, phones and accessibility", intro: "Open any page and see what makes it heavy, which files hold it back, what is not secure and what does not work for everyone. Then copy the code that fixes it." },
  "content-marketing": { title: "Content marketing: briefs, calendars and updates", intro: "Plan what to write, give each topic a date, check your headlines and find the pages that need care." },
  "online-ads": { title: "Online ads: texts, keywords, budgets and profit", intro: "Check ad texts before you publish, sort your keywords, find the searches that waste money and work out what a click may cost." },
  "local-seo": { title: "Local SEO: maps, reviews and opening hours", intro: "Help people nearby find you: keywords for your towns, links to the map, opening hours that Google can read, and reviews." },
  "social-media": { title: "Social media: post lengths, threads, sizes and calendars", intro: "Count a post the way each network does, cut a long text into a thread, plan a month of posts and look up picture sizes." },
  "email-marketing": { title: "Email marketing: SPF, DKIM, DMARC, subject lines and results", intro: "Check the records that keep your mail out of spam, write a subject and a signature, clean a list and read the numbers of a campaign." },
  "structured-data": { title: "Structured data: products, articles, events and more", intro: "Fill in a form and copy the code that tells search engines what your page is about. Then see which kinds other websites use." },
  "web-analytics": { title: "Analytics and testing: tests, funnels and campaign links", intro: "Find out how long a test has to run, where people leave, which source moved your traffic and which bots read your site." },
  "online-store": { title: "Online store: titles, feeds, article numbers and profit", intro: "Check product titles, feeds and barcodes, make article numbers, and work out what is left after fees, postage and returns." },
  copywriting: { title: "Copywriting: check your text and write a better one", intro: "Find long sentences, empty words and the passive voice. Then write buttons, product descriptions and a press release." },
};
