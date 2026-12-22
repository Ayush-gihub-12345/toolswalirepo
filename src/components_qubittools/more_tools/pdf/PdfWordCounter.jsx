import React, { useEffect, useRef, useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2 } from "../icons.jsx";
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { extractAllPageText } from './shared.js';
import PdfDrop from "./PdfDrop.jsx";

function countWords(text) {
  const matches = text.match(/[\p{L}\p{N}'-]+/gu);
  return matches ? matches.length : 0;
}

async function analyze(file) {
  const { pageCount, pageTexts } = await extractAllPageText(file);
  const fullText = pageTexts.join(' ');
  if (fullText.trim().length === 0) return { error: 'No extractable text found — this PDF may be a scanned image with no text layer.' };

  const words = countWords(fullText);
  const charsWithSpaces = fullText.length;
  const charsNoSpaces = fullText.replace(/\s/g, '').length;
  const sentences = (fullText.match(/[.!?]+(\s|$)/g) || []).length || 1;
  const perPage = pageTexts.map((t, i) => ({ page: i + 1, words: countWords(t) }));
  const mostWords = perPage.reduce((a, b) => (b.words > a.words ? b : a), perPage[0]);
  const leastWords = perPage.reduce((a, b) => (b.words < a.words ? b : a), perPage[0]);

  return {
    pageCount, words, charsWithSpaces, charsNoSpaces, sentences,
    avgWordsPerPage: Math.round(words / pageCount),
    readingTimeMin: Math.max(1, Math.round(words / 200)),
    mostWords, leastWords,
  };
}

/** A tiny in-memory PDF, generated on the fly — lets Sample work without a real file. */
async function buildSampleFile() {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([612, 792]);
  const lines = [
    'Sample Document',
    'This short sample document exists to demonstrate the PDF Word',
    'and Character Counter tool. It counts words, characters, and',
    'estimates reading time, entirely in your browser without any',
    'file ever being uploaded to a server.',
  ];
  lines.forEach((line, i) => page.drawText(line, { x: 50, y: 720 - i * 22, size: i === 0 ? 24 : 13, font, color: rgb(0.15, 0.15, 0.15) }));
  const bytes = await doc.save();
  return new File([bytes], 'sample-document.pdf', { type: 'application/pdf' });
}

export default function PdfWordCounter({ onResult, resultActions }) {
  const [file, setFile] = useState(null);
  const [loadingFile, setLoadingFile] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [showResult, setShowResult] = useState(false);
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
  const handleAnalyze = () => calculate(() => analyze(file));
  const handleSample = async () => {
    const sampleFile = await buildSampleFile();
    await loadFile(sampleFile);
    calculate(() => analyze(sampleFile));
  };

  const handleBackToEdit = () => setShowResult(false);
  const handleNewFile = () => { startOver(); setShowResult(false); };

  useEffect(() => {
    if (!result || result.error) return;
    setShowResult(true);
    onResult?.({ fileName: file?.name }, { Words: String(result.words), Characters: String(result.charsWithSpaces), Pages: String(result.pageCount) });
  }, [result]);

  useEffect(() => { if (showResult) window.scrollTo({ top: 0, behavior: 'smooth' }); }, [showResult]);

  if (showResult && result && !result.error) {
    return (
      <div className="max-w-xl mx-auto space-y-5 py-4">
        <button type="button" onClick={handleBackToEdit} className="btn btn-soft btn-sm">
          <ArrowLeft className="w-3.5 h-3.5" /> Back
        </button>
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10">
            <CheckCircle2 className="w-6 h-6 text-[#16a34a]" />
          </div>
          <div>
            <p className="text-base font-bold text-[var(--fg)]">Analysis complete</p>
            <p className="text-xs text-muted">{result.pageCount} pages analyzed</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
            <p className="text-xl font-bold text-[var(--fg)] tabular-nums">{result.words.toLocaleString()}</p>
            <p className="text-sm text-muted">Words</p>
          </div>
          <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
            <p className="text-xl font-bold text-[var(--fg)] tabular-nums">{result.charsWithSpaces.toLocaleString()}</p>
            <p className="text-sm text-muted">Characters</p>
          </div>
          <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
            <p className="text-xl font-bold text-[var(--fg)] tabular-nums">{result.charsNoSpaces.toLocaleString()}</p>
            <p className="text-sm text-muted">Chars (no spaces)</p>
          </div>
          <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
            <p className="text-xl font-bold text-[var(--fg)] tabular-nums">{result.avgWordsPerPage.toLocaleString()}</p>
            <p className="text-sm text-muted">Avg words / page</p>
          </div>
        </div>

        <div className="rounded-xl bg-[var(--surface-2)] border border-[var(--line)] p-4 space-y-1.5 text-sm">
          <div className="flex justify-between"><span className="text-muted">Estimated sentences</span><span className="font-medium text-[var(--fg)]">{result.sentences}</span></div>
          <div className="flex justify-between"><span className="text-muted">Estimated reading time</span><span className="font-medium text-[var(--fg)]">~{result.readingTimeMin} min</span></div>
          <div className="flex justify-between"><span className="text-muted">Most words on one page</span><span className="font-medium text-[var(--fg)]">Page {result.mostWords.page} ({result.mostWords.words} words)</span></div>
          <div className="flex justify-between"><span className="text-muted">Fewest words on one page</span><span className="font-medium text-[var(--fg)]">Page {result.leastWords.page} ({result.leastWords.words} words)</span></div>
        </div>

        {resultActions}
        <div>
          <button type="button" onClick={handleNewFile} className="btn btn-soft btn-sm">
            Analyze another PDF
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
            onClick={handleAnalyze}
            disabled={calculating}
            className="btn btn-primary w-full"
          >
            {calculating ? (<><Loader2 className="w-4 h-4 animate-spin" /> Counting...</>) : (<>Count Words & Characters</>)}
          </button>
          {result?.error && <p className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 px-1"><AlertCircle className="w-3.5 h-3.5 shrink-0" /> {result.error}</p>}
        </div>
      )}
    </div>
  );
}
