"use client";

// The owner's announcement: one line above the header. Closing it is remembered for this text, so a new one shows again.
import { useState } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";

const ICONS = { info: "info", good: "check", warning: "alertTriangle" };

export default function SiteNotice({ note, id }) {
  const [closed, setClosed] = useState(false);
  if (closed) return null;
  const close = () => { document.cookie = `qt_note=${id};path=/;max-age=2592000;samesite=lax`; setClosed(true); };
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
