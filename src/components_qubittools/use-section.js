"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { QUBIT_TOOLS } from "@/lib/qubit-tools.js";
import { HUB, groupOf, sectionBySlug, sectionOf } from "@/lib/qubit-tools-groups.js";

// Where the page the visitor is on sits: its kind of tool, its group and its section. The header and the section tabs
// both ask, so they agree. A kind of tool and a section's own address are in the address itself; a plain tool's kind is
// in the list the browser already has. Everything else (a calculator, one of the kit tools) is not worth sending to the
// browser, so its page says which kind it is in `data-tool-cat` and that is read once the page is there.
export function useHere() {
  const pathname = usePathname() || "";
  const last = pathname.split("/").filter(Boolean).at(-1) || "";
  const [pageCat, setPageCat] = useState("");
  useEffect(() => { setPageCat(document.querySelector("[data-tool-cat]")?.dataset.toolCat || ""); }, [pathname]);
  const own = sectionBySlug(last);
  const cat = groupOf(last) ? last : QUBIT_TOOLS.find((t) => t.id === last)?.cat || pageCat;
  // No kind and no section in the address means the hub, which is every section at once.
  return { cat, group: groupOf(cat), section: own ? own.id : cat ? sectionOf(cat) : HUB.id, atSectionHome: !!own || pathname === "/" };
}
