// The web tools beside SEO: links, website research, rankings, website health, content, ads, local, social and email.
// One line per tool under its heading: id | name | what it does | icon | search words. Page text: qubit-seo/tools-sites.js.
export const WEB_CATEGORIES = [
  { id: "backlinks", label: "Backlink tools", about: "Find who links to you, check those links and spot the ones you miss", icon: "external", tone: "#4338ca" },
  { id: "website-research", label: "Website and competitor research", about: "Rank, age, history, owner and topics of any website", icon: "globe", tone: "#0f766e" },
  { id: "rankings", label: "Rankings and topics", about: "Keywords close to the top, rank changes, trends and seasons", icon: "trendingUp", tone: "#b45309" },
  { id: "website-health", label: "Website health", about: "Speed, security, phone and accessibility checks of a live page", icon: "activity", tone: "#b42318" },
  { id: "content-marketing", label: "Content marketing", about: "Briefs, calendars, headlines and pages that need an update", icon: "penSquare", tone: "#7c3aed" },
  { id: "online-ads", label: "Online ads", about: "Ad texts, keywords, budgets and profit for Google, Meta and more", icon: "target", tone: "#c2410c" },
  { id: "local-seo", label: "Local SEO", about: "Maps, reviews, opening hours and pages for your town", icon: "compass", tone: "#15803d" },
  { id: "social-media", label: "Social media", about: "Post lengths, threads, picture sizes, calendars and share links", icon: "share", tone: "#be185d" },
  { id: "email-marketing", label: "Email marketing", about: "SPF, DKIM and DMARC, subject lines, signatures and campaign numbers", icon: "message", tone: "#2563eb" },
  { id: "structured-data", label: "Structured data", about: "Code that tells Google about your products, articles, events and more", icon: "code", tone: "#0e7490" },
  { id: "web-analytics", label: "Analytics and testing", about: "Tests, funnels, campaign links and what moved your numbers", icon: "activity", tone: "#6d28d9" },
  { id: "online-store", label: "Online store", about: "Titles, feeds, article numbers, and what is left from each order", icon: "cart", tone: "#a16207" },
  { id: "copywriting", label: "Copywriting", about: "Check and write texts, buttons, descriptions and press releases", icon: "quote", tone: "#9d174d" },
];
const SUBS = `
backlinks | link-find | Find links | Pages and people that link to a website | search
backlinks | link-work | Check and win links | Look after the links you have, and ask for new ones | check
website-research | site-facts | Facts about a website | Rank, age, owner and history | info
website-research | site-rivals | Competitors and pages | What other sites write about, and pages that got lost | users
rankings | rank-work | Read your rankings | Work with the rows from Search Console | barChart
rankings | rank-topics | Trends and seasons | What people read about, and when | trendingUp
website-health | health-speed | Speed and weight | What makes a page slow, and code that helps | gauge
website-health | health-safe | Security | Headers, https and what is missing | shieldCheck
website-health | health-people | Phones and people | Works on a phone and for everyone | users
content-marketing | content-plan | Plan and write | Briefs, calendars, headlines and contents | penSquare
content-marketing | content-care | Look after pages | Old pages, length and cost | refresh
online-ads | ads-words | Texts and keywords | Ads that fit, and words to leave out | quote
online-ads | ads-money | Budget and profit | What a click may cost and what a month will spend | dollar
local-seo | local-found | Be found nearby | Keywords, maps, hours and town pages | compass
local-seo | local-trust | Reviews and details | Stars, requests and the same details everywhere | star
social-media | social-write | Write posts | Lengths, threads and hashtags | penSquare
social-media | social-plan | Plan and measure | Calendars, sizes, links and growth | calendar
email-marketing | mail-setup | Reach the inbox | The records that prove a mail is yours | shieldCheck
email-marketing | mail-write | Write and measure | Subject lines, signatures, lists and results | message
structured-data | schema-shop | Business and products | Products, jobs, apps, reviews and your company | building
structured-data | schema-text | Articles and events | Articles, recipes, videos, events, courses and books | newspaper
web-analytics | measure-tests | Tests and conversion | How long to test, and where people leave | target
web-analytics | measure-data | Traffic and tracking | What changed, clean links and events | barChart
online-store | store-goods | Products and feeds | Titles, feeds, article numbers and barcodes | list
online-store | store-money | Orders and profit | Carts, order values, postage and returns | dollar
copywriting | copy-check | Check a text | Long sentences, empty words and weak spots | check
copywriting | copy-write | Write a text | Buttons, descriptions and news | penSquare`;
export const WEB_SUBS = SUBS.trim().split("\n").map((l) => { const [cat, id, label, about, icon] = l.split(" | "); return { id, cat, label, about, icon }; });

