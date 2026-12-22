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

async function applyHeaderFooter(file, { headerText, footerText, fontSize }) {
  const header = String(headerText || '').trim();
  const footer = String(footerText || '').trim();
  if (!header && !footer) return { error: 'Enter header text, footer text, or both.' };
  const size = Math.max(6, Math.min(24, Number(fontSize) || 10));
  const margin = 26;

  const bytes = await file.arrayBuffer();
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const font = await doc.embedFont(StandardFonts.Helvetica);

  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    if (header) {
      const w = font.widthOfTextAtSize(header, size);
      page.drawText(header, { x: width / 2 - w / 2, y: height - margin, size, font, color: rgb(0.25, 0.25, 0.25) });
    }
    if (footer) {
      const w = font.widthOfTextAtSize(footer, size);
      page.drawText(footer, { x: width / 2 - w / 2, y: margin - size * 0.3, size, font, color: rgb(0.25, 0.25, 0.25) });
    }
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
  page.drawText('Generated for the Header & Footer sample.', { x: 50, y: 690, size: 12, font, color: rgb(0.4, 0.4, 0.4) });
  const bytes = await doc.save();
  return new File([bytes], 'sample-document.pdf', { type: 'application/pdf' });
}

export default function HeaderFooterPdf({ onResult, resultActions }) {
  const [file, setFile] = useState(null);
  const [thumbnailUrl, setThumbnailUrl] = useState(null);
  const [pageCount, setPageCount] = useState(null);
  const [loadingFile, setLoadingFile] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [headerText, setHeaderText] = useState('');
  const [footerText, setFooterText] = useState('');
  const [fontSize, setFontSize] = useState('');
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

  const startOver = () => { setFile(null); setThumbnailUrl(null); setPageCount(null); setLoadError(''); setHeaderText(''); setFooterText(''); setFontSize(''); };
  const handleApply = () => calculate(() => applyHeaderFooter(file, { headerText, footerText, fontSize }));

  const handleSample = async () => {
    const sampleFile = await buildSampleFile();
    await loadFile(sampleFile);
    setHeaderText('Acme Corp — Internal');
    setFooterText('Confidential — Do Not Distribute');
    calculate(() => applyHeaderFooter(sampleFile, { headerText: 'Acme Corp — Internal', footerText: 'Confidential — Do Not Distribute', fontSize }));
  };

  const handleBackToEdit = () => { setShowResult(false); setShowPreview(false); };
  const handleNewFile = () => { if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current); startOver(); setShowResult(false); setShowPreview(false); };

  useEffect(() => {
    if (!result || result.error) return;
    setShowResult(true);
    if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
    prevUrlRef.current = result.blobUrl;
    onResult?.({ fileName: file?.name, headerText, footerText }, { Header: headerText || '—', Footer: footerText || '—', 'Pages Updated': String(result.pageCount) });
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
            <h3 className="text-lg font-bold text-[var(--fg)]">Header & footer applied!</h3>
            <p className="text-sm text-muted mt-1">{result.pageCount} pages updated · {formatBytes(result.sizeBytes)}</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <a href={result.blobUrl} download="header-footer.pdf" className="btn btn-primary w-full sm:w-auto">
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
            Edit another PDF
          </button>
        </div>
      </div>
    );
  }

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
                <p className="text-xs text-muted">{pageCount} pages</p>
              </div>
              <button type="button" onClick={startOver} className="btn btn-soft btn-sm">Change</button>
            </div>

            <div>
              <label className={labelClass}>Header text</label>
              <input type="text" value={headerText} onChange={(e) => setHeaderText(e.target.value)} placeholder="Acme Corp — Internal" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Footer text</label>
              <input type="text" value={footerText} onChange={(e) => setFooterText(e.target.value)} placeholder="Confidential — Do Not Distribute" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Font size</label>
              <input type="number" min="6" max="24" value={fontSize} onChange={(e) => setFontSize(e.target.value)} placeholder="10" className={inputClass} />
            </div>

            <button
              type="button"
              onClick={handleApply}
              disabled={(!headerText.trim() && !footerText.trim()) || calculating}
              className="btn btn-primary w-full"
            >
              {calculating ? (<><Loader2 className="w-4 h-4 animate-spin" /> Applying...</>) : (<>Apply Header & Footer</>)}
            </button>
            {result?.error && <p className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 px-1"><AlertCircle className="w-3.5 h-3.5 shrink-0" /> {result.error}</p>}
          </>
        )}
      </div>

      <div className="card p-5 flex items-center justify-center min-h-[300px]">
        {thumbnailUrl ? (
          <div className="relative">
            <img src={thumbnailUrl} alt="" className="max-h-[400px] rounded-lg border border-[var(--line)]" />
            {headerText.trim() && (
              <span className="absolute top-2 left-0 right-0 text-center text-xs font-medium text-[color-mix(in_srgb,var(--fg)_70%,transparent)] px-2 truncate">{headerText}</span>
            )}
            {footerText.trim() && (
              <span className="absolute bottom-2 left-0 right-0 text-center text-xs font-medium text-[color-mix(in_srgb,var(--fg)_70%,transparent)] px-2 truncate">{footerText}</span>
            )}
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
