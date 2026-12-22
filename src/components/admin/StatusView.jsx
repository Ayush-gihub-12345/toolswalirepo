"use client";

import Icon from "@/components/Icon";
import { Panel, Waiting, num, useView } from "./parts";

const ROWS = [["database", "Database", "Keeps these settings, the counts and the shared rooms."], ["youtube", "YouTube lookup", "Answers the YouTube tools."]];

export default function StatusView({ call }) {
  const { data, error, busy, again } = useView(call, "status");
  if (!data) return <Waiting error={error} again={again} />;
  return (
    <Panel id="st" title={ROWS.every(([k]) => data[k].ok) ? "Everything is working" : "Something needs a look"} note={`${data.copy}, with ${num(data.tools)} tools.`}
      side={<button type="button" className="ad-btn" disabled={busy} onClick={again}><Icon name="refresh" size={16} />{busy ? "Checking…" : "Check again"}</button>}>
      {error && <p role="alert" className="ad-none">{error}</p>}
      <ul className="ad-status">{ROWS.map(([k, name, about]) => (
        <li key={k} data-ok={data[k].ok}><Icon name={data[k].ok ? "check" : "alertTriangle"} size={18} /><span><b>{name}</b><small>{data[k].ok ? about : data[k].why}</small></span><em>{data[k].ok ? `Working, ${num(data[k].ms)} ms` : "Not working"}</em></li>
      ))}</ul>
    </Panel>
  );
}
