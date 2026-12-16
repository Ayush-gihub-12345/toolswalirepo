// Small helpers shared by the QubitTools API routes.
export const reply = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

// The public address. QubitTools runs on its own Cloudflare account and BookQubit's Worker forwards
// qubittools.bookqubit.com here, so a page's origin can differ from the host this Worker sees.
export const PUBLIC_HOST = "qubittools.bookqubit.com";

// Only pages on this site may call these routes from a browser.
export function sameOrigin(request) {
  const origin = request.headers.get("origin");
  let host = "";
  try { host = origin ? new URL(origin).host : ""; } catch { return false; }
  const ours = !origin || host === PUBLIC_HOST || host === request.headers.get("host");
  const site = request.headers.get("sec-fetch-site");
  // Behind the forward the browser calls the page "same-origin"; the Worker sees another host, which is fine.
  if (site && site !== "same-origin") return false;
  return ours;
}

/** The visitor as BookQubit's forward saw them, trusted only with the shared key (secret QT_PROXY_KEY). */
function forwarded(request, env) {
  const key = env?.QT_PROXY_KEY;
  if (!key || request.headers.get("x-qt-key") !== key) return null;
  try { return JSON.parse(request.headers.get("x-qt-visitor") || "null"); } catch { return null; }
}

/** IP and network details of the visitor: forwarded ones when trusted, otherwise this request's own. */
export function visitor(request, cf, env) {
  const f = forwarded(request, env);
  if (f) return { ...f, known: true };
  const h = request.headers;
  const c = cf || {};
  return {
    ip: h.get("cf-connecting-ip") || (h.get("x-forwarded-for") || "").split(",")[0].trim() || "",
    country: c.country || h.get("cf-ipcountry") || "",
    region: c.region || "", city: c.city || "", timezone: c.timezone || "",
    asn: c.asn || "", org: c.asOrganization || "", colo: c.colo || "",
    protocol: c.httpProtocol || "", tls: c.tlsVersion || "",
    known: Boolean(cf),
  };
}

export const clientKey = (request, env) => forwarded(request, env)?.ip || request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "local";
