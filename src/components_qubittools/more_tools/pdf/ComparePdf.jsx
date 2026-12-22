import React, { useEffect, useRef, useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { AlertCircle, ArrowLeft, Loader2 } from "../icons.jsx";
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { extractAllPageText } from './shared.js';
import PdfDrop from "./PdfDrop.jsx";

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

// Simple LCS-based line diff — same approach as the platform's existing text-diff-checker.
function diffLines(aLines, bLines) {
  const n = aLines.length;
  const m = bLines.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = aLines[i] === bLines[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const ops = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (aLines[i] === bLines[j]) { ops.push({ type: 'same', text: aLines[i] }); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { ops.push({ type: 'removed', text: aLines[i] }); i++; }
    else { ops.push({ type: 'added', text: bLines[j] }); j++; }
  }
  while (i < n) { ops.push({ type: 'removed', text: aLines[i] }); i++; }
  while (j < m) { ops.push({ type: 'added', text: bLines[j] }); j++; }
  return ops;
}

function splitIntoLines(text) {
  return text.split(/\n|(?<=[.!?])\s+/).map(s => s.trim()).filter(Boolean);
}

async function comparePdfs(fileA, fileB) {
  const [a, b] = await Promise.all([extractAllPageText(fileA), extractAllPageText(fileB)]);
  const textA = a.pageTexts.join('\n');
  const textB = b.pageTexts.join('\n');
  if (!textA.trim() && !textB.trim()) return { error: 'Neither PDF has extractable text — scanned/image-only PDFs can\'t be compared this way.' };

  const linesA = splitIntoLines(textA);
  const linesB = splitIntoLines(textB);
  const ops = diffLines(linesA, linesB);

  const addedCount = ops.filter(o => o.type === 'added').length;
  const removedCount = ops.filter(o => o.type === 'removed').length;
  const sameCount = ops.filter(o => o.type === 'same').length;
  const totalLines = Math.max(linesA.length, linesB.length) || 1;
  const similarity = Math.round((sameCount / totalLines) * 100);

  return { ops, addedCount, removedCount, sameCount, similarity, pageCountA: a.pageCount, pageCountB: b.pageCount };
}

async function buildSamplePair() {
  const docA = await PDFDocument.create();
  const fontA = await docA.embedFont(StandardFonts.Helvetica);
  const pageA = docA.addPage([612, 792]);
  pageA.drawText('Service Agreement', { x: 50, y: 740, size: 20, font: fontA, color: rgb(0.1, 0.1, 0.1) });
  pageA.drawText('The monthly fee is $500.', { x: 50, y: 700, size: 12, font: fontA, color: rgb(0.2, 0.2, 0.2) });
  pageA.drawText('This agreement renews annually.', { x: 50, y: 680, size: 12, font: fontA, color: rgb(0.2, 0.2, 0.2) });
  pageA.drawText('Support is available on weekdays.', { x: 50, y: 660, size: 12, font: fontA, color: rgb(0.2, 0.2, 0.2) });
  const bytesA = await docA.save();

  const docB = await PDFDocument.create();
  const fontB = await docB.embedFont(StandardFonts.Helvetica);
  const pageB = docB.addPage([612, 792]);
  pageB.drawText('Service Agreement', { x: 50, y: 740, size: 20, font: fontB, color: rgb(0.1, 0.1, 0.1) });
  pageB.drawText('The monthly fee is $650.', { x: 50, y: 700, size: 12, font: fontB, color: rgb(0.2, 0.2, 0.2) });
  pageB.drawText('This agreement renews annually.', { x: 50, y: 680, size: 12, font: fontB, color: rgb(0.2, 0.2, 0.2) });
  pageB.drawText('Support is available 24/7.', { x: 50, y: 660, size: 12, font: fontB, color: rgb(0.2, 0.2, 0.2) });
  const bytesB = await docB.save();

  return [
    new File([bytesA], 'agreement-v1.pdf', { type: 'application/pdf' }),
    new File([bytesB], 'agreement-v2.pdf', { type: 'application/pdf' }),
  ];
}

function FileSlot({ label, file, onFile, dragOver, setDragOver }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">{label}</label>
      {file ? (
        <div className="flex items-center gap-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] p-3">
          <p className="text-xs font-medium text-[var(--fg)] truncate flex-1">{file.name}</p>
          <button type="button" onClick={() => onFile(null)} className="btn btn-soft btn-sm">Change</button>
        </div>
      ) : (
        <PdfDrop compact onFile={onFile} />
      )}
    </div>
  );
}

export default function ComparePdf({ onResult, resultActions }) {
  const [fileA, setFileA] = useState(null);
  const [fileB, setFileB] = useState(null);
  const [dragOverA, setDragOverA] = useState(false);
  const [dragOverB, setDragOverB] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const { output: result, calculating, calculate } = useManualCalculate(300);

  const startOver = () => { setFileA(null); setFileB(null); };
  const handleCompare = () => calculate(() => comparePdfs(fileA, fileB));

  const handleSample = async () => {
    const [a, b] = await buildSamplePair();
    setFileA(a); setFileB(b);
    calculate(() => comparePdfs(a, b));
  };

  const handleBackToEdit = () => setShowResult(false);
  const handleNewFiles = () => { startOver(); setShowResult(false); };

  useEffect(() => {
    if (!result || result.error) return;
    setShowResult(true);
    onResult?.({ fileA: fileA?.name, fileB: fileB?.name }, { Similarity: `${result.similarity}%`, Added: String(result.addedCount), Removed: String(result.removedCount) });
  }, [result]);

  useEffect(() => { if (showResult) window.scrollTo({ top: 0, behavior: 'smooth' }); }, [showResult]);

  if (showResult && result && !result.error) {
    return (
      <div className="max-w-2xl mx-auto space-y-6 py-4">
        <div className="text-center space-y-4">
          <button type="button" onClick={handleBackToEdit} className="btn btn-soft btn-sm">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to edit
          </button>
          <div className="flex flex-col items-center gap-3">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[color-mix(in_srgb,var(--tool)_10%,transparent)]">
            </div>
            <div>
              <h3 className="text-lg font-bold text-[var(--fg)]">{result.similarity}% similar</h3>
              <p className="text-sm text-muted mt-1">
                <span className="text-emerald-600 dark:text-emerald-400">+{result.addedCount} added</span>
                {' · '}
                <span className="text-red-600 dark:text-red-400">-{result.removedCount} removed</span>
                {' · '}{result.sameCount} unchanged
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
          <div className="max-h-[420px] overflow-y-auto font-mono text-xs">
            {result.ops.map((op, i) => (
              <div
                key={i}
                className={`px-3 py-1.5 whitespace-pre-wrap break-words border-b border-[var(--line)] last:border-b-0 ${
                  op.type === 'added' ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' :
                  op.type === 'removed' ? 'bg-red-500/10 text-red-700 dark:text-red-400' :
                  'text-muted'
                }`}
              >
                <span className="select-none mr-2 opacity-60">{op.type === 'added' ? '+' : op.type === 'removed' ? '−' : ' '}</span>
                {op.text}
              </div>
            ))}
          </div>
        </div>

        {resultActions}
        <div className="text-center">
          <button type="button" onClick={handleNewFiles} className="btn btn-soft btn-sm">
            Compare different files
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-xl mx-auto">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FileSlot label="First PDF" file={fileA} onFile={setFileA} dragOver={dragOverA} setDragOver={setDragOverA} />
        <FileSlot label="Second PDF" file={fileB} onFile={setFileB} dragOver={dragOverB} setDragOver={setDragOverB} />
      </div>

      {!fileA && !fileB && (
        <button type="button" onClick={handleSample} className="btn btn-soft btn-sm mx-auto">
          Try it with sample PDFs
        </button>
      )}

      <p className="text-xs text-muted px-1">Compares extracted text line by line. Scanned/image-only PDFs have no text to compare.</p>

      <button
        type="button"
        onClick={handleCompare}
        disabled={!fileA || !fileB || calculating}
        className="btn btn-primary w-full"
      >
        {calculating ? (<><Loader2 className="w-4 h-4 animate-spin" /> Comparing...</>) : (<>Compare PDFs</>)}
      </button>
      {result?.error && <p className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 px-1"><AlertCircle className="w-3.5 h-3.5 shrink-0" /> {result.error}</p>}
    </div>
  );
}
