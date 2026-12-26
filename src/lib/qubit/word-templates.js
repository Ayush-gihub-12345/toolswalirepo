// The text of the Word templates and examples, in the light Markdown that buildDocx understands.
import { buildDocx, textToBlocks } from "./office.js";
import { makeZip } from "./zip.js";
import { entries, readPart } from "./xlsx-split.js";

export const WORD_TEMPLATES = [
  { id: "resume", name: "Resume", text: "# Asha Verma\n\nPune · asha@example.com · 98765 43210\n\n## Profile\n\nAccounts executive with four years of experience in billing, GST returns and vendor follow-up.\n\n## Experience\n\n**Accounts Executive, Sample Traders** (2023 to today)\n\n- Closed the monthly books two days sooner\n- Handled 200 vendor invoices a month\n\n## Education\n\n| Course | College | Year |\n|---|---|---|\n| B.Com | Sample College | 2021 |\n\n## Skills\n\n- Excel, Tally, GST filing\n- English, Hindi, Marathi" },
  { id: "cover-letter", name: "Cover Letter", text: "Asha Verma\n\nPune · asha@example.com\n\n1 March 2025\n\nThe Hiring Manager\n\nSample Company, Mumbai\n\n**Subject: Application for Senior Accounts Executive**\n\nDear Sir or Madam,\n\nI am applying for the post of Senior Accounts Executive. In my present job I look after billing, GST returns and vendor payments.\n\nI would be glad to talk about how I can help your team.\n\nYours faithfully,\n\nAsha Verma" },
  { id: "letter", name: "Formal Letter", text: "From: Ravi Kumar, 12 Lake Road, Bhopal\n\nDate: 1 March 2025\n\nTo: The Branch Manager, Sample Bank, Bhopal\n\n**Subject: Change of address**\n\nDear Sir or Madam,\n\nPlease change the address on my account to the one above. A proof of address is attached.\n\nThank you.\n\nYours sincerely,\n\nRavi Kumar" },
  { id: "invoice", name: "Invoice", text: "# Invoice\n\n**From:** Your company name\n\n**To:** Customer name\n\n**Invoice no.:** INV-001\n\n| Item | Qty | Rate | Amount |\n|---|---|---|---|\n| Design work | 10 | 100 | 1000 |\n| Printing | 4 | 150 | 600 |\n| Delivery | 1 | 400 | 400 |\n| Subtotal | | | 2000 |\n| GST 18% | | | 360 |\n| Total | | | 2360 |\n\nPayment is due within 15 days." },
  { id: "meeting-minutes", name: "Meeting Minutes", text: "# Meeting minutes\n\n**Date:** 1 March 2025\n\n**Present:** Asha, Ravi, Meera\n\n## Agenda\n\n1. Last month's sales\n2. New stock\n\n## Decisions\n\n- Order 100 more steel bottles\n\n## Actions\n\n| Task | Owner | By |\n|---|---|---|\n| Send the order | Ravi | 5 March |\n| Update the stock list | Meera | 7 March |" },
  { id: "report", name: "Report", text: "# Quarterly report\n\nPrepared by: Asha Verma\n\n## Summary\n\nSales rose this quarter. The north region led.\n\n## Results\n\n| Region | Sales |\n|---|---|\n| North | 135000 |\n| South | 115000 |\n\n## Next steps\n\n- Add one delivery partner in the south\n- Review prices in April" },
];

export const EXAMPLE_TEXT = "# Project update\n\nThis is an **example** document with a heading, a list, a table and a picture.\n\n## Work done\n\n- The website is live\n- Forty orders came in\n\n| Week | Orders |\n|---|---|\n| 1 | 15 |\n| 2 | 25 |\n\n## Next\n\nAsha will send the next update on Friday.";
export const EXAMPLE_TEXT_2 = EXAMPLE_TEXT.replace("Forty orders", "Fifty orders").replace("on Friday.", "on Monday.\n\nRavi will check the stock.");

// A small green square, so that the example has a picture to take out.
const PNG = "iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGMQL/bEihiGlgQA+SBDgRsqzUsAAAAASUVORK5CYII=";

export async function exampleDocx(text = EXAMPLE_TEXT) {
  const files = entries(buildDocx(textToBlocks(text), { title: "Example" })), enc = new TextEncoder();
  const part = async (name) => readPart(files.get(name));
  const picture = '<w:p><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="914400" cy="914400"/><wp:docPr id="1" name="Green square"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="1" name="square.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rId9"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="914400" cy="914400"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>';
  const changed = {
    "word/document.xml": (await part("word/document.xml")).replace("<w:sectPr", `${picture}<w:sectPr`),
    "word/_rels/document.xml.rels": (await part("word/_rels/document.xml.rels")).replace("</Relationships>", '<Relationship Id="rId9" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/square.png"/></Relationships>'),
    "[Content_Types].xml": (await part("[Content_Types].xml")).replace("</Types>", '<Default Extension="png" ContentType="image/png"/></Types>'),
  };
  const out = new Map(files);
  for (const [name, body] of Object.entries(changed)) { const data = enc.encode(body); out.set(name, { data }); }
  out.set("word/media/square.png", { data: Uint8Array.from(atob(PNG), (c) => c.charCodeAt(0)) });
  return makeZip([...out].map(([name, e]) => ({ name, ...e })));
}

// An example with real page breaks in it, for the tools that work on whole pages. A .docx records no pages of its own,
// so without breaks there is nothing for those tools to take hold of.
export const EXAMPLE_PAGED_TEXT = "# Project update\n\nThis example has three pages, each one held apart by a page break, so the page tools have something to work on.\n\n# Work done\n\nThis is page two. The table and the list below sit on it.\n\n- The website is live\n- Forty orders came in\n\n| Week | Orders |\n|---|---|\n| 1 | 15 |\n| 2 | 25 |\n\n# What is next\n\nThis is page three. Asha will send the next update on Friday.";
const PAGE_BREAK = '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
export async function pagedExampleDocx() {
  const files = entries(await exampleDocx(EXAMPLE_PAGED_TEXT));
  let xml = await readPart(files.get("word/document.xml"));
  for (const heading of ["Work done", "What is next"]) {
    xml = xml.replace(new RegExp(`(<w:p[^>]*>(?:(?!</w:p>)[\\s\\S])*?${heading}[\\s\\S]*?</w:p>)`), `${PAGE_BREAK}$1`);
  }
  const out = new Map(files);
  out.set("word/document.xml", { data: new TextEncoder().encode(xml) });
  return makeZip([...out].map(([name, e]) => ({ name, ...e })));
}
