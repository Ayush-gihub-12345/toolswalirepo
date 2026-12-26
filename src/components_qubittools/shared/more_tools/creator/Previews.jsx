// How a page may look as a Google result and as a shared link. Drawn with the site's own look, not the other sites' logos.
export function GooglePreview({ title, desc, url, phone }) {
  return (
    <figure className={`rounded-2xl border border-[var(--line)] bg-white p-5 text-[#1f1f1f] ${phone ? "max-w-[23rem]" : "max-w-[40rem]"}`}>
      <figcaption className="sr-only">{phone ? "Preview on a phone" : "Preview on a computer"}</figcaption>
      <p className="truncate text-sm text-[#4d5156]">{url}</p>
      <p className="mt-1 break-words text-xl leading-snug text-[#1a0dab]">{title}</p>
      <p className="mt-1 break-words text-sm leading-relaxed text-[#474747]">{desc}</p>
    </figure>
  );
}
export function SharePreview({ title, desc, image, site, small }) {
  const ok = /^https?:\/\//i.test(image || "");
  return (
    <figure className={`max-w-[32rem] overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] ${small ? "flex" : ""}`}>
      <figcaption className="sr-only">Preview of the shared link</figcaption>
      {ok ? <img src={image} alt="" referrerPolicy="no-referrer" className={small ? "h-28 w-28 shrink-0 object-cover" : "aspect-[1.91] w-full object-cover"} /> : <div className={`grid place-items-center bg-[var(--surface-3)] text-sm text-muted ${small ? "h-28 w-28 shrink-0" : "aspect-[1.91]"}`}>No picture</div>}
      <div className="min-w-0 p-4"><p className="text-muted truncate text-sm">{site}</p><p className="mt-0.5 line-clamp-2 break-words font-bold">{title || "No title"}</p><p className="text-muted mt-0.5 line-clamp-2 break-words text-sm">{desc}</p></div>
    </figure>
  );
}
