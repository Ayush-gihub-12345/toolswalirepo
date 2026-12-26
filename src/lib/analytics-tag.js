// Google Analytics belongs to the live site only. A build setting is not enough: a developer's own machine and the
// workers.dev addresses run the same code, so the tag asks the browser where it is before loading anything.
export const GA_ID = "G-42XWW9D7JK";

// Nothing is loaded until the visitor accepts on the welcome card (lib/consent.js). Taking it back stops the counting.
// Only the landing view is sent here. GA4's enhanced measurement ("page changes based on browser history events", on
// for this stream) counts later in-app navigations, so sending more would count each click twice.
export const ANALYTICS_TAG = `(function () {
  if (!/(^|\\.)bookqubit\\.com$/.test(location.hostname)) return;
  var on = false;
  function start() {
  window["ga-disable-${GA_ID}"] = false;
  if (on) return;
  on = true;
  var tag = document.createElement("script");
  tag.async = true;
  tag.src = "https://www.googletagmanager.com/gtag/js?id=${GA_ID}";
  document.head.appendChild(tag);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", "${GA_ID}");
  }
  addEventListener("qt-consent", function (e) { if (e.detail === "yes") start(); else window["ga-disable-${GA_ID}"] = true; });
  if (/(^|; )qt_ok=yes(;|$)/.test(document.cookie)) start();
})();`;
