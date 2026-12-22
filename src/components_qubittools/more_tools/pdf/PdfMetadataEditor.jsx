import React, { useEffect, useRef, useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { AlertCircle, ArrowLeft, CheckCircle2, Download, Info, Loader2 } from "../icons.jsx";
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { renderFirstPageThumbnail } from './shared.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';
import PdfDrop from "./PdfDrop.jsx";

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function readMetadata(file) {
  const bytes = await file.arrayBuffer();
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  return {
    title: doc.getTitle() || '',
    author: doc.getAuthor() || '',
    subject: doc.getSubject() || '',
    keywords: (doc.getKeywords() || ''),
    creator: doc.getCreator() || '',
    producer: doc.getProducer() || '',
    pageCount: doc.getPageCount(),
    created: doc.getCreationDate()?.toISOString().split('T')[0] || '—',
    modified: doc.getModificationDate()?.toISOString().split('T')[0] || '—',
  };
}

async function applyMetadata(file, fields) {
  const bytes = await file.arrayBuffer();
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  if (fields.title.trim()) doc.setTitle(fields.title.trim());
  if (fields.author.trim()) doc.setAuthor(fields.author.trim());
  if (fields.subject.trim()) doc.setSubject(fields.subject.trim());
  if (fields.keywords.trim()) doc.setKeywords(fields.keywords.split(',').map(k => k.trim()).filter(Boolean));
  doc.setModificationDate(new Date());

  const outBytes = await doc.save();
  const blob = new Blob([outBytes], { type: 'application/pdf' });
  return { blobUrl: URL.createObjectURL(blob), pageCount: doc.getPageCount(), sizeBytes: outBytes.byteLength };
}

/** A tiny in-memory PDF with sample metadata already set, generated on the fly. */
async function buildSampleFile() {
  const doc = await PDFDocument.create();
  doc.setTitle('Untitled Sample Report');
  doc.setAuthor('Anonymous');
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([612, 792]);
  page.drawText('Sample Document', { x: 50, y: 720, size: 24, font, color: rgb(0.1, 0.1, 0.1) });
  page.drawText('Generated for the PDF Metadata Editor sample.', { x: 50, y: 690, size: 12, font, color: rgb(0.4, 0.4, 0.4) });
  const bytes = await doc.save();
  return new File([bytes], 'sample-document.pdf', { type: 'application/pdf' });
}

export default function PdfMetadataEditor({ onResult, resultActions }) {
  const [file, setFile] = useState(null);
  const [thumbnailUrl, setThumbnailUrl] = useState(null);
  const [current, setCurrent] = useState(null);
  const [loadingFile, setLoadingFile] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [subject, setSubject] = useState('');
  const [keywords, setKeywords] = useState('');
  const [showResult, setShowResult] = useState(false);
  const { output: result, calculating, calculate } = useManualCalculate(300);
  const prevUrlRef = useRef(null);

  const loadFile = async (f) => {
    setLoadError('');
    setLoadingFile(true);
    setFile(f);
    setThumbnailUrl(null);
    try {
      const meta = await readMetadata(f);
      setCurrent(meta);
      renderFirstPageThumbnail(f, 160).then(setThumbnailUrl).catch(() => setThumbnailUrl(null));
    } catch {
      setLoadError('Could not read this file — it may not be a valid PDF, or is password-protected.');
      setFile(null);
    }
    setLoadingFile(false);
  };

  const startOver = () => { setFile(null); setThumbnailUrl(null); setCurrent(null); setLoadError(''); setTitle(''); setAuthor(''); setSubject(''); setKeywords(''); };
  const handleApply = () => calculate(() => applyMetadata(file, { title, author, subject, keywords }));

  const handleSample = async () => {
    const sampleFile = await buildSampleFile();
    await loadFile(sampleFile);
    setTitle('Q3 Financial Summary');
    setAuthor('Finance Team');
    calculate(() => applyMetadata(sampleFile, { title: 'Q3 Financial Summary', author: 'Finance Team', subject: '', keywords: '' }));
  };

  const handleBackToEdit = () => setShowResult(false);
  const handleNewFile = () => { if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current); startOver(); setShowResult(false); };

  useEffect(() => {
    if (!result || result.error) return;
    setShowResult(true);
    if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
    prevUrlRef.current = result.blobUrl;
    onResult?.({ fileName: file?.name, title, author }, { Title: title || current?.title || '—', Author: author || current?.author || '—', 'Output Size': formatBytes(result.sizeBytes) });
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
            <h3 className="text-lg font-bold text-[var(--fg)]">Metadata updated!</h3>
            <p className="text-sm text-muted mt-1">{result.pageCount} pages · {formatBytes(result.sizeBytes)}</p>
          </div>
        </div>
        <a href={result.blobUrl} download="updated.pdf" className="btn btn-primary w-full sm:w-auto mx-auto">
          <Download className="w-4 h-4" /> Download Updated PDF
        </a>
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
            {thumbnailUrl ? <img src={thumbnailUrl} alt="" className="w-10 h-14 object-cover rounded border border-[var(--line)] shrink-0" /> : null}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-[var(--fg)] truncate">{file.name}</p>
              <p className="text-xs text-muted">{current?.pageCount} pages · created {current?.created}</p>
            </div>
            <button type="button" onClick={startOver} className="btn btn-soft btn-sm">Change</button>
          </div>

          {current && (
            <div className="rounded-xl bg-[var(--surface-2)] border border-[var(--line)] p-3 text-xs text-muted space-y-1">
              <p className="font-semibold text-[var(--fg)] text-sm mb-1.5">Current metadata</p>
              <p>Title: <span className="text-[var(--fg)]">{current.title || '(none set)'}</span></p>
              <p>Author: <span className="text-[var(--fg)]">{current.author || '(none set)'}</span></p>
              <p>Creator/Producer: <span className="text-[var(--fg)]">{current.creator || '—'} / {current.producer || '—'}</span></p>
            </div>
          )}

          <div>
            <label className={labelClass}>New title</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={current?.title || 'Leave blank to keep current'} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>New author</label>
            <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder={current?.author || 'Leave blank to keep current'} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>New subject</label>
            <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder={current?.subject || 'Leave blank to keep current'} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Keywords (comma-separated)</label>
            <input type="text" value={keywords} onChange={(e) => setKeywords(e.target.value)} placeholder={current?.keywords || 'e.g. report, finance, 2026'} className={inputClass} />
          </div>

          <button
            type="button"
            onClick={handleApply}
            disabled={calculating}
            className="btn btn-primary w-full"
          >
            {calculating ? (<><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>) : (<><Info className="w-4 h-4" /> Save Metadata</>)}
          </button>
          {result?.error && <p className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 px-1"><AlertCircle className="w-3.5 h-3.5 shrink-0" /> {result.error}</p>}
        </div>
      )}
    </div>
  );
}
