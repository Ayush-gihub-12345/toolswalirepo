// The PDF converters and locks. Their code is in components_qubittools/pdf_tools/pdf-convert.jsx, their page text in
// qubit-seo/tools-pdf.js.
export const PDF_MORE = [
  { id: "pdf-to-word", name: "PDF to Word", about: "Turn a PDF into a Word file you can edit, with its headings, lists and tables.", icon: "bookOpen", tone: "#1d4ed8", keywords: "docx doc converter convert editable" },
  { id: "pdf-to-excel", name: "PDF to Excel", about: "Pull the tables out of a PDF into an Excel or CSV file.", icon: "grid", tone: "#15803d", keywords: "xlsx csv table extract converter bank statement" },
  { id: "pdf-to-powerpoint", name: "PDF to PowerPoint", about: "Turn every page of a PDF into a slide.", icon: "layers", tone: "#c2410c", keywords: "pptx ppt slides converter" },
  { id: "html-to-pdf", name: "HTML to PDF", about: "Turn an HTML file or pasted code into a PDF.", icon: "code", tone: "#7c3aed", keywords: "web page convert print" },
  { id: "protect-pdf", name: "Protect PDF", about: "Lock a PDF with a password, so only people who have it can open the file.", icon: "shieldCheck", tone: "#0f766e", keywords: "encrypt password lock secure aes" },
  { id: "unlock-pdf", name: "Unlock PDF", about: "Take the password off a PDF that you can open.", icon: "key", tone: "#b45309", keywords: "remove password decrypt" },
  { id: "sign-pdf", name: "Sign PDF", about: "Draw your signature and put it on a PDF, with a date or initials.", icon: "feather", tone: "#be185d", keywords: "signature esign electronic draw" },
  { id: "repair-pdf", name: "Repair PDF", about: "Try to save a PDF that is damaged or will not open.", icon: "settings", tone: "#4338ca", keywords: "fix corrupt broken recover" },
].map((t) => ({ ...t, cat: "pdf" }));
