import React, { useEffect, useRef, useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { AlertCircle, ArrowLeft, CheckCircle2, Download, Eye, Loader2 } from "../icons.jsx";
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { renderFirstPageThumbnail } from './shared.js';
import PdfDrop from "./PdfDrop.jsx";

const LAYOUT_OPTIONS = [
  { key: '2', label: '2 pages per sheet (1×2)' },
  { key: '4', label: '4 pages per sheet (2×2)' },
  { key: '6', label: '6 pages per sheet (2×3)' },
  { key: '9', label: '9 pages per sheet (3×3)' },
];

const LAYOUT_GRIDS = {
  2: { cols: 2, rows: 1 },
  4: { cols: 2, rows: 2 },
  6: { cols: 2, rows: 3 },
  9: { cols: 3, rows: 3 },
};

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function nUpPdf(file, layoutKey) {
  const { cols, rows } = LAYOUT_GRIDS[layoutKey] || LAYOUT_GRIDS[4];
  const perSheet = cols * rows;

  const bytes = await file.arrayBuffer();
  const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const total = src.getPageCount();

  const sheetW = 792;
  const sheetH = 612;
  const margin = 18;
  const cellW = (sheetW - margin * (cols + 1)) / cols;
  const cellH = (sheetH - margin * (rows + 1)) / rows;

  const out = await PDFDocument.create();
  const embeddedPages = await out.embedPdf(src, Array.from({ length: total }, (_, i) => i));

  for (let s = 0; s < Math.ceil(total / perSheet); s++) {
    const sheet = out.addPage([sheetW, sheetH]);
    for (let slot = 0; slot < perSheet; slot++) {
      const pageIdx = s * perSheet + slot;
      if (pageIdx >= total) break;
      const embedded = embeddedPages[pageIdx];
      const col = slot % cols;
      const row = Math.floor(slot / cols);
      const cellX = margin + col * (cellW + margin);
      const cellY = sheetH - margin - (row + 1) * cellH - row * margin;

      const scale = Math.min(cellW / embedded.width, cellH / embedded.height);
      const drawW = embedded.width * scale;
      const drawH = embedded.height * scale;
      const offsetX = cellX + (cellW - drawW) / 2;
      const offsetY = cellY + (cellH - drawH) / 2;

      sheet.drawPage(embedded, { x: offsetX, y: offsetY, width: drawW, height: drawH });
    }
  }

  const outBytes = await out.save();
  const blob = new Blob([outBytes], { type: 'application/pdf' });
  return { blobUrl: URL.createObjectURL(blob), pageCount: out.getPageCount(), sizeBytes: outBytes.byteLength, originalPages: total };
}

/** A tiny 6-page in-memory PDF, generated on the fly — lets Sample work without a real file. */
async function buildSampleFile() {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= 6; i++) {
    const page = doc.addPage([612, 792]);
    page.drawRectangle({ x: 0, y: 0, width: 612, height: 792, borderColor: rgb(0.3, 0.3, 0.3), borderWidth: 4 });
    page.drawText(`Page ${i}`, { x: 200, y: 380, size: 48, font, color: rgb(0.1, 0.1, 0.1) });
  }
  const bytes = await doc.save();
  return new File([bytes], 'sample-6-pages.pdf', { type: 'application/pdf' });
}

