import SectionShell from "@/components/section/SectionShell";
import { SECTIONS } from "@/lib/sections";

// QubitTools is its own app: its own header and footer (components/section), none of BookQubit's menus.
export default function SectionLayout({ children }) {
  return <SectionShell section={SECTIONS.qubittools}>{children}</SectionShell>;
}
