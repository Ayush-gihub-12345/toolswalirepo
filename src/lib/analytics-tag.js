// Google Analytics belongs to the live site only. A build setting is not enough: a developer's own machine and the
// workers.dev addresses run the same code, so the tag asks the browser where it is before loading anything.
export const GA_ID = "G-42XWW9D7JK";

// Only the landing view is sent here. GA4's enhanced measurement ("page changes based on browser history events", on
// for this stream) counts later in-app navigations, so sending more would count each click twice.
export const ANALYTICS_TAG = `(function () {
  if (!/(^|\\.)bookqubit\\.com$/.test(location.hostname)) return;
  var tag = document.createElement("script");
  tag.async = true;
  tag.src = "https://www.googletagmanager.com/gtag/js?id=${GA_ID}";
  document.head.appendChild(tag);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", "${GA_ID}");
})();`;