const LIST = {
  "link-find": `
wikipedia-backlink-finder | Wikipedia backlink finder | List the Wikipedia articles that link to a website, in ten languages. | bookOpen | wikipedia links reference citation external
hacker-news-mention-finder | Hacker News mention finder | Find Hacker News posts that link to a website, with points and comments. | newspaper | ycombinator hn mentions backlinks
stack-overflow-link-finder | Stack Overflow link finder | Find questions and answers that link to your website or docs. | message | stack exchange mentions backlinks developer
backlink-gap-finder | Backlink gap finder | See which websites link to your competitors but not to you. | gitCompare | link intersect competitor backlinks compare
backlink-list-analyzer | Backlink list analyzer | Turn a long list of links into websites, shares and endings. | barChart | referring domains count backlinks export
github-mention-finder | GitHub mention finder | Find open source projects that name your website in their read-me. | code | github backlinks mentions readme projects
reciprocal-link-checker | Reciprocal link checker | See whether two websites link to each other. | refresh | link exchange checker two way links
link-prospect-search-generator | Link prospect search generator | Get Google searches that find sites which may link to you. | search | guest post search operators footprints link building`,
  "link-work": `
backlink-status-checker | Backlink status checker | Check whether pages still link to you, and whether the link is followed. | check | backlink checker monitor lost links live
nofollow-link-checker | Nofollow link checker | See which links of a page are followed, nofollow, sponsored or ugc. | eye | dofollow rel attribute checker
anchor-text-analyzer | Anchor text analyzer | See the words a page uses for its links, and which ones say nothing. | quote | anchor text checker link words click here
internal-link-finder | Internal link finder | Find pages that use your words but do not link to your page yet. | search | internal linking opportunities
disavow-file-generator | Disavow file generator | Turn a list of bad links into a file Google can read. | shield | google disavow links spam toxic
link-outreach-email-generator | Link outreach email generator | Write a short, polite email that asks for a link. | message | link building template guest post broken link
anchor-text-mix-checker | Anchor text mix checker | Sort the words of the links to you into brand, keyword and address. | percent | anchor text ratio distribution backlink profile
html-link-generator | HTML link generator | Make a link as HTML, Markdown and forum code. | code | a href nofollow sponsored link code generator`,
  "site-facts": `
website-popularity-checker | Website popularity checker | See where a website stands among the million most visited sites. | trophy | website rank traffic rank tranco alexa domain authority
website-rank-comparison | Website rank comparison | Compare the world rank of up to six websites. | scale | compare websites traffic rank competitors
domain-age-checker | Domain age checker | See when a domain was registered and first saved in the web archive. | clock | how old is a website domain registration date
domain-expiry-checker | Domain expiry checker | See when your domains run out, the nearest date first. | bell | domain expiration date renew
whois-lookup | WHOIS lookup | See the registrar, dates, state and name servers of a domain. | info | whois rdap domain owner registrar
domain-availability-checker | Domain availability checker | Check a name with twelve endings at once. | check | domain name search available register
website-history-viewer | Website history viewer | Open one old copy of a website from each year. | bookOpen | wayback machine old version archive
website-social-profile-finder | Social profile finder | Find the social media profiles a website links to. | users | social media accounts of a website finder
tracking-id-finder | Tracking ID finder | Find the Analytics, Tag Manager and Pixel ids on a page. | hash | google analytics id finder gtm pixel adsense lookup
rss-feed-finder | RSS feed finder | Find the news feed of any website. | newspaper | rss atom feed url finder`,
  "site-rivals": `
competitor-topic-finder | Competitor topic finder | See what a website writes about, from the addresses in its sitemap. | users | competitor content analysis topics sitemap
competitor-content-gap-finder | Competitor content gap finder | Find topics a competitor covers and you do not. | gitCompare | content gap analysis topics missing
new-page-finder | New page finder | See which pages a website added or changed lately. | sparkles | recently updated pages competitor monitor sitemap
lost-page-finder | Lost page finder | Find old addresses of a website that no longer work. | alertTriangle | 404 broken pages reclaim links archive
website-sitemap-finder | Sitemap finder | Find the sitemap of any website. | compass | find sitemap xml of a website
website-page-counter | Website page counter | Count the pages in a website’s sitemap and see how deep they are. | layers | how many pages does a website have`,
  "rank-work": `
striking-distance-keyword-finder | Striking distance keyword finder | Find the keywords where a small push brings the most clicks. | target | low hanging fruit keywords search console position 11
low-click-keyword-finder | Low click rate keyword finder | Find keywords that rank well but get fewer clicks than they should. | eye | low ctr search console title test
keyword-cannibalization-checker | Keyword cannibalization checker | Find keywords where two of your pages compete. | copy | duplicate keyword pages clash
rank-change-checker | Rank change checker | Compare two lists of positions and see what went up or down. | trendingUp | rank tracker position tracking compare
share-of-voice-calculator | Share of voice calculator | Work out how much of the search clicks you and a competitor get. | percent | sov visibility market share search
branded-keyword-splitter | Branded keyword splitter | Split your searches into those with your brand and those without. | bookmark | brand vs non brand traffic search console
app-store-rank-checker | App Store rank checker | See the first 100 apps for a search in any country. | barChart | aso app store optimization position ios
search-console-regex-generator | Search Console regex generator | Get a pattern that finds questions, long searches or your words. | code | google search console regex filter queries
average-position-calculator | Average position calculator | Work out your average position the way Search Console does. | calculator | weighted average ranking position keywords
keyword-priority-calculator | Keyword priority calculator | Sort keywords by searches, difficulty and value. | list | keyword prioritization score opportunity
position-traffic-calculator | Position traffic calculator | See how many visits a better position would bring. | trendingUp | ranking traffic estimate ctr by position`,
  "rank-topics": `
topic-trend-checker | Topic trend checker | See month by month how many people read about a topic. | trendingUp | trends interest over time demand pageviews
topic-trend-comparison | Topic trend comparison | Compare the interest in up to six topics. | scale | compare trends popularity topics
topic-season-finder | Topic season finder | Find the month when a topic peaks, and when to publish. | calendar | seasonality seasonal keywords best month
trending-topics-finder | Trending topics finder | See the most read topics of yesterday in ten languages. | flame | trending now popular today news`,
  "health-speed": `
page-weight-checker | Page weight checker | Add up the scripts, styles, pictures and fonts of a page. | scale | page size speed requests heavy files
render-blocking-checker | Render blocking checker | Find scripts and styles that hold a page back. | gauge | render blocking resources defer async speed
image-format-checker | Website image checker | Find pictures on a page that are too big or in an old format. | image | webp avif image size audit compress
cache-header-checker | Cache header checker | See how long browsers keep the files of a page. | clock | cache control max age browser caching
cache-control-header-generator | Cache-Control header generator | Get the right caching line for any kind of file. | settings | cache control nginx apache immutable
responsive-image-code-generator | Responsive image code generator | Write an image tag with srcset, sizes and lazy loading. | image | srcset sizes picture html lazy load
resource-hints-generator | Preload and preconnect generator | Write the tags that load important files early. | fastForward | preload preconnect resource hints lcp
website-speed-comparison | Website speed comparison | Compare how fast up to eight pages answer. | gauge | compare website speed competitors server response time
third-party-script-checker | Third-party script checker | See which other websites a page loads files from. | external | third party requests scripts trackers checker
text-compression-checker | Gzip and Brotli checker | Check whether a page is compressed, and how much that saves. | layers | gzip brotli compression test content-encoding
performance-budget-calculator | Page weight budget calculator | Work out how heavy a page may be to load in time. | scale | performance budget page size calculator`,
  "health-safe": `
website-security-grade-checker | Website security grade checker | Get a grade from A+ to F for the protections of a website. | shieldCheck | security headers mozilla observatory scan
mixed-content-checker | Mixed content checker | Find parts of a page that still load without https. | alertTriangle | insecure content http https not secure
hsts-preload-checker | HSTS preload checker | Check whether browsers always open a site with https. | shield | strict transport security preload list
security-headers-generator | Security headers generator | Write security headers for Nginx, Apache or a _headers file. | settings | hsts x-frame-options nosniff referrer policy`,
  "health-people": `
mobile-friendly-checker | Mobile friendly checker | Check a page for the things that break on phones. | monitor | mobile test responsive viewport
website-accessibility-checker | Website accessibility checker | Check a page for missing labels, names, alt text and more. | users | wcag a11y ada screen reader test
error-page-checker | 404 page checker | Check what visitors see when a page is missing. | alertTriangle | 404 error page test soft 404`,
  "content-plan": `
content-brief-generator | Content brief generator | Turn a keyword into a brief with real questions and related searches. | list | seo brief outline writer template
content-calendar-generator | Content calendar generator | Give every topic a date and save the plan. | calendar | editorial calendar blog schedule
headline-checker | Headline checker | Check the length and form of your headlines side by side. | penSquare | headline analyzer blog title score
table-of-contents-generator | Table of contents generator | Make a linked list of contents from HTML or Markdown. | list | toc anchor links headings article
article-outline-extractor | Article outline extractor | Get the headings of up to six articles side by side. | list | extract headings outline competitor articles
page-question-finder | Page question finder | List every question a page asks or answers. | message | find questions on a page faq ideas`,
  "content-care": `
content-decay-finder | Content decay finder | Find the pages that lose visitors and need an update. | trendingUp | content refresh traffic drop old posts
content-freshness-checker | Content freshness checker | See when pages were published and last changed. | clock | last updated date page published checker
content-length-comparison | Content length comparison | Compare the words, headings and pictures of up to ten pages. | ruler | word count competitor pages article length
content-cost-calculator | Content cost calculator | See what an article costs and when it pays for itself. | calculator | blog post cost roi budget
content-audit-sheet-maker | Content audit sheet maker | Turn a sitemap into a sheet for checking every page. | list | content audit template spreadsheet sitemap
keyword-placement-checker | Keyword placement checker | Check whether your keyword is where it counts. | check | on page keyword checker title heading`,
  "ads-words": `
responsive-search-ad-checker | Responsive search ad checker | Check headlines and descriptions before you put them into Google Ads. | check | rsa google ads character limit preview
ad-text-length-checker | Ad text length checker | See where your ad text fits: Google, Meta, LinkedIn, TikTok and X. | ruler | facebook ad character limit primary text
keyword-match-type-tool | Keyword match type tool | Write keywords as broad, phrase and exact match. | code | google ads keyword wrapper brackets quotes
negative-keyword-list-generator | Negative keyword list generator | Make a list of searches your ads should not show for. | minus | negative keywords google ads ppc list
search-term-report-analyzer | Search term report analyzer | See which words cost money and bring nothing. | search | google ads wasted spend n-gram analysis
display-ad-size-guide | Display ad size guide | See the banner sizes that Google Ads uses, by screen. | ruler | banner sizes 300x250 728x90 google display
ad-headline-mixer | Ad headline mixer | Mix word lists into headlines that fit the limit. | dice | ad headline generator combinations 30 characters
campaign-name-generator | Campaign name generator | Get campaign names that follow one pattern. | bookmark | campaign naming convention generator ads utm`,
  "ads-money": `
break-even-roas-calculator | Break-even ROAS calculator | See how much your ads must bring in before you earn. | scale | return on ad spend target roas margin
max-cpc-calculator | Max CPC calculator | See the most you can pay for a click and still earn. | dollar | maximum cost per click bid
ad-budget-planner | Ad budget planner | Go from the sales you want to the budget you need. | calculator | ppc budget calculator google ads forecast
ad-spend-pacing-calculator | Ad spend pacing calculator | See whether your ads will use too much or too little this month. | gauge | budget pacing monthly spend tracker
lost-impression-share-calculator | Lost impression share calculator | See the clicks and sales you miss in search ads. | percent | impression share lost budget google ads
ctr-improvement-calculator | Click rate improvement calculator | See what a better click rate would bring. | trendingUp | ctr uplift calculator more clicks`,
  "local-found": `
local-keyword-generator | Local keyword generator | Join your services with your towns into keywords. | compass | near me keywords city service
opening-hours-schema-generator | Opening hours schema generator | Type your hours as you say them and get structured data. | clock | local business schema json-ld hours
google-maps-link-generator | Google Maps link generator | Make links that open your place or the way to it. | external | directions link google maps url
service-area-page-planner | Service area page planner | Plan addresses, titles and headings for each town you serve. | grid | location pages city pages local landing
local-link-idea-finder | Local link idea finder | Find clubs, papers and lists in your town that may link to you. | lightbulb | local link building ideas citations
call-link-generator | Click-to-call link generator | Make links that call, text or open WhatsApp. | bell | tel link click to call sms whatsapp`,
  "local-trust": `
nap-consistency-checker | NAP consistency checker | Check that name, address and phone are the same on every page. | check | nap citation checker local listing
review-goal-calculator | Review goal calculator | See how many five-star reviews lift your average to the goal. | star | google rating calculator reviews needed
review-request-message-generator | Review request message generator | Write a text, an email and a card that ask for a review. | message | ask for google review template
business-description-checker | Google Business description checker | Check your business description against the rules. | penSquare | google business profile description 750 characters
review-reply-generator | Review reply generator | Get a calm, polite reply to any review. | message | respond to google reviews template negative`,
  "social-write": `
x-character-counter | X (Twitter) character counter | Count a post the way X does, with links and emoji. | hash | tweet length counter 280
x-thread-maker | Thread maker | Cut a long text into numbered posts for X, Bluesky or Threads. | list | twitter thread splitter tweet
social-post-length-checker | Social post length checker | See on which networks your post fits. | ruler | character limit instagram linkedin facebook tiktok
hashtag-list-cleaner | Hashtag list cleaner | Tidy hashtags: no repeats, no spaces, ready to paste. | hash | instagram hashtags remove duplicates
social-bio-checker | Social bio length checker | Check whether your bio fits on every network. | user | bio character counter instagram tiktok x
hashtag-generator | Hashtag generator | Make hashtags from your own words. | hash | hashtag maker instagram tiktok`,
  "social-plan": `
social-media-calendar-generator | Social media calendar generator | Spread your post ideas over days and networks. | calendar | posting schedule planner content
social-media-image-size-guide | Social media image size guide | See the right picture size for eight networks. | image | instagram facebook linkedin cover size
social-share-link-generator | Social share link generator | Make share links and buttons for any page. | share | share button facebook whatsapp x linkedin
follower-growth-calculator | Follower growth calculator | See how fast you grow and when you reach your goal. | trendingUp | growth rate instagram followers
cost-per-engagement-calculator | Cost per engagement calculator | See what each like, comment, share and save costs. | dollar | cpe influencer campaign cost
social-video-length-guide | Social video length guide | See how long and what shape a video should be. | play | reels tiktok shorts video length limits
posting-time-converter | Posting time converter | See what time your post appears in other cities. | clock | best time to post time zone converter`,
  "mail-setup": `
spf-record-checker | SPF record checker | Read the SPF record of a domain and count its lookups. | check | spf lookup test email authentication
dkim-checker | DKIM checker | Find the DKIM key of a domain and see how strong it is. | key | dkim record lookup selector test
dmarc-checker | DMARC checker | Read the DMARC record of a domain, in plain words. | shieldCheck | dmarc lookup policy test
spf-record-generator | SPF record generator | Choose who sends your mail and get the record. | settings | create spf txt record google microsoft
dmarc-record-generator | DMARC record generator | Choose a rule and get the DMARC record. | settings | create dmarc txt record policy
mail-provider-checker | Mail provider checker | See which service handles the mail of a domain. | search | mx lookup email hosting who hosts
unsubscribe-header-generator | Unsubscribe header generator | Write the one-click unsubscribe headers Gmail asks for. | code | list-unsubscribe header one click generator
bimi-record-checker | BIMI record checker | Check whether your logo can show beside your emails. | image | bimi lookup logo in gmail`,
  "mail-write": `
email-subject-line-checker | Email subject line checker | Check subject lines for length, capitals and pushy words. | penSquare | subject line tester email preview
email-signature-generator | Email signature generator | Make a tidy signature for Gmail, Outlook or Apple Mail. | user | html email signature maker
mailto-link-generator | Mailto link generator | Make a link that opens an email with subject and message. | external | mailto html email link
email-list-cleaner | Email list cleaner | Pull addresses out of any text, without repeats or typos. | list | email extractor remove duplicates validate
email-campaign-calculator | Email campaign calculator | Turn sends, opens and clicks into rates you can judge. | calculator | open rate click rate bounce rate newsletter
email-size-checker | Email size checker | Check whether Gmail will cut your email, and what else is wrong. | gauge | gmail clipping 102kb html email test
email-preheader-checker | Email preview text checker | See how subject and preview text look on a phone. | eye | preheader preview text checker inbox
email-html-to-text-converter | Email HTML to text converter | Turn an HTML email into clean plain text. | copy | html to plain text email multipart
email-list-growth-calculator | Email list growth calculator | See how big your list will be in a year. | trendingUp | subscriber growth calculator churn
newsletter-income-calculator | Newsletter income calculator | Work out what ads and paying readers bring in. | dollar | newsletter revenue calculator sponsorship cpm`,
  "schema-shop": `
product-schema-generator | Product schema generator | Write structured data for a product with price and stars. | cart | product json-ld structured data price rating
organization-schema-generator | Organization schema generator | Tell Google your name, logo and profiles. | building | organization json-ld logo sameas company
review-schema-generator | Review schema generator | Write structured data for one review. | star | review json-ld rating structured data
job-posting-schema-generator | Job posting schema generator | Get your open job into Google’s job search. | briefcase | google for jobs structured data jobposting
software-app-schema-generator | App schema generator | Write structured data for an app or a program. | monitor | software application json-ld app rating`,
  "schema-text": `
article-schema-generator | Article schema generator | Write structured data for an article, post or news. | newspaper | article blogposting json-ld author date
event-schema-generator | Event schema generator | Write structured data for an event with place and tickets. | calendar | event json-ld google events structured data
recipe-schema-generator | Recipe schema generator | Write structured data for a recipe with time and steps. | flame | recipe json-ld structured data cooking blog
video-schema-generator | Video schema generator | Write structured data for a video with chapters. | play | videoobject json-ld clip key moments
course-schema-generator | Course schema generator | Write structured data for a course. | graduation | course json-ld structured data training
book-schema-generator | Book schema generator | Write structured data for a book, and check its ISBN. | bookOpen | book json-ld isbn structured data author
website-schema-finder | Structured data finder | See which kinds of structured data a site uses. | search | find schema markup competitor json-ld checker`,
  "measure-tests": `
ab-test-duration-calculator | A/B test duration calculator | Find out how long a test has to run. | clock | ab test sample size how long split test
conversion-uplift-calculator | Conversion uplift calculator | See what a better conversion rate earns in a year. | trendingUp | conversion rate increase revenue calculator
conversion-funnel-calculator | Conversion funnel calculator | Find the step where you lose the most people. | layers | funnel drop off calculator checkout steps`,
  "measure-data": `
traffic-change-calculator | Traffic change calculator | See which source made your traffic go up or down. | activity | traffic drop analysis by source calculator
utm-link-checker | UTM link checker | Find mistakes in your campaign links. | check | utm parameters validator campaign url
ga4-event-code-generator | GA4 event code generator | Get the code that counts forms, clicks and sales. | code | google analytics 4 event tracking gtag
server-log-bot-analyzer | Server log bot analyzer | See which bots visit your site, and what they read. | monitor | log file analysis googlebot crawl
page-value-calculator | Page value calculator | Work out what one visit to a page is worth. | dollar | page value google analytics revenue per visit`,
  "store-goods": `
product-title-checker | Product title checker | Check product titles for Google, Amazon, eBay and Etsy. | check | product title length checker shopping amazon etsy
product-feed-checker | Product feed checker | Find the faults in a feed before Google does. | list | google merchant center feed validator
sku-generator | SKU generator | Make article numbers for every size and colour. | hash | sku code generator product variants stock
barcode-number-checker | Barcode number checker | Check EAN, UPC and GTIN numbers, or add the last digit. | barChart | ean 13 upc check digit gtin validator`,
  "store-money": `
marketplace-profit-calculator | Marketplace profit calculator | See what is left after fees, postage, ads and returns. | dollar | amazon etsy ebay seller fee profit calculator
cart-abandonment-calculator | Cart abandonment calculator | See what the carts left behind are worth. | cart | abandoned cart rate calculator revenue
average-order-value-calculator | Average order value calculator | Work out what people spend each time they buy. | receipt | aov calculator ecommerce average basket
shipping-threshold-calculator | Shipping threshold calculator | Find the order value from which you can pay the postage. | gift | delivery minimum order postage included store
return-rate-calculator | Return rate calculator | See what returns cost you. | refresh | product return rate cost calculator ecommerce`,
  "copy-check": `
sales-copy-checker | Sales copy checker | Check whether your text talks to the reader and asks for something. | check | copywriting checker you we sales page
filler-word-finder | Filler word finder | Find empty words and worn-out phrases. | search | remove filler words cliche finder
passive-voice-checker | Passive voice checker | Find sentences that hide who does what. | eye | passive voice detector active sentence
sentence-length-checker | Sentence length checker | See your longest sentences first. | ruler | average sentence length words per sentence
power-word-finder | Power word finder | See which strong words your headline uses. | zap | power words headline emotional words`,
  "copy-write": `
call-to-action-generator | Call to action generator | Get button texts that say what happens next. | target | cta button text generator
product-description-template | Product description template | Turn a few facts into a description. | penSquare | product description writer template shop
press-release-template | Press release template | Put your news into the form that papers expect. | newspaper | press release generator format example`,
};
export const WEB_TOOLS = Object.entries(LIST).flatMap(([sub, text]) => {
  const { cat } = WEB_SUBS.find((s) => s.id === sub), { tone } = WEB_CATEGORIES.find((c) => c.id === cat);
  return text.trim().split("\n").map((l) => { const [id, name, about, icon, keywords] = l.split(" | ").map((x) => x.trim()); return { id, cat, sub, name, about, icon, tone, keywords }; });
});
