import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass } from '../ui/field-styles.js';

const MIME_MAP = {
  html: 'text/html', htm: 'text/html', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript',
  json: 'application/json', xml: 'application/xml', txt: 'text/plain', csv: 'text/csv',
  pdf: 'application/pdf', zip: 'application/zip', gz: 'application/gzip', tar: 'application/x-tar',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', svg: 'image/svg+xml',
  webp: 'image/webp', ico: 'image/x-icon', bmp: 'image/bmp',
  mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg',
  mp4: 'video/mp4', webm: 'video/webm', avi: 'video/x-msvideo', mov: 'video/quicktime',
  doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf',
  yaml: 'application/x-yaml', yml: 'application/x-yaml', md: 'text/markdown', wasm: 'application/wasm',
};

const SAMPLE = { extension: 'json' };

function computeMime({ extension }) {
  const ext = extension.trim().toLowerCase().replace(/^\./, '');
  if (!ext) return { error: 'Enter a file extension.' };
  const mime = MIME_MAP[ext];
  if (!mime) return { error: `No known MIME type for ".${ext}" in our reference list.` };
  return { ext, mime };
}

export default function MimeTypeLookup({ onResult, initialInputs, resultActions }) {
  const [extension, setExtension] = useState(initialInputs?.extension ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeMime({ extension }));
  const handleEnter = e => { if (e.key === 'Enter') handleCalculate(); };
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setExtension(SAMPLE.extension);
    calculate(() => computeMime(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeMime({ extension: initialInputs.extension ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ extension }, { Extension: `.${result.ext}`, 'MIME Type': result.mime });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <input type="text" value={extension} onChange={e => setExtension(e.target.value)} onKeyDown={handleEnter} placeholder="json" className={inputClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-6 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <p className="text-sm text-muted">.{result.ext}</p>
            </div>
            <p className="text-xl font-bold text-[var(--fg)] font-mono break-all">{result.mime}</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a file extension, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
