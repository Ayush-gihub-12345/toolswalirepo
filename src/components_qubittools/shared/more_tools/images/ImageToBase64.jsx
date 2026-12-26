import React, { useEffect, useState } from 'react';
import { Check as CheckIcon, Copy } from "../icons.jsx";
import { formatBytes } from '../lib/image-ops.js';
import { Btn, Dropzone, Panel, SourceBar, useImages } from './shared.jsx';

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('The file could not be read.'));
    reader.readAsDataURL(file);
  });
}

function CopyBlock({ label, value, rows = 4 }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="mt-4">
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-[var(--fg)]">{label}</span>
        <Btn variant="outline" className="h-9" icon={copied ? CheckIcon : Copy} onClick={copy}>{copied ? 'Copied' : 'Copy'}</Btn>
      </div>
      <textarea readOnly value={value} rows={rows} className="input font-mono" data-testid={`out-${label.split(' ')[0].toLowerCase()}`} />
    </div>
  );
}

/** Turns a picture into a Base64 data URL and ready-to-paste HTML, CSS and Markdown snippets. */
export default function ImageToBase64() {
  const { item, error, busy, add, addSample, clear } = useImages();
  const [dataUrl, setDataUrl] = useState('');
  const [failure, setFailure] = useState('');

  useEffect(() => {
    let cancelled = false;
    setDataUrl('');
    setFailure('');
    if (item) {
      readAsDataUrl(item.file)
        .then((v) => !cancelled && setDataUrl(v))
        .catch((e) => !cancelled && setFailure(e.message));
    }
    return () => {
      cancelled = true;
    };
  }, [item]);

  const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';
  const preview = dataUrl.length > 6000 ? `${dataUrl.slice(0, 6000)}...` : dataUrl;

  return (
    <div>
      {!item ? (
        <Dropzone busy={busy} error={error} onFiles={add} onSample={() => addSample({ width: 320, height: 200 })} />
      ) : (
        <>
          <SourceBar item={item} onClear={clear} />
          {failure && <p role="alert" className="text-sm font-medium text-[#dc2626]">{failure}</p>}
          {dataUrl && (
            <Panel title="Base64 output" out>
              <p className="tabular-nums text-sm text-muted" data-testid="b64-size">
                {formatBytes(base64.length)} of text for a {formatBytes(item.size)} file (Base64 adds about a third).
              </p>
              {base64.length > 200000 && <p className="mt-2 text-sm font-medium text-[#dc2626]">This is large. Inline images over about 100 KB slow a page down; consider a normal file instead.</p>}
              <CopyBlock label="Data URL (full)" value={dataUrl} />
              <CopyBlock label="Base64 only (no prefix)" value={base64} rows={3} />
              <CopyBlock label="HTML image tag" value={`<img src="${preview === dataUrl ? dataUrl : dataUrl}" alt="" width="${item.width}" height="${item.height}">`} />
              <CopyBlock label="CSS background" value={`background-image: url("${dataUrl}");`} rows={3} />
              <CopyBlock label="Markdown image" value={`![](${dataUrl})`} rows={3} />
            </Panel>
          )}
        </>
      )}
    </div>
  );
}
