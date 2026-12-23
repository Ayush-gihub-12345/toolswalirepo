// The Web and SEO tools. One line per tool under its heading: id | name | what it does | icon | search words
const TONE = { "seo-check": "#4338ca", "seo-words": "#0f766e", "seo-make": "#b45309", "seo-money": "#15803d" };
const LIST = {
  "seo-check": `
seo-page-checker | SEO page checker | Check a page's title, headings, pictures, links, speed and more, with a list of what to fix. | search | audit website analyzer on page score grader
meta-tag-checker | Meta tag checker | See the title, description and every meta tag of a page, and what is wrong with them. | code | meta description title analyzer viewer
heading-checker | Heading checker | See the headings of a page as an outline, and find skipped or missing levels. | list | h1 h2 structure outline
image-alt-checker | Image alt text checker | Find the pictures on a page that have no alt text. | image | missing alt attribute accessibility
page-link-checker | Page link checker | List every link on a page, inside and outside the site, with its words and rel. | external | internal external nofollow dofollow links extractor
broken-link-checker | Broken link checker | Find links on a page that lead nowhere. | x | dead links 404 finder
bulk-url-status-checker | Bulk URL status checker | Check the status of up to 60 addresses at once. | list | http status code 404 301 list
redirect-checker | Redirect checker | Follow an address through each redirect to where it ends. | switch | 301 302 chain trace unshorten
www-redirect-checker | WWW and HTTPS redirect checker | See whether all four ways to type your address lead to one place. | gitCompare | http https www non-www canonical domain
http-header-checker | HTTP header checker | See the headers a page sends, with a check of the safety ones. | receipt | response headers security cache hsts csp
indexability-checker | Indexability checker | See whether something stops Google from showing a page. | eye | noindex google index crawl test
canonical-checker | Canonical tag checker | See which address a page calls its main one, and whether it works. | target | rel canonical duplicate
hreflang-checker | Hreflang checker | Check the language links of a page, and whether the other pages link back. | languages | international multilingual tags test
open-graph-checker | Open Graph checker | See how a page looks when people share its link. | share | og tags preview facebook twitter card link preview
schema-markup-checker | Schema markup checker | Check the structured data of a page or of your own code. | shieldCheck | json-ld validator rich results test
robots-txt-tester | Robots.txt tester | See whether robots.txt lets a robot open a page, and which rule decides. | shield | googlebot blocked validator
sitemap-checker | XML sitemap checker | Open a sitemap, check it for faults and list its pages. | layers | validator sitemap.xml extractor urls
page-size-checker | Web page size checker | Measure the HTML of a page, its elements, scripts and time to answer. | gauge | website weight speed text ratio dom
seo-content-checker | SEO content checker | Count the words of a page, and see how often and where a keyword is used. | feather | word count keyword density on page
page-keyword-extractor | Web page keyword extractor | See the words and phrases a page is about, by weight. | key | competitor keywords from url
page-seo-comparison | Page SEO comparison | Put your page next to another one, tag by tag. | scale | competitor compare two pages
seo-url-checker | SEO URL checker | Check an address for length, words and signs, and get a cleaner one. | check | friendly permalink analyzer
favicon-checker | Favicon checker | See the icons of a website, and which ones are missing. | star | site icon test apple touch
website-technology-checker | Website technology checker | See what a website is made with, from its builder to its scripts. | monitor | what cms wordpress shopify detector tech stack
webpage-text-extractor | Web page text extractor | Get the text of a page without menus and buttons. | bookOpen | extract content from url copy text
url-extractor | URL extractor | Pull every web address out of a text or HTML. | download | link extractor from text
subdomain-finder | Subdomain finder | List the known subdomains of a domain. | globe | certificate search domains lookup`,
  "seo-words": `
google-keyword-tool | Google keyword tool | Find what people type into Google, from A to Z or as questions. | search | keyword research planner autocomplete suggestions
related-keywords-finder | Related keywords finder | Ask six search boxes at once for keywords near yours. | sparkles | similar lsi keywords generator
question-keyword-finder | Question keyword finder | Find the questions people ask about a topic. | lightbulb | people also ask answer questions faq ideas
amazon-keyword-tool | Amazon keyword tool | Find what shoppers type into Amazon. | cart | product keywords seller listing
ebay-keyword-tool | eBay keyword tool | Find what shoppers type into eBay. | cart | product title keywords seller
yahoo-keyword-tool | Yahoo keyword tool | Find what people type into Yahoo. | search | keyword suggestions
yandex-keyword-tool | Yandex keyword tool | Find what people type into Yandex. | search | russian keywords suggestions
duckduckgo-keyword-tool | DuckDuckGo keyword tool | Find what people type into DuckDuckGo. | search | keyword suggestions
wikipedia-keyword-tool | Wikipedia keyword tool | Find articles around a topic, to plan your own. | book | topic ideas entities
keyword-combiner | Keyword combiner | Join two or three lists of words into every keyword they make. | plus | merge words mixer multiplier generator
keyword-grouping-tool | Keyword grouping tool | Sort a long list of keywords into groups, one for each page. | grid | cluster clustering
keyword-list-cleaner | Keyword list cleaner | Remove double, short and unwanted keywords from a list. | refresh | remove duplicates dedupe
keyword-intent-checker | Keyword intent checker | See whether searchers want to learn, compare or buy, for each keyword. | compass | search intent classifier
keyword-gap-finder | Keyword gap finder | Compare two lists and see the keywords you are missing. | gitCompare | content gap compare lists`,
  "seo-make": `
title-tag-generator | Title tag generator | Get page titles that fit in Google, for five kinds of page. | penSquare | seo title maker headline
google-snippet-preview | Google snippet preview | See how your title and description look in Google, and where they are cut. | eye | serp simulator preview tool
meta-description-checker | Meta description checker | Check the length and words of a meta description. | check | length pixels 155 characters
open-graph-generator | Open Graph generator | Make the tags that give a shared link its title and picture. | share | og tags twitter card maker
schema-markup-generator | Schema markup generator | Make structured data for articles, products, shops, events, recipes and more. | code | json-ld rich results product local business
faq-schema-generator | FAQ schema generator | Turn questions and answers into structured data and HTML. | quote | faqpage json-ld
breadcrumb-schema-generator | Breadcrumb schema generator | Make breadcrumbs as structured data and as HTML. | skipNext | breadcrumblist json-ld
xml-sitemap-generator | XML sitemap generator | Turn a list of pages into a sitemap.xml file. | layers | sitemap maker create
hreflang-generator | Hreflang tag generator | Make language tags for the head, a sitemap or a header. | languages | international multilingual
canonical-tag-generator | Canonical tag generator | Make canonical tags, without the tracking parts of an address. | target | rel canonical duplicate content
robots-meta-tag-generator | Robots meta tag generator | Make a noindex tag, or set how much of a page search may show. | shield | noindex nofollow x-robots-tag
redirect-rule-generator | Redirect rule generator | Make 301 rules for Apache, Nginx, Netlify and Next.js from a list. | switch | htaccess 301 redirects
utm-link-builder | UTM link builder | Add campaign names to a link, for your visitor numbers. | external | campaign url tracking google analytics
google-search-link-builder | Google search builder | Build a precise Google search by site, title, file or date, as a link. | compass | advanced operators site intitle filetype
google-review-link-generator | Google review link generator | Make a link that opens the review box of your business. | star | place id local reviews`,
  "seo-money": `
website-worth-calculator | Website worth calculator | Estimate what a website may sell for, from its profit. | dollar | value price sell valuation
website-revenue-calculator | Website revenue calculator | Work out what a website earns from ads and sales. | receipt | adsense income earnings traffic
seo-roi-calculator | SEO ROI calculator | See when the cost of SEO is earned back, month by month. | trendingUp | return on investment payback
organic-traffic-value-calculator | Organic traffic value calculator | See what your clicks from search would cost as ads. | gauge | traffic value cpc
search-traffic-forecast-calculator | Search traffic forecast calculator | See how many visits a better place in Google may bring. | barChart | ctr by position ranking clicks`,
};
export const SEO_TOOLS = Object.entries(LIST).flatMap(([sub, text]) => text.trim().split("\n").map((l) => {
  const [id, name, about, icon, keywords] = l.split("|").map((x) => x.trim());
  return { id, cat: "seo", sub, name, about, icon, tone: TONE[sub], keywords };
}));
