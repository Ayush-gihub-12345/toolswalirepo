import React, { useEffect, useRef, useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { AlertCircle, ArrowLeft, CheckCircle2, Download, Eye, Loader2 } from "../icons.jsx";
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';
import PdfDrop from "./PdfDrop.jsx";

const POSITION_OPTIONS = [
  { key: 'after', label: 'After a specific page' },
  { key: 'start', label: 'At the very start' },
  { key: 'end', label: 'At the very end' },
];

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function insertBlankPages(file, { position, afterPage, count }) {
  const n = Math.max(1, Math.min(50, Math.round(Number(count) || 1)));
  const bytes = await file.arrayBuffer();
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const total = doc.getPageCount();
  const refPage = doc.getPage(Math.min(total, Math.max(1, Math.round(Number(afterPage) || 1))) - 1);
  const [w, h] = [refPage.getWidth(), refPage.getHeight()];

  let insertAt;
  if (position === 'start') insertAt = 0;
  else if (position === 'end') insertAt = total;
  else insertAt = Math.min(total, Math.max(1, Math.round(Number(afterPage) || 1)));

  for (let i = 0; i < n; i++) doc.insertPage(insertAt + i, [w, h]);

  const outBytes = await doc.save();
  const blob = new Blob([outBytes], { type: 'application/pdf' });
  return { blobUrl: URL.createObjectURL(blob), pageCount: doc.getPageCount(), inserted: n, sizeBytes: outBytes.byteLength };
}

/** A tiny 3-page in-memory PDF, generated on the fly — lets Sample work without a real file. */
async function buildSampleFile() {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= 3; i++) {
    const page = doc.addPage([612, 792]);
    page.drawText(`Sample Page ${i}`, { x: 50, y: 720, size: 28, font, color: rgb(0.1, 0.1, 0.1) });
  }
  const bytes = await doc.save();
  return new File([bytes], 'sample-3-pages.pdf', { type: 'application/pdf' });
}

export default function InsertBlankPagesPdf({ onResult, resultActions }) {
  const [file, setFile] = useState(null);
  const [pageCount, setPageCount] = useState(null);
  const [loadingFile, setLoadingFile] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [position, setPosition] = useState('after');
  const [afterPage, setAfterPage] = useState('');
  const [count, setCount] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const { output: result, calculating, calculate } = useManualCalculate(300);
  const prevUrlRef = useRef(null);

  const loadFile = async (f) => {
    setLoadError(''); setLoadingFile(true); setFile(f);
    try {
      const bytes = await f.arrayBuffer();
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      setPageCount(doc.getPageCount());
    } catch {
      setLoadError('Could not read this file — it may not be a valid PDF, or is password-protected.');
      setFile(null);
    }
    setLoadingFile(false);
  };

  const startOver = () => { setFile(null); setPageCount(null); setLoadError(''); setAfterPage(''); setCount(''); };
  const handleInsert = () => calculate(() => insertBlankPages(file, { position, afterPage, count }));

  const handleSample = async () => {
    const sampleFile = await buildSampleFile();
    await loadFile(sampleFile);
    calculate(() => insertBlankPages(sampleFile, { position: 'after', afterPage: '2', count: '1' }));
  };

  const handleBackToEdit = () => { setShowResult(false); setShowPreview(false); };
  const handleNewFile = () => { if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current); startOver(); setShowResult(false); setShowPreview(false); };

  useEffect(() => {
    if (!result || result.error) return;
    setShowResult(true);
    if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
    prevUrlRef.current = result.blobUrl;
    onResult?.({ fileName: file?.name }, { 'Pages Inserted': String(result.inserted), 'Total Pages': String(result.pageCount), 'Output Size': formatBytes(result.sizeBytes) });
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
            <h3 className="text-lg font-bold text-[var(--fg)]">Blank pages inserted!</h3>
            <p className="text-sm text-muted mt-1">{result.inserted} added · {result.pageCount} pages total · {formatBytes(result.sizeBytes)}</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <a href={result.blobUrl} download="with-blank-pages.pdf" className="btn btn-primary w-full sm:w-auto">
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
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-[var(--fg)] truncate">{file.name}</p>
              <p className="text-xs text-muted">{pageCount} pages</p>
            </div>
            <button type="button" onClick={startOver} className="btn btn-soft btn-sm">Change</button>
          </div>

          <OptionDropdown label="Insert position" options={POSITION_OPTIONS} value={position} onChange={setPosition} />
          {position === 'after' && (
            <div>
              <label className={labelClass}>After page number</label>
              <input type="number" min="1" max={pageCount || 1} value={afterPage} onChange={(e) => setAfterPage(e.target.value)} placeholder="1" className={inputClass} />
            </div>
          )}
          <div>
            <label className={labelClass}>Number of blank pages</label>
            <input type="number" min="1" max="50" value={count} onChange={(e) => setCount(e.target.value)} placeholder="1" className={inputClass} />
          </div>

          <button
            type="button"
            onClick={handleInsert}
            disabled={calculating}
            className="btn btn-primary w-full"
          >
            {calculating ? (<><Loader2 className="w-4 h-4 animate-spin" /> Inserting...</>) : (<>Insert Blank Pages</>)}
          </button>
          {result?.error && <p className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 px-1"><AlertCircle className="w-3.5 h-3.5 shrink-0" /> {result.error}</p>}
        </div>
      )}
    </div>
  );
}
