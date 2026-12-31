"use client";

import { useMemo, useState } from "react";
import Link from "@/components/Link";
import Icon from "@/components/Icon";
import { useAllTools } from "@/components_qubittools/use-all-tools";
import { Panel, Waiting, dayName, num, useView } from "./parts";

/** A round number a little above the highest day, for the top of the scale. */
function scaleTop(max) {
  if (max <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(max));
  return [1, 2, 4, 5, 8, 10].map((k) => k * p).find((v) => v >= max);
}

// Page opens a day, one column each. Pointing at a day, or moving to it with the arrow keys, reads it out.
function Days({ series }) {
  const [at, setAt] = useState(-1);
  const top = scaleTop(Math.max(...series.map((d) => d.n)));
  const x = (i) => ((i + 0.5) / series.length) * 100;
  const step = (e) => {
    const to = { ArrowRight: at + 1, ArrowLeft: (at < 0 ? series.length : at) - 1, Home: 0, End: series.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault(); setAt(Math.max(0, Math.min(series.length - 1, to)));
  };
  const day = series[at];
  return (
    <>
      <div className="ad-days" role="group" tabIndex={0} aria-label="Tool pages opened each day. Use the arrow keys to read a day." onKeyDown={step} onBlur={() => setAt(-1)} onPointerLeave={() => setAt(-1)}>
        {[1, 0.5, 0].map((k) => <div key={k} className="ad-grid" style={{ bottom: `${k * 100}%` }}><span>{num(top * k)}</span></div>)}
        <div className="ad-cols">
          {series.map((d, i) => <div key={d.day} data-on={i === at || undefined} onPointerEnter={() => setAt(i)} onPointerDown={() => setAt(i)}><i style={{ height: `${(d.n / top) * 100}%` }} /></div>)}
        </div>
        {day && <p className="ad-tip" style={{ "--x": `${x(at)}%`, "--shift": `${-x(at)}%` }}><b>{num(day.n)}</b> {day.n === 1 ? "open" : "opens"}<span>{dayName(day.day, { weekday: "short", day: "numeric", month: "short" })}</span></p>}
        <p className="sr-only" role="status">{day ? `${dayName(day.day, { day: "numeric", month: "long" })}: ${num(day.n)}` : ""}</p>
      </div>
      <div className="ad-axis" aria-hidden><span>{dayName(series[0].day)}</span><span>{dayName(series[15].day)}</span><span>Today</span></div>
      <details className="ad-more"><summary>Show as a table</summary>
        <div className="ad-scroll" tabIndex={0} role="region" aria-label="Opens each day"><table><thead><tr><th scope="col">Day</th><th scope="col">Opens</th></tr></thead>
          <tbody>{[...series].reverse().map((d) => <tr key={d.day}><th scope="row">{dayName(d.day, { weekday: "short", day: "numeric", month: "short" })}</th><td>{num(d.n)}</td></tr>)}</tbody></table></div>
      </details>
    </>
  );
}

export default function Overview({ call }) {
  const { data, error, again } = useView(call, "overview");
  const [tools] = useAllTools(true);
  const byId = useMemo(() => new Map(tools.map((t) => [t.id, t])), [tools]);
  if (!data) return <Waiting error={error} again={again} />;
  const most = data.top[0]?.n || 1;
  return (
    <>
      <dl className="ad-stats">
        {[["Today", data.today], ["Last 7 days", data.week], ["Last 30 days", data.month]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{num(v)}</dd></div>)}
      </dl>
      <Panel id="days" title="Tool pages opened" note="The last 30 days. Days change at midnight UTC.">
        {data.month ? <Days series={data.series} /> : <p className="ad-none">Nothing counted yet. Numbers appear here as people open tools.</p>}
      </Panel>
      <div className="ad-two">
        <Panel id="top" title="Most used tools" note="The last 30 days.">
          {data.top.length ? <ol className="ad-bars">{data.top.map(({ tool, n }) => {
            const t = byId.get(tool);
            return <li key={tool}><Link href={`/${tool}`} prefetch={false}>{t ? <Icon name={t.icon} size={16} /> : null}<span>{t?.name || tool}</span></Link><b>{num(n)}</b><i aria-hidden><i style={{ width: `${Math.max(1, (n / most) * 100)}%` }} /></i></li>;
          })}</ol> : <p className="ad-none">The tools people open most will be listed here.</p>}
        </Panel>
        <Panel id="miss" title="Searches that found nothing" note="Ideas for new tools. Words show after three searches for the same thing.">
          {data.misses.length ? <ul className="ad-list">{data.misses.map((m) => <li key={m.words}><span>{m.words}</span><b>{num(m.n)}</b></li>)}</ul> : <p className="ad-none">None so far.</p>}
        </Panel>
      </div>
    </>
  );
}
