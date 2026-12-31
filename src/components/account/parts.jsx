"use client";

import Link from "@/components/Link";
import Icon from "@/components/Icon";
import { catLook } from "@/components_qubittools/look";
import { pairs } from "@/lib/history/rules";
import { useToast } from "@/components/Toast";
import { shareLink } from "./ShareResult";
import { openAgain } from "./history-client";

export function Avatar({ user, size = 40 }) {
  const box = { width: size, height: size, fontSize: size * 0.42 };
  // eslint-disable-next-line @next/next/no-img-element
  if (user?.photoURL) return <img src={user.photoURL} alt="" referrerPolicy="no-referrer" style={box} className="shrink-0 rounded-full object-cover" />;
  return <span aria-hidden className="qa-avatar" data-in={user ? "" : undefined} style={box}>{user ? (user.displayName || user.email || "U")[0].toUpperCase() : <Icon name="user" size={size * 0.48} />}</span>;
}

export const ToolIcon = ({ cat, size = 18 }) => { const l = catLook(cat); return <span aria-hidden className="qt-cat-icon" style={{ "--tone": l.tone }}><Icon name={l.icon} size={size} /></span>; };

const clock = (at) => new Date(at).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

/** One saved calculation: the tool, what was filled in, the answer, and a way back into it. */
export function Calculation({ e, onRemove, compact = false }) {
  const toast = useToast();
  const share = async () => { try { const said = await shareLink(e.tool, e.name, e); if (said) toast(said); } catch (x) { toast(x.message, "error"); } };
  const all = pairs(e), shown = all.slice(0, compact ? 3 : 8);
  return (
    <li className="qa-calc" data-compact={compact || undefined}>
      <ToolIcon cat={e.cat} />
      <Link href={`/${e.tool}`} prefetch={false} onClick={() => openAgain(e)} className="qa-calc-main">
        <b>{e.name}</b>
        <span className="qa-in">{shown.map((p, i) => <span key={i}>{p.l && <>{p.l} </>}<em>{p.v}</em></span>)}{all.length > shown.length && <span>and {all.length - shown.length} more</span>}</span>
      </Link>
      {e.out && <p className="qa-out">{e.ol && !compact && <span>{e.ol}</span>}<b>{e.out}</b></p>}
      {!compact && (
        <div className="qa-do">
          <time dateTime={new Date(e.at).toISOString()}>{clock(e.at)}</time>
          <Link href={`/${e.tool}`} prefetch={false} onClick={() => openAgain(e)} className="btn btn-soft btn-sm">Use again<span className="sr-only"> in {e.name}</span></Link>
          {!e.in.some((f) => f.cut) && <button type="button" onClick={share} aria-label={`Share this ${e.name} result`} title="Share" className="qa-x"><Icon name="share" size={16} /></button>}
          {onRemove && <button type="button" onClick={() => onRemove(e.id)} aria-label={`Delete this ${e.name} calculation`} title="Delete" className="qa-x"><Icon name="x" size={16} /></button>}
        </div>
      )}
    </li>
  );
}

export const Skeleton = ({ rows = 4 }) => <div role="status" aria-label="Loading" className="qa-skel">{Array.from({ length: rows }, (_, i) => <span key={i} />)}</div>;

export function Empty({ title, children, href = "/", action = "Find a tool" }) {
  return <div className="qa-empty"><p>{title}</p><span>{children}</span>{action && <Link href={href} prefetch={false} className="btn btn-soft btn-sm">{action}</Link>}</div>;
}

export const Failed = ({ error, again }) => <div role="alert" className="qa-empty"><p>{error}</p><button type="button" onClick={again} className="btn btn-soft btn-sm">Try again</button></div>;
