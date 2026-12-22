/**
 * Shared channel-input parsing + quota-safe resolution for YouTube tools.
 *
 * Cheap path (1 quota unit): @handle / channel URL / raw UC... ID via
 * channels.list (forHandle or id). If that returns zero items and the input
 * isn't a confirmed URL/ID (i.e. it's plausibly a free-text channel name),
 * falls back to search.list?type=channel (100 quota units, capped at 100
 * search calls/day by Google) to resolve a channelId, then re-fetches full
 * stats via channels.list byId (1 more unit) so callers always get the same
 * shaped channel object.
 */

import { callWorkerBackend } from './worker-backend.js';

export const CHANNEL_SEARCH_HINT = "Tip: pasting an @handle or channel URL is faster and more reliable than typing a name.";
const NOT_FOUND_MESSAGE = "No channel found matching that name. Try pasting the channel's @handle or URL instead for a more reliable match.";

export function parseChannelInput(raw) {
  const text = String(raw || '').trim();
  if (!text) return null;
  if (/^UC[a-zA-Z0-9_-]{22}$/.test(text)) return { type: 'id', value: text };
  let handle = null;
  try {
    const url = new URL(text.includes('://') ? text : `https://${text}`);
    const atMatch = url.pathname.match(/\/@([a-zA-Z0-9_.-]+)/);
    if (atMatch) handle = atMatch[1];
    const chMatch = url.pathname.match(/\/channel\/(UC[a-zA-Z0-9_-]{22})/);
    if (chMatch) return { type: 'id', value: chMatch[1] };
  } catch {
    if (text.startsWith('@')) handle = text.slice(1);
  }
  if (!handle && text.startsWith('@')) handle = text.slice(1);
  if (!handle && /^[a-zA-Z0-9_.-]+$/.test(text)) handle = text;
  if (handle) return { type: 'handle', value: handle };
  // Doesn't look like a URL/handle/raw-ID at all — plausibly a free-text name.
  return { type: 'name', value: text };
}

async function searchFallback(toolSlug, query) {
  let searchResp;
  try {
    searchResp = await callWorkerBackend(toolSlug, 'search', { query });
  } catch (err) {
    return { error: err.message || 'Channel search request failed.' };
  }
  const { ok, status, data } = searchResp;
  if (!ok) {
    const message = data?.error?.message || data?.error;
    return { error: message || `Channel search failed with status ${status}.` };
  }
  const items = Array.isArray(data?.items) ? data.items : [];
  const channelId = items[0]?.id?.channelId;
  if (!channelId) return { error: NOT_FOUND_MESSAGE };

  let byIdResp;
  try {
    byIdResp = await callWorkerBackend(toolSlug, 'byId', { channelId });
  } catch (err) {
    return { error: err.message || 'Channel lookup request failed.' };
  }
  if (!byIdResp.ok) {
    const message = byIdResp.data?.error?.message || byIdResp.data?.error;
    return { error: message || `Request failed with status ${byIdResp.status}.` };
  }
  const byIdItems = Array.isArray(byIdResp.data?.items) ? byIdResp.data.items : [];
  if (!byIdItems[0]) return { error: NOT_FOUND_MESSAGE };
  return { item: byIdItems[0], viaSearch: true };
}

/**
 * Resolve a channel-input string to a channels.list `item` object, using the
 * search fallback only when the cheap path can't find anything.
 *
 * @param {string} toolSlug - worker tool slug (must declare byId/byHandle/search endpoints)
 * @param {string} rawInput - raw text typed/pasted by the user
 * @returns {Promise<{ item?: object, error?: string, viaSearch?: boolean }>}
 */
export async function resolveChannelItem(toolSlug, rawInput) {
  const parsed = parseChannelInput(rawInput);
  if (!parsed) return { error: 'Enter a valid channel @handle, URL, channel ID, or name.' };

  if (parsed.type === 'name') {
    return searchFallback(toolSlug, parsed.value);
  }

  let resp;
  try {
    resp = parsed.type === 'id'
      ? await callWorkerBackend(toolSlug, 'byId', { channelId: parsed.value })
      : await callWorkerBackend(toolSlug, 'byHandle', { handle: parsed.value });
  } catch (err) {
    return { error: err.message || 'Channel lookup request failed.' };
  }

  const { ok, status, data } = resp;
  if (!ok) {
    const message = data?.error?.message || data?.error;
    return { error: message || `Request failed with status ${status}.` };
  }

  const items = Array.isArray(data?.items) ? data.items : [];
  if (items.length > 0) return { item: items[0] };

  // Cheap path resolved with zero results — if it was a handle-shaped bare
  // word, it's still plausibly a free-text name, so try the search fallback.
  if (parsed.type === 'handle') {
    return searchFallback(toolSlug, parsed.value);
  }
  return { error: 'No channel found for that handle/URL/ID.' };
}