export default function PdfPagesPerSheet({ onResult, resultActions }) {
  const [file, setFile] = useState(null);
  const [thumbnailUrl, setThumbnailUrl] = useState(null);
  const [pageCount, setPageCount] = useState(null);
  const [loadingFile, setLoadingFile] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [layout, setLayout] = useState('4');
  const [showResult, setShowResult] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const { output: result, calculating, calculate } = useManualCalculate(300);
  const prevUrlRef = useRef(null);

  const loadFile = async (f) => {
    setLoadError(''); setLoadingFile(true); setFile(f); setThumbnailUrl(null);
    try {
      const bytes = await f.arrayBuffer();
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      setPageCount(doc.getPageCount());
      renderFirstPageThumbnail(f, 200).then(setThumbnailUrl).catch(() => setThumbnailUrl(null));
    } catch {
      setLoadError('Could not read this file — it may not be a valid PDF, or is password-protected.');
      setFile(null);
    }
    setLoadingFile(false);
  };

  const startOver = () => { setFile(null); setThumbnailUrl(null); setPageCount(null); setLoadError(''); };
  const handleCombine = () => calculate(() => nUpPdf(file, layout));

  const handleSample = async () => {
    const sampleFile = await buildSampleFile();
    await loadFile(sampleFile);
    calculate(() => nUpPdf(sampleFile, '4'));
  };

  const handleBackToEdit = () => { setShowResult(false); setShowPreview(false); };
  const handleNewFile = () => { if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current); startOver(); setShowResult(false); setShowPreview(false); };

  useEffect(() => {
    if (!result || result.error) return;
    setShowResult(true);
    if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
    prevUrlRef.current = result.blobUrl;
    onResult?.({ fileName: file?.name, layout }, { 'Original Pages': String(result.originalPages), 'Output Sheets': String(result.pageCount) });
  }, [result]);

  useEffect(() => { if (showResult) window.scrollTo({ top: 0, behavior: 'smooth' }); }, [showResult]);
  useEffect(() => () => { if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current); }, []);

  if (showResult && result && !result.error) {
    return (
      <div className="max-w-xl mx-auto text-center space-y-6 py-4">
        <button type="button" onClick={handleBackToEdit} className="btn btn-soft btn-sm">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to edit
        </button>
        <div className="flex flex-col items-center gap-3">
          <span aria-hidden className="grid h-10 w-10 place-items-center rounded-full bg-[#16a34a] text-white"><CheckCircle2 className="h-5 w-5" /></span>
          <div>
            <h3 className="text-lg font-bold text-[var(--fg)]">Pages combined!</h3>
            <p className="text-sm text-muted mt-1">{result.originalPages} pages → {result.pageCount} sheet{result.pageCount === 1 ? '' : 's'} · {formatBytes(result.sizeBytes)}</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <a href={result.blobUrl} download="n-up.pdf" className="btn btn-primary w-full sm:w-auto">
            <Download className="w-4 h-4" /> Download PDF
          </a>
          <button type="button" onClick={() => setShowPreview(v => !v)} className="btn btn-ghost w-full sm:w-auto">
            <Eye className="w-4 h-4" /> {showPreview ? 'Hide Preview' : 'Preview'}
          </button>
        </div>
        {showPreview && <iframe src={result.blobUrl} title="PDF preview" className="w-full h-80 rounded-xl border border-[var(--line)] bg-[var(--surface-2)]" />}
        {resultActions}
        <div>
          <button type="button" onClick={handleNewFile} className="btn btn-soft btn-sm">
            Combine another PDF
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-xl mx-auto">
      {!file ? (
        <>
          <PdfDrop onFile={loadFile} />
          {loadError && <p className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 px-1"><AlertCircle className="w-3.5 h-3.5 shrink-0" /> {loadError}</p>}
          <button type="button" onClick={handleSample} className="btn btn-soft btn-sm mx-auto">
            Try it with a sample PDF
          </button>
        </>
      ) : loadingFile ? (
        <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted"><Loader2 className="w-4 h-4 animate-spin" /> Reading file...</div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] p-3">
            {thumbnailUrl ? <img src={thumbnailUrl} alt="" className="w-10 h-14 object-cover rounded border border-[var(--line)] shrink-0" /> : null}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-[var(--fg)] truncate">{file.name}</p>
              <p className="text-xs text-muted">{pageCount} pages</p>
            </div>
            <button type="button" onClick={startOver} className="btn btn-soft btn-sm">Change</button>
          </div>

          <OptionDropdown label="Layout" options={LAYOUT_OPTIONS} value={layout} onChange={setLayout} />
          <p className="text-xs text-muted px-1">Output sheets are landscape US Letter, with each original page scaled to fit its cell.</p>

          <button
            type="button"
            onClick={handleCombine}
            disabled={calculating}
            className="btn btn-primary w-full"
          >
            {calculating ? (<><Loader2 className="w-4 h-4 animate-spin" /> Combining...</>) : (<>Combine Pages</>)}
          </button>
          {result?.error && <p className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 px-1"><AlertCircle className="w-3.5 h-3.5 shrink-0" /> {result.error}</p>}
        </div>
      )}
    </div>
  );
}
