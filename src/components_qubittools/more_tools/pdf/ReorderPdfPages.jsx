import React, { useEffect, useRef, useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { AlertCircle, ArrowLeft, CheckCircle2, Download, Eye, Loader2 } from "../icons.jsx";
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { renderAllPageThumbnails } from './shared.js';
import PdfDrop from "./PdfDrop.jsx";

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function reorderPages(file, order) {
  const bytes = await file.arrayBuffer();
  const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const out = await PDFDocument.create();
  const pages = await out.copyPages(src, order);
  pages.forEach(p => out.addPage(p));

  const outBytes = await out.save();
  const blob = new Blob([outBytes], { type: 'application/pdf' });
  return { blobUrl: URL.createObjectURL(blob), pageCount: out.getPageCount(), sizeBytes: outBytes.byteLength };
}

/** A tiny 5-page in-memory PDF, generated on the fly — lets Sample work without a real file. */
async function buildSampleFile() {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= 5; i++) {
    const page = doc.addPage([612, 792]);
    page.drawText(`Sample Page ${i}`, { x: 50, y: 720, size: 28, font, color: rgb(0.1, 0.1, 0.1) });
  }
  const bytes = await doc.save();
  return new File([bytes], 'sample-5-pages.pdf', { type: 'application/pdf' });
}

export default function ReorderPdfPages({ onResult, resultActions }) {
  const [file, setFile] = useState(null);
  const [pages, setPages] = useState([]); // [{ originalIndex, thumbnailUrl }]
  const [loadingFile, setLoadingFile] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [dragIndex, setDragIndex] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const { output: result, calculating, calculate } = useManualCalculate(300);
  const prevUrlRef = useRef(null);

  const loadFile = async (f) => {
    setLoadError(''); setLoadingFile(true); setFile(f); setPages([]);
    try {
      const bytes = await f.arrayBuffer();
      await PDFDocument.load(bytes, { ignoreEncryption: true });
      const { thumbnails, pageCount } = await renderAllPageThumbnails(f, 140);
      setPages(Array.from({ length: pageCount }, (_, i) => ({ originalIndex: i, thumbnailUrl: thumbnails[i] || null })));
    } catch {
      setLoadError('Could not read this file — it may not be a valid PDF, or is password-protected.');
      setFile(null);
    }
    setLoadingFile(false);
  };

  const startOver = () => { setFile(null); setPages([]); setLoadError(''); };

  const handleCardDragStart = (i) => setDragIndex(i);
  const handleCardDragOver = (e, i) => {
    e.preventDefault();
    if (dragIndex === null || dragIndex === i) return;
    setPages(prev => {
      const next = [...prev];
      const [moved] = next.splice(dragIndex, 1);
      next.splice(i, 0, moved);
      return next;
    });
    setDragIndex(i);
  };
  const handleCardDragEnd = () => setDragIndex(null);

  const isUnchanged = pages.every((p, i) => p.originalIndex === i);

  const handleReorder = () => {
    const order = pages.map(p => p.originalIndex);
    calculate(() => reorderPages(file, order));
  };

  const handleSample = async () => {
    const sampleFile = await buildSampleFile();
    await loadFile(sampleFile);
  };

  const handleBackToEdit = () => { setShowResult(false); setShowPreview(false); };
  const handleNewFile = () => { if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current); startOver(); setShowResult(false); setShowPreview(false); };

  useEffect(() => {
    if (!result || result.error) return;
    setShowResult(true);
    if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
    prevUrlRef.current = result.blobUrl;
    onResult?.({ fileName: file?.name }, { 'Pages Reordered': String(result.pageCount), 'Output Size': formatBytes(result.sizeBytes) });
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
            <h3 className="text-lg font-bold text-[var(--fg)]">Pages reordered!</h3>
            <p className="text-sm text-muted mt-1">{result.pageCount} pages · {formatBytes(result.sizeBytes)}</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <a href={result.blobUrl} download="reordered.pdf" className="btn btn-primary w-full sm:w-auto">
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
            Reorder another PDF
          </button>
        </div>
      </div>
    );
  }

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
            <p className="text-sm font-semibold text-muted truncate max-w-[60%]">{file.name} · {pages.length} pages</p>
            <button type="button" onClick={startOver} className="btn btn-soft btn-sm">Start over</button>
          </div>
          <p className="text-xs text-muted px-1">Drag the pages into the order you want.</p>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {pages.map((p, i) => (
              <div
                key={p.originalIndex}
                draggable
                onDragStart={() => handleCardDragStart(i)}
                onDragOver={(e) => handleCardDragOver(e, i)}
                onDragEnd={handleCardDragEnd}
                className={`relative rounded-xl border p-1.5 cursor-grab active:cursor-grabbing transition-all ${dragIndex === i ? 'border-[var(--tool)] ring-2 ring-[color-mix(in_srgb,var(--tool)_30%,transparent)] opacity-60' : 'border-[var(--line)]'}`}
              >
                <span className="absolute top-1 left-1 z-10 flex h-5 w-5 items-center justify-center rounded-xl bg-[var(--surface)] text-xs font-bold text-muted border border-[var(--line)]">{i + 1}</span>
                <span className="absolute top-1 right-1 z-10 flex h-5 w-5 items-center justify-center rounded-xl bg-[var(--surface)] text-muted border border-[var(--line)]">
                </span>
                <div className="aspect-[3/4] w-full rounded-lg overflow-hidden bg-white border border-[var(--line)] flex items-center justify-center">
                  {p.thumbnailUrl ? <img src={p.thumbnailUrl} alt="" className="w-full h-full object-contain pointer-events-none" /> : null}
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleReorder}
            disabled={isUnchanged || calculating}
            className="btn btn-primary w-full sm:w-auto sm:min-w-48"
          >
            {calculating ? (<><Loader2 className="w-4 h-4 animate-spin" /> Saving order...</>) : (<>{isUnchanged ? 'Drag pages to reorder' : 'Save New Order'}</>)}
          </button>
          {result?.error && <p className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 px-1"><AlertCircle className="w-3.5 h-3.5 shrink-0" /> {result.error}</p>}
        </div>
      )}
    </div>
  );
}
