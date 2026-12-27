import { sectionById } from "@/lib/qubit-tools-groups";

// Says which of the sections a page belongs to, so the page is in that section's colour from the first paint, and
// whether the page is that section's own home, which is the only place the row of section tabs is shown.
// qubittools.css reads both with :has(), which reaches the header above the page as well as the page itself.
export default function SectionSkin({ id, home = false }) {
  const s = sectionById(id);
  return <div hidden data-qt-section={s.id} data-qt-section-name={s.name} {...(home ? { "data-qt-home": "" } : {})} />;
}
