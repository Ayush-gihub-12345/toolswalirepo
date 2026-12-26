import React, { useEffect, useRef, useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { AlertCircle, ArrowLeft, CheckCircle2, Download, Eye, EyeOff, Loader2 } from "../icons.jsx";
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { renderAllPageThumbnails } from './shared.js';
import PdfDrop from "./PdfDrop.jsx";

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function dataUrlToBytes(dataUrl) {
  const base64 = dataUrl.split(',')[1];
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

// boxes: { pageIndex: [{ xPct, yPct, wPct, hPct }] } in thumbnail-relative percentages
async function redactPdf(file, boxesByPage, pageCount) {
  const hasAny = Object.values(boxesByPage).some(arr => arr && arr.length > 0);
  if (!hasAny) return { error: 'Draw at least one black box over content you want redacted.' };

  const { thumbnails } = await renderAllPageThumbnails(file, 1400);
  if (thumbnails.every((t) => !t)) return { error: 'Could not render this PDF for redaction. Try a different file.' };

  const out = await PDFDocument.create();
  let boxCount = 0;
  for (let i = 0; i < pageCount; i++) {
    const dataUrl = thumbnails[i];
    if (!dataUrl) continue;
    const img = new Image();
    await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; img.src = dataUrl; });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);

    const boxes = boxesByPage[i] || [];
    ctx.fillStyle = '#000000';
    for (const b of boxes) {
      ctx.fillRect(b.xPct * canvas.width, b.yPct * canvas.height, b.wPct * canvas.width, b.hPct * canvas.height);
      boxCount++;
    }

    const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.9);
    const jpegBytes = dataUrlToBytes(jpegDataUrl);
    const embedded = await out.embedJpg(jpegBytes);
    const page = out.addPage([embedded.width, embedded.height]);
    page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
  }

  if (out.getPageCount() === 0) return { error: 'Could not render any pages from this PDF.' };

  const outBytes = await out.save();
  const blob = new Blob([outBytes], { type: 'application/pdf' });
  return { blobUrl: URL.createObjectURL(blob), pageCount: out.getPageCount(), boxCount, sizeBytes: outBytes.byteLength };
}

/** A tiny in-memory PDF with "secret" text, generated on the fly — lets Sample work without a real file. */
async function buildSampleFile() {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([612, 792]);
  page.drawText('Confidential Report', { x: 50, y: 730, size: 22, font, color: rgb(0.1, 0.1, 0.1) });
  page.drawText('Account Number: 4485-2291-0073', { x: 50, y: 680, size: 14, font, color: rgb(0.2, 0.2, 0.2) });
  page.drawText('This part of the document is safe to share.', { x: 50, y: 640, size: 12, font, color: rgb(0.3, 0.3, 0.3) });
  const bytes = await doc.save();
  return new File([bytes], 'sample-confidential.pdf', { type: 'application/pdf' });
}

