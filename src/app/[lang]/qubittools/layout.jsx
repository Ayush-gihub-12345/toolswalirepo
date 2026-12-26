import SectionShell from "@/components/section/SectionShell";
import RadioDock from "@/components_qubittools/RadioDock";
import { SECTIONS } from "@/lib/sections";

// QubitTools is its own app: its own header and footer (components/section), none of BookQubit's menus.
// RadioDock shows nothing until a station is playing, and then keeps it playing from page to page.
export default function SectionLayout({ children }) {
  return (
    <SectionShell section={SECTIONS.qubittools}>
      {children}
      <RadioDock />
    </SectionShell>
  );
}
