// A Word file with one full-page picture on each page. shots: { data: jpeg bytes, width, height } in points.
import { makeZip } from "./zip.js";

const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", DRAW = "http://schemas.openxmlformats.org/drawingml/2006";
export function pagesDocx(shots) {
  const enc = new TextEncoder(), emu = (pt) => Math.round(pt * 12700), tw = (pt) => Math.round(pt * 20);
  const body = shots.map((s, i) => {
    const n = i + 1, cx = emu(s.width), cy = emu(s.height);
    // The picture floats over the whole page, so nothing is pushed to the next one. Each page keeps its own size.
    const pic = `<w:drawing><wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="${n}" behindDoc="0" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionV><wp:extent cx="${cx}" cy="${cy}"/><wp:wrapNone/><wp:docPr id="${n}" name="Page ${n}" descr="Page ${n}"/><a:graphic><a:graphicData uri="${DRAW}/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${n}" name="page${n}.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId${n}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:anchor></w:drawing>`;
    const wide = s.width > s.height ? ' w:orient="landscape"' : "";
    const sect = `<w:sectPr><w:pgSz w:w="${tw(s.width)}" w:h="${tw(s.height)}"${wide}/><w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr>`;
    return n < shots.length ? `<w:p><w:pPr>${sect}</w:pPr><w:r>${pic}</w:r></w:p>` : `<w:p><w:r>${pic}</w:r></w:p>${sect}`;
  }).join("");
  const file = (name, text) => ({ name, data: enc.encode(HEAD + text) });
  return makeZip([
    file("[Content_Types].xml", '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'),
    file("_rels/.rels", `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="word/document.xml"/></Relationships>`),
    file("word/_rels/document.xml.rels", `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${shots.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${REL}/image" Target="media/page${i + 1}.jpg"/>`).join("")}</Relationships>`),
    file("word/document.xml", `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="${REL}" xmlns:wp="${DRAW}/wordprocessingDrawing" xmlns:a="${DRAW}/main" xmlns:pic="${DRAW}/picture"><w:body>${body}</w:body></w:document>`),
    ...shots.map((s, i) => ({ name: `word/media/page${i + 1}.jpg`, data: s.data })),
  ]);
}