export default function RedactPdf({ onResult, resultActions }) {
  const [file, setFile] = useState(null);
  const [thumbnails, setThumbnails] = useState([]);
  const [pageCount, setPageCount] = useState(null);
  const [loadingFile, setLoadingFile] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [activePage, setActivePage] = useState(0);
  const [boxesByPage, setBoxesByPage] = useState({});
  const [drawing, setDrawing] = useState(null); // { startX, startY, x, y }
  const [showResult, setShowResult] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const { output: result, calculating, calculate } = useManualCalculate(300);
  const imgRef = useRef(null);
  const prevUrlRef = useRef(null);

  const loadFile = async (f) => {
    setLoadError(''); setLoadingFile(true); setFile(f); setThumbnails([]); setBoxesByPage({}); setActivePage(0);
    try {
      const bytes = await f.arrayBuffer();
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      setPageCount(doc.getPageCount());
      renderAllPageThumbnails(f, 500).then(({ thumbnails: t }) => setThumbnails(t)).catch(() => setThumbnails([]));
    } catch {
      setLoadError('Could not read this file — it may not be a valid PDF, or is password-protected.');
      setFile(null);
    }
    setLoadingFile(false);
  };

  const startOver = () => { setFile(null); setThumbnails([]); setPageCount(null); setLoadError(''); setBoxesByPage({}); };

  const getRelativePos = (e) => {
    const rect = imgRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    return { x, y };
  };

  const handleMouseDown = (e) => {
    const { x, y } = getRelativePos(e);
    setDrawing({ startX: x, startY: y, x, y });
  };
  const handleMouseMove = (e) => {
    if (!drawing) return;
    const { x, y } = getRelativePos(e);
    setDrawing(prev => ({ ...prev, x, y }));
  };
  const handleMouseUp = () => {
    if (!drawing) return;
    const xPct = Math.min(drawing.startX, drawing.x);
    const yPct = Math.min(drawing.startY, drawing.y);
    const wPct = Math.abs(drawing.x - drawing.startX);
    const hPct = Math.abs(drawing.y - drawing.startY);
    if (wPct > 0.01 && hPct > 0.01) {
      setBoxesByPage(prev => ({
        ...prev,
        [activePage]: [...(prev[activePage] || []), { xPct, yPct, wPct, hPct }],
      }));
    }
    setDrawing(null);
  };

  const removeLastBox = () => {
    setBoxesByPage(prev => ({ ...prev, [activePage]: (prev[activePage] || []).slice(0, -1) }));
  };

  const totalBoxes = Object.values(boxesByPage).reduce((sum, arr) => sum + (arr?.length || 0), 0);

  const handleRedact = () => calculate(() => redactPdf(file, boxesByPage, pageCount));

  const handleSample = async () => {
    const sampleFile = await buildSampleFile();
    await loadFile(sampleFile);
    const sampleBoxes = { 0: [{ xPct: 0.24, yPct: 0.14, wPct: 0.45, hPct: 0.035 }] };
    setBoxesByPage(sampleBoxes);
    calculate(() => redactPdf(sampleFile, sampleBoxes, 1));
  };

  const handleBackToEdit = () => { setShowResult(false); setShowPreview(false); };
  const handleNewFile = () => { if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current); startOver(); setShowResult(false); setShowPreview(false); };

  useEffect(() => {
    if (!result || result.error) return;
    setShowResult(true);
    if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
    prevUrlRef.current = result.blobUrl;
    onResult?.({ fileName: file?.name }, { 'Regions Redacted': String(result.boxCount), 'Output Size': formatBytes(result.sizeBytes) });
  }, [result]);

  useEffect(() => { if (showResult) window.scrollTo({ top: 0, behavior: 'smooth' }); }, [showResult]);
  useEffect(() => () => { if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current); }, []);

  if (showResult && result && !result.error) {
    return (
      <div className="qt-out qt-slip space-y-6 text-center">
        <button type="button" onClick={handleBackToEdit} className="btn btn-soft btn-sm">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to edit
        </button>
        <div className="flex flex-col items-center gap-3">
          <span aria-hidden className="grid h-10 w-10 place-items-center rounded-full bg-[#16a34a] text-white"><CheckCircle2 className="h-5 w-5" /></span>
          <div>
            <h3 className="text-lg font-bold text-[var(--fg)]">PDF redacted!</h3>
            <p className="text-sm text-muted mt-1">{result.boxCount} region{result.boxCount === 1 ? '' : 's'} permanently removed · {formatBytes(result.sizeBytes)}</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <a href={result.blobUrl} download="redacted.pdf" className="btn btn-primary w-full sm:w-auto">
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
            Redact another PDF
          </button>
        </div>
      </div>
    );
  }

  const activeThumb = thumbnails[activePage];
  const activeBoxes = boxesByPage[activePage] || [];

  return (
    <div className="space-y-5">
      {!file ? (
        <>
          <PdfDrop onFile={loadFile} />
          {loadError && <p className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 px-1"><AlertCircle className="w-3.5 h-3.5 shrink-0" /> {loadError}</p>}
          <button type="button" onClick={handleSample} className="btn btn-soft btn-sm mx-auto">
            Try it with a sample PDF
          </button>
        </>
      ) : loadingFile ? (
        <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted"><Loader2 className="w-4 h-4 animate-spin" /> Reading pages...</div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <p className="text-sm font-semibold text-muted truncate max-w-[50%]">{file.name} · {pageCount} pages</p>
            <button type="button" onClick={startOver} className="btn btn-soft btn-sm">Start over</button>
          </div>

          {pageCount > 1 && (
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: pageCount }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActivePage(i)}
                  className="pill" data-active={!!(activePage === i)}
                >
                  Page {i + 1}{(boxesByPage[i]?.length ?? 0) > 0 ? ` (${boxesByPage[i].length})` : ''}
                </button>
              ))}
            </div>
          )}

          <p className="text-xs text-muted px-1">Click and drag over the page to draw a black box. Content underneath is permanently removed, not just covered.</p>

          <div
            className="relative rounded-xl border border-[var(--line)] bg-white overflow-hidden select-none mx-auto max-w-md"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={() => drawing && handleMouseUp()}
          >
            {activeThumb ? (
              <img ref={imgRef} src={activeThumb} alt="" className="w-full h-auto pointer-events-none" draggable={false} />
            ) : (
              <div className="aspect-[3/4] flex items-center justify-center text-sm text-muted"><Loader2 className="w-4 h-4 animate-spin" /></div>
            )}
            {activeBoxes.map((b, i) => (
              <div key={i} className="absolute bg-black" style={{ left: `${b.xPct * 100}%`, top: `${b.yPct * 100}%`, width: `${b.wPct * 100}%`, height: `${b.hPct * 100}%` }} />
            ))}
            {drawing && (
              <div
                className="absolute bg-black/60 border border-black"
                style={{
                  left: `${Math.min(drawing.startX, drawing.x) * 100}%`,
                  top: `${Math.min(drawing.startY, drawing.y) * 100}%`,
                  width: `${Math.abs(drawing.x - drawing.startX) * 100}%`,
                  height: `${Math.abs(drawing.y - drawing.startY) * 100}%`,
                }}
              />
            )}
          </div>

          <div className="flex items-center justify-between px-1">
            <span className="text-xs text-muted">{totalBoxes} region{totalBoxes === 1 ? '' : 's'} marked across all pages</span>
            <button type="button" onClick={removeLastBox} disabled={activeBoxes.length === 0} className="btn btn-soft btn-sm">
              Undo last box (this page)
            </button>
          </div>

          <button
            type="button"
            onClick={handleRedact}
            disabled={totalBoxes === 0 || calculating}
            className="btn btn-primary w-full sm:w-auto sm:min-w-48"
          >
            {calculating ? (<><Loader2 className="w-4 h-4 animate-spin" /> Redacting...</>) : (<><EyeOff className="w-4 h-4" /> {totalBoxes > 0 ? `Redact ${totalBoxes} Region${totalBoxes === 1 ? '' : 's'}` : 'Draw a box to redact'}</>)}
          </button>
          <p className="text-xs text-muted px-1">This rasterizes every page to an image, so all text becomes non-selectable — not just the redacted parts.</p>
          {result?.error && <p className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 px-1"><AlertCircle className="w-3.5 h-3.5 shrink-0" /> {result.error}</p>}
        </div>
      )}
    </div>
  );
}
