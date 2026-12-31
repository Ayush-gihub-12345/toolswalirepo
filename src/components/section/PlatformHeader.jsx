import { Suspense } from "react";
import { headers } from "next/headers";
import { getCf } from "@/lib/cf/env";
import { serviceAccount } from "@/lib/sso";
import SectionHeader from "@/components/section/SectionHeader";
import ToolsHeader from "@/components/section/ToolsHeader";
import { LANGUAGES } from "@/lib/lang";
import { getTheme, THEMES } from "@/lib/theme";
import { t } from "@/lib/i18n-en";
import { MAIN_HOST, THINK_HOST, sectionOfHost } from "@/lib/section-hosts";
import { PLAYABLES } from "@/lib/playables";
import { TOPICS, THINKERS } from "@/lib/think";

/** Where this app's home and BookQubit's home are, from the address the reader is on. */
export async function appAddresses(section, lang) {
  const host = (await headers()).get("host") || "";
  const ownHost = host === THINK_HOST ? section.segment === "think" : sectionOfHost(host) === section.segment && !/\.localhost/.test(host);
  return { ownHost, mainHref: ownHost ? `https://${MAIN_HOST}/${lang}` : `/${lang}`, home: ownHost || section.id === "qubittools" ? "/" : `/${lang}/${section.segment}` };
}

// What each app's header search looks through: its own results page, or a short list filtered as you type.
function searchFor(id, base) {
  if (id === "comics") return { placeholder: "Search comics and manga", action: base };
  if (id === "anime") return { placeholder: "Search anime", action: base };
  if (id === "play") return { placeholder: "Find a game", items: PLAYABLES.map((g) => ({ title: g.title, sub: g.desc, href: `${base}/${g.slug}` })) };
  if (id === "qubittools") return { placeholder: "Find a tool", tools: true }; // ToolsHeader already holds the list, so it is not sent again
  if (id === "think") return { placeholder: "Search ideas and thinkers", items: [...TOPICS.map((x) => ({ title: x.name, sub: x.line, href: `${base}/topics/${x.slug}` })), ...THINKERS.map((x) => ({ title: x.name, sub: x.line, href: `${base}/thinkers/${x.slug}` }))] };
  return null;
}

// The header every app with its own address shares.
export default async function PlatformHeader({ section, lang }) {
  const [theme, { ownHost, home, mainHref }, { env }] = await Promise.all([section.id === "qubittools" ? "bq" : getTheme(), appAddresses(section, lang), section.id === "qubittools" ? { env: {} } : getCf()]);
  // QubitTools has its own header, which needs little from here: what is passed to it is written into every page.
  if (section.id === "qubittools") {
    const { id, name, segment } = section;
    return (
      <Suspense fallback={<div className="h-14 border-b border-[var(--line)] md:h-[7.1rem]" />}>
        <ToolsHeader section={{ id, name, segment }} lang={lang} home={home} mainHref={mainHref} prefs={{ theme }} />
      </Suspense>
    );
  }
  // On its own address a sign-in only reaches this app through the shared session, so without it there is no button.
  const canSignIn = !ownHost || !!serviceAccount(env);
  const _ = t(lang);
  const labels = { signIn: _("signIn"), signOut: _("signOut"), likedBooks: _("navLikedBooks"), notifications: _("navNotifications") };
  const prefs = { theme, languages: LANGUAGES, themes: THEMES };
  return (
    <Suspense fallback={<div className="h-14 border-b border-[var(--line)] lg:h-16" />}>
      <SectionHeader section={section} lang={lang} home={home} mainHref={mainHref} labels={labels} canSignIn={canSignIn} prefs={prefs} search={searchFor(section.id, `/${lang}/${section.segment}`)} />
    </Suspense>
  );
}