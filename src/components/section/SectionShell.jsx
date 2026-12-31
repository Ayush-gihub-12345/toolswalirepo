import Link from "@/components/Link";
import PlatformHeader, { appAddresses } from "@/components/section/PlatformHeader";
import ToolsFooter from "@/components/section/ToolsFooter";
import { BrandMark } from "@/components/Logo";
import BackToTop from "@/customization/widgets/BackToTop";
import { SurpriseProvider } from "@/components/surprise/SurpriseMe";
import { getLang } from "@/lib/lang";
import Welcome from "@/components/section/Welcome";
import SiteNotice from "@/components/section/SiteNotice";
import SiteProvider from "@/components_qubittools/site-context";

// An app section's own page frame: the shared platform header and its own footer, none of BookQubit's menus.
export default async function SectionShell({ section, children }) {
  const lang = await getLang();
  const { home, mainHref } = await appAddresses(section, lang);
  const base = `/${lang}/${section.segment}`;
  return (
    <SiteProvider>
      <SurpriseProvider locale={lang}>
        <a href="#main-content" className="skip-link">Skip to content</a>
        <SiteNotice />
        {section.id === "qubittools" && <Welcome />}
        <PlatformHeader section={section} lang={lang} />
        <div className="flex flex-1">
          <main id="main-content" className="min-w-0 flex-1">{children}</main>
        </div>
        {section.id === "qubittools" ? <ToolsFooter id={section.id} name={section.name} home={home} year={new Date().getFullYear()} /> : (
        <footer className="mt-auto border-t border-[var(--line)] bg-[var(--surface)] py-8">
          <div className="container-bq flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Link href={home} prefetch={false} className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-[var(--fg)]"><BrandMark app={section.id} size={26} />{section.name}</Link>
              <p className="mt-1 max-w-md text-sm text-[var(--muted)]">{section.tagline}</p>
              <p className="mt-2 text-sm text-[var(--muted)]">Part of the BookQubit family.</p>
            </div>
            <nav aria-label={section.name} className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {section.links.map((l) => (
                <Link key={l.label} href={`${base}${l.path}`} prefetch={false} className="text-[var(--muted)] hover:text-[var(--fg)]">{l.label}</Link>
              ))}
              {/* Each app's About page is linked from here only, not from its top menu. */}
              <Link href={`${base}/about`} prefetch={false} className="text-[var(--muted)] hover:text-[var(--fg)]">About</Link>
              <a href={mainHref} className="text-[var(--muted)] hover:text-[var(--fg)]">BookQubit</a>
            </nav>
          </div>
        </footer>
        )}
        <BackToTop app={section.id} />
      </SurpriseProvider>
    </SiteProvider>
  );
}
