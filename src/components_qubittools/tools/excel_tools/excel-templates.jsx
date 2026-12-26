"use client";

// Ready made Excel sheets with colours, borders and formulas. The id of the page picks the sheet.
import { useState } from "react";
import Icon from "@/components/Icon";
import { saveBlob } from "../../utils.js";
import { Fold, SheetTable } from "./shared.jsx";
import { TEMPLATES } from "@/lib/qubit/excel-templates.js";
import { writeBook } from "@/lib/qubit/xlsx-write.js";

export function ExcelTemplate({ id }) {
  const template = TEMPLATES.find((t) => `excel-template-${t.id}` === id);
  const [loaded, setLoaded] = useState(true);
  const rows = template.sheet.rows.map((r) => Array.from(r, (c) => (c && typeof c === "object" ? c.v ?? "" : c ?? "")));
  // Without the example entries: headings, labels and formulas stay.
  const blank = () => ({ ...template.sheet, rows: template.sheet.rows.map((r) => r.map((c) => {
    if (!c || typeof c !== "object") return c;
    if (c.f) return { ...c, v: typeof c.v === "number" ? 0 : "" };
    return [2, 4].includes(c.s) ? { ...c, v: "" } : c;
  })) });
  const download = (sheet, end) => saveBlob(new Blob([writeBook([sheet])]), `${template.id}${end}.xlsx`);

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap gap-2">
        {loaded
          ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => setLoaded(false)}>Remove file</button>
          : <button type="button" className="btn btn-soft" data-example onClick={() => setLoaded(true)}>Load example</button>}
      </div>
      {loaded && <Fold><SheetTable rows={rows} label={`${template.sheet.name} template`} /></Fold>}
      <p className="text-muted text-sm">The preview shows the contents. Colours, borders and formulas are in the downloaded file, set to print on A4.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" onClick={() => download(template.sheet, "-example")}><Icon name="download" size={17} /> Download with example</button>
        <button type="button" className="btn btn-soft" onClick={() => download(blank(), "")}><Icon name="download" size={17} /> Download blank</button>
      </div>
    </div>
  );
}
