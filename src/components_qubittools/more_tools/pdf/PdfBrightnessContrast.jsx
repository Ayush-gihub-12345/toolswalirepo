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

function dataUrlToBytes(dataUrl) {
  const base64 = dataUrl.split(',')[1];
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function adjustDataUrl(sourceDataUrl, brightness, contrast) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imgData.data;
      const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));
      for (let i = 0; i < d.length; i += 4) {
        for (let c = 0; c < 3; c++) {
          let v = d[i + c] + brightness;
          v = factor * (v - 128) + 128;
          d[i + c] = Math.max(0, Math.min(255, v));
        }
      }
      ctx.putImageData(imgData, 0, 0);
      resolve(canvas.toDataURL('image/jpeg', 0.88));
    };
    img.onerror = reject;
    img.src = sourceDataUrl;
  });
}

async function adjustPdf(file, brightness, contrast) {
  const { thumbnails, pageCount } = await renderAllPageThumbnails(file, 1400);
  if (thumbnails.every((t) => !t)) return { error: 'Could not render this PDF. Try a different file.' };

  const out = await PDFDocument.create();
  for (let i = 0; i < pageCount; i++) {
    const dataUrl = thumbnails[i];
    if (!dataUrl) continue;
    const adjusted = await adjustDataUrl(dataUrl, brightness, contrast);
    const jpegBytes = dataUrlToBytes(adjusted);
    const embedded = await out.embedJpg(jpegBytes);
    const page = out.addPage([embedded.width, embedded.height]);
    page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
  }

  if (out.getPageCount() === 0) return { error: 'Could not render any pages from this PDF.' };

  const outBytes = await out.save();
  const blob = new Blob([outBytes], { type: 'application/pdf' });
  return { blobUrl: URL.createObjectURL(blob), pageCount: out.getPageCount(), sizeBytes: outBytes.byteLength };
}

/** A tiny dim in-memory PDF, generated on the fly — lets Sample work without a real file. */
async function buildSampleFile() {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([612, 792]);
  page.drawRectangle({ x: 0, y: 0, width: 612, height: 792, color: rgb(0.55, 0.55, 0.55) });
  page.drawText('Faded Scanned Page', { x: 50, y: 700, size: 24, font, color: rgb(0.65, 0.65, 0.65) });
  const bytes = await doc.save();
  return new File([bytes], 'sample-faded-scan.pdf', { type: 'application/pdf' });
}

export default function PdfBrightnessContrast({ onResult, resultActions }) {
  const [file, setFile] = useState(null);
  const [thumbnailUrl, setThumbnailUrl] = useState(null);
  const [pageCount, setPageCount] = useState(null);
  const [loadingFile, setLoadingFile] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [brightness, setBrightness] = useState(20);
  const [contrast, setContrast] = useState(20);
  const [showResult, setShowResult] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const { output: result, calculating, calculate } = useManualCalculate(300);
  const prevUrlRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const loadFile = async (f) => {
    setLoadError(''); setLoadingFile(true); setFile(f); setThumbnailUrl(null); setPreviewUrl(null);
    try {
      const bytes = await f.arrayBuffer();
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      setPageCount(doc.getPageCount());
      renderAllPageThumbnails(f, 200).then(({ thumbnails }) => setThumbnailUrl(thumbnails[0] || null)).catch(() => setThumbnailUrl(null));
    } catch {
      setLoadError('Could not read this file — it may not be a valid PDF, or is password-protected.');
      setFile(null);
    }
    setLoadingFile(false);
  };

  const startOver = () => { setFile(null); setThumbnailUrl(null); setPageCount(null); setLoadError(''); setBrightness(20); setContrast(20); setPreviewUrl(null); };
  const handleAdjust = () => calculate(() => adjustPdf(file, Number(brightness), Number(contrast)));

  const handleSample = async () => {
    const sampleFile = await buildSampleFile();
    await loadFile(sampleFile);
    calculate(() => adjustPdf(sampleFile, 40, 40));
  };

  const handleBackToEdit = () => { setShowResult(false); setShowPreview(false); };
  const handleNewFile = () => { if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current); startOver(); setShowResult(false); setShowPreview(false); };

  useEffect(() => {
    if (!thumbnailUrl) return;
    adjustDataUrl(thumbnailUrl, Number(brightness), Number(contrast)).then(setPreviewUrl).catch(() => setPreviewUrl(null));
  }, [thumbnailUrl, brightness, contrast]);

  useEffect(() => {
    if (!result || result.error) return;
    setShowResult(true);
    if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
    prevUrlRef.current = result.blobUrl;
    onResult?.({ fileName: file?.name, brightness, contrast }, { 'Pages Adjusted': String(result.pageCount), 'Output Size': formatBytes(result.sizeBytes) });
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
            <h3 className="text-lg font-bold text-[var(--fg)]">Brightness & contrast applied!</h3>
            <p className="text-sm text-muted mt-1">{result.pageCount} pages · {formatBytes(result.sizeBytes)}</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <a href={result.blobUrl} download="adjusted.pdf" className="btn btn-primary w-full sm:w-auto">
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
            Adjust another PDF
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
              Try it with a sample faded PDF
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
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-[var(--fg)]">Brightness</label>
                <span className="text-xs text-muted">{brightness}</span>
              </div>
              <input type="range" min="-100" max="100" value={brightness} onChange={(e) => setBrightness(e.target.value)} className="w-full accent-[var(--tool)]" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-[var(--fg)]">Contrast</label>
                <span className="text-xs text-muted">{contrast}</span>
              </div>
              <input type="range" min="-100" max="100" value={contrast} onChange={(e) => setContrast(e.target.value)} className="w-full accent-[var(--tool)]" />
            </div>
            <p className="text-xs text-muted px-1">Great for lightening faded scans. Note: pages become optimized images, so text is no longer selectable.</p>

            <button
              type="button"
              onClick={handleAdjust}
              disabled={calculating}
              className="btn btn-primary w-full"
            >
              {calculating ? (<><Loader2 className="w-4 h-4 animate-spin" /> Applying...</>) : (<>Apply Adjustments</>)}
            </button>
            {result?.error && <p className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 px-1"><AlertCircle className="w-3.5 h-3.5 shrink-0" /> {result.error}</p>}
          </>
        )}
      </div>

      <div className="card p-5 flex items-center justify-center min-h-[300px]">
        {previewUrl || thumbnailUrl ? (
          <img src={previewUrl || thumbnailUrl} alt="" className="max-h-[400px] rounded-lg border border-[var(--line)]" />
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 text-sm text-muted text-center px-6">
Upload a PDF to see a live preview
          </div>
        )}
      </div>
    </div>
  );
}
