import { BrandMark, MARKS } from "@/components/Logo";

// The animated loader of one app: its own logo, with a small moving scene that belongs to it (styles: .al-* in
// globals.css). Shown by NavPending while a reader moves from one app to another.
const LINES = {
  books: "Opening your shelf", comics: "Inking the panels", anime: "Cueing the next episode", play: "Setting up the board",
  qubittools: "Getting your tools ready", academy: "Preparing the lesson", think: "Gathering a thought", chapters: "Turning to the page", prasang: "Finding the verse",
};
const PIECES = { books: 3, comics: 4, anime: 6, play: 3, qubittools: 1, academy: 3, think: 3, chapters: 3, prasang: 1 };

export default function AppLoader({ app = "books", name = false, className = "" }) {
  const m = MARKS[app] || MARKS.books;
  return (
    <div role="status" aria-live="polite" className={`al flex flex-col items-center justify-center gap-4 text-center ${className}`} style={{ "--al-from": m.from, "--al-to": m.to }}>
      <div className={`al-stage al-${app}`}>
        <span aria-hidden className="al-scene">{Array.from({ length: PIECES[app] || 3 }, (_, i) => <i key={i} style={{ "--i": i }} />)}</span>
        <span className="al-mark"><BrandMark app={app} size={76} /></span>
      </div>
      {name && <p className="text-xl font-extrabold tracking-tight text-[var(--fg)]">{m.name}</p>}
      <p className="text-sm font-semibold text-[var(--muted)]">{LINES[app] || "Loading"}…</p>
      <span aria-hidden className="al-bar" />
    </div>
  );
}
