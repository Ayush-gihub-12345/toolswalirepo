import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { SAMPLE_GAMES, normalizeGame, parseStored, removeGame, upsertGame } from '../lib/game-library.js';

const PINNED_KEY = 'qt_games'; // saved in this browser, shared by every Gaming Tool
const SESSION_KEY = 'qt_games_session'; // this tab only, until the visitor pins it
const EVENT = 'qt-games-changed';

function read(store, key) {
  try {
    return window[store].getItem(key) || '[]';
  } catch {
    return '[]';
  }
}

function write(store, key, list) {
  try {
    window[store].setItem(key, JSON.stringify(list));
  } catch {
    /* storage unavailable: the list just won't persist */
  }
}

const snapshot = () => `${read('localStorage', PINNED_KEY)}\u0001${read('sessionStorage', SESSION_KEY)}`;

function subscribe(callback) {
  window.addEventListener(EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}

const pinnedNow = () => parseStored(read('localStorage', PINNED_KEY));
const sessionNow = () => parseStored(read('sessionStorage', SESSION_KEY));
const changed = () => window.dispatchEvent(new Event(EVENT));

/**
 * Games for the Gaming Tools. Adding a game does NOT pin it: it is kept for this tab only.
 * Pinned games are saved in the browser and appear in every Gaming Tool.
 */
export function useGameLibrary() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => '[]\u0001[]');
  const { games, pinnedIds } = useMemo(() => {
    const [p, s] = raw.split('\u0001');
    const pinned = parseStored(p).map((g) => ({ ...g, pinned: true }));
    const ids = new Set(pinned.map((g) => g.id));
    const session = parseStored(s).filter((g) => !ids.has(g.id)).map((g) => ({ ...g, pinned: false }));
    return { games: [...pinned, ...session], pinnedIds: ids };
  }, [raw]);

  /** Adds a game for this session (or returns the existing one). Never pins. */
  const add = useCallback((input) => {
    const game = normalizeGame(input);
    if (!game) return null;
    if (pinnedNow().some((g) => g.id === game.id) || sessionNow().some((g) => g.id === game.id)) return game;
    write('sessionStorage', SESSION_KEY, upsertGame(sessionNow(), game));
    changed();
    return game;
  }, []);

  const pin = useCallback((id) => {
    const session = sessionNow();
    const game = session.find((g) => g.id === id);
    if (game) {
      write('localStorage', PINNED_KEY, upsertGame(pinnedNow(), game));
      write('sessionStorage', SESSION_KEY, removeGame(session, id));
      changed();
    }
  }, []);

  const unpin = useCallback((id) => {
    const game = pinnedNow().find((g) => g.id === id);
    if (game) {
      write('localStorage', PINNED_KEY, removeGame(pinnedNow(), id));
      write('sessionStorage', SESSION_KEY, upsertGame(sessionNow(), game));
      changed();
    }
  }, []);

  const remove = useCallback((id) => {
    write('localStorage', PINNED_KEY, removeGame(pinnedNow(), id));
    write('sessionStorage', SESSION_KEY, removeGame(sessionNow(), id));
    changed();
  }, []);

  const update = useCallback((id, patch) => {
    const apply = (list) => {
      const current = list.find((g) => g.id === id);
      if (!current) return null;
      const next = normalizeGame({ ...current, ...patch, name: current.name });
      return next ? upsertGame(list, next) : null;
    };
    const p = apply(pinnedNow());
    if (p) write('localStorage', PINNED_KEY, p);
    const s = apply(sessionNow());
    if (s) write('sessionStorage', SESSION_KEY, s);
    if (p || s) changed();
  }, []);

  /** Adds the made-up sample games for this tab (never pinned) and returns their ids in order. */
  const addSamples = useCallback(() => {
    let list = sessionNow();
    const taken = new Set([...pinnedNow(), ...list].map((g) => g.id));
    const ids = [];
    for (const sample of SAMPLE_GAMES) {
      const game = normalizeGame(sample);
      ids.push(game.id);
      if (!taken.has(game.id)) list = upsertGame(list, game);
    }
    write('sessionStorage', SESSION_KEY, list);
    changed();
    return ids;
  }, []);

  /** Removes every game that is only in this tab (pinned games stay). */
  const clearSession = useCallback(() => {
    write('sessionStorage', SESSION_KEY, []);
    changed();
  }, []);

  return { games, pinnedIds, add, pin, unpin, remove, update, addSamples, clearSession };
}
