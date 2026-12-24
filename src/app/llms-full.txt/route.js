import { siteSettings } from "@/lib/admin/site";
import { llmsFullText } from "@/lib/qubit-seo/llms";

// Made on request, so a tool the owner switches off leaves it.
export const dynamic = "force-dynamic";

export async function GET() {
  const { off } = await siteSettings();
  return new Response(llmsFullText(off), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
