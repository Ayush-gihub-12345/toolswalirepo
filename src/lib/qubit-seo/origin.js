// The official address, on its own so server routes can read it without loading every tool's search copy.
export const QT_ORIGIN = "https://www.qubittools.bookqubit.com";
export const QT_NAME = "QubitTools";
// The icons and the sharing image load from the same address as the page. Google picks a site's favicon from its own
// domain, so a picture served from another address (the Worker's workers.dev name) is not used for the search result.
export const QT_ICONS = "/icons/qubittools";
export const QT_OG_IMAGE = `${QT_ORIGIN}/icons/qubittools/og.png`;
