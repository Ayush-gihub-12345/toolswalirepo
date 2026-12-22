import React, { useEffect, useMemo, useState } from 'react';
import { Blank } from "../icons.jsx";
import { extForMime, injectExif, outputName, parseExif, stripJpegMetadata } from '../lib/image-ops.js';
import { canvasToBlob, downloadBlob, imageToCanvas, makeSampleCanvas } from '../lib/image-canvas.js';
import { Btn, Dropzone, Panel, ResultCard, SourceBar, useImages } from './shared.jsx';

const LABELS = {
  Make: 'Camera make', Model: 'Camera model', LensMake: 'Lens make', LensModel: 'Lens', DateTimeOriginal: 'Taken on', DateTime: 'Last changed',
  Software: 'Software', Artist: 'Artist', Copyright: 'Copyright', ExposureTime: 'Exposure time (s)', FNumber: 'Aperture (f/)', ISO: 'ISO',
  FocalLength: 'Focal length (mm)', Orientation: 'Orientation', Width: 'Width', Height: 'Height',
};

const fmt = (v) => (typeof v === 'number' && !Number.isInteger(v) ? Number(v.toFixed(4)) : Array.isArray(v) ? v.join(', ') : String(v));

/** Shows the hidden data inside a photo (camera, time, GPS location) and saves a copy with it removed. */
export default function ExifTool() {
  const { item, error, busy, add, clear } = useImages();
  const [meta, setMeta] = useState(null);
  const [clean, setClean] = useState(null);
  const [cleanMeta, setCleanMeta] = useState(null);
  const [failure, setFailure] = useState('');

  const isJpeg = item?.type === 'image/jpeg';

  useEffect(() => {
    let cancelled = false;
    setMeta(null);
    setClean(null);
    setCleanMeta(null);
    setFailure('');
    if (!item) return undefined;
    item.file.arrayBuffer().then((buffer) => {
      if (!cancelled) setMeta(parseExif(buffer));
    }).catch(() => !cancelled && setFailure('The file could not be read.'));
    return () => {
      cancelled = true;
    };
  }, [item]);

  // A demonstration JPEG with made-up camera details and a location, so the tool has something to show.
  const loadSample = async () => {
    const jpeg = new Uint8Array(await (await canvasToBlob(makeSampleCanvas({ width: 640, height: 400 }), 'image/jpeg', 0.9)).arrayBuffer());
    const tagged = injectExif(jpeg, { make: 'QubitTools', model: 'Demo Camera X1', dateTime: '2026:11:23 10:30:00', lat: 28.6139, lon: 77.209 });
    await add([new File([tagged], 'sample-photo.jpg', { type: 'image/jpeg' })]);
  };

  const rows = useMemo(() => Object.entries(meta?.tags || {}).map(([k, v]) => [LABELS[k] || k, fmt(v)]), [meta]);

  const remove = async () => {
    setFailure('');
    try {
      let blob;
      if (isJpeg) {
        const stripped = stripJpegMetadata(new Uint8Array(await item.file.arrayBuffer()));
        blob = new Blob([stripped], { type: 'image/jpeg' });
      } else {
        const mime = item.type === 'image/webp' ? 'image/webp' : 'image/png';
        blob = await canvasToBlob(imageToCanvas(item.img), mime, 0.95);
      }
      setClean(blob);
      downloadBlob(blob, outputName(item.name, extForMime(blob.type), '-clean'));
      setCleanMeta(parseExif(await blob.arrayBuffer()));
    } catch (e) {
      setFailure(e.message || 'Could not remove the data.');
    }
  };

  return (
    <div>
      {!item ? (
        <Dropzone busy={busy} error={error} onFiles={add} onSample={loadSample} sampleLabel="Try a sample photo with a location" hint="Choose a photo to see what it reveals about where and when it was taken. Nothing is uploaded." />
      ) : (
        <>
          <SourceBar item={item} onClear={clear} />
          <Panel title="What this file reveals">
            {!meta ? <p className="text-sm text-muted">Reading...</p> : meta.found ? (
              <>
                <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2" data-testid="exif-rows">
                  {rows.map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-3 border-b border-[var(--line)] py-1.5 text-sm">
                      <dt className="text-muted">{k}</dt>
                      <dd className="tabular-nums text-[var(--fg)]">{v}</dd>
                    </div>
                  ))}
                </dl>
                {meta.gps && (
                  <p className="mt-4 rounded-xl border border-[color-mix(in_srgb,#dc2626_40%,transparent)] bg-[color-mix(in_srgb,#dc2626_10%,transparent)] p-3 text-sm font-medium text-[var(--fg)]" data-testid="exif-gps">
                    This photo contains a GPS location: {meta.gps.lat.toFixed(5)}, {meta.gps.lon.toFixed(5)}. Anyone with the file can find where it was taken.
                  </p>
                )}
              </>
            ) : (
              <p className="text-sm text-muted" data-testid="exif-none">
                {isJpeg ? 'No camera or location data was found in this file.' : 'Only JPEG photos carry camera and location data that this tool can read. This file has none to show, but you can still save a clean copy.'}
              </p>
            )}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Btn icon={Blank} onClick={remove}>Remove all metadata</Btn>
              <p className="text-xs text-muted">{isJpeg ? 'JPEG data is stripped directly, so the picture is not re-compressed.' : 'The picture is saved again without its metadata.'}</p>
            </div>
            {failure && <p role="alert" className="mt-3 text-sm font-medium text-[#dc2626]">{failure}</p>}
          </Panel>
          {clean && (
            <ResultCard blob={clean} name={outputName(item.name, extForMime(clean.type), '-clean')} width={item.width} height={item.height} beforeBytes={item.size}>
              <span className="flex items-center text-sm font-semibold text-[var(--fg)]" data-testid="exif-verified">
                {cleanMeta?.found ? 'Some data remains' : 'Verified: no metadata left'}
              </span>
            </ResultCard>
          )}
        </>
      )}
    </div>
  );
}
