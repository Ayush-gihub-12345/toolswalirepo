import React, { useEffect, useRef, useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { AlertCircle, ArrowLeft, Check, CheckCircle2, Copy, Download, Loader2 } from "../icons.jsx";
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { extractAllPageText } from './shared.js';
import PdfDrop from "./PdfDrop.jsx";

async function extractText(file) {
  const { pageCount, pageTexts } = await extractAllPageText(file);
  const combined = pageTexts.map((t, i) => `--- Page ${i + 1} ---\n${t.trim() || '(no extractable text on this page)'}`).join('\n\n');
  const totalChars = pageTexts.reduce((sum, t) => sum + t.length, 0);
  if (totalChars === 0) return { error: 'No extractable text found — this PDF may be a scanned image with no text layer.' };
  return { pageCount, text: combined, totalChars };
}

/** A tiny in-memory PDF, generated on the fly — lets Sample work without a real file. */
async function buildSampleFile() {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([612, 792]);
  page.drawText('Sample Document', { x: 50, y: 720, size: 24, font, color: rgb(0.1, 0.1, 0.1) });
  page.drawText('This is some extractable sample text used to demonstrate', { x: 50, y: 690, size: 12, font, color: rgb(0.3, 0.3, 0.3) });
  page.drawText('the PDF to Text Extractor tool, right here in your browser.', { x: 50, y: 674, size: 12, font, color: rgb(0.3, 0.3, 0.3) });
  const bytes = await doc.save();
  return new File([bytes], 'sample-document.pdf', { type: 'application/pdf' });
}

export default function PdfToTextExtractor({ onResult, resultActions }) {
  const [file, setFile] = useState(null);
  const [loadingFile, setLoadingFile] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [copied, setCopied] = useState(false);
  const { output: result, calculating, calculate } = useManualCalculate(300);

  const loadFile = async (f) => {
    setLoadError('');
    setLoadingFile(true);
    setFile(f);
    try {
      const bytes = await f.arrayBuffer();
      await PDFDocument.load(bytes, { ignoreEncryption: true });
    } catch {
      setLoadError('Could not read this file — it may not be a valid PDF, or is password-protected.');
      setFile(null);
    }
    setLoadingFile(false);
  };

  const startOver = () => { setFile(null); setLoadError(''); };
  const handleExtract = () => calculate(() => extractText(file));
  const handleSample = async () => {
    const sampleFile = await buildSampleFile();
    await loadFile(sampleFile);
    calculate(() => extractText(sampleFile));
  };

  const handleBackToEdit = () => setShowResult(false);
  const handleNewFile = () => { startOver(); setShowResult(false); };

  const handleCopy = () => {
    if (!result?.text) return;
    navigator.clipboard?.writeText(result.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownloadTxt = () => {
    if (!result?.text) return;
    const blob = new Blob([result.text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${(file?.name || 'extracted').replace(/\.pdf$/i, '')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    if (!result || result.error) return;
    setShowResult(true);
    onResult?.({ fileName: file?.name }, { 'Pages Extracted': String(result.pageCount), Characters: String(result.totalChars) });
  }, [result]);

  useEffect(() => { if (showResult) window.scrollTo({ top: 0, behavior: 'smooth' }); }, [showResult]);

  if (showResult && result && !result.error) {
    return (
      <div className="max-w-2xl mx-auto space-y-5 py-4">
        <button type="button" onClick={handleBackToEdit} className="btn btn-soft btn-sm">
          <ArrowLeft className="w-3.5 h-3.5" /> Back
        </button>
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10">
            <CheckCircle2 className="w-6 h-6 text-[#16a34a]" />
          </div>
          <div>
            <p className="text-base font-bold text-[var(--fg)]">Text extracted</p>
            <p className="text-xs text-muted">{result.pageCount} pages · {result.totalChars.toLocaleString()} characters</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={handleCopy} className="btn btn-primary">
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} {copied ? 'Copied!' : 'Copy All Text'}
          </button>
          <button type="button" onClick={handleDownloadTxt} className="btn btn-ghost">
            <Download className="w-4 h-4" /> Download .txt
          </button>
        </div>

        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-2)] p-4">
          <pre className="text-xs text-[var(--fg)] whitespace-pre-wrap break-words font-mono max-h-96 overflow-y-auto">{result.text}</pre>
        </div>

        {resultActions}
        <div>
          <button type="button" onClick={handleNewFile} className="btn btn-soft btn-sm">
            Extract another PDF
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
            <p className="text-xs font-medium text-[var(--fg)] truncate flex-1">{file.name}</p>
            <button type="button" onClick={startOver} className="btn btn-soft btn-sm">Change</button>
          </div>
          <button
            type="button"
            onClick={handleExtract}
            disabled={calculating}
            className="btn btn-primary w-full"
          >
            {calculating ? (<><Loader2 className="w-4 h-4 animate-spin" /> Extracting text...</>) : (<>Extract Text</>)}
          </button>
          {result?.error && <p className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 px-1"><AlertCircle className="w-3.5 h-3.5 shrink-0" /> {result.error}</p>}
        </div>
      )}
    </div>
  );
}
