import React, { useMemo, useState } from 'react';
import { Loader2, Pin, Plus } from "../icons.jsx";
import GamePicker from './GamePicker.jsx';
import GameBadge from './GameBadge.jsx';
import GameToolFrame, { EmptyResult, useReportResult } from './GameToolFrame.jsx';
import { useGameLibrary } from '../hooks/useGameLibrary.js';
import { explainPick } from '../lib/game-recommend.js';
import { isRockstarTitle, matchScore, parseSearchResults, rankGames } from '../lib/game-library.js';

const capsule = (appid, name) => (isRockstarTitle(name) ? undefined : `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appid}/capsule_231x87.jpg`);

async function resolveSteamId(name) {
  try {
    const res = await fetch(`/api/qubit/games?q=${encodeURIComponent(name)}`);
    const data = res.ok ? await res.json() : null;
    if (!data || data.enabled === false) return null;
    return rankGames(parseSearchResults(data.results), name).find((r) => r.lookupId && matchScore(r.name, name) >= 80)?.lookupId || null;
  } catch {
    return null;
  }
}

const SAMPLE = [
  { name: 'Hades', hours: 40 },
  { name: 'Celeste', hours: 20 },
  { name: 'Hollow Knight', hours: 30 },
];

/** Picks games to play next from what you have already played and how long you played them. */
export default function GameRecommender({ onResult, resultActions }) {
  const { games, add, pin, update } = useGameLibrary();
  const [selected, setSelected] = useState([]);
  const [state, setState] = useState({ status: 'idle', tags: [], picks: [], used: [] });
  const [added, setAdded] = useState([]);

  const chosen = useMemo(() => games.filter((g) => selected.includes(g.id)), [games, selected]);

  const run = async () => {
    setState({ status: 'loading', tags: [], picks: [], used: [] });
    const used = [];
    for (const g of chosen.slice(0, 6)) {
      let id = g.lookupId;
      if (!id) {
        id = await resolveSteamId(g.name);
        if (id) update(g.id, { lookupId: id });
      }
      if (id) used.push({ id, hours: g.hours, name: g.name });
    }
    if (used.length === 0) {
      setState({ status: 'nolisting', tags: [], picks: [], used: [] });
      return;
    }
    try {
      const ids = used.map((u) => `${u.id}:${u.hours ?? ''}`).join(',');
      const res = await fetch(`/api/qubit/games?ids=${encodeURIComponent(ids)}`);
      const data = res.ok ? await res.json() : null;
      if (!data || data.enabled === false) setState({ status: 'off', tags: [], picks: [], used });
      else setState({ status: 'done', tags: data.tags || [], picks: data.picks || [], used });
    } catch {
      setState({ status: 'off', tags: [], picks: [], used });
    }
  };

  const loadSample = () => {
    const ids = SAMPLE.map((s) => {
      const game = add({ name: s.name, hours: s.hours });
      update(game.id, { hours: s.hours });
      return game.id;
    });
    setSelected(ids);
    setState({ status: 'idle', tags: [], picks: [], used: [] });
  };

  const addPick = (p, andPin) => {
    const game = add({ name: p.name, lookupId: String(p.appid), image: capsule(p.appid, p.name) });
    if (andPin && game) pin(game.id);
    setAdded((a) => [...a, p.appid]);
  };

  const summary = state.status === 'done' && state.picks.length > 0 && {
    'Your taste': state.tags.slice(0, 4).map((t) => t.tag).join(', '),
    ...Object.fromEntries(state.picks.slice(0, 5).map((p, i) => [`Play next ${i + 1}`, `${p.name} (${p.ratingPct}% positive)`])),
  };
  useReportResult(onResult, { games: state.used.map((u) => u.name) }, summary);

  return (
    <GameToolFrame
      onSample={loadSample}
      resultActions={summary ? resultActions : null}
      left={
        <div className="space-y-5">
          <GamePicker title="Games you have played" selection="multi" selectedIds={selected} onChange={setSelected} fields={{ hours: 'Hours played' }} />
          <p className="text-xs text-muted">Add up to six games and the hours you spent in each. More hours count for more. The sample loadout uses real titles for this tool.</p>
          <button type="button" onClick={run} disabled={chosen.length === 0 || state.status === 'loading'} className="btn btn-primary w-full sm:w-auto sm:min-w-48">
            {state.status === 'loading' ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Reading your taste…</> : <>Find my next games</>}
          </button>
        </div>
      }
      right={
        state.status === 'done' && state.picks.length > 0 ? (
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-sm font-bold text-[var(--fg)]">Your taste</p>
              <ul className="flex flex-wrap gap-2">
                {state.tags.map((t) => (
                  <li key={t.tag} className="rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-3 py-1 text-xs font-semibold text-[var(--fg)]">{t.tag}</li>
                ))}
              </ul>
            </div>
            <ol className="space-y-3">
              {state.picks.map((p, i) => (
                <li key={p.appid} className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3">
                  <div className="flex items-start gap-3">
                    <GameBadge name={p.name} size="md" image={capsule(p.appid, p.name)} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-base font-bold text-[var(--fg)]"><span className="mr-2 tabular-nums text-xs text-muted">#{i + 1}</span>{p.name}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">{explainPick(p)}</p>
                      <p className="mt-1 tabular-nums text-xs text-muted">
                        {p.priceUsd > 0 ? `$${p.priceUsd}` : 'Free'}{p.medianHours ? ` · typical player: ${p.medianHours} h` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button type="button" onClick={() => addPick(p, false)} disabled={added.includes(p.appid)} className="btn btn-primary btn-sm">
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" /> {added.includes(p.appid) ? 'Added to your games' : 'Add to my games'}
                    </button>
                    <button type="button" onClick={() => addPick(p, true)} disabled={added.includes(p.appid)} className="btn btn-soft btn-sm">
                      <Pin className="h-3.5 w-3.5" aria-hidden="true" /> Pin
                    </button>
                  </div>
                </li>
              ))}
            </ol>
            <p className="text-xs text-muted">Prices are in US dollars from the store listing and can change. Picks come from player-applied store tags and review counts.</p>
          </div>
        ) : (
          <EmptyResult>
            {state.status === 'loading' && 'Reading your games and finding matches. This takes about ten seconds.'}
            {state.status === 'nolisting' && 'None of those games were found in the store, so there is nothing to compare. Pick games that are on PC.'}
            {state.status === 'off' && 'The recommendation service is not available right now. Try again in a moment.'}
            {state.status === 'done' && 'No strong matches found. Add more games or more hours and try again.'}
            {state.status === 'idle' && 'Add the games you have played, set your hours, then press Find my next games.'}
          </EmptyResult>
        )
      }
    />
  );
}
