// A plain link. Every page is a ready-made file (scripts/ready-pages.mjs), so the browser opens the next one itself: Next's
// own link would first ask for page data that such a file does not hold. Works on the server and in the browser.
export default function Link({ prefetch, scroll, replace, ...rest }) {
  return <a {...rest} />;
}
