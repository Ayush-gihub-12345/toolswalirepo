import React, { useEffect, useRef, useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { AlertCircle, ArrowLeft, CheckCircle2, Download, Eye, Loader2 } from "../icons.jsx";
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { renderFirstPageThumbnail } from './shared.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';
import PdfDrop from "./PdfDrop.jsx";

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function cropPdf(file, margins) {
  const top = Math.max(0, Number(margins.top) || 0);
  const bottom = Math.max(0, Number(margins.bottom) || 0);
  const left = Math.max(0, Number(margins.left) || 0);
  const right = Math.max(0, Number(margins.right) || 0);
  if (top === 0 && bottom === 0 && left === 0 && right === 0) return { error: 'Enter at least one margin to crop.' };

  const bytes = await file.arrayBuffer();
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });

  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    const newWidth = width - left - right;
    const newHeight = height - top - bottom;
    if (newWidth <= 10 || newHeight <= 10) return { error: 'These margins would leave almost nothing on the page. Try smaller values.' };
    page.setCropBox(left, bottom, newWidth, newHeight);
  }

  const outBytes = await doc.save();
  const blob = new Blob([outBytes], { type: 'application/pdf' });
  return { blobUrl: URL.createObjectURL(blob), pageCount: doc.getPageCount(), sizeBytes: outBytes.byteLength };
}

/** A tiny in-memory PDF, generated on the fly — lets Sample work without a real file. */
async function buildSampleFile() {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([612, 792]);
  page.drawText('Sample Document', { x: 50, y: 720, size: 24, font, color: rgb(0.1, 0.1, 0.1) });
  page.drawRectangle({ x: 30, y: 30, width: 552, height: 732, borderColor: rgb(0.8, 0.2, 0.2), borderWidth: 2 });
  const bytes = await doc.save();
  return new File([bytes], 'sample-document.pdf', { type: 'application/pdf' });
}

export default function CropPdf({ onResult, resultActions }) {
  const [file, setFile] = useState(null);
  const [thumbnailUrl, setThumbnailUrl] = useState(null);
  const [pageCount, setPageCount] = useState(null);
  const [pageSize, setPageSize] = useState(null);
  const [loadingFile, setLoadingFile] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [top, setTop] = useState('');
  const [bottom, setBottom] = useState('');
  const [left, setLeft] = useState('');
  const [right, setRight] = useState('');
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
      const size = doc.getPage(0).getSize();
      setPageSize(size);
      renderFirstPageThumbnail(f, 220).then(setThumbnailUrl).catch(() => setThumbnailUrl(null));
    } catch {
      setLoadError('Could not read this file — it may not be a valid PDF, or is password-protected.');
      setFile(null);
    }
    setLoadingFile(false);
  };

  const startOver = () => { setFile(null); setThumbnailUrl(null); setPageCount(null); setPageSize(null); setLoadError(''); setTop(''); setBottom(''); setLeft(''); setRight(''); };
  const handleCrop = () => calculate(() => cropPdf(file, { top, bottom, left, right }));

  const handleSample = async () => {
    const sampleFile = await buildSampleFile();
    await loadFile(sampleFile);
    setTop('40'); setBottom('40'); setLeft('30'); setRight('30');
    calculate(() => cropPdf(sampleFile, { top: '40', bottom: '40', left: '30', right: '30' }));
  };

  const handleBackToEdit = () => { setShowResult(false); setShowPreview(false); };
  const handleNewFile = () => { if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current); startOver(); setShowResult(false); setShowPreview(false); };

  useEffect(() => {
    if (!result || result.error) return;
    setShowResult(true);
    if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
    prevUrlRef.current = result.blobUrl;
    onResult?.({ fileName: file?.name }, { 'Pages Cropped': String(result.pageCount), 'Output Size': formatBytes(result.sizeBytes) });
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
            <h3 className="text-lg font-bold text-[var(--fg)]">PDF cropped!</h3>
            <p className="text-sm text-muted mt-1">{result.pageCount} pages · {formatBytes(result.sizeBytes)}</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <a href={result.blobUrl} download="cropped.pdf" className="btn btn-primary w-full sm:w-auto">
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
            Crop another PDF
          </button>
        </div>
      </div>
    );
  }

  const previewStyle = (() => {
    if (!pageSize) return {};
    const t = Math.max(0, Number(top) || 0) / pageSize.height * 100;
    const b = Math.max(0, Number(bottom) || 0) / pageSize.height * 100;
    const l = Math.max(0, Number(left) || 0) / pageSize.width * 100;
    const r = Math.max(0, Number(right) || 0) / pageSize.width * 100;
    return { top: `${t}%`, bottom: `${b}%`, left: `${l}%`, right: `${r}%` };
  })();

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="space-y-4">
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
          <>
            <div className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] p-3">
              {thumbnailUrl ? <img src={thumbnailUrl} alt="" className="w-10 h-14 object-cover rounded border border-[var(--line)] shrink-0" /> : null}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-[var(--fg)] truncate">{file.name}</p>
                <p className="text-xs text-muted">{pageCount} pages · {pageSize ? `${Math.round(pageSize.width)}×${Math.round(pageSize.height)} pt` : ''}</p>
              </div>
              <button type="button" onClick={startOver} className="btn btn-soft btn-sm">Change</button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Top margin (pt)</label>
                <input type="number" min="0" value={top} onChange={(e) => setTop(e.target.value)} placeholder="0" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Bottom margin (pt)</label>
                <input type="number" min="0" value={bottom} onChange={(e) => setBottom(e.target.value)} placeholder="0" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Left margin (pt)</label>
                <input type="number" min="0" value={left} onChange={(e) => setLeft(e.target.value)} placeholder="0" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Right margin (pt)</label>
                <input type="number" min="0" value={right} onChange={(e) => setRight(e.target.value)} placeholder="0" className={inputClass} />
              </div>
            </div>
            <p className="text-xs text-muted px-1">72 points = 1 inch. Applies the same margins to every page.</p>

            <button
              type="button"
              onClick={handleCrop}
              disabled={calculating}
              className="btn btn-primary w-full"
            >
              {calculating ? (<><Loader2 className="w-4 h-4 animate-spin" /> Cropping...</>) : (<>Crop PDF</>)}
            </button>
            {result?.error && <p className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 px-1"><AlertCircle className="w-3.5 h-3.5 shrink-0" /> {result.error}</p>}
          </>
        )}
      </div>

      <div className="card p-5 flex items-center justify-center min-h-[300px]">
        {thumbnailUrl ? (
          <div className="relative">
            <img src={thumbnailUrl} alt="" className="max-h-[400px] rounded-lg border border-[var(--line)]" />
            <div className="absolute inset-0 border border-[color-mix(in_srgb,var(--tool)_70%,transparent)] border-dashed" style={{ ...previewStyle, borderStyle: 'dashed' }} />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 text-sm text-muted text-center px-6">
Upload a PDF to see a live preview
          </div>
        )}
      </div>
    </div>
  );
}
