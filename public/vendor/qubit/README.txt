Self-hosted libraries for QubitTools (loaded lazily, only on the tool that needs them):
- pdf-lib 1.17.1 (MIT)            pdf-lib.min.js        merge, split, rotate, watermark, images to PDF
- pdf.js 4.10.38 (Apache-2.0)     pdf.min.mjs, pdf.worker.min.mjs   render PDF pages (PDF to JPG, compress)
- qrcode-generator 1.4.4 (MIT)    qrcode.js             QR codes
- jsQR 1.4.0 (Apache-2.0)         jsqr.js (+ jsqr-LICENSE.txt)   scan QR codes with the camera when the browser has no BarcodeDetector
All work happens in the visitor's browser; files are never uploaded.
