import { Jost } from "next/font/google";
import "./globals.css";
import { getLang } from "@/lib/lang";
import Shell from "@/components/Shell";

const jost = Jost({ display: "swap", subsets: ["latin", "latin-ext"], variable: "--font-jost" });

export const metadata = {
  metadataBase: new URL("https://qubittools.bookqubit.com"),
  title: { default: "QubitTools", template: "%s" },
  icons: { icon: "/favicon.ico" },
};

// Follows the device's light or dark setting before the first paint.
const THEME = `try{document.documentElement.dataset.theme=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}catch(e){}`;

export default async function RootLayout({ children }) {
  const lang = await getLang();
  return (
    <html lang={lang} data-theme="light" className={jost.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME }} /></head>
      <body className="min-h-screen bg-[var(--bg)] text-[var(--fg)]"><Shell lang={lang}>{children}</Shell></body>
    </html>
  );
}
