import { sectionById } from "@/lib/qubit-tools-groups";

// Says which of the three sections a page belongs to, so the page is in that section's colour from the first paint.
// qubittools.css reads it with :has(), which reaches the header above the page as well as the page itself.
export default function SectionSkin({ id }) {
  const s = sectionById(id);
  return <div hidden data-qt-section={s.id} data-qt-section-name={s.name} />;
}
