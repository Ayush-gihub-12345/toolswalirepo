import { Dropzone } from "../../../kit.jsx";

const isPdf = (f) => f.type === "application/pdf" || /\.pdf$/i.test(f.name);

/** The site's drop area, for one PDF. */
export default function PdfDrop({ onFile, compact = false }) {
  return <Dropzone accept="application/pdf,.pdf" multiple={false} compact={compact} filter={isPdf} onFiles={([f]) => f && onFile(f)} title="Drop your PDF here" icon="book" />;
}
