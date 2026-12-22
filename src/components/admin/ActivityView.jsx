"use client";

import { useState } from "react";
import { Panel, Waiting, useView } from "./parts";

const day = (at) => new Date(at).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

export default function ActivityView({ call }) {
  const { data, error, again } = useView(call, "activity");
  const [older, setOlder] = useState([]), [more, setMore] = useState(null), [why, setWhy] = useState("");
  if (!data) return <Waiting error={error} again={again} />;
  const items = [...data.items, ...older], left = more ?? data.more;
  const load = async () => {
    setWhy("");
    try { const r = await call({ view: "activity", before: items.at(-1).id }); setOlder([...older, ...r.items]); setMore(r.more); } catch (e) { setWhy(e.message); }
  };
  const days = [...new Set(items.map((x) => day(x.at)))];
  return (
    <Panel id="ac" title="Changes" note="Everything changed on these pages, newest first, in your own time.">
      {!items.length && <p className="ad-none">No changes yet. Switch a tool off or save a setting, and it is noted here.</p>}
      {days.map((d) => (
        <section key={d} className="ad-day"><h3>{d}</h3><ul>{items.filter((x) => day(x.at) === d).map((x) => (
          <li key={x.id}><time dateTime={new Date(x.at).toISOString()}>{new Date(x.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</time><span>{x.what}<small>{x.who}</small></span></li>
        ))}</ul></section>
      ))}
      {why && <p role="alert" className="ad-none">{why}</p>}
      {left && <button type="button" className="ad-btn" onClick={load}>Show older changes</button>}
    </Panel>
  );
}
