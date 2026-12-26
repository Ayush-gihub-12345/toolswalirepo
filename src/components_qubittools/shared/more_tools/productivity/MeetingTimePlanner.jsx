import React, { useMemo, useState } from 'react';
import { Plus, X } from "../icons.jsx";
import { TIME_ZONES, localZone, zoneLabel } from '../lib/timezones.js';
import { goodWindows, meetingSlots, minutesToClock } from '../lib/productivity.js';
import { usePersistentState } from '../hooks/usePersistentState.js';
import { fieldClass, labelClass } from '../ui/field-styles.js';
import { Card, Note, btnDanger, btnPrimary } from './ui.jsx';

const todayInput = () => new Date().toISOString().slice(0, 10);

export default function MeetingTimePlanner() {
  const [zones, setZones] = usePersistentState('qt_prod_meeting_zones', null);
  const [start, setStart] = useState('9');
  const [end, setEnd] = useState('17');
  const [date, setDate] = useState(todayInput());
  const [pick, setPick] = useState('');
  const list = zones || [localZone(), 'America/New_York', 'Europe/London'].filter((z, i, a) => a.indexOf(z) === i);

  const when = useMemo(() => new Date(`${date || todayInput()}T12:00:00Z`), [date]);
  const slots = useMemo(() => meetingSlots(list.map((timeZone) => ({ timeZone })), Number(start), Number(end), when), [list, start, end, when]);
  // One row per hour of the first city's day, so the table reads like a normal clock.
  const rows = slots.filter((s) => s.locals[0] % 60 === 0).sort((a, b) => a.locals[0] - b.locals[0]);
  const windows = goodWindows(slots);
  const valid = Number(end) > Number(start);

  return (
    <div className="space-y-6">
      <Card>
        <div className="grid gap-4 md:grid-cols-4">
          <div>
            <label htmlFor="mp-date" className={labelClass}>Date</label>
            <input id="mp-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={fieldClass} />
          </div>
          <div>
            <label htmlFor="mp-start" className={labelClass}>Working day starts</label>
            <select id="mp-start" value={start} onChange={(e) => setStart(e.target.value)} className={fieldClass}>{Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>)}</select>
          </div>
          <div>
            <label htmlFor="mp-end" className={labelClass}>Working day ends</label>
            <select id="mp-end" value={end} onChange={(e) => setEnd(e.target.value)} className={fieldClass}>{Array.from({ length: 24 }, (_, h) => h + 1).map((h) => <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>)}</select>
          </div>
          <div>
            <label htmlFor="mp-add" className={labelClass}>Add a city</label>
            <div className="flex gap-2">
              <select id="mp-add" value={pick} onChange={(e) => setPick(e.target.value)} className={fieldClass}>
                <option value="">Choose</option>
                {TIME_ZONES.filter(([tz]) => !list.includes(tz)).map(([tz, name]) => <option key={tz} value={tz}>{name}</option>)}
              </select>
              <button type="button" className={btnPrimary} disabled={!pick || list.length >= 6} onClick={() => { setZones([...list, pick]); setPick(''); }} aria-label="Add city"><Plus className="h-4 w-4" aria-hidden="true" /></button>
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {list.map((tz) => (
            <span key={tz} className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] px-3 py-1 text-sm">
              {zoneLabel(tz)}
              {list.length > 2 && <button type="button" className={btnDanger} onClick={() => setZones(list.filter((z) => z !== tz))} aria-label={`Remove ${zoneLabel(tz)}`}><X className="h-3 w-3" aria-hidden="true" /></button>}
            </span>
          ))}
        </div>
      </Card>

      <Card title="Best times for everyone" out>
        {!valid ? <p className="text-sm text-muted">The working day must end after it starts.</p> : windows.length === 0 ? (
          <p className="text-sm text-muted">There is no time when everyone is inside working hours. Try widening the working day, or drop one city.</p>
        ) : (
          <ul className="space-y-2">
            {windows.map((w) => (
              <li key={w.from} className="rounded-xl bg-green-500/10 p-3 text-sm">
                <p className="font-semibold text-[var(--fg)]">{minutesToClock(w.from)} to {minutesToClock(w.to)} UTC</p>
                <p className="text-muted">{list.map((tz, i) => `${zoneLabel(tz)} ${minutesToClock(w.locals[i])} to ${minutesToClock(w.locals[i] + (w.to - w.from))}`).join(' · ')}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Hour by hour">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[32rem] text-sm">
            <thead><tr className="text-left text-sm text-muted">{list.map((tz) => <th key={tz} className="px-3 py-2">{zoneLabel(tz)}</th>)}</tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.utcMinutes} className={`border-t border-[var(--line)] tabular-nums ${r.good ? 'bg-green-500/15 font-semibold' : ''}`}>
                  {r.locals.map((m, i) => (
                    <td key={list[i]} className={`px-3 py-1.5 ${!r.good && m >= Number(start) * 60 && m < Number(end) * 60 ? 'text-[var(--fg)]' : r.good ? '' : 'text-muted'}`}>{minutesToClock(m)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Note>Green rows are inside working hours in every city. Rows are listed by the first city's clock.</Note>
      </Card>
    </div>
  );
}
