import React, { useEffect, useRef, useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { AlertCircle, ArrowLeft, CheckCircle2, Download, Eye, Loader2 } from "../icons.jsx";
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { renderFirstPageThumbnail } from './shared.js';
import PdfDrop from "./PdfDrop.jsx";

const SIZE_OPTIONS = [
  { key: 'a4', label: 'A4 (595 × 842 pt)' },
  { key: 'letter', label: 'US Letter (612 × 792 pt)' },
  { key: 'legal', label: 'US Legal (612 × 1008 pt)' },
  { key: 'a3', label: 'A3 (842 × 1191 pt)' },
];

const SIZES = {
  a4: [595.28, 841.89],
  letter: [612, 792],
  legal: [612, 1008],
  a3: [841.89, 1190.55],
};

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function resizePages(file, targetKey) {
  const [targetW, targetH] = SIZES[targetKey] || SIZES.a4;
  const bytes = await file.arrayBuffer();
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });

  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    const scale = Math.min(targetW / width, targetH / height);
    page.scale(scale, scale);
    const newWidth = width * scale;
    const newHeight = height * scale;
    const offsetX = (targetW - newWidth) / 2;
    const offsetY = (targetH - newHeight) / 2;
    page.setSize(targetW, targetH);
    page.translateContent(offsetX, offsetY);
  }

  const outBytes = await doc.save();
  const blob = new Blob([outBytes], { type: 'application/pdf' });
  return { blobUrl: URL.createObjectURL(blob), pageCount: doc.getPageCount(), sizeBytes: outBytes.byteLength };
}

/** A tiny in-memory PDF, generated on the fly — lets Sample work without a real file. */
async function buildSampleFile() {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([1000, 1400]);
  page.drawText('Oversized Sample Page', { x: 60, y: 1320, size: 36, font, color: rgb(0.1, 0.1, 0.1) });
  page.drawRectangle({ x: 40, y: 40, width: 920, height: 1320, borderColor: rgb(0.2, 0.4, 0.8), borderWidth: 3 });
  const bytes = await doc.save();
  return new File([bytes], 'sample-oversized.pdf', { type: 'application/pdf' });
}

export default function PdfPageResizer({ onResult, resultActions }) {
  const [file, setFile] = useState(null);
  const [thumbnailUrl, setThumbnailUrl] = useState(null);
  const [pageCount, setPageCount] = useState(null);
  const [pageSize, setPageSize] = useState(null);
  const [loadingFile, setLoadingFile] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [targetSize, setTargetSize] = useState('a4');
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
      setPageSize(doc.getPage(0).getSize());
      renderFirstPageThumbnail(f, 200).then(setThumbnailUrl).catch(() => setThumbnailUrl(null));
    } catch {
      setLoadError('Could not read this file — it may not be a valid PDF, or is password-protected.');
      setFile(null);
    }
    setLoadingFile(false);
  };

  const startOver = () => { setFile(null); setThumbnailUrl(null); setPageCount(null); setPageSize(null); setLoadError(''); };
  const handleResize = () => calculate(() => resizePages(file, targetSize));

  const handleSample = async () => {
    const sampleFile = await buildSampleFile();
    await loadFile(sampleFile);
    calculate(() => resizePages(sampleFile, 'a4'));
  };

  const handleBackToEdit = () => { setShowResult(false); setShowPreview(false); };
  const handleNewFile = () => { if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current); startOver(); setShowResult(false); setShowPreview(false); };

  useEffect(() => {
    if (!result || result.error) return;
    setShowResult(true);
    if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
    prevUrlRef.current = result.blobUrl;
    onResult?.({ fileName: file?.name, targetSize }, { 'New Page Size': SIZE_OPTIONS.find(o => o.key === targetSize)?.label, 'Pages Resized': String(result.pageCount) });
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
            <h3 className="text-lg font-bold text-[var(--fg)]">Pages resized!</h3>
            <p className="text-sm text-muted mt-1">{result.pageCount} pages → {SIZE_OPTIONS.find(o => o.key === targetSize)?.label} · {formatBytes(result.sizeBytes)}</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <a href={result.blobUrl} download="resized.pdf" className="btn btn-primary w-full sm:w-auto">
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
            Resize another PDF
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
              <p className="text-xs text-muted">{pageCount} pages · {pageSize ? `${Math.round(pageSize.width)}×${Math.round(pageSize.height)} pt` : ''}</p>
            </div>
            <button type="button" onClick={startOver} className="btn btn-soft btn-sm">Change</button>
          </div>

          <OptionDropdown label="New page size" options={SIZE_OPTIONS} value={targetSize} onChange={setTargetSize} />
          <p className="text-xs text-muted px-1">Content is scaled proportionally and centered to fit the new size — nothing gets stretched or cropped.</p>

          <button
            type="button"
            onClick={handleResize}
            disabled={calculating}
            className="btn btn-primary w-full"
          >
            {calculating ? (<><Loader2 className="w-4 h-4 animate-spin" /> Resizing...</>) : (<>Resize Pages</>)}
          </button>
          {result?.error && <p className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 px-1"><AlertCircle className="w-3.5 h-3.5 shrink-0" /> {result.error}</p>}
        </div>
      )}
    </div>
  );
}
