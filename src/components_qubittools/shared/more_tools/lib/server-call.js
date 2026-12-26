// A POST to one of this site's own routes. Throws with a message that can be shown to the visitor.
export async function serverCall(url, body) {
  let res;
  try { res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }); }
  catch { throw new Error("Could not reach the server. Check your connection and try again."); }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || "That did not work. Please try again in a moment.");
  return data;
}
