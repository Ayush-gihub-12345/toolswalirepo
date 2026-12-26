import React, { useEffect, useState } from 'react';
import { Plus, X } from "../icons.jsx";
import { TIME_ZONES, localZone, zoneLabel, zoneNow } from '../lib/timezones.js';
import { zoneOffsetMinutes } from '../lib/productivity.js';
import { usePersistentState } from '../hooks/usePersistentState.js';
import { fieldClass, labelClass } from '../ui/field-styles.js';
import { Card, Note, btnDanger, btnPrimary } from './ui.jsx';

const offsetText = (tz, now) => {
  const m = zoneOffsetMinutes(tz, now);
  const sign = m < 0 ? '-' : '+';
  const a = Math.abs(m);
  return `UTC${sign}${Math.floor(a / 60)}${a % 60 ? `:${String(a % 60).padStart(2, '0')}` : ''}`;
};

export default function WorldClock() {
  const [zones, setZones] = usePersistentState('qt_prod_worldclock', null);
  const [pick, setPick] = useState('');
  const [h12, setH12] = usePersistentState('qt_prod_worldclock_12h', false);
  const [now, setNow] = useState(new Date());
  const list = zones || [localZone(), 'America/New_York', 'Europe/London', 'Asia/Kolkata', 'Asia/Tokyo'].filter((z, i, a) => a.indexOf(z) === i);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const add = () => {
    if (pick && !list.includes(pick)) setZones([...list, pick]);
    setPick('');
  };

  return (
    <Card>
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[14rem] flex-1">
          <label htmlFor="wc-add" className={labelClass}>Add a city</label>
          <select id="wc-add" value={pick} onChange={(e) => setPick(e.target.value)} className={fieldClass}>
            <option value="">Choose a city or time zone</option>
            {TIME_ZONES.filter(([tz]) => !list.includes(tz)).map(([tz, name]) => <option key={tz} value={tz}>{name}</option>)}
          </select>
        </div>
        <button type="button" className={btnPrimary} onClick={add} disabled={!pick}><Plus className="h-4 w-4" aria-hidden="true" /> Add</button>
        <label className="flex h-12 items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={h12} onChange={(e) => setH12(e.target.checked)} className="h-4 w-4" /> 12-hour clock</label>
      </div>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {list.map((tz) => {
          const { time, day } = zoneNow(tz, now, h12);
          return (
            <li key={tz} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--line)] p-4">
              <div className="min-w-0">
                <p className="break-words font-semibold text-[var(--fg)]">{zoneLabel(tz)}{tz === localZone() ? ' (you)' : ''}</p>
                <p className="text-xs text-muted">{day} · {offsetText(tz, now)}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="tabular-nums text-2xl font-semibold text-[var(--fg)]">{time}</span>
                <button type="button" className={btnDanger} onClick={() => setZones(list.filter((z) => z !== tz))} aria-label={`Remove ${zoneLabel(tz)}`}><X className="h-4 w-4" aria-hidden="true" /></button>
              </div>
            </li>
          );
        })}
      </ul>
      <Note>Daylight saving is handled for you.</Note>
    </Card>
  );
}
