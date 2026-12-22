import AdminApp from "@/components/admin/AdminApp";
import { appAddresses } from "@/components/section/PlatformHeader";
import { SECTIONS } from "@/lib/sections";

// The owner's pages at /admin. Nothing private is in this page itself: it asks /api/qubit/admin, which checks the
// signed-in person on every call. Search engines are told to stay out.
export const metadata = { title: { absolute: "Admin | QubitTools" }, robots: { index: false, follow: false } };

export default async function AdminPage() {
  const { ownHost, mainHref } = await appAddresses(SECTIONS.qubittools, "en");
  return <AdminApp loginHref={ownHost ? `${mainHref}/login` : ""} />;
}
