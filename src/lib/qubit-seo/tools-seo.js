// Page text for the Web and SEO tools. Each entry: title | step | step | step, then two or more questions with answers.
const T = `
seo-page-checker: SEO page checker: what to fix on a page | Paste the address of a page. | Press the button to check it. | Fix the red points first, then the yellow ones.
Does a good score mean a good place in Google? No. It means nothing on the page is in the way. Useful content and links from other sites decide the rest.
Why does it see less than I do? It reads the HTML the server sends. Text that a script adds later may be missing, and some search engines miss it too.
meta-tag-checker: Meta tag checker: title, description and more | Paste the address of a page. | Press the button to read its tags. | Compare each tag with the notes next to it.
How long should a title be? Up to about 60 characters. Google cuts by width, so wide letters count for more.
Does Google use the keywords tag? No. Google has ignored it since 2009.
heading-checker: Heading checker: see the outline of a page | Paste the address of a page. | Press the button to list its headings. | Look for skipped levels and empty headings.
Can a page have two H1 headings? Yes, Google copes with it. One H1 is still clearer for readers and screen readers.
Why should levels not be skipped? People who use a screen reader move by heading level, so a jump from H2 to H4 looks like a missing part.
image-alt-checker: Image alt text checker: find missing alt text | Paste the address of a page. | Press the button to list its pictures. | Add alt text to the ones that need it.
What is good alt text? A short line that says what the picture shows, as you would say it on the phone.
Should every picture have alt text? Pictures that only decorate need an empty one, written as alt="". Screen readers then skip them.
page-link-checker: Page link checker: every link on a page | Paste the address of a page. | Press the button to list its links. | Sort by inside, outside or nofollow, and save the list.
What does nofollow mean? It tells search engines that you do not vouch for the link. Paid links should have sponsored or nofollow.
How many links may a page have? There is no fixed limit. Keep only the links that help the reader.
broken-link-checker: Broken link checker: find dead links on a page | Paste the address of a page. | Press the button and wait while each link is opened. | Fix or remove the ones that fail.
Why is a link marked although it opens for me? Some sites turn away automatic visitors. Open such a link yourself before you remove it.
Do broken links hurt a site? They annoy readers and waste the visits of search engines. A few of them do no great harm.
bulk-url-status-checker: Bulk URL status checker: many addresses at once | Paste up to 60 addresses, one on each line. | Press the button. | Read the status of each and save the list.
What do the numbers mean? 200 is fine, 301 and 302 send you on, 404 means not found, and 500 and up is a fault of the server.
What does 403 mean? The site refused the visit. It often happens to automatic checks while the page works for people.
redirect-checker: Redirect checker: follow a link to its end | Paste an address. | Press the button. | Read each step and the last address.
What is the difference between 301 and 302? 301 says the page moved for good. 302 says it moved for a while, so the old address stays the main one.
How many redirects are too many? One is fine. With more than one in a row, link straight to the last address.
www-redirect-checker: WWW and HTTPS redirect checker for a domain | Type your domain. | Press the button. | See whether all four addresses end at the same one.
Which is better, with www or without? Neither. Choose one and send the other to it.
Why does it matter? If both open without a redirect, search engines may see two copies of your site.
http-header-checker: HTTP header checker: what a page sends | Paste an address. | Press the button. | Read the headers and the notes on them.
What are headers? Short lines the server sends before the page, such as its type, how long to keep it and safety rules.
Which safety headers matter most? Strict-Transport-Security, Content-Security-Policy and X-Content-Type-Options are a good start.
indexability-checker: Indexability checker: can Google show this page? | Paste the address of a page. | Press the button. | Fix whatever blocks it.
The page is not blocked, so why is it not in Google? Google may not have found it yet, or may think it adds too little. Search Console tells you which.
What is the difference between noindex and robots.txt? Noindex keeps a page out of the results. Robots.txt only stops robots from opening it.
canonical-checker: Canonical tag checker: which page is the main one? | Paste the address of a page. | Press the button. | See where its canonical tag points and whether that page works.
What is a canonical tag? A line that says which address is the main one when several show the same content.
Must every page have one? No, but a tag that points to the page itself avoids mix-ups with tracking addresses.
hreflang-checker: Hreflang checker: test your language links | Paste the address of one language version. | Press the button. | Fix wrong codes and pages that do not link back.
Why must pages link back? Google ignores a pair when only one side names the other.
Which code is right for the United Kingdom? Use en-GB. The code en-UK does not exist.
open-graph-checker: Open Graph checker: how your link looks when shared | Paste the address of a page. | Press the button. | Look at the preview and add the tags that are missing.
Which picture size is best? 1200 by 630 pixels works on most apps.
Why does an app still show the old picture? Apps keep a copy. Facebook and LinkedIn have their own page where you can ask for a new one.
schema-markup-checker: Schema markup checker: test your structured data | Paste an address or your own code. | Press the button. | Fill in the parts that are missing.
Does right markup promise a rich result? No. It makes the page able to get one, and Google decides.
Which kind should I use? JSON-LD. Google recommends it, and it stays apart from the rest of the page.
robots-txt-tester: Robots.txt tester: is this page blocked? | Type the page address and choose the robot. | Press the button. | Read which rule decides.
Which rule wins? The longest one that fits. When two are equally long, the one that allows wins.
Does robots.txt hide a page? No. A blocked page can still show up in results without a description. Use noindex to hide it.
sitemap-checker: XML sitemap checker: find faults and list pages | Paste the address of a sitemap or a website. | Press the button. | Read the notes and save the list of pages.
How large may a sitemap be? 50,000 addresses or 50 MB. Beyond that, use several sitemaps and one index file.
Where do sites keep it? Often at /sitemap.xml. The robots.txt file usually names it.
page-size-checker: Web page size checker: how heavy is a page? | Paste the address of a page. | Press the button. | Read its size, elements and scripts.
Does it count pictures? It measures the HTML and counts the pictures, scripts and styles. It does not download those.
What is a good size? Most pages stay under 100 KB of HTML. Google reads only the first part of very large files.
seo-content-checker: SEO content checker: words and keyword use | Paste an address and type your keyword. | Press the button. | See where the keyword is used and where it is missing.
How often should I use a keyword? There is no right number. Use it in the title, the first lines and a heading, then write naturally.
Is longer text better? Not by itself. Write as much as the question needs.
page-keyword-extractor: Web page keyword extractor: what is a page about? | Paste the address of a page. | Press the button. | Read its main words and phrases.
How are the words weighed? By how often they appear, with more weight in the title and headings.
Can I use it on other sites? Yes, on any page that opens without signing in.
page-seo-comparison: Page SEO comparison: your page next to another | Paste both addresses. | Press the button. | Look at the rows where the other page does better.
Which page should I compare with? One that ranks in the first three places for your keyword.
Should I copy what they do? No. See what their readers get and give yours something better.
seo-url-checker: SEO URL checker: is your address clean? | Type or paste an address. | Read the notes on it. | Copy the cleaner version if you like it.
Should I change old addresses? Only with a good reason. If you do, send the old one to the new one with a 301.
Hyphen or underscore? Hyphen. Google reads it as a space between words.
favicon-checker: Favicon checker: which site icons are there? | Type a website. | Press the button. | See each icon and what is missing.
Which size does Google want? A square of at least 48 by 48 pixels.
Why does Google still show the old icon? It visits icons rarely, so a change can take days or weeks.
website-technology-checker: Website technology checker: what is it made with? | Type a website. | Press the button. | Read what it uses.
How does it know? Builders and scripts leave marks in the HTML and in the headers of a page.
Why is something missing? Some sites remove these marks, and some scripts load only later.
webpage-text-extractor: Web page text extractor: only the words | Paste the address of a page. | Press the button. | Copy the text or save it.
Does it work on every page? It works on pages that open without signing in and send their text in the HTML.
May I publish the text? Only with permission of the owner, unless the page says you may.
url-extractor: URL extractor: get all links out of a text | Paste text or HTML. | Read the list of addresses. | Copy it or save it as a file.
Does it remove doubles? Yes. Each address appears once.
Does it find addresses without https? It finds those that start with www and adds https.
subdomain-finder: Subdomain finder: list the names under a domain | Type a domain. | Press the button. | Read the list and save it.
Where does the list come from? From public records of the security certificates that were made for the domain.
Why is one of mine missing? It may use a certificate for all names at once, such as *.example.com, or have none.
google-keyword-tool: Google keyword tool: what people type | Type a keyword and choose the country. | Press Find keywords. | Save the list as a file.
Does it show how often each is searched? No. Google shares that only in Google Ads Keyword Planner.
In what order do they come? In the order Google gives them, which leans on how popular and fresh they are.
related-keywords-finder: Related keywords finder: six search boxes at once | Type a keyword. | Press Find related keywords. | Start with the ones that several places suggest.
Which places does it ask? Google, DuckDuckGo, YouTube, Yahoo, Wikipedia and Amazon.
Why is the list different by country? Google suggests what people near you search for.
question-keyword-finder: Question keyword finder: what do people ask? | Type a topic. | Press Find questions. | Use them as headings or in a list of questions.
Where do the questions come from? From what Google suggests after words such as how, what, why and can.
How should I answer them? Give the short answer in the first sentence, then explain.
amazon-keyword-tool: Amazon keyword tool: what shoppers type | Type a product. | Press Find keywords. | Use the fitting ones in your title and points.
Which Amazon shop is it? The one in the United States.
Where should keywords go? The most important ones in the title, others in the points and the hidden search terms.
ebay-keyword-tool: eBay keyword tool: words for your listing title | Type a product. | Press Find keywords. | Fill your title with the fitting ones.
How long can an eBay title be? 80 characters. Use as many as you can with words that fit.
Should I repeat words? No. Each word counts once.
yahoo-keyword-tool: Yahoo keyword tool: search ideas from Yahoo | Type a keyword. | Press Find keywords. | Compare the list with the one from Google.
Is Yahoo worth the work? Yahoo gets its results from Bing, so a page that does well there shows up in both.
Why are there few ideas? Yahoo suggests less for rare topics. Try a shorter keyword.
yandex-keyword-tool: Yandex keyword tool: search ideas from Yandex | Type a keyword, in Russian for most ideas. | Press Find keywords. | Save the list as a file.
Who uses Yandex? It is widely used in Russia, Belarus and Kazakhstan.
Does it work in English? Yes, but with fewer ideas.
duckduckgo-keyword-tool: DuckDuckGo keyword tool: search ideas | Type a keyword. | Press Find keywords. | Look for ideas that Google does not show.
Why are the ideas different from Google? They are the same for everyone and do not depend on earlier searches.
Can I choose a country? No. DuckDuckGo gives one list for all.
wikipedia-keyword-tool: Wikipedia keyword tool: plan a topic | Type a topic and choose the language. | Press Find keywords. | Turn the names into a list of articles.
Why use Wikipedia for this? Its article names show how a topic is split into parts.
Are these searches? No. They are names of articles, so check them with the Google keyword tool.
keyword-combiner: Keyword combiner: join lists of words | Write your words in the boxes, one on each line. | Choose the order. | Copy the list or save it.
What is it good for? For ads and for shops with many brands, sizes or cities.
How many can it make? It multiplies the lists: 10, 10 and 5 words give 500 keywords.
keyword-grouping-tool: Keyword grouping tool: one group for each page | Paste your keywords, one on each line. | Read the groups. | Save them as a file.
How are they grouped? By the words they share.
Why group keywords? One page can rank for many close keywords, so you do not need a page for each.
keyword-list-cleaner: Keyword list cleaner: remove doubles | Paste your list. | Set what to leave out. | Copy the clean list.
What counts as the same? The same words in any order, unless you turn that off. Capitals and quotes do not matter.
Can I leave out certain words? Yes. Write them with commas between, and every keyword with one of them goes.
keyword-intent-checker: Keyword intent checker: learn, compare or buy? | Paste your keywords, one on each line. | Read what searchers most likely want. | Make the kind of page that fits.
Why does intent matter? A shop page rarely ranks when people want a guide, and the other way round.
What if it says not clear? Search the keyword and look at the first results. They show what Google thinks people want.
keyword-gap-finder: Keyword gap finder: which ones are you missing? | Paste your keywords in the first box. | Paste the other list in the second. | Read the ones only they have.
Where do I get their keywords? From an SEO program, or from their page with the web page keyword extractor.
Must I use all of them? No. Keep only the ones that fit what you offer.
title-tag-generator: Title tag generator: titles that fit in Google | Type your keyword and brand. | Choose the kind of page. | Copy the title you like and make it yours.
Where should the keyword go? Near the front, as long as it reads well.
Should the brand be in the title? At the end is usual. Leave it out if the title gets too long.
google-snippet-preview: Google snippet preview: how will it look? | Type your title and description. | Look at both previews. | Shorten what gets cut.
Why does Google show another title? It can use a heading or other text from your page when that fits the search better.
How long is too long? A title may be about 580 pixels wide and a description about 920 on a computer.
meta-description-checker: Meta description checker: length and words | Paste your description. | Type the keyword if you want. | Read the notes and fix it.
Does the description change my place in Google? Not directly. A good one gets more people to click.
Can I leave it empty? Yes. Google then takes a part of your page.
open-graph-generator: Open Graph generator: tags for shared links | Fill in the title, text and picture. | Look at the preview. | Copy the tags into the head of your page.
Do I need Twitter tags as well? X reads the Open Graph tags too. It needs only the one that sets the card size.
Where do the tags go? Between the head tags of the page.
schema-markup-generator: Schema markup generator: make JSON-LD | Choose what the page is about. | Fill in the boxes. | Copy the code into your page.
Is it safe to leave boxes empty? Yes, empty parts are left out. Google needs some of them, and the schema markup checker tells you which.
Can one page have two kinds? Yes. Put in one block for each.
faq-schema-generator: FAQ schema generator: questions to JSON-LD | Write each question with its answer below. | Leave an empty line between them. | Copy the code.
Will Google show my questions? Only for well-known health and government sites since 2023. The markup does no harm on others.
Must the text match the page? Yes. The same questions and answers have to be visible on it.
breadcrumb-schema-generator: Breadcrumb schema generator: JSON-LD and HTML | Write each step with its address. | Read both results. | Copy the one you need.
What are breadcrumbs? The small line of links that shows where a page sits, such as Home, Recipes, Bread.
Does the last step need an address? No. It is the page itself.
xml-sitemap-generator: XML sitemap generator: from a list of pages | Paste your page addresses. | Set the date of the last change if you know it. | Save the file and upload it to your site.
Where do I put the file? In the top folder of the site, so that it opens at example.com/sitemap.xml.
How do I tell Google? Add it in Search Console and name it in robots.txt.
hreflang-generator: Hreflang tag generator: for sites in many languages | Write a language code and address on each line. | Choose where the tags go. | Copy the result to every version.
What is x-default? The page for people whose language is not in the list.
Do I need a country in the code? Only if you have pages for different countries that share a language.
canonical-tag-generator: Canonical tag generator: one main address | Paste your addresses. | Choose what to remove. | Copy the tag into the head of each page.
Which parts count as tracking? Parts such as utm_source, gclid and fbclid. They change nothing on the page.
Can it point to another site? Yes, when the same article is published on both.
robots-meta-tag-generator: Robots meta tag generator: noindex and more | Choose what search engines may do. | Copy the tag. | Put it in the head of the page.
How fast does noindex work? The page goes away after the search engine opens it again, which can take days or weeks.
Do I need a tag to allow everything? No. Without a tag, search engines may show the page and follow its links.
redirect-rule-generator: Redirect rule generator: Apache, Nginx and more | Write old and new addresses, one pair on each line. | Choose 301 or 302. | Copy the rules for your server.
Which one do I need? Most shared hosting uses Apache and the .htaccess file. Ask your host if you are not sure.
How long should redirects stay? At least a year, and longer if people still use the old links.
utm-link-builder: UTM link builder: see where visitors come from | Paste your page address. | Fill in source, medium and campaign. | Copy the link and use it.
Do capitals matter? Yes. Email and email show up as two different things, so keep to small letters.
Does it change the page? No. The added parts are only read by your visitor statistics.
google-search-link-builder: Google search builder: search with precision | Fill in the boxes you need. | Read the search it makes. | Open it or copy the link.
What does site do? It shows only pages of one website.
Can I search for files? Yes. Choose a kind of file, such as PDF.
google-review-link-generator: Google review link generator for your business | Find your Place ID and paste it. | Type the name of the business. | Copy the link and send it to customers.
Where do I find my Place ID? In Google's Place ID Finder. Search for your business and copy the code.
May I offer something for a review? No. Google does not allow it and may remove the reviews.
website-worth-calculator: Website worth calculator: what could it sell for? | Type the profit of a month. | Answer the questions about the site. | Read the likely price.
Why does it use profit and not visits? Buyers pay for income. A site with many visits and no income is hard to price.
Is the price certain? No. It is a guide from usual sales, and the real price is what a buyer pays.
website-revenue-calculator: Website revenue calculator: ads and sales | Type your visits and pages. | Add your ad income and sales. | Read what is left after costs.
What does an ad pay for 1,000 views? It depends on the topic and country. A few dollars is common, and finance pays far more.
Where do I find my numbers? Visits are in your statistics, and the ad income is in your ad account.
seo-roi-calculator: SEO ROI calculator: when does it pay off? | Type the visits you expect and what a sale brings. | Add the cost of a month. | Read the month in which the costs are earned back.
How long does SEO take? Often 6 to 12 months for a new site, and less for one that already ranks.
What is a good return? Anything above 0% earns more than it costs. Compare it with what ads give you.
organic-traffic-value-calculator: Organic traffic value calculator | Write your keywords with clicks and price. | Read the value of each. | Save the table.
Where do I get the price of a click? In Google Ads Keyword Planner, as the bid for the top of the page.
Is this what I earn? No. It is what you would pay for the same clicks as ads.
search-traffic-forecast-calculator: Search traffic forecast: visits by place in Google | Type the searches in a month. | Type your place now and the one you aim for. | Read the extra visits.
How many people click the first result? About a quarter to a third. The tenth gets two or three in a hundred.
Why are my real numbers lower? Ads, maps and answers above the results take part of the clicks.`;
export const SEO_TOOLS_TEXT = {};
let now = null;
for (const line of T.trim().split("\n")) {
  const m = /^([a-z0-9-]+): (.+)$/.exec(line);
  if (m && m[2].includes(" | ")) { const [title, ...steps] = m[2].split(" | "); now = SEO_TOOLS_TEXT[m[1]] = { title, steps, faq: [] }; }
  else { const at = line.indexOf("? ") + 1; now.faq.push([line.slice(0, at), line.slice(at + 1)]); }
}
