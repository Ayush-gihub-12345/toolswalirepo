import { useToast as useSiteToast } from "@/components/Toast";

// The ported tools call toast({ title, description }); the site's toast takes one line of text.
export function useToast() {
  const show = useSiteToast();
  return { toast: ({ title, description, variant }) => show([title, description].filter(Boolean).join(": "), variant === "destructive" ? "error" : "success") };
}
