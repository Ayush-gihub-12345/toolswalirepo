Self-hosted libraries for QubitTools (loaded lazily, only on the tool that needs them):
- pdf-lib 1.17.1 (MIT)            pdf-lib.min.js        merge, split, rotate, watermark, images to PDF
- pdf.js 4.10.38 (Apache-2.0)     pdf.min.mjs, pdf.worker.min.mjs   render PDF pages (PDF to JPG, compress)
- qrcode-generator 1.4.4 (MIT)    qrcode.js             QR codes
- jsQR 1.4.0 (Apache-2.0)         jsqr.js (+ jsqr-LICENSE.txt)   scan QR codes with the camera when the browser has no BarcodeDetector
- marked 18.4.1 (MIT)             marked.umd.js (+ marked-LICENSE.txt)   Markdown to HTML (Markdown tools)
- Turndown 7.2.5 (MIT)            turndown.umd.js, turndown-plugin-gfm.js (turndown-plugin-gfm 1.0.2, MIT) (+ turndown-LICENSE.txt)   HTML to Markdown
- DOMPurify 3.5.1 (Apache-2.0 / MPL-2.0)   purify.min.js (+ dompurify-LICENSE.txt)   cleans the HTML shown in the Markdown tools
- Tone.js 15.1.22 (MIT)          Tone.js (+ tone-LICENSE.txt)   synths, drums, effects and scheduling for the music instrument tools (Music instruments)
- SheetJS 0.18.12 (Apache-2.0)   xlsx.full.min.js (+ xlsx-LICENSE.txt)   read and write Excel, ODS and CSV files (Excel tools)
- mammoth 1.13.1 (BSD-2-Clause)   mammoth.browser.min.js (+ mammoth-LICENSE.txt)   read .docx files (Word tools)
- docx-preview 0.4.1 (Apache-2.0)   docx-preview.min.js (+ docx-preview-LICENSE.txt)   draws a .docx the way Word lays it out:
  styles.xml, numbering, theme fonts, page size and margins, tables and pictures, one element per page (Word to PDF).
  mammoth stays for the tools that want the text and structure only; this one is for the tools that want the look.
- JSZip 3.10.2 (MIT or GPL-3.0-or-later)   jszip.min.js (+ jszip-LICENSE.txt)   the zip reader docx-preview asks for. The
  other tools use our own zip code in lib/qubit/zip.js; this is here only because docx-preview needs this one.
- html2canvas-pro 2.7.0 (MIT)   html2canvas-pro.min.js (+ html2canvas-pro-LICENSE.txt)   draws a page of the rendered
  document onto a canvas so it can be put into a PDF. The maintained fork is used, not html2canvas 1.4.1, because it
  understands the colour syntax this site's stylesheet uses.
- 7z-wasm 1.2.0 (7-Zip: LGPL + unRAR restriction)   7zz.umd.js, 7zz.wasm (+ 7z-LICENSE.txt), run by our 7z-run.js and 7z-worker.js   7z and RAR tools
- lamejs 1.2.1 (LGPL-3.0)         lame.min.js (+ lame-LICENSE.txt)   encodes MP3 (the "to MP3" audio converters). Kept as its own
  unmodified file so it can be replaced, as the LGPL asks.
- tesseract.js 5.1.1 (Apache-2.0)   tesseract.min.js, tesseract-worker.min.js, tesseract-core-simd-lstm.wasm.js
  (tesseract.js-core 5.1.1, Apache-2.0) (+ tesseract-LICENSE.txt)   reads text from pictures and PDFs (OCR tools).
  The library and its engine are served from here; only the trained data for the language chosen is fetched, from the
  Tesseract project's own store, and the picture itself stays in the browser.
- ag-psd 25.0.0 (MIT)             ag-psd.js (+ ag-psd-LICENSE.txt)   reads Photoshop .psd and .psb files: layers, text and the
  flattened picture (PSD tools). Layer effects, smart objects and adjustment layers are not re-drawn.
All work happens in the visitor's browser; files are never uploaded.
