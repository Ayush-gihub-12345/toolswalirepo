import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Loader2, Pin, PinOff, Plus, Search, X } from "../icons.jsx";
import { useGameLibrary } from '../hooks/useGameLibrary.js';
import { useCurrency } from '../lib/currency-context.jsx';
import { gameIdFromName, matchScore, parseSearchResults, rankGames, searchGames, suggestTitles } from '../lib/game-library.js';
import { GAME_TITLES } from '../data/game-titles.js';
import { fieldClass, labelClass } from '../ui/field-styles.js';
import GameBadge, { gameGradient } from './GameBadge.jsx';

/**
 * Game search and your games, shared across every Gaming Tool.
 * - Adding a game uses it in this tab only. Pin a game to keep it in your browser and see it in all Gaming Tools.
 * - selection: 'single' | 'multi' | 'none' decides how games are chosen for the tool.
 * - fields: the per-game numbers the tool needs, e.g. { sizeGb: 'Size (GB)' }.
 * - Search: type, use the arrow keys to move through the results and Enter (or a click anywhere on a row) to pick.
 */
export default function GamePicker({ selection = 'none', selectedIds = [], onChange, fields = {}, title = 'Your games' }) {
  const { games, pinnedIds, add, pin, unpin, remove, update, clearSession } = useGameLibrary();
  const { currency } = useCurrency() || {};
  const [loadingIds, setLoadingIds] = useState([]);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [listOpen, setListOpen] = useState(true);
  const [online, setOnline] = useState({ state: 'idle', results: [] });
  const hadSelection = useRef(false);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setOnline({ state: 'idle', results: [] });
      return undefined;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      setOnline((o) => ({ ...o, state: 'loading' }));
      let data = null;
      try {
        const res = await fetch(`/api/qubit/games?q=${encodeURIComponent(q)}`);
        data = res.ok ? await res.json() : null;
      } catch {
        data = null;
      }
      if (cancelled) return;
      if (!data || data.enabled === false) setOnline({ state: 'off', results: [] });
      else setOnline({ state: 'ready', results: parseSearchResults(data.results) });
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  // Once a game is chosen, fold the list away so it never piles up; it opens again from the header.
  useEffect(() => {
    if (selection !== 'none' && selectedIds.length > 0 && !hadSelection.current) setListOpen(false);
    hadSelection.current = selectedIds.length > 0;
  }, [selectedIds, selection]);

  const typed = query.trim();
  const typedId = gameIdFromName(typed);
  const known = new Set(games.map((g) => g.id));
  const suggestions = (() => {
    const live = online.results.filter((r) => !known.has(r.id));
    const seen = new Set(live.map((g) => g.id));
    // Live results come first on ties: they carry thumbnails and can fetch details.
    const local = suggestTitles(GAME_TITLES, typed, [...known], 8).filter((g) => !seen.has(g.id));
    return rankGames([...live, ...local], typed).slice(0, 8);
  })();
  const canAddTyped = typed.length >= 2 && !games.some((g) => g.id === typedId) && !suggestions.some((s) => s.name.toLowerCase() === typed.toLowerCase());
  // One flat list so the arrow keys can walk the results and the typed-name row.
  const options = [...suggestions.map((r) => ({ kind: 'result', game: r })), ...(canAddTyped ? [{ kind: 'typed', game: { name: typed } }] : [])];
  const showOptions = typed.length >= 2 && options.length > 0;

  useEffect(() => setActive(0), [typed, online.results.length]);

  const shownGames = typed ? searchGames(games, typed) : games;

  // Live details (release date, platforms, PC requirements) once a game is added, when online lookup is on.
  const fetchDetail = async (gameId, lookupId) => {
    try {
      setLoadingIds((ids) => [...ids, gameId]);
      const res = await fetch(`/api/qubit/games?id=${encodeURIComponent(lookupId)}&currency=${encodeURIComponent(currency || '')}`);
      const data = res.ok ? await res.json() : null;
      const d = data?.detail;
      if (!d) return;
      update(gameId, {
        details: { released: d.released, platforms: d.platforms, requirements: d.requirements },
        ...(d.storageGb ? { sizeGb: d.storageGb } : {}),
        ...(d.hours ? { storyHours: d.hours } : {}),
        ...(d.price && d.price.amount >= 0 ? { price: d.price.amount } : {}),
      });
    } catch {
      /* details are optional */
    } finally {
      setLoadingIds((ids) => ids.filter((x) => x !== gameId));
    }
  };

  // Titles from the built-in list and typed names have no store id yet: find it by name, then fill the details in.
  const fillByName = async (gameId, name) => {
    try {
      setLoadingIds((ids) => [...ids, gameId]);
      const res = await fetch(`/api/qubit/games?q=${encodeURIComponent(name)}`);
      const data = res.ok ? await res.json() : null;
      if (!data || data.enabled === false) return;
      const found = rankGames(parseSearchResults(data.results), name).find((r) => r.lookupId && matchScore(r.name, name) >= 80) || null;
      if (!found) return;
      update(gameId, { lookupId: found.lookupId, ...(found.image ? { image: found.image } : {}) });
      await fetchDetail(gameId, found.lookupId);
    } catch {
      /* details are optional */
    } finally {
      setLoadingIds((ids) => ids.filter((x) => x !== gameId));
    }
  };

  const select = (id) => {
    if (selection === 'single') onChange?.([id]);
    else if (selection === 'multi' && !selectedIds.includes(id)) onChange?.([...selectedIds, id]);
  };
  const toggle = (id) => {
    if (selection === 'single') onChange?.(selectedIds[0] === id ? [] : [id]);
    else if (selection === 'multi') onChange?.(selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id]);
  };
  const pick = (input, andPin) => {
    const game = add(input);
    if (!game) return;
    if (andPin) pin(game.id);
    select(game.id);
    if (input.lookupId) fetchDetail(game.id, input.lookupId);
    else if (!game.details) fillByName(game.id, game.name);
    setQuery('');
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' && showOptions) {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, options.length - 1));
    } else if (e.key === 'ArrowUp' && showOptions) {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && showOptions) {
      e.preventDefault();
      pick(options[Math.min(active, options.length - 1)].game, e.shiftKey);
    } else if (e.key === 'Escape') {
      setQuery('');
    }
  };

  const editors = selection === 'none' ? games : games.filter((g) => selectedIds.includes(g.id));
  const pinnedCount = games.filter((g) => pinnedIds.has(g.id)).length;
  const sessionCount = games.length - pinnedCount;
  const chosen = games.filter((g) => selectedIds.includes(g.id));

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-bold text-[var(--fg)]">{title}</h3>
        <span className="tabular-nums text-xs text-muted">{pinnedCount} pinned · {sessionCount} this session</span>
      </div>

      <div className="relative mt-3">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
        <label htmlFor="game-search" className="sr-only">Search or add a game</label>
        <input
          id="game-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded={showOptions}
          aria-controls="game-suggest"
          aria-autocomplete="list"
          aria-activedescendant={showOptions ? `game-opt-${Math.min(active, options.length - 1)}` : undefined}
          placeholder="Search a game by name (try gta or cod)"
          autoComplete="off"
          className={`${fieldClass} pl-10`}
        />
        {online.state === 'loading' && <Loader2 className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted" aria-hidden="true" />}
      </div>

      {showOptions && (
        <>
          <ul id="game-suggest" role="listbox" aria-label="Game results" className="mt-2 divide-y divide-[var(--line)] overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]">
            {options.map((o, i) => {
              const r = o.game;
              return (
                <li key={o.kind + (r.id || r.name)} id={`game-opt-${i}`} role="option" aria-selected={i === active} className={`flex items-center gap-2 px-2 py-1.5 ${i === active ? 'bg-[var(--surface-2)]' : ''}`}>
                  <button type="button" onClick={() => pick(r, false)} onMouseEnter={() => setActive(i)} className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-1 py-0.5 text-left">
                    <GameBadge name={r.name} size="sm" image={r.image} />
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold text-[var(--fg)]">
                      {o.kind === 'typed' ? `Use “${r.name}” as typed` : r.name}
                      {r.released ? <span className="ml-2 tabular-nums text-xs font-normal text-muted">{r.released.slice(0, 4)}</span> : null}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-muted"><Plus className="h-3.5 w-3.5" aria-hidden="true" /> {selection === 'none' ? 'Add' : 'Use'}</span>
                  </button>
                  <button type="button" onClick={() => pick(r, true)} aria-label={`Pin ${r.name}`} title="Pin: keep it in all gaming tools" className="btn-icon !h-9 !min-h-0 !w-9">
                    <Pin className="h-3.5 w-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-1 text-xs text-muted">Up and Down to move, Enter to use, Shift+Enter to pin, Esc to clear.</p>
        </>
      )}

      {games.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-[var(--line)] px-4 py-5 text-sm text-muted">
          Search a game above. Games you add work in this tab; pin the ones you want to keep and they appear in every Gaming Tool.
        </p>
      ) : (
        <>
          <div className="mt-4 flex items-center justify-between gap-2">
            <button type="button" onClick={() => setListOpen((o) => !o)} aria-expanded={listOpen} className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--fg)]">
              <ChevronDown className={`h-4 w-4 transition-transform ${listOpen ? '' : '-rotate-90'}`} aria-hidden="true" /> Your games ({games.length})
            </button>
            {sessionCount > 0 && (
              <button type="button" onClick={() => { clearSession(); if (selection !== 'none') onChange?.(selectedIds.filter((id) => pinnedIds.has(id))); }} className="qt-link text-sm">
                Clear session games
              </button>
            )}
          </div>

          {!listOpen && chosen.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-2">
              {chosen.map((g) => (
                <li key={g.id} className="inline-flex items-center gap-2 rounded-full border border-[var(--line-strong)] bg-[var(--surface-2)] py-1 pl-1 pr-2">
                  <GameBadge name={g.name} size="sm" className="!h-7 !w-7 !rounded-full !text-[10px]" />
                  <span className="max-w-[10rem] truncate text-sm font-semibold text-[var(--fg)]">{g.name}</span>
                  <button type="button" onClick={() => toggle(g.id)} aria-label={`Stop using ${g.name}`} className="btn btn-soft btn-sm"><X className="h-3.5 w-3.5" /></button>
                </li>
              ))}
            </ul>
          )}

          {listOpen && (
            <ul className="mt-2 grid max-h-72 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
              {shownGames.map((g) => {
                const selected = selectedIds.includes(g.id);
                const isPinned = pinnedIds.has(g.id);
                return (
                  <li key={g.id} className={`flex items-center gap-3 rounded-xl border p-2.5 transition-colors ${selected ? 'border-[var(--line-strong)] bg-[var(--surface-2)]' : 'border-[var(--line)] bg-[var(--surface)]'}`}>
                    <button type="button" onClick={() => toggle(g.id)} disabled={selection === 'none'} aria-pressed={selection === 'none' ? undefined : selected} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                      <span className="relative">
                        <GameBadge name={g.name} size="md" />
                        {selected && <span className="absolute -right-1 -top-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--tool)] text-white"><Check className="h-3 w-3" aria-hidden="true" /></span>}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold text-[var(--fg)]">{g.name}</span>
                        <span className="block text-xs text-muted">{isPinned ? 'Pinned' : 'This session'}{g.sizeGb ? ` · ${g.sizeGb} GB` : ''}</span>
                      </span>
                    </button>
                    <button type="button" onClick={() => (isPinned ? unpin(g.id) : pin(g.id))} aria-label={isPinned ? `Unpin ${g.name}` : `Pin ${g.name}`} aria-pressed={isPinned} title={isPinned ? 'Unpin' : 'Pin: keep it in all Gaming Tools'} className="pill" data-active={!!(isPinned)}>
                      {isPinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
                    </button>
                    <button type="button" onClick={() => { remove(g.id); if (selectedIds.includes(g.id)) toggle(g.id); }} aria-label={`Remove ${g.name}`} title="Remove" className="btn-icon !h-9 !min-h-0 !w-9">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {editors.length > 0 && Object.keys(fields).length + (editors.some((g) => g.details) ? 1 : 0) > 0 && (
            <div className="mt-4 space-y-3">
              {editors.map((g) => (
                <div key={g.id} className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]">
                  <div className="flex items-center gap-2 px-3 py-2 text-white" style={{ background: gameGradient(g.name) }}>
                    <span className="min-w-0 flex-1 truncate text-sm font-bold">{g.name}</span>
                    {loadingIds.includes(g.id) ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold opacity-90"><Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" /> Filling in details</span>
                    ) : g.details ? (
                      <span className="text-xs font-semibold opacity-90">Filled in from the store listing</span>
                    ) : (
                      <span className="text-xs font-semibold opacity-90">No store details: enter any numbers you need</span>
                    )}
                  </div>
                  <div className="p-3">
                    {Object.keys(fields).length > 0 && (
                      <div className="grid grid-cols-2 gap-2">
                        {Object.entries(fields).map(([key, label]) => (
                          <label key={key} className="block">
                            <span className={`${labelClass} !mb-1 !text-xs`}>{label}</span>
                            <input type="number" min="0" step="any" value={g[key] ?? ''} onChange={(e) => update(g.id, { [key]: e.target.value })} className={`${fieldClass} !py-2`} />
                          </label>
                        ))}
                      </div>
                    )}
                    {g.details && (g.details.requirements || g.details.released || g.details.platforms.length > 0) && (
                      <details className="mt-3 text-xs">
                        <summary className="cursor-pointer font-semibold text-muted hover:text-[var(--fg)]">Details and system requirements</summary>
                        <div className="mt-2 space-y-2 text-muted">
                          {g.details.released && <p>Released: <span className="tabular-nums text-[var(--fg)]">{g.details.released}</span></p>}
                          {g.details.platforms.length > 0 && <p>Platforms: <span className="text-[var(--fg)]">{g.details.platforms.join(', ')}</span></p>}
                          {g.details.requirements?.minimum && <pre className="whitespace-pre-wrap break-words rounded-lg bg-[var(--surface)] p-2 font-mono text-xs leading-relaxed text-[var(--fg)]">{g.details.requirements.minimum}</pre>}
                          {g.details.requirements?.recommended && <pre className="whitespace-pre-wrap break-words rounded-lg bg-[var(--surface)] p-2 font-mono text-xs leading-relaxed text-[var(--fg)]">{g.details.requirements.recommended}</pre>}
                        </div>
                      </details>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
      <p className="mt-4 text-xs leading-relaxed text-muted">
        Size, price and requirements are filled in from the game’s public store listing when available, and you can edit any number. Thumbnails come from the store listing; games without one get a generated graphic. Game names and images belong to their owners, and QubitTools is not affiliated with any game publisher or store. Hours played are yours to enter.
      </p>
    </div>
  );
}
