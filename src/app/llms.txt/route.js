import { siteSettings } from "@/lib/admin/site";
import { llmsText } from "@/lib/qubit-seo/llms";

// Made on request, so a tool the owner switches off leaves it.
export const dynamic = "force-dynamic";

export async function GET() {
  const { off } = await siteSettings();
  return new Response(llmsText(off), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
