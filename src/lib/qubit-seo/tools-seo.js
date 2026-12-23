// Page text for the Web and SEO tools. Each entry: title | step | step | step, then two or more questions with answers.
const T = `
meta-tag-checker: Meta tag checker: title, description and more | Paste the address of a page. | Press the button to read its tags. | Compare each tag with the notes next to it.
How long should a title be? Up to about 60 characters. Google cuts by width, so wide letters count for more.
Does Google use the keywords tag? No. Google has ignored it since 2009.
bulk-url-status-checker: Bulk URL status checker: many addresses at once | Paste up to 60 addresses, one on each line. | Press the button. | Read the status of each and save the list.
What do the numbers mean? 200 is fine, 301 and 302 send you on, 404 means not found, and 500 and up is a fault of the server.
What does 403 mean? The site refused the visit. It often happens to automatic checks while the page works for people.
www-redirect-checker: WWW and HTTPS redirect checker for a domain | Type your domain. | Press the button. | See whether all four addresses end at the same one.
Which is better, with www or without? Neither. Choose one and send the other to it.
Why does it matter? If both open without a redirect, search engines may see two copies of your site.
canonical-checker: Canonical tag checker: which page is the main one? | Paste the address of a page. | Press the button. | See where its canonical tag points and whether that page works.
What is a canonical tag? A line that says which address is the main one when several show the same content.
Must every page have one? No, but a tag that points to the page itself avoids mix-ups with tracking addresses.
hreflang-checker: Hreflang checker: test your language links | Paste the address of one language version. | Press the button. | Fix wrong codes and pages that do not link back.
Why must pages link back? Google ignores a pair when only one side names the other.
Which code is right for the United Kingdom? Use en-GB. The code en-UK does not exist.
page-size-checker: Web page size checker: how heavy is a page? | Paste the address of a page. | Press the button. | Read its size, elements and scripts.
Does it count pictures? It measures the HTML and counts the pictures, scripts and styles. It does not download those.
What is a good size? Most pages stay under 100 KB of HTML. Google reads only the first part of very large files.
page-keyword-extractor: Web page keyword extractor: what is a page about? | Paste the address of a page. | Press the button. | Read its main words and phrases.
How are the words weighed? By how often they appear, with more weight in the title and headings.
Can I use it on other sites? Yes, on any page that opens without signing in.
page-seo-comparison: Page SEO comparison: your page next to another | Paste both addresses. | Press the button. | Look at the rows where the other page does better.
Which page should I compare with? One that ranks in the first three places for your keyword.
Should I copy what they do? No. See what their readers get and give yours something better.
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
Are these searches? No. They are names of articles, so check them with the keyword suggestion tool.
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
meta-description-checker: Meta description checker: length and words | Paste your description. | Type the keyword if you want. | Read the notes and fix it.
Does the description change my place in Google? Not directly. A good one gets more people to click.
Can I leave it empty? Yes. Google then takes a part of your page.
breadcrumb-schema-generator: Breadcrumb schema generator: JSON-LD and HTML | Write each step with its address. | Read both results. | Copy the one you need.
What are breadcrumbs? The small line of links that shows where a page sits, such as Home, Recipes, Bread.
Does the last step need an address? No. It is the page itself.
canonical-tag-generator: Canonical tag generator: one main address | Paste your addresses. | Choose what to remove. | Copy the tag into the head of each page.
Which parts count as tracking? Parts such as utm_source, gclid and fbclid. They change nothing on the page.
Can it point to another site? Yes, when the same article is published on both.
robots-meta-tag-generator: Robots meta tag generator: noindex and more | Choose what search engines may do. | Copy the tag. | Put it in the head of the page.
How fast does noindex work? The page goes away after the search engine opens it again, which can take days or weeks.
Do I need a tag to allow everything? No. Without a tag, search engines may show the page and follow its links.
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
