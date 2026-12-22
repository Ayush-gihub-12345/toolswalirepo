// Tells the site that a tool page was opened or that a search found nothing. Only a total is kept (see /api/qubit/count).
export function count(what) {
  try {
    fetch("/api/qubit/count", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(what), keepalive: true }).catch(() => {});
  } catch { /* counting must never get in the way */ }
}
