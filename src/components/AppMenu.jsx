"use client";

import { menuHref } from "@/lib/app-address";
import Link from "@/components/Link";
import Icon from "@/components/Icon";
import { BrandMark, MARKS } from "@/components/Logo";

// The menu behind the arrow on the logo, shared by BookQubit, Prasang, Chapters and Kan't Think.
const APPS = [
  {
    id: "books",
    name: "BookQubit",
    about: "Discover and buy books",
    icon: "book",
    iconTone: "text-brand-700",
    nameTone: "",
  },
  {
    id: "prasang",
    path: "prasang",
    name: "Prasang",
    about: "Poems in many languages",
    icon: "feather",
    iconTone: "text-[#35821f]",
    nameTone: "text-[#35821f]",
  },
  {
    id: "chapters",
    path: "chapters",
    name: "Chapter insights",
    about: "Any book, chapter by chapter",
    icon: "bookOpen",
    iconTone: "text-[#f26a1b]",
    nameTone: "text-[#f26a1b]",
  },
  {
    id: "think",
    path: "think",
    name: "Kan't Think",
    about: "Philosophy, essays and ideas",
    icon: "layers",
    iconTone: "text-[#8b5cf6]",
    nameTone: "text-[#8b5cf6]",
  },
  { id: "comics", name: "ComicQubit", about: "Comics and graphic novels", icon: "sparkles", iconTone: "text-[#e5484d]", nameTone: "text-[#e5484d]", path: "comics" },
  { id: "apexcomic", name: "Apex Comic", about: "Our own web comic universe", icon: "sparkles", iconTone: "text-[#e0348a]", nameTone: "text-[#e0348a]", path: "apex-comic" },
  { id: "anime", name: "AnimeQubit", about: "Anime picks, made for you", icon: "sparkles", iconTone: "text-[#c026d3]", nameTone: "text-[#c026d3]", path: "anime" },
  { id: "play", name: "Apex Play", about: "Book games and chess", icon: "dice", iconTone: "text-[#0e9f6e]", nameTone: "text-[#0e9f6e]", path: "playables" },
  { id: "qubittools", name: "QubitTools", about: "PDF, text and network tools", icon: "zap", iconTone: "text-[#4f1dff] dark:text-[#b3a3ff]", nameTone: "text-[#4f1dff] dark:text-[#b3a3ff]", path: "qubittools" },
  { id: "academy", name: "BookQubit Academy", about: "Courses, coming soon", icon: "trophy", iconTone: "text-[#d97706]", nameTone: "text-[#d97706]", path: "academy" },
];

// `current` is the app you are in; `hrefs` gives each app's address from here. The other apps are plain links, as each
// has its own layout (and, live, its own address).
export default function AppMenu({ current, hrefs, onClose, className = "" }) {
  return (
    <div
      className={`panel absolute start-0 z-50 w-60 p-1 text-start ${className}`}
    >
      {APPS.map((app) => {
        const body = (
          <>
            {MARKS[app.id] ? <BrandMark app={app.id} size={22} /> : <span className="grid h-[22px] w-[22px] shrink-0 place-items-center"><Icon name={app.icon} size={16} className={app.iconTone} /></span>}
            <span className="min-w-0 flex-1">
              <b className={`block text-sm leading-tight ${app.nameTone}`}>{app.name}</b>
              <span className="text-muted block truncate text-xs leading-tight">{app.about}</span>
            </span>
          </>
        );
        return app.id === current ? (
          <Link
            key={app.id}
            href={menuHref(app, current, hrefs)}
            prefetch={false}
            onClick={onClose}
            className="menu-item !gap-2.5 !px-2 !py-1.5"
            data-active="true"
          >
            {body}
          </Link>
        ) : (
          <a
            key={app.id}
            href={menuHref(app, current, hrefs)}
            onClick={onClose}
            className="menu-item !gap-2.5 !px-2 !py-1.5"
          >
            {body}
          </a>
        );
      })}
    </div>
  );
}
