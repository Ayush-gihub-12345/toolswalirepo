import { headers } from "next/headers";
import { LANGUAGES } from "./languages";

// QubitTools is in English. The /xx/ in its addresses is kept so old links still work; the middleware passes it on.
export async function getLang() {
  const code = (await headers()).get("x-qt-lang");
  return LANGUAGES.some((l) => l.code === code) ? code : "en";
}
