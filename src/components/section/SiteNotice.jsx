"use client";

// The owner's announcement: one line above the header. Closing it is remembered for this text, so a new one shows again.
import { useEffect, useState } from "react";
import Link from "@/components/Link";
import Icon from "@/components/Icon";
import { useSite } from "@/components_qubittools/site-context";

const ICONS = { info: "info", good: "check", warning: "alertTriangle" };

export default function SiteNotice() {
  const { announcement: note, noteId: id } = useSite();
  const [closed, setClosed] = useState(""); // the announcement this visitor has closed
  useEffect(() => { setClosed(/(?:^|; )qt_note=([^;]+)/.exec(document.cookie)?.[1] || ""); }, [id]);
  if (!note.on || closed === id) return null;
  const close = () => { document.cookie = `qt_note=${id};path=/;max-age=2592000;samesite=lax`; setClosed(id); };
  return (
    <aside aria-label="Announcement" className="qt-note" data-tone={note.tone}>
      <p>
        <Icon name={ICONS[note.tone]} size={17} className="me-2 align-[-3px]" />{note.text}
        {note.link && <> {note.link.startsWith("/") ? <Link href={note.link} prefetch={false}>{note.linkText || "Read more"}</Link> : <a href={note.link} rel="noopener">{note.linkText || "Read more"}</a>}</>}
      </p>
      <button type="button" onClick={close} aria-label="Close announcement"><Icon name="x" size={16} /></button>
    </aside>
  );
}
