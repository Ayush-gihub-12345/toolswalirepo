"use client";

import Icon from "@/components/Icon";
import { useFavs } from "@/lib/favs";

// Like and Save for one thing. item = { kind, href (no language), title, image?, sub? }.
// variant "overlay": two round buttons for the corner of a poster; "row": labelled buttons for a detail page.
// only="save" (or "like") draws one of them, and `labels` renames it (QubitTools calls saving "Pin").
export default function FavButtons({ item, variant = "row", only, labels, className = "" }) {
  const { list, toggle } = useFavs();
  const mine = list?.find((x) => x.key === `${item.kind}:${item.href}`);
  const press = (field) => (e) => {
    e.preventDefault(); // inside a card link, liking must not open the card
    e.stopPropagation();
    toggle(item, field);
  };
  const actions = [
    { field: "like", icon: "heart", on: "Liked", off: "Like", tone: "text-[#e11d48]" },
    { field: "save", icon: "bookmark", on: "Saved", off: "Save", tone: "text-brand-700" },
  ].filter((a) => !only || a.field === only).map((a) => ({ ...a, ...labels }));
  return (
    <span className={`${variant === "overlay" ? "flex flex-col gap-1.5" : "flex flex-wrap gap-2"} ${className}`}>
      {actions.map((a) => {
        const on = !!mine?.[a.field];
        const label = `${on ? a.on : a.off}: ${item.title}`;
        if (variant === "icon") {
          return (
            <button key={a.field} type="button" onClick={press(a.field)} aria-pressed={on} aria-label={label} title={on ? a.on : a.off}
              className="btn-icon qt-head-btn">
              <Icon name={a.icon} size={16} className={on ? `${a.tone} fill-current` : ""} />
            </button>
          );
        }
        return variant === "overlay" ? (
          <button key={a.field} type="button" onClick={press(a.field)} aria-pressed={on} aria-label={label} title={on ? a.on : a.off}
            className={`grid h-8 w-8 place-items-center rounded-full bg-black/65 backdrop-blur-sm transition-transform active:scale-90 ${on ? (a.field === "like" ? "text-[#fb7185]" : "text-[#fbbf24]") : "text-white"}`}>
            <Icon name={a.icon} size={15} className={on ? "fill-current" : ""} />
          </button>
        ) : (
          <button key={a.field} type="button" onClick={press(a.field)} aria-pressed={on}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--fg)] hover:border-[var(--ring)] active:scale-95">
            <Icon name={a.icon} size={16} className={on ? `${a.tone} fill-current` : ""} />
            {on ? a.on : a.off}
          </button>
        );
      })}
    </span>
  );
}
