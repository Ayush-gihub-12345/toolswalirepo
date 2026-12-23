// The Web and SEO tools. One line per tool under its heading: id | name | what it does | icon | search words
const TONE = { "seo-page": "#4338ca", "seo-words": "#0f766e", "seo-make": "#b45309", "seo-money": "#15803d" };
const LIST = {
  "seo-page": `
meta-tag-checker | Meta tag checker | See the title, description and every meta tag of a page, and what is wrong with them. | code | meta description title analyzer viewer
bulk-url-status-checker | Bulk URL status checker | Check the status of up to 60 addresses at once. | list | http status code 404 301 list
www-redirect-checker | WWW and HTTPS redirect checker | See whether all four ways to type your address lead to one place. | gitCompare | http https www non-www canonical domain
canonical-checker | Canonical tag checker | See which address a page calls its main one, and whether it works. | target | rel canonical duplicate
hreflang-checker | Hreflang checker | Check the language links of a page, and whether the other pages link back. | languages | international multilingual tags test
page-size-checker | Web page size checker | Measure the HTML of a page, its elements, scripts and time to answer. | gauge | website weight speed text ratio dom
page-keyword-extractor | Web page keyword extractor | See the words and phrases a page is about, by weight. | key | competitor keywords from url
page-seo-comparison | Page SEO comparison | Put your page next to another one, tag by tag. | scale | competitor compare two pages
favicon-checker | Favicon checker | See the icons of a website, and which ones are missing. | star | site icon test apple touch
website-technology-checker | Website technology checker | See what a website is made with, from its builder to its scripts. | monitor | what cms wordpress shopify detector tech stack
webpage-text-extractor | Web page text extractor | Get the text of a page without menus and buttons. | bookOpen | extract content from url copy text
url-extractor | URL extractor | Pull every web address out of a text or HTML. | download | link extractor from text
subdomain-finder | Subdomain finder | List the known subdomains of a domain. | globe | certificate search domains lookup`,
  "seo-words": `
related-keywords-finder | Related keywords finder | Ask six search boxes at once for keywords near yours. | sparkles | similar lsi keywords generator
question-keyword-finder | Question keyword finder | Find the questions people ask about a topic. | lightbulb | people also ask answer questions faq ideas
amazon-keyword-tool | Amazon keyword tool | Find what shoppers type into Amazon. | cart | product keywords seller listing
ebay-keyword-tool | eBay keyword tool | Find what shoppers type into eBay. | cart | product title keywords seller
yahoo-keyword-tool | Yahoo keyword tool | Find what people type into Yahoo. | search | keyword suggestions
yandex-keyword-tool | Yandex keyword tool | Find what people type into Yandex. | search | russian keywords suggestions
duckduckgo-keyword-tool | DuckDuckGo keyword tool | Find what people type into DuckDuckGo. | search | keyword suggestions
wikipedia-keyword-tool | Wikipedia keyword tool | Find articles around a topic, to plan your own. | book | topic ideas entities
keyword-list-cleaner | Keyword list cleaner | Remove double, short and unwanted keywords from a list. | refresh | remove duplicates dedupe
keyword-intent-checker | Keyword intent checker | See whether searchers want to learn, compare or buy, for each keyword. | compass | search intent classifier
keyword-gap-finder | Keyword gap finder | Compare two lists and see the keywords you are missing. | gitCompare | content gap compare lists`,
  "seo-make": `
title-tag-generator | Title tag generator | Get page titles that fit in Google, for five kinds of page. | penSquare | seo title maker headline
meta-description-checker | Meta description checker | Check the length and words of a meta description. | check | length pixels 155 characters
breadcrumb-schema-generator | Breadcrumb schema generator | Make breadcrumbs as structured data and as HTML. | skipNext | breadcrumblist json-ld
canonical-tag-generator | Canonical tag generator | Make canonical tags, without the tracking parts of an address. | target | rel canonical duplicate content
robots-meta-tag-generator | Robots meta tag generator | Make a noindex tag, or set how much of a page search may show. | shield | noindex nofollow x-robots-tag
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
